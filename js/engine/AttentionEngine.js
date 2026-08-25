// AttentionEngine.js — hero Interest/Suspicion/Knowledge model (bible 19, 20, Milestone E)
//
// Interest is not knowledge (bible 20.3): a hero can care a great deal
// without knowing where the lair is. Dossiers are seeded lazily into
// LegionState.city.heroDossiers rather than pre-populated for every hero,
// so "on the radar" is a real, inspectable state change. Intelligence
// facilities are what actually reveal dossier fields (bible 19.5) — no
// facility, no reveals, regardless of how interested a hero is.

const AttentionEngine = {
  ensureDossier(heroId) {
    if (!LegionState.city.heroDossiers[heroId]) {
      LegionState.city.heroDossiers[heroId] = {
        interest: 0, suspicion: 0, knowledgeOfLegion: 0, knowledgeOfLair: 0,
        active: false,
        dossierFields: {
          weakness: { value: null, confidence: 0, source: null },
          patrol: { value: null, confidence: 0, source: null },
          identity: { value: null, confidence: 0, source: null },
        },
        encounterHistory: [],
        personalGrievance: 0,
      };
    }
    return LegionState.city.heroDossiers[heroId];
  },

  // Called from MissionEngine._end() — bible 20.2: interest is driven by
  // activity tags matching a hero's actual priorities, not a flat Notoriety
  // threshold.
  applyMissionConsequences(location, objective, completed) {
    const tags = objective.activityTags || [];
    if (!tags.length) return;
    for (const hero of Object.values(HEROES_V2)) {
      const overlap = tags.reduce((sum, t) => sum + (hero.interestProfile[t] || 0), 0) / tags.length;
      if (overlap <= 0) continue;
      const dossier = this.ensureDossier(hero.id);
      const gain = overlap * (completed ? 6 : 3);
      dossier.interest = Math.min(100, dossier.interest + gain);
      dossier.suspicion = Math.min(100, dossier.suspicion + (objective.heatGain || 0) * overlap * 0.3);
      dossier.knowledgeOfLegion = Math.min(100, dossier.knowledgeOfLegion + gain * 0.2);
      if (!dossier.active && dossier.interest >= hero.activationThreshold) {
        dossier.active = true;
        dossier.encounterHistory.push({ type: 'activated', at: Date.now() });
      }
      dossier.encounterHistory.push({ type: 'mission', locationId: location.id, objectiveId: objective.id, completed, at: Date.now() });
    }
  },

  // An active dossier can become a live mission intervention once security
  // broadcasts a serious incident. Patrol geography and the hero's authored
  // interests decide who answers; notoriety alone never summons a random boss.
  missionInterventionCandidate(location,objective){
    if(typeof HeroStrategyEngine!=='undefined')return HeroStrategyEngine.interventionCandidate(location,objective);
    const district=String(location?.district||'').toLowerCase(),tags=objective?.activityTags||[];
    const candidates=[];
    for(const hero of Object.values(HEROES_V2)){
      const dossier=LegionState.city.heroDossiers[hero.id];if(!dossier?.active)continue;
      const overlap=tags.reduce((sum,t)=>sum+(hero.interestProfile[t]||0),0),onPatrol=hero.patrolDistricts.map(d=>d.toLowerCase()).includes(district);
      if(!onPatrol&&dossier.interest<75)continue;
      const score=dossier.interest+overlap*18+(onPatrol?22:0)+dossier.personalGrievance*.25;
      candidates.push({hero,dossier,score});
    }
    candidates.sort((a,b)=>b.score-a.score||a.hero.id.localeCompare(b.hero.id));
    return candidates[0]||null;
  },

  // Called periodically from LivingLairScreen — passive decay/creep and
  // (bible 19.5) intel-room-driven dossier reveals.
  tickPassive() {
    const hasIntelRoom = typeof MinionEngine==='undefined'?LegionState.lair.objects?.some(o=>o.facilityId==='intel_room'):MinionEngine.isOperational('intel_room');
    for (const [heroId, dossier] of Object.entries(LegionState.city.heroDossiers)) {
      dossier.suspicion = Math.max(0, dossier.suspicion - 0.15);
      if (!dossier.active) dossier.interest = Math.max(0, dossier.interest - 0.05);
      if (dossier.suspicion > 70) {
        dossier.knowledgeOfLair = Math.min(100, dossier.knowledgeOfLair + 0.1);
      }
      if (hasIntelRoom && dossier.active) this._revealTick(heroId, dossier);
    }
  },

  _revealTick(heroId, dossier) {
    const hero = HEROES_V2[heroId];
    const order = ['weakness', 'patrol', 'identity'];
    for (const key of order) {
      const f = dossier.dossierFields[key];
      if (f.confidence < 100) {
        f.confidence = Math.min(100, f.confidence + 2);
        f.source = 'Intelligence Room';
        if (f.confidence >= 60 && !f.value) {
          if (key === 'weakness') f.value = hero.weakness;
          if (key === 'patrol') f.value = hero.patrolDistricts.join(', ');
          if (key === 'identity') f.value = hero.secretIdentity || 'No secret identity detected';
        }
        break; // reveal one field at a time, in priority order (bible 19.3 — gradual, not a linear unlock bar)
      }
    }
  },

  // bible 20.4: lying low is a deliberate strategic trade — a direct action
  // with an immediate, visible cost/benefit rather than pure passive decay.
  layLow() {
    let affected = 0;
    for (const dossier of Object.values(LegionState.city.heroDossiers)) {
      if (dossier.suspicion > 0) { dossier.suspicion = Math.max(0, dossier.suspicion - 20); affected++; }
    }
    LegionState.organisation.heat = Math.max(0, LegionState.organisation.heat - 10);
    return affected;
  },
};
