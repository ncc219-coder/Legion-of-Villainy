// CityStrategyEngine.js — the city map as a changing strategy game.
//
// The player may repeat a crime, but cannot repeat the same circumstances.
// Targets deplete, security learns, heroes concentrate and follow-up jobs
// change the shape of the opportunity. District orders offer a second use of
// the map between field operations and can mature into income-producing fronts.

const CityStrategyEngine = {
  _clamp(n,min=0,max=100){ return Math.max(min,Math.min(max,Number(n)||0)); },
  _missionCount(){ return LegionState.missions?.history?.length || 0; },
  _key(locationId,objectiveId){ return `${locationId}:${objectiveId}`; },
  _hash(text){ let h=2166136261; for(const ch of String(text)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);} return h>>>0; },
  _copy(value){ return JSON.parse(JSON.stringify(value)); },

  _blank(){
    return {
      version:1, cycle:this._missionCount(), districts:{}, opportunities:[], resolvedOpportunities:[], ignoredOpportunities:[],
      objectiveUsage:{}, locationUsage:{}, identityMarks:{profit:0,precision:0,spectacle:0,innovation:0,control:0,force:0},
      actionHistory:[], lastSchemeMissionCount:-1, selectedLayer:'opportunities', selectedDistrictId:null, nextOpportunityNo:1,
    };
  },

  ensure(){
    LegionState.city = LegionState.city || { heroDossiers:{} };
    LegionState.city.heroDossiers = LegionState.city.heroDossiers || {};
    const state = LegionState.city.strategy || (LegionState.city.strategy=this._blank());
    const defaults=this._blank();
    for(const [key,value] of Object.entries(defaults)) if(state[key]===undefined) state[key]=Array.isArray(value)?[]:typeof value==='object'?this._copy(value):value;
    state.identityMarks=state.identityMarks||this._copy(defaults.identityMarks);
    for(const axis of Object.keys(CITY_STRATEGY_AXES)) if(state.identityMarks[axis]===undefined) state.identityMarks[axis]=0;
    for(const [id,def] of Object.entries(CITY_DISTRICTS)){
      const existing=state.districts[id]||(state.districts[id]={});
      for(const [key,value] of Object.entries(def.baseline)) if(existing[key]===undefined) existing[key]=value;
      existing.id=id;existing.fronts=existing.fronts||[];existing.history=existing.history||[];existing.activeEffects=existing.activeEffects||[];
    }
    if(!state.opportunities.length&&!state.resolvedOpportunities.length) this._refreshOpportunities(state,true);
    return state;
  },

  districtId(locationOrId){
    const location=typeof locationOrId==='string'?MISSION_LOCATIONS[locationOrId]:locationOrId;
    if(!location)return null;
    if(CITY_TARGET_PROFILES[location.id]?.district)return CITY_TARGET_PROFILES[location.id].district;
    if(location.newspaperOnly){
      const tags=new Set(location.objectives?.flatMap(o=>o.activityTags||[])||[]);
      if(tags.has('broadcast'))return'midtown';
      if(tags.has('occult'))return'old_quarter';
      if(tags.has('tech')||tags.has('medical'))return'university';
      if(tags.has('financial')||tags.has('corporate'))return'financial';
      if(tags.has('government'))return'government';
      return'harbour';
    }
    return String(location.district||'').toLowerCase().replace(/[^a-z0-9]+/g,'_');
  },

  classifyObjective(objective,location=null){
    const tags=new Set([...(objective?.activityTags||[]),objective?.operationType,objective?.rewardType,location?.locationType].filter(Boolean));
    const scores={profit:0,precision:0,spectacle:0,innovation:0,control:0,force:0};
    const add=(axis,n)=>{scores[axis]+=n;};
    const weights={
      financial:{profit:7,control:2},underworld:{profit:5,control:2,force:1},corporate:{profit:3,control:4},
      infiltration:{precision:8,control:2},disguise:{precision:9},data:{precision:5,control:4,innovation:1},evidence:{precision:6,control:3},
      broadcast:{spectacle:7,control:1},spectacle:{spectacle:10,force:2},headline:{spectacle:10},hero:{spectacle:5,force:8},
      tech:{innovation:8},medical:{innovation:7,control:1},occult:{innovation:7,spectacle:2},infrastructure:{innovation:5,control:2,force:2},
      government:{control:6,precision:2,force:1},abduction:{control:8,force:3},recruitment:{control:4},
      crime:{profit:2,force:2},environmental_harm:{force:7,spectacle:2},civilian_harm:{force:8},vehicle:{profit:3,force:3,spectacle:2},
      smash_and_grab:{profit:4,force:4},salvage:{profit:3,innovation:3,force:2},vehicle_theft:{profit:4,spectacle:3,force:2},
      data_theft:{precision:6,control:3},diversion:{spectacle:7,precision:2},hero_trap:{force:8,spectacle:7,control:2},
      cash:{profit:6},research:{innovation:7},intel:{precision:5,control:2},influence:{control:7},notoriety:{spectacle:8},
      heat_reduction:{precision:6,control:2},captive:{control:7,force:2},captive_hero:{force:8,spectacle:6},materials:{innovation:4,profit:2},recruit:{control:4},rescue:{force:3,control:2},
    };
    for(const tag of tags) for(const [axis,n] of Object.entries(weights[tag]||{})) add(axis,n);
    const ranked=Object.entries(scores).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
    if(ranked[0][1]===0)add('force',1);
    const reranked=Object.entries(scores).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
    return {scores,primary:reranked[0][0],secondary:reranked[1][1]>0?reranked[1][0]:null,route:CITY_STRATEGY_AXES[reranked[0][0]].route,tags:[...tags]};
  },

  _catalog(){
    const out=[];
    for(const [locationId,location] of Object.entries(MISSION_LOCATIONS)){
      if(location.newspaperOnly||location.comingSoon)continue;
      for(const objective of location.objectives||[])out.push({locationId,location,objectiveId:objective.id,objective,districtId:this.districtId(location),classification:this.classifyObjective(objective,location)});
    }
    return out;
  },

  _active(state=this.ensure()){ return state.opportunities.filter(o=>o.status==='active'&&o.expiresCycle>=state.cycle); },
  opportunities(){ const state=this.ensure();return this._active(state).sort((a,b)=>(a.expiresCycle-b.expiresCycle)||(b.rewardBonus-a.rewardBonus)||a.title.localeCompare(b.title)); },
  opportunityFor(locationId,objectiveId){ return this.opportunities().find(o=>o.locationId===locationId&&o.objectiveId===objectiveId)||null; },

  _makeOpportunity(state,entry,options={}){
    const copy=CITY_OPPORTUNITY_COPY[entry.classification.primary],profile=CITY_TARGET_PROFILES[entry.locationId]||{};
    const createdCycle=state.cycle,chainStage=options.chainStage||0;
    return {
      id:`cityop_${createdCycle}_${state.nextOpportunityNo++}_${entry.locationId}_${entry.objectiveId}`,
      status:'active',createdCycle,expiresCycle:createdCycle+(options.duration||2+(this._hash(`${entry.locationId}:${entry.objectiveId}:${createdCycle}`)%3)),
      locationId:entry.locationId,objectiveId:entry.objectiveId,districtId:entry.districtId,axis:entry.classification.primary,secondaryAxis:entry.classification.secondary,
      title:options.title||entry.objective.label,whyNow:options.whyNow||`${copy.why} ${profile.hook||''}`,ignoredEffect:profile.ignore||'A rival exploits the opening instead.',
      rewardBonus:options.rewardBonus||1.12,chainStage,source:options.source||'city_intelligence',featured:!!options.featured,
    };
  },

  _refreshOpportunities(state=this.ensure(),initial=false){
    const currentKeys=new Set(this._active(state).map(o=>this._key(o.locationId,o.objectiveId))),catalog=this._catalog();
    const used=state.objectiveUsage||{},identity=this.identity(state),targetCount=12;
    const score=entry=>{
      const key=this._key(entry.locationId,entry.objectiveId),uses=used[key]?.completed||0,axisValue=identity.axes[entry.classification.primary]||0;
      return (uses? -uses*19:24)+axisValue*.22+(this._hash(`${key}:${state.cycle}`)%23)+(initial?this._hash(entry.districtId)%11:0);
    };
    // Every district gets a reason to be visited. Identity affects the extra
    // slots, but never removes strategic diversity from the city.
    for(const districtId of Object.keys(CITY_DISTRICTS)){
      if(this._active(state).some(o=>o.districtId===districtId))continue;
      const candidate=catalog.filter(e=>e.districtId===districtId&&!currentKeys.has(this._key(e.locationId,e.objectiveId))).sort((a,b)=>score(b)-score(a))[0];
      if(candidate){const op=this._makeOpportunity(state,candidate,{featured:true});state.opportunities.push(op);currentKeys.add(this._key(candidate.locationId,candidate.objectiveId));}
    }
    const axes=new Set(this._active(state).map(o=>o.axis));
    for(const axis of Object.keys(CITY_STRATEGY_AXES)){
      if(this._active(state).length>=targetCount||axes.has(axis))continue;
      const candidate=catalog.filter(e=>e.classification.primary===axis&&!currentKeys.has(this._key(e.locationId,e.objectiveId))).sort((a,b)=>score(b)-score(a))[0];
      if(candidate){const op=this._makeOpportunity(state,candidate,{featured:true});state.opportunities.push(op);currentKeys.add(this._key(candidate.locationId,candidate.objectiveId));axes.add(axis);}
    }
    for(const entry of catalog.filter(e=>!currentKeys.has(this._key(e.locationId,e.objectiveId))).sort((a,b)=>score(b)-score(a))){
      if(this._active(state).length>=targetCount)break;
      state.opportunities.push(this._makeOpportunity(state,entry));currentKeys.add(this._key(entry.locationId,entry.objectiveId));
    }
  },

  identity(state=this.ensure()){
    let base={axes:{profit:0,precision:0,spectacle:0,innovation:0,control:0,force:0}};
    if(typeof TeamManagementEngine!=='undefined'&&TeamManagementEngine.organisationIdentity)base=TeamManagementEngine.organisationIdentity();
    const axes={};for(const id of Object.keys(CITY_STRATEGY_AXES))axes[id]=this._clamp((base.axes?.[id]||0)+(state.identityMarks?.[id]||0));
    const ranked=Object.entries(axes).sort((a,b)=>b[1]-a[1]).map(([id,value])=>({...CITY_STRATEGY_AXES[id],value}));
    return {axes,ranked,dominant:ranked[0],secondary:ranked[1]};
  },

  districtSnapshot(districtId){
    const state=this.ensure(),def=CITY_DISTRICTS[districtId],live=this._active(state).filter(o=>o.districtId===districtId),district=state.districts[districtId];
    if(!def||!district)return null;
    return {...district,definition:def,liveOpportunities:live,frontIncome:(district.fronts||[]).reduce((n,f)=>n+(f.income||0),0),controlled:(district.influence||0)>=70};
  },

  objectiveState(locationId,objectiveId){
    const state=this.ensure(),location=MISSION_LOCATIONS[locationId],objective=location?.objectives?.find(o=>o.id===objectiveId);
    if(!location||!objective)return null;
    const classification=this.classifyObjective(objective,location),districtId=this.districtId(location),district=state.districts[districtId],baseline=CITY_DISTRICTS[districtId].baseline;
    const key=this._key(locationId,objectiveId),usage=state.objectiveUsage[key]||{attempts:0,completed:0,failed:0},op=this.opportunityFor(locationId,objectiveId);
    const repeats=usage.completed||0,repeatMult=[1,.82,.66,.54,.46][Math.min(4,repeats)]||.42;
    const districtSignal=classification.primary==='profit'?district.wealth:classification.primary==='innovation'?district.innovation:classification.primary==='control'?district.corruption:classification.primary==='force'?district.fear:classification.primary==='spectacle'?district.heroPressure:100-district.security;
    const districtMult=.94+this._clamp(districtSignal)*.001;
    const rewardMult=this._clamp(repeatMult*(op?.rewardBonus||1)*districtMult,.35,1.35);
    const securityShift=Math.round((district.security-baseline.security)/18),guardDelta=this._clamp(Math.floor(repeats/2)+securityShift,-1,4);
    const openingAlarm=this._clamp(repeats*4+Math.max(0,district.heroPressure-baseline.heroPressure)*.35,0,26);
    const heatMult=1+repeats*.08+Math.max(0,district.heroPressure-baseline.heroPressure)*.006;
    const axis=CITY_STRATEGY_AXES[classification.primary],copy=CITY_OPPORTUNITY_COPY[classification.primary],profile=CITY_TARGET_PROFILES[locationId]||{};
    const status=op?.chainStage?`CHAIN · STAGE ${op.chainStage}`:op?'LIVE LEAD':repeats>=3?'SPECIALISED TARGET':repeats?'HARDENED TARGET':'KNOWN TARGET';
    const statusClass=op?.chainStage?'chain':op?'fresh':repeats?'hardened':'known';
    const changes=this._previewDistrictChanges(classification.primary,true);
    return {locationId,objectiveId,districtId,classification,axis,usage,opportunity:op,status,statusClass,rewardMult,repeatMult,guardDelta,openingAlarm,heatMult,
      whyNow:op?.whyNow||`${profile.hook||copy.why} This is established work rather than a fleeting advantage.`,
      gains:copy.gain,response:copy.response,ignoredEffect:op?.ignoredEffect||profile.ignore,
      changes,expiresIn:op?Math.max(0,op.expiresCycle-state.cycle):null,available:true,
      repeatText:repeats===0?'The Legion has not hit this exact objective before.':repeats===1?'Security has reviewed the first incident. Returns are thinner and guards know the pattern.':repeats===2?'A dedicated countermeasure is now in place. Repeating the target is becoming a criminal specialisation.':`The Legion owns this pattern—but the easy money is gone. Continue to build a system, not another identical score.`,
    };
  },

  _previewDistrictChanges(axis,success=true){
    if(!success)return {security:4,heroPressure:3,rivalPressure:2,influence:-2};
    return {
      profit:{wealth:-4,corruption:3,influence:4,security:2}, precision:{corruption:3,influence:4,security:1,heroPressure:1},
      spectacle:{fear:7,influence:3,heroPressure:6,security:3}, innovation:{innovation:-3,influence:4,security:4,heroPressure:2},
      control:{corruption:6,authority:-4,influence:5,heroPressure:3}, force:{fear:8,influence:5,security:6,heroPressure:5,rivalPressure:-3},
    }[axis];
  },

  missionModifiers(location,objective){
    const s=this.objectiveState(location?.id,objective?.id);
    const base={cashMult:1,researchMult:1,influenceMult:1,materialsMult:1,notorietyMult:1,heatMult:1,guardDelta:0,openingAlarm:0,escapeBonus:0,conditions:[]};
    if(!s)return base;
    for(const key of ['cashMult','researchMult','influenceMult','materialsMult','notorietyMult'])base[key]=s.rewardMult;
    base.heatMult=s.heatMult;base.guardDelta=s.guardDelta;base.openingAlarm=s.openingAlarm;
    base.conditions.push({id:'city_strategy',label:`${s.status} · ${s.axis.label}`,detail:`Payoff ×${s.rewardMult.toFixed(2)}. ${s.repeatText}`});
    if(s.opportunity)base.conditions.push({id:s.opportunity.id,label:`WINDOW: ${s.expiresIn} OPERATION${s.expiresIn===1?'':'S'}`,detail:s.whyNow});
    return base;
  },

  _applyDistrictDelta(district,changes){
    for(const [key,n] of Object.entries(changes||{}))district[key]=this._clamp((district[key]||0)+n);
  },
  _deltaText(changes){
    const labels={wealth:'Wealth',security:'Security',fear:'Fear',corruption:'Corruption',influence:'Legion Influence',heroPressure:'Hero Patrol',rivalPressure:'Rival Claim',innovation:'Innovation',authority:'Authority'};
    return Object.entries(changes||{}).filter(([,n])=>n).map(([key,n])=>`${labels[key]||key} ${n>0?'+':''}${n}`).join(' · ');
  },

  _expireOpenings(state){
    const expired=[];
    for(const op of state.opportunities){
      if(op.status==='active'&&op.expiresCycle<=state.cycle){
        op.status='ignored';op.resolvedCycle=state.cycle;expired.push(op);state.ignoredOpportunities.unshift(op);
        const district=state.districts[op.districtId];if(district)this._applyDistrictDelta(district,{rivalPressure:3,security:1});
      }
    }
    state.ignoredOpportunities=state.ignoredOpportunities.slice(0,30);
    return expired;
  },

  _chainOpportunity(state,sourceEntry,stage){
    const catalog=this._catalog(),activeKeys=new Set(this._active(state).map(o=>this._key(o.locationId,o.objectiveId)));
    const candidates=catalog.filter(e=>e.classification.primary===sourceEntry.classification.primary&&this._key(e.locationId,e.objectiveId)!==this._key(sourceEntry.locationId,sourceEntry.objectiveId)&&!activeKeys.has(this._key(e.locationId,e.objectiveId)));
    if(!candidates.length)return null;
    candidates.sort((a,b)=>(this._hash(`${a.locationId}:${state.cycle}:${stage}`)-this._hash(`${b.locationId}:${state.cycle}:${stage}`)));
    const entry=candidates[0],titles={
      profit:['THE MONEY MOVES','FOLLOW THE LAUNDERING ROUTE','TURN THE SCORE INTO A SYSTEM','THE CITY PAYS TRIBUTE'],
      precision:['THE PATTERN LEAVES A SEAM','ERASE THE INVESTIGATION','THE PERFECT SECOND ENTRY','BECOME THE GHOST STORY'],
      spectacle:['THE CITY DEMANDS AN ENCORE','ANSWER THE HEROES','SEIZE THE NEXT HEADLINE','MAKE IT A REIGN'],
      innovation:['THE PROTOTYPE NEEDS A COMPONENT','ACQUIRE THE MISSING EXPERTISE','FIELD-TEST THE THEORY','BUILD THE IMPOSSIBLE'],
      control:['ONE SECRET NAMES ANOTHER','TURN LEVERAGE INTO ACCESS','COMPROMISE THE SYSTEM','GIVE THE CITY ITS ORDERS'],
      force:['THE WEAKNESS DRAWS A RIVAL','BREAK THE COUNTERMOVE','HOLD THE GROUND','DECLARE THE TERRITORY'],
    };
    const axis=sourceEntry.classification.primary,title=`${titles[axis][Math.min(stage-1,3)]}: ${entry.objective.label}`;
    const op=this._makeOpportunity(state,entry,{title,chainStage:Math.min(stage+1,4),duration:3,rewardBonus:1.18,source:'criminal_chain',featured:true,whyNow:`The last operation changed the pattern. ${CITY_OPPORTUNITY_COPY[axis].why} This is the next link, not a repeat of the same room.`});
    state.opportunities.push(op);return op;
  },

  _settleFrontIncome(state){
    let cash=0;const lines=[];
    for(const [districtId,district] of Object.entries(state.districts))for(const front of district.fronts||[]){
      const amount=Math.round((front.income||180)*(0.75+(district.influence||0)/200));cash+=amount;lines.push({districtId,label:front.label,cash:amount});front.cycles=(front.cycles||0)+1;
    }
    if(cash)LegionState.organisation.cash+=cash;
    return {cash,lines};
  },

  recordMission(record,summary,location,objective){
    const state=this.ensure(),districtId=this.districtId(location),district=state.districts[districtId],classification=this.classifyObjective(objective,location),key=this._key(location.id,objective.id);
    state.cycle=this._missionCount();
    const usage=state.objectiveUsage[key]||(state.objectiveUsage[key]={attempts:0,completed:0,failed:0,lastCycle:-1});
    usage.attempts++;if(record.completed)usage.completed++;else usage.failed++;usage.lastCycle=state.cycle;
    const locationUsage=state.locationUsage[location.id]||(state.locationUsage[location.id]={attempts:0,completed:0});locationUsage.attempts++;if(record.completed)locationUsage.completed++;
    const matching=state.opportunities.find(o=>o.status==='active'&&o.locationId===location.id&&o.objectiveId===objective.id);
    if(matching){matching.status=record.completed?'resolved':'failed';matching.resolvedCycle=state.cycle;state.resolvedOpportunities.unshift(matching);}
    state.resolvedOpportunities=state.resolvedOpportunities.slice(0,40);
    const changes=this._previewDistrictChanges(classification.primary,record.completed);this._applyDistrictDelta(district,changes);
    district.history.unshift({cycle:state.cycle,locationId:location.id,objectiveId:objective.id,completed:record.completed,axis:classification.primary,changes});district.history=district.history.slice(0,12);
    state.identityMarks[classification.primary]=this._clamp((state.identityMarks[classification.primary]||0)+(record.completed?3:1));if(record.completed&&classification.secondary)state.identityMarks[classification.secondary]=this._clamp((state.identityMarks[classification.secondary]||0)+1);
    const expired=this._expireOpenings(state),frontIncome=this._settleFrontIncome(state);
    const sourceEntry={locationId:location.id,location,objectiveId:objective.id,objective,districtId,classification};
    const followup=record.completed?this._chainOpportunity(state,sourceEntry,usage.completed):null;
    this._refreshOpportunities(state);
    const axis=CITY_STRATEGY_AXES[classification.primary],outcome={
      districtId,districtLabel:CITY_DISTRICTS[districtId].label,axis:classification.primary,axisLabel:axis.label,route:axis.route,
      changes,changesText:this._deltaText(changes),repeatCount:usage.completed,followup,expired:expired.map(o=>({title:o.title,districtId:o.districtId,effect:o.ignoredEffect})),frontIncome,
      narrative:record.completed?`${location.name} shifts toward the Legion. The operation strengthens the ${axis.route.toLowerCase()} path: ${this._deltaText(changes)}.`:`The failed operation teaches local opposition more than it frightens them: ${this._deltaText(changes)}.`,
    };
    record.cityAxis=classification.primary;record.cityDistrictId=districtId;record.cityChanges=changes;record.strategicOutcome=record.strategicOutcome||outcome.narrative;
    summary.cityStrategy=outcome;summary.strategicOutcome=summary.strategicOutcome||outcome.narrative;
    if(frontIncome.cash)summary.rewards.frontIncome=frontIncome.cash;
    if(typeof PortMercySave!=='undefined')PortMercySave.save();
    return outcome;
  },

  _costText(cost={}){return Object.entries(cost).filter(([,n])=>n).map(([id,n])=>id==='cash'?`£${Number(n).toLocaleString()}`:`${n} ${id.toUpperCase()}`).join(' + ')||'FREE';},
  _canPay(cost={}){return Object.entries(cost).every(([id,n])=>id==='cash'?LegionState.organisation.cash>=n:(typeof FacilityManager!=='undefined'?FacilityManager.resource(id):LegionState.management?.resources?.[id]||0)>=n);},
  _pay(cost={}){if(!this._canPay(cost))return false;for(const[id,n]of Object.entries(cost)){if(id==='cash')LegionState.organisation.cash-=n;else if(typeof FacilityManager!=='undefined')FacilityManager.addResource(id,-n);else LegionState.management.resources[id]-=n;}return true;},

  districtSchemes(districtId){
    const state=this.ensure(),district=state.districts[districtId],def=CITY_DISTRICTS[districtId];if(!district||!def)return[];
    const front={id:'establish_front',label:'Establish a Permanent Front',axis:'profit',cost:{cash:1200,materials:6},requires:{districtInfluence:35,organisationInfluence:10},front:true,desc:'Convert temporary fear and contacts into an operation that pays after every mission.',outcome:'Creates £180+ passive income per operation. The front remains vulnerable to rival pressure.'};
    return [...def.schemes,front].map(s=>({...s,availability:this.schemeAvailability(districtId,s)}));
  },

  schemeAvailability(districtId,scheme){
    const state=this.ensure(),district=state.districts[districtId],reasons=[];
    if(state.lastSchemeMissionCount===this._missionCount())reasons.push('One district order has already been issued this operation cycle');
    if(scheme.front&&(district.fronts||[]).length)reasons.push('A permanent front already operates here');
    const req=scheme.requires||{};
    if(req.districtInfluence&&district.influence<req.districtInfluence)reasons.push(`Requires ${req.districtInfluence} district Influence (${Math.round(district.influence)})`);
    if(req.organisationInfluence&&LegionState.organisation.influence<req.organisationInfluence)reasons.push(`Requires ${req.organisationInfluence} organisation Influence (${Math.round(LegionState.organisation.influence)})`);
    if(!this._canPay(scheme.cost))reasons.push(`Requires ${this._costText(scheme.cost)}`);
    return {available:!reasons.length,reasons,costText:this._costText(scheme.cost)};
  },

  executeScheme(districtId,schemeId){
    const state=this.ensure(),scheme=this.districtSchemes(districtId).find(s=>s.id===schemeId),district=state.districts[districtId];
    if(!scheme)return{error:'Unknown district order.'};
    const check=this.schemeAvailability(districtId,scheme);if(!check.available)return{error:check.reasons.join(' · ')};
    if(!this._pay(scheme.cost))return{error:'The required resources are no longer available.'};
    this._applyDistrictDelta(district,scheme.effects||{});
    for(const[id,n]of Object.entries(scheme.resources||{}))if(typeof FacilityManager!=='undefined')FacilityManager.addResource(id,n);else LegionState.management.resources[id]=(LegionState.management.resources[id]||0)+n;
    if(scheme.heat)LegionState.organisation.heat=this._clamp(LegionState.organisation.heat+scheme.heat);
    if(scheme.front)district.fronts.push({id:`front_${districtId}`,label:`${CITY_DISTRICTS[districtId].label} FRONT`,income:180,createdCycle:state.cycle,cycles:0});
    state.identityMarks[scheme.axis]=this._clamp((state.identityMarks[scheme.axis]||0)+4);
    state.lastSchemeMissionCount=this._missionCount();
    const record={id:`scheme_${Date.now()}`,cycle:state.cycle,districtId,schemeId,label:scheme.label,axis:scheme.axis,outcome:scheme.outcome};state.actionHistory.unshift(record);state.actionHistory=state.actionHistory.slice(0,30);
    district.history.unshift({cycle:state.cycle,schemeId,label:scheme.label,axis:scheme.axis,changes:scheme.effects||{}});
    if(typeof PortMercySave!=='undefined')PortMercySave.save();
    return{success:true,record,scheme,district:this.districtSnapshot(districtId)};
  },

  layerMetric(districtId,layer){
    const s=this.districtSnapshot(districtId);if(!s)return{value:0,label:'—',tone:'quiet'};
    if(layer==='opportunities')return{value:s.liveOpportunities.length,label:`${s.liveOpportunities.length} LEAD${s.liveOpportunities.length===1?'':'S'}`,tone:s.liveOpportunities.length?'hot':'quiet'};
    if(layer==='security')return{value:s.security,label:`${Math.round(s.security)} SECURITY`,tone:s.security>=65?'danger':s.security>=40?'warn':'good'};
    if(layer==='heroes')return{value:s.heroPressure,label:`${Math.round(s.heroPressure)} PATROL`,tone:s.heroPressure>=55?'danger':s.heroPressure>=30?'warn':'good'};
    if(layer==='rivals')return{value:s.rivalPressure,label:`${Math.round(s.rivalPressure)} RIVAL`,tone:s.rivalPressure>=50?'danger':s.rivalPressure>=25?'warn':'good'};
    if(layer==='influence')return{value:s.influence,label:`${Math.round(s.influence)} INFLUENCE`,tone:s.influence>=70?'hot':s.influence>=35?'good':'quiet'};
    const aligned=s.liveOpportunities.filter(o=>{const loc=MISSION_LOCATIONS[o.locationId],obj=loc?.objectives.find(x=>x.id===o.objectiveId);return obj&&typeof NarrativeEngine!=='undefined'&&NarrativeEngine.missionRelevance(obj).tier!=='supporting';}).length;
    return{value:aligned,label:`${aligned} PLAN LINK${aligned===1?'':'S'}`,tone:aligned?'hot':'quiet'};
  },
};
