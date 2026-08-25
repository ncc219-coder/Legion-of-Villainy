// CityResponseEngine.js — the strategic beat between an operation and the lair.
// Missions change Port Mercy. Heroes open cases, rival syndicates test the
// Legion, and the player answers before the next Clarion is printed.

const CityResponseEngine = {
  ensure() {
    const narrative = NarrativeEngine.ensureState();
    const defaults = { cycleNo:0, lastProcessedMissionCount:0, pending:null, history:[], activeEffects:[] };
    const state = narrative.cityResponse || (narrative.cityResponse = { ...defaults });
    for (const [key,value] of Object.entries(defaults)) if (state[key] === undefined) state[key] = Array.isArray(value) ? [] : value;
    if (!LegionState.rivals) LegionState.rivals = { factions:[] };
    if (!LegionState.rivals.factions?.length && typeof RIVAL_FACTIONS !== 'undefined') {
      LegionState.rivals.factions = Object.keys(RIVAL_FACTIONS).map(id => ({ id, relationship:0, treaties:[], grudges:[] }));
    }
    this._expireEffects();
    return state;
  },

  _clamp(value, min=0, max=100) { return Math.max(min, Math.min(max, value)); },
  _missionCount() { return LegionState.missions?.history?.length || 0; },
  _costText(cost={}) {
    const labels = { cash:'CASH', intel:'INTEL', research:'RESEARCH', materials:'MATERIALS' };
    const parts = Object.entries(cost).filter(([,n]) => n > 0).map(([id,n]) => id === 'cash' ? `£${n.toLocaleString()}` : `${n} ${labels[id] || id.toUpperCase()}`);
    return parts.join(' + ') || 'FREE';
  },
  _canPay(cost={}) {
    return Object.entries(cost).every(([id,n]) => id === 'cash' ? LegionState.organisation.cash >= n : FacilityManager.resource(id) >= n);
  },
  _pay(cost={}) {
    if (!this._canPay(cost)) return false;
    for (const [id,n] of Object.entries(cost)) {
      if (id === 'cash') LegionState.organisation.cash -= n;
      else FacilityManager.addResource(id, -n);
    }
    return true;
  },

  _leadHero() {
    if(typeof HeroStrategyEngine!=='undefined'){
      const lead=HeroStrategyEngine.leadThreat();return lead?[lead.hero.id,lead.dossier]:null;
    }
    const pairs = Object.entries(LegionState.city?.heroDossiers || {}).filter(([id]) => HEROES_V2[id]);
    if (!pairs.length) return null;
    pairs.sort((a,b) => {
      const score = d => (d.interest || 0) + (d.suspicion || 0) * .55 + (d.knowledgeOfLair || 0) * .8 + (d.active ? 12 : 0);
      return score(b[1]) - score(a[1]);
    });
    return pairs[0];
  },

  _heroMove() {
    const pair = this._leadHero();
    if (!pair) return null;
    const [heroId,dossier] = pair, hero = HEROES_V2[heroId];
    const captive = !!dossier.captured || (LegionState.lair?.captives || []).some(c => c.type === 'hero' && c.refId === heroId);
    let type = 'case', kicker = 'A HERO OPENS A CASE', headline = `${hero.heroName} begins connecting the Legion's crimes.`, detail = `${hero.heroName} is comparing witnesses, patrol reports and the physical evidence left behind. This is interest becoming an investigation.`;
    if (captive) {
      type = 'rescue'; kicker = 'THE CANVAS ANSWERS'; headline = `The city searches for ${hero.heroName}.`; detail = `Missed patrols have become a public crisis. Hero allies and police are tracing every rumour that could lead to the holding cells.`;
    } else if ((dossier.knowledgeOfLair || 0) >= 50) {
      type = 'trace'; kicker = 'YOUR LAIR IS IN THE FRAME'; headline = `${hero.heroName} has a line on the headquarters.`; detail = `Patterns in supply traffic and witness accounts now point toward the Legion's base. A raid is no longer an abstract danger.`;
    } else if ((dossier.suspicion || 0) >= 35 || LegionState.organisation.heat >= 45) {
      type = 'crackdown'; kicker = 'TASKFORCE MOBILISED'; headline = `${hero.heroName} pushes for a coordinated crackdown.`; detail = `Roadblocks, warrants and faster security response are being assembled around the Legion's known methods.`;
    }
    if(!captive&&typeof HeroStrategyEngine!=='undefined'&&dossier.case?.nextMove){
      const move=dossier.case.nextMove,map={crackdown:'crackdown',intervene:'crackdown',trace:'trace',siege:'trace',rescue:'rescue'};type=map[move.kind]||'case';kicker=move.kicker||kicker;headline=move.headline||headline;detail=move.detail||detail;
    }
    const copy = {
      case:{ counter:['PLANT A FALSE TRAIL','Feed the investigation a convincing alternate suspect. Interest, suspicion and Heat fall.'], fortify:['PREPARE SAFE ROUTES','Rehearse escape corridors and harden the lair before the case matures.'], defy:['LEAVE A CALLING CARD','Turn the investigation into publicity. Gain Notoriety and Threat, but provoke a taskforce.'] },
      crackdown:{ counter:['BURN THE WARRANTS','Compromise the paperwork and erase the strongest links. Suspicion and Heat fall.'], fortify:['LOCK DOWN THE LAIR','Spend on layered access control and prepared firing positions.'], defy:['DARE THEM TO TRY','Publicly challenge the taskforce. Gain Notoriety and Threat, but operations face tighter security.'] },
      trace:{ counter:['ERASE THE SIGNATURE','Move stores, corrupt cameras and destroy the supply-chain trail.'], fortify:['PREPARE THE KILL ZONES','Accept that they may come and make the lair ready for them.'], defy:['SEND THEM THE ADDRESS','Make the hunt part of your legend. The hero learns more and pressure rises.'] },
      rescue:{ counter:['MOVE THE PRISONER','Shift routines, seed false sightings and reduce escape chatter.'], fortify:['FORTIFY CONTAINMENT','Prepare holding rooms and defenders for an attempted rescue.'], defy:['BROADCAST THE CAPTIVE','Turn the missing hero into a threat against the entire Canvas.'] },
    }[type];
    const counterCost = type === 'case' ? {intel:4} : type === 'crackdown' ? {intel:6} : {intel:7,materials:4};
    return {
      kind:'hero', type, heroId, heroName:hero.heroName, portrait:hero.portrait, colorHex:hero.colorHex,
      kicker, headline, detail, resolved:false,
      metrics:{ interest:Math.round(dossier.interest || 0), suspicion:Math.round(dossier.suspicion || 0), lairKnowledge:Math.round(dossier.knowledgeOfLair || 0), evidence:Math.round(dossier.case?.evidence||0), stage:dossier.case?.stage||'unaware', districtId:dossier.currentDistrictId||null },
      options:[
        { id:'counter', label:copy.counter[0], detail:copy.counter[1], cost:counterCost, costText:this._costText(counterCost) },
        { id:'fortify', label:copy.fortify[0], detail:copy.fortify[1], cost:{materials:8}, costText:'8 MATERIALS' },
        { id:'defy', label:copy.defy[0], detail:copy.defy[1], cost:{}, costText:'FREE · CREATES PRESSURE' },
      ],
    };
  },

  _rivalMove(cycleNo) {
    if (cycleNo % 2 !== 0) return null;
    const factions = LegionState.rivals?.factions || [];
    if (!factions.length) return null;
    const factionState = factions[(cycleNo / 2 - 1) % factions.length], faction = RIVAL_FACTIONS[factionState.id];
    if (!faction) return null;
    const relationship = factionState.relationship || 0;
    const mode = relationship >= 20 ? 'proposal' : relationship <= -10 ? 'sabotage' : 'test';
    const copy = mode === 'proposal' ? {
      kicker:'AN OFFER FROM THE UNDERWORLD', headline:`${faction.leaderName} proposes a shared route.`, detail:`The ${faction.name} offers access to its network—but every favour establishes who owes whom.`,
      settle:'BACK THE ROUTE', trade:'TRADE INTELLIGENCE', rebuff:'DECLINE, POLITELY',
    } : mode === 'sabotage' ? {
      kicker:'A RIVAL MAKES A MOVE', headline:`${faction.name} interference hits Legion business.`, detail:`This is deniable sabotage: enough to cost you, not enough to justify open war unless you choose it.`,
      settle:'PAY FOR A TRUCE', trade:'COUNTER-SABOTAGE', rebuff:'ABSORB IT AND THREATEN WAR',
    } : {
      kicker:'THE UNDERWORLD TESTS YOU', headline:`${faction.leaderName} demands proof of standing.`, detail:`The ${faction.name} wants to know whether the new Legion is a customer, a partner or prey.`,
      settle:'PAY THE COURTESY', trade:'EXCHANGE USEFUL SECRETS', rebuff:'REBUFF THE DEMAND',
    };
    return {
      kind:'rival', mode, factionId:faction.id, factionName:faction.name, leaderName:faction.leaderName, colorHex:faction.colorHex,
      kicker:copy.kicker, headline:copy.headline, detail:copy.detail, relationship, resolved:false,
      options:[
        { id:'settle', label:copy.settle, detail:'Relationship +8 and Influence +1. Keeps the peace without granting operational access.', cost:{cash:mode === 'sabotage' ? 700 : 600}, costText:mode === 'sabotage' ? '£700' : '£600' },
        { id:'exchange', label:copy.trade, detail:'Spend 3 Intel, gain 8 Materials and open profitable underworld routes for two operations.', cost:{intel:3}, costText:'3 INTEL' },
        { id:'rebuff', label:copy.rebuff, detail:mode === 'sabotage' ? 'Gain Infamy, but lose cash and expose the lair to further interference.' : 'Gain Infamy, but the faction relationship falls.', cost:{}, costText:'FREE · RELATIONSHIP FALLS' },
      ],
    };
  },

  afterMission(summary={}) {
    const state = this.ensure(), missionCount = this._missionCount();
    if (state.pending?.missionCount === missionCount) return state.pending;
    if (!missionCount || state.lastProcessedMissionCount >= missionCount) return null;
    const record = LegionState.missions.history[missionCount - 1] || {}, location = MISSION_LOCATIONS[record.locationId];
    state.cycleNo += 1;
    const report = {
      id:`city_response_${missionCount}`, cycleNo:state.cycleNo, missionCount, createdAt:Date.now(), resolved:false,
      mission:{
        completed:summary.completed ?? record.completed,
        locationName:summary.locationName || location?.name || 'an unidentified target',
        objectiveLabel:summary.objectiveLabel || 'the operation',
        strategicOutcome:summary.strategicOutcome || record.strategicOutcome || 'The city is still assessing what the Legion changed.',
        district:summary.cityStrategy||null,
      },
      heroMove:this._heroMove(), rivalMove:this._rivalMove(state.cycleNo),
      plan:{ title:NarrativeEngine.snapshot().plan.title, chapter:NarrativeEngine.snapshot().chapter.title, ready:NarrativeEngine.snapshot().ready, percent:NarrativeEngine.snapshot().percent },
    };
    state.pending = report;
    state.lastProcessedMissionCount = missionCount;
    if (typeof PortMercySave !== 'undefined') PortMercySave.save();
    return report;
  },

  _addEffect(effect) {
    const state = this.ensure(), count = this._missionCount(), existing = state.activeEffects.find(e => e.id === effect.id && e.status !== 'expired');
    const next = { status:'active', createdMissionCount:count, expiresMissionCount:count + (effect.duration || 1), ...effect };
    if (existing) Object.assign(existing, next, { expiresMissionCount:Math.max(existing.expiresMissionCount, next.expiresMissionCount) });
    else state.activeEffects.push(next);
  },
  _addFollowup(headline, body) {
    const n = LegionState.newspaper || (LegionState.newspaper = NewspaperEngine._blank());
    n.pendingFollowups = n.pendingFollowups || [];
    n.pendingFollowups.push({ headline, body });
  },

  _resolveHero(move, option) {
    const dossier = AttentionEngine.ensureDossier(move.heroId);
    if (option.id === 'counter') {
      dossier.interest = this._clamp((dossier.interest || 0) - 4);
      dossier.suspicion = this._clamp((dossier.suspicion || 0) - 11);
      dossier.knowledgeOfLair = this._clamp((dossier.knowledgeOfLair || 0) - (move.type === 'trace' ? 14 : 8));
      if(dossier.case)dossier.case.evidence=this._clamp((dossier.case.evidence||0)-(move.type==='case'?14:9));
      LegionState.organisation.heat = this._clamp(LegionState.organisation.heat - 6);
      this._addEffect({ id:`false_trail_${move.heroId}`, label:'FALSE TRAIL IN PLACE', detail:`${move.heroName}'s investigation is misdirected; the next operation begins against thinner security.`, duration:1, guardDelta:-1 });
      return `${move.heroName}'s best lead now points away from the Legion. Heat −6; suspicion and lair knowledge reduced.`;
    }
    if (option.id === 'fortify') {
      if (move.type === 'rescue') for (const captive of LegionState.lair.captives || []) captive.escapeRisk = Math.max(2, (captive.escapeRisk || 10) - 4);
      this._addEffect({ id:'prepared_lair_defence', label:'PREPARED LAIR DEFENCE', detail:'Raid risk is reduced and resident defenders fight from rehearsed positions.', duration:2, raidRiskMult:.58, lairDefenseMult:1.15 });
      return 'Containment routes, alarms and defensive positions are prepared for the next two operations.';
    }
    LegionState.organisation.notoriety = this._clamp(LegionState.organisation.notoriety + 6);
    LegionState.organisation.threat = this._clamp(LegionState.organisation.threat + 4);
    LegionState.organisation.heat = this._clamp(LegionState.organisation.heat + 5);
    dossier.interest = this._clamp((dossier.interest || 0) + 8);
    dossier.suspicion = this._clamp((dossier.suspicion || 0) + 5);
    if(dossier.relationship){dossier.relationship.grievance=this._clamp((dossier.relationship.grievance||0)+7);dossier.relationship.obsession=this._clamp((dossier.relationship.obsession||0)+4);}
    if (move.type === 'trace') dossier.knowledgeOfLair = this._clamp((dossier.knowledgeOfLair || 0) + 8);
    this._addEffect({ id:`hero_taskforce_${move.heroId}`, label:`${move.heroName.toUpperCase()} TASKFORCE`, detail:'Security is reinforced and new operations generate more Heat.', duration:2, guardDelta:1, heatMult:1.12, raidRiskMult:1.12 });
    return `The challenge becomes front-page news. Notoriety +6 and Threat +4; ${move.heroName} escalates for two operations.`;
  },

  _resolveRival(move, option) {
    const faction = RivalEngine.get(move.factionId);
    if (!faction) return 'The rival channel went silent.';
    if (option.id === 'settle') {
      faction.relationship = this._clamp((faction.relationship || 0) + 8, -100, 100);
      LegionState.organisation.influence = this._clamp(LegionState.organisation.influence + 1);
      return `${move.leaderName} accepts the arrangement. ${move.factionName} relationship +8; Influence +1.`;
    }
    if (option.id === 'exchange') {
      FacilityManager.addResource('materials', 8);
      faction.relationship = this._clamp((faction.relationship || 0) + 4, -100, 100);
      this._addEffect({ id:`rival_routes_${move.factionId}`, label:`${move.factionName.toUpperCase()} ROUTES`, detail:'Shared fences improve cash returns and extraction odds.', duration:2, cashMult:1.12, escapeBonus:.08 });
      return `The exchange yields 8 Materials and access to profitable routes for two operations. Relationship +4.`;
    }
    faction.relationship = this._clamp((faction.relationship || 0) - 5, -100, 100);
    LegionState.organisation.infamy = this._clamp(LegionState.organisation.infamy + 2);
    if (move.mode === 'sabotage') {
      const loss = Math.min(450, LegionState.organisation.cash);
      LegionState.organisation.cash -= loss;
      LegionState.lair.exposure = this._clamp((LegionState.lair.exposure || 0) + 5);
      this._addEffect({ id:`rival_interference_${move.factionId}`, label:`${move.factionName.toUpperCase()} INTERFERENCE`, detail:'Compromised routes increase opening alarm and lair exposure.', duration:2, openingAlarm:6, raidRiskMult:1.15 });
      return `The Legion loses £${loss.toLocaleString()} to sabotage but gains 2 Infamy for refusing to bend. Lair Exposure +5.`;
    }
    return `The refusal circulates through the underworld. Infamy +2; ${move.factionName} relationship −5.`;
  },

  resolveMove(reportId, kind, optionId) {
    const state = this.ensure(), report = state.pending;
    if (!report || report.id !== reportId) return { error:'That city response is no longer current.' };
    const move = kind === 'hero' ? report.heroMove : kind === 'rival' ? report.rivalMove : null;
    if (!move) return { error:'No such response is required.' };
    if (move.resolved) return { error:'Orders have already been issued.' };
    const option = move.options.find(o => o.id === optionId);
    if (!option) return { error:'Unknown response order.' };
    if (!this._pay(option.cost)) return { error:`Insufficient resources: ${option.costText}.` };
    const result = kind === 'hero' ? this._resolveHero(move, option) : this._resolveRival(move, option);
    move.resolved = true;
    move.resolution = { optionId, label:option.label, result, at:Date.now() };
    this._addFollowup(kind === 'hero' ? `LEGION ANSWERS ${move.heroName.toUpperCase()}` : `UNDERWORLD: ${move.factionName.toUpperCase()} ANSWERED`, result);
    if (typeof PortMercySave !== 'undefined') PortMercySave.save();
    return { success:true, resolution:move.resolution };
  },

  canComplete(report) { return !!report && (!report.heroMove || report.heroMove.resolved) && (!report.rivalMove || report.rivalMove.resolved); },
  complete(reportId) {
    const state = this.ensure(), report = state.pending;
    if (!report || report.id !== reportId) return { error:'No current response report.' };
    if (!this.canComplete(report)) return { error:'Issue orders for every active response first.' };
    report.resolved = true;
    report.resolvedAt = Date.now();
    state.history.unshift(report);
    state.history = state.history.slice(0, 20);
    state.pending = null;
    if (typeof PortMercySave !== 'undefined') PortMercySave.save();
    return { success:true, report };
  },

  _expireEffects() {
    const state = NarrativeEngine.ensureState().cityResponse;
    if (!state?.activeEffects) return;
    const count = this._missionCount();
    for (const effect of state.activeEffects) if (effect.status !== 'expired' && count >= effect.expiresMissionCount) effect.status = 'expired';
  },
  activeEffects() { const state = this.ensure(); return state.activeEffects.filter(e => e.status !== 'expired'); },
  missionModifiers(location, objective) {
    const base = { cashMult:1, researchMult:1, influenceMult:1, materialsMult:1, notorietyMult:1, heatMult:1, guardDelta:0, openingAlarm:0, escapeBonus:0, conditions:[] };
    const tags = new Set([...(objective?.activityTags || []), location?.locationType, location?.district?.toLowerCase()]);
    for (const effect of this.activeEffects()) {
      if (effect.tags?.length && !effect.tags.some(t => tags.has(t))) continue;
      for (const key of ['cashMult','researchMult','influenceMult','materialsMult','notorietyMult','heatMult']) base[key] *= effect[key] || 1;
      for (const key of ['guardDelta','openingAlarm','escapeBonus']) base[key] += effect[key] || 0;
      base.conditions.push({ id:effect.id, label:effect.label, detail:effect.detail });
    }
    return base;
  },
  raidRiskMultiplier() { return this.activeEffects().reduce((n,e) => n * (e.raidRiskMult || 1), 1); },
  lairDefenseMultiplier() { return this.activeEffects().reduce((n,e) => n * (e.lairDefenseMult || 1), 1); },
  strategicPressure() {
    const pair = this._leadHero(), hero = pair ? HEROES_V2[pair[0]] : null, dossier = pair?.[1];
    const rival = (LegionState.rivals?.factions || []).slice().sort((a,b) => (a.relationship || 0) - (b.relationship || 0))[0];
    return {
      hero:hero ? { name:hero.heroName, pressure:Math.round((dossier.interest || 0) + (dossier.suspicion || 0) * .5), lairKnowledge:Math.round(dossier.knowledgeOfLair || 0) } : null,
      rival:rival ? { name:RIVAL_FACTIONS[rival.id]?.name || rival.id, relationship:Math.round(rival.relationship || 0) } : null,
      effects:this.activeEffects(),
    };
  },
};
