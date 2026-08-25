// NarrativeEngine.js — connects missions, lair construction and the selected
// Supervillain's personal campaign into one readable strategic through-line.

const NarrativeEngine = {
  ensureState() {
    if (!LegionState.narrative) LegionState.narrative = {};
    const villainId = LegionState.personnel?.supervillain?.id || 'permafrost';
    Object.assign(LegionState.narrative, {
      masterPlanId: villainId,
      chapter: Number.isFinite(LegionState.narrative.chapter) ? LegionState.narrative.chapter : 0,
      completedChapters: LegionState.narrative.completedChapters || [],
      briefingSeen: !!LegionState.narrative.briefingSeen,
      recentEvents: LegionState.narrative.recentEvents || [],
    });
    return LegionState.narrative;
  },

  plan() {
    const state = this.ensureState();
    return MASTER_PLANS[state.masterPlanId] || MASTER_PLANS.permafrost;
  },

  _successfulHistory() {
    return (LegionState.missions?.history || []).filter(h => h.completed);
  },

  _countTag(tag) {
    return this._successfulHistory().filter(h => (h.activityTags || []).includes(tag)).length;
  },

  requirementStatus(req) {
    if (req.type === 'facility') {
      const current = LegionState.lair?.objects?.some(o => o.facilityId === req.id) ? 1 : 0;
      return { ...req, current, target: 1, done: current >= 1 };
    }
    if (req.type === 'facilityFamily') {
      const current = LegionState.lair?.objects?.filter(o => LAIR_FACILITIES[o.facilityId]?.family === req.family).length || 0;
      return { ...req, current, done: current >= req.target };
    }
    if (req.type === 'missionTag') {
      const current = this._countTag(req.tag);
      return { ...req, current, done: current >= req.target };
    }
    if (req.type === 'successes') {
      const current = this._successfulHistory().length;
      return { ...req, current, done: current >= req.target };
    }
    if (req.type === 'stat') {
      const current = Math.round(LegionState.organisation?.[req.stat] || 0);
      return { ...req, current, done: current >= req.target };
    }
    if (req.type === 'resource') {
      const current = typeof FacilityManager !== 'undefined' ? FacilityManager.resource(req.resource) : 0;
      return { ...req, current, done: current >= req.target };
    }
    if (req.type === 'personnel') {
      const current = (LegionState.personnel?.villains || []).filter(v => v.status === 'active').length;
      return { ...req, current, done: current >= req.target };
    }
    if (req.type === 'captiveType') {
      const current = (LegionState.lair?.captives || []).filter(c => !req.captiveType || c.type === req.captiveType).length;
      return { ...req, current, done: current >= req.target };
    }
    return { ...req, current: 0, target: req.target || 1, done: false };
  },

  _chapterCost(plan, chapterIndex) {
    const resourceByLeader = { permafrost:'research', mayhem:'materials', gizmatic:'research', pulsewave:'intel', silhouette:'intel' };
    const resource = resourceByLeader[plan.id] || 'intel';
    const costs = [
      { cash:350 },
      { cash:650, [resource]:4 },
      { cash:950, intel:6, [resource]:Math.max(6, resource === 'intel' ? 8 : 6) },
      { cash:1500, intel:8, [resource]:Math.max(8, resource === 'intel' ? 12 : 8) },
    ];
    return { ...(costs[chapterIndex] || costs[costs.length - 1]), ...(plan.chapters[chapterIndex]?.commitCost || {}) };
  },

  _costStatus(cost) {
    const labels = { cash:'CASH', research:'RESEARCH', intel:'INTEL', materials:'MATERIALS' };
    return Object.entries(cost).filter(([,target]) => target > 0).map(([id,target]) => {
      const current = id === 'cash' ? LegionState.organisation.cash : (typeof FacilityManager !== 'undefined' ? FacilityManager.resource(id) : 0);
      return { id, label:labels[id] || id.toUpperCase(), current:Math.floor(current), target, done:current >= target };
    });
  },

  snapshot() {
    const state = this.ensureState(), plan = this.plan();
    const chapterIndex = Math.max(0, Math.min(plan.chapters.length - 1, state.chapter || 0));
    state.chapter = chapterIndex;
    const chapter = plan.chapters[chapterIndex];
    const requirements = chapter.requirements.map(r => this.requirementStatus(r));
    const done = requirements.reduce((n, r) => n + Math.min(r.current, r.target), 0);
    const total = requirements.reduce((n, r) => n + r.target, 0) || 1;
    const cost = this._chapterCost(plan, chapterIndex), costStatus = this._costStatus(cost);
    const requirementsMet = requirements.every(r => r.done);
    const campaignComplete = !!state.campaignComplete;
    return {
      plan, chapter, chapterIndex, requirements, cost, costStatus,
      requirementsMet, affordable:costStatus.every(c => c.done),
      ready:requirementsMet && !campaignComplete,
      canCommit:requirementsMet && costStatus.every(c => c.done) && !campaignComplete,
      campaignComplete,
      percent: campaignComplete ? 100 : Math.round(done / total * 100),
    };
  },

  advanceChapter() {
    const state = this.ensureState(), snap = this.snapshot();
    if (snap.campaignComplete) return { error:'The Master Plan is already complete.' };
    if (!snap.requirementsMet) return { error:'The current act still has unfinished objectives.' };
    const missing = snap.costStatus.filter(c => !c.done);
    if (missing.length) return { error:`Commitment requires ${missing.map(c => `${c.target} ${c.label}`).join(' and ')}.` };
    for (const [id, amount] of Object.entries(snap.cost)) {
      if (!amount) continue;
      if (id === 'cash') LegionState.organisation.cash -= amount;
      else FacilityManager.addResource(id, -amount);
    }
    if (!state.completedChapters.includes(snap.chapterIndex)) state.completedChapters.push(snap.chapterIndex);
    const final = snap.chapterIndex >= snap.plan.chapters.length - 1;
    if (final) state.campaignComplete = true;
    else state.chapter = snap.chapterIndex + 1;
    const title = final ? `${snap.plan.title}: ENDGAME ACHIEVED` : `ACT ${snap.chapterIndex + 1} EXECUTED`;
    const event = { at:Date.now(), title, text:snap.chapter.payoff };
    state.recentEvents.unshift(event);
    state.recentEvents = state.recentEvents.slice(0, 8);
    if (LegionState.newspaper?.pendingFollowups) LegionState.newspaper.pendingFollowups.push({
      headline: final ? `PORT MERCY FACES ${snap.plan.title}` : `THE LEGION'S PLAN ENTERS A NEW PHASE`,
      body: `${snap.chapter.payoff} Underworld sources say this was no ordinary crime but a deliberate act in ${snap.plan.title.toLowerCase()}.`,
    });
    const next = this.snapshot();
    return { success:true, final, payoff:snap.chapter.payoff, completedChapter:snap.chapter.title, nextChapter:next.chapter.title, snapshot:next };
  },

  missionRelevance(objective) {
    const plan = this.plan();
    const matches = (objective.activityTags || []).filter(t => plan.preferredTags.includes(t));
    if (!matches.length) return { level: 'supporting', label: 'SUPPORTING OPERATION', text: objective.whyItMatters || 'Builds the resources and reputation needed to keep the Legion operating.' };
    const snap = this.snapshot();
    const activeTags = snap.chapter.requirements.filter(r => r.type === 'missionTag' && !this.requirementStatus(r).done).map(r => r.tag);
    const direct = matches.some(t => activeTags.includes(t));
    return {
      level: direct ? 'direct' : 'aligned',
      label: direct ? 'CURRENT MASTER-PLAN TARGET' : 'ALIGNED WITH YOUR MASTER PLAN',
      text: direct ? `This directly advances “${snap.chapter.title}”.` : `This supports ${plan.title.toLowerCase()} through ${matches.join(' and ')} leverage.`,
    };
  },

  recordMission(record, summary, objective) {
    // Preserve outcome-derived tags (for example a ghosted disguise run)
    // while still guaranteeing the objective's authored tags are present.
    record.activityTags = [...new Set([...(record.activityTags || []),...(objective.activityTags || [])])];
    record.strategicOutcome = record.completed ? objective.successText : objective.failureText;
    const snap = this.snapshot();
    summary.strategicOutcome = record.strategicOutcome || (record.completed ? 'The operation strengthened the Legion.' : 'The intended strategic gain was not secured.');
    summary.masterPlan = {
      title: snap.plan.title, chapter: snap.chapter.title, percent: snap.percent,
      advanced:false, ready:snap.ready, affordable:snap.affordable,
      payoff:snap.ready ? 'The act is ready. Return to the Master Plan and commit the resources to execute it.' : null,
      nextDirective: snap.chapter.directive,
    };
    if (snap.ready && !this.ensureState().recentEvents.some(e => e.title === `${snap.chapter.title} ready`)) {
      LegionState.narrative.recentEvents.unshift({ at:Date.now(), title:`${snap.chapter.title} ready`, text:'Every operational requirement is in place. The final resources can now be committed.' });
      LegionState.narrative.recentEvents = LegionState.narrative.recentEvents.slice(0, 8);
    }
  },

  headquartersGuide() {
    const snap = this.snapshot(), built = new Set((LegionState.lair.objects || []).map(o => o.facilityId));
    const essentials = [
      { id:'command_centre', title:'Command', why:'Turns a hideout into an organisation: briefs, priorities and coordinated operations.' },
      { id:'barracks', title:'People', why:'Supports a dependable Minion presence for missions and lair defence.' },
      { id:snap.plan.focusFacility, title:'Specialism', why:`The key facility for ${snap.plan.title.toLowerCase()} and ${snap.chapter.title.toLowerCase()}.` },
      { id:'security_control', title:'Security', why:'Links alarms and access control so expensive rooms survive a raid.' },
    ];
    const steps = essentials.map(s => ({...s, facility:LAIR_FACILITIES[s.id], done:built.has(s.id)}));
    const target=steps.find(s=>!s.done);
    let next=target;
    if(target&&typeof MinionEngine!=='undefined'&&!MinionEngine.unlockStatus(target.facility).unlocked){
      const prerequisite=(target.facility.unlock?.facilities||[]).find(id=>!built.has(id));
      if(prerequisite)next={id:prerequisite,title:'Prerequisite',why:`Build this department to unlock ${target.facility.label}.`,facility:LAIR_FACILITIES[prerequisite],done:false};
      else{
        const available=Object.values(LAIR_FACILITIES).filter(f=>!f.hidden&&!built.has(f.id)&&MinionEngine.unlockStatus(f).unlocked).sort((a,b)=>(a.tier||1)-(b.tier||1)||a.cost-b.cost)[0];
        if(available)next={id:available.id,title:'Expansion',why:`Develop this available department while ${target.facility.label} remains locked by campaign progress.`,facility:available,done:false};
      }
    }
    if(!next)next={ id:'vault', title:'Protection', why:'Protect the wealth your growing operation now attracts.', facility:LAIR_FACILITIES.vault, done:built.has('vault') };
    return { steps, next, readiness: Math.round(steps.filter(s => s.done).length / steps.length * 100) };
  },
};
