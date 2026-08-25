// HeroStrategyEngine.js — persistent heroic careers, cases and counterplay.
// Heroes are rival protagonists: they patrol somewhere specific, pursue a
// readable plan, remember encounters and depend on a small relationship web.

const HeroStrategyEngine = {
  _clamp(n,min=0,max=100){return Math.max(min,Math.min(max,Number(n)||0));},
  _missionCount(){return LegionState.missions?.history?.length||0;},
  _copy(value){return JSON.parse(JSON.stringify(value));},
  _hash(text){let h=2166136261;for(const ch of String(text)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;},
  _deep(heroId){return typeof HERO_DEEP_PROFILES!=='undefined'?HERO_DEEP_PROFILES[heroId]||null:null;},
  normalizeDistrict(id){const v=String(id||'').toLowerCase().replace(/[^a-z0-9]+/g,'_');return v==='oldquarter'?'old_quarter':v==='industrial'?'riverside':v;},
  districtLabel(id){return typeof CITY_DISTRICTS!=='undefined'&&CITY_DISTRICTS[id]?CITY_DISTRICTS[id].label:String(id||'UNKNOWN').replace(/_/g,' ').toUpperCase();},

  _blankState(){return{version:1,lastProcessedMissionCount:0,lastCounterMissionCount:-1,history:[],patrolCycle:0};},
  ensure(){
    LegionState.city=LegionState.city||{heroDossiers:{}};LegionState.city.heroDossiers=LegionState.city.heroDossiers||{};
    const state=LegionState.city.heroStrategy||(LegionState.city.heroStrategy=this._blankState()),defaults=this._blankState();
    for(const[key,value]of Object.entries(defaults))if(state[key]===undefined)state[key]=Array.isArray(value)?[]:value;
    for(const hero of Object.values(HEROES_V2))this.ensureHero(hero.id);
    return state;
  },

  ensureHero(heroId){
    const hero=HEROES_V2[heroId],profile=HERO_STRATEGY_PROFILES[heroId],deep=this._deep(heroId);if(!hero||!profile)return null;
    const dossier=AttentionEngine.ensureDossier(heroId),first=this.normalizeDistrict(profile.protectedDistricts[0]||hero.patrolDistricts?.[0]);
    const defaults={
      status:'unaware',currentDistrictId:first,previousDistrictId:null,publicSupport:heroId==='apex'?86:heroId==='righteous'||heroId==='solara'?74:52,confidence:62,fatigue:0,recoveryCycles:0,
      case:{stage:'unaware',evidence:0,focusTags:[],targetDistrictId:first,openedCycle:0,turnsAtStage:0,currentMethod:profile.methods[0],nextMove:null},
      career:{wins:0,losses:0,interventions:0,raids:0,legionMembersCaptured:0,civiliansSaved:0},
      relationship:{respect:0,grievance:dossier.personalGrievance||0,obsession:0,fear:0},
      network:{partners:[...profile.partners],rivals:[...profile.rivals],mentor:profile.mentor||null,mentorOf:[...(profile.mentorOf||[])]},
      story:{chapterIndex:0,branch:'duty',pendingBeat:null,completedBeats:[],decisions:[],currentTitle:deep?.beats?.[0]?.label||'THE RIVALRY BEGINS',lastAdvancedCycle:-1},
      teamHistory:{teamUps:0,disagreements:0,rescuesLed:0},
      counters:{falseTrailUntil:-1,preparedWeaknessUntil:-1,preparedWeaknessUsed:false,decoyUntil:-1,decoyDistrictId:null,smearUntil:-1},
      recentEvents:[],captured:!!dossier.captured,converted:false,
    };
    for(const[key,value]of Object.entries(defaults))if(dossier[key]===undefined)dossier[key]=typeof value==='object'?this._copy(value):value;
    dossier.case=dossier.case||this._copy(defaults.case);for(const[key,value]of Object.entries(defaults.case))if(dossier.case[key]===undefined)dossier.case[key]=typeof value==='object'?this._copy(value):value;
    dossier.career=dossier.career||this._copy(defaults.career);for(const[key,value]of Object.entries(defaults.career))if(dossier.career[key]===undefined)dossier.career[key]=value;
    dossier.relationship=dossier.relationship||this._copy(defaults.relationship);for(const[key,value]of Object.entries(defaults.relationship))if(dossier.relationship[key]===undefined)dossier.relationship[key]=value;
    dossier.network=dossier.network||this._copy(defaults.network);dossier.counters=dossier.counters||this._copy(defaults.counters);dossier.recentEvents=dossier.recentEvents||[];
    dossier.story=dossier.story||this._copy(defaults.story);for(const[key,value]of Object.entries(defaults.story))if(dossier.story[key]===undefined)dossier.story[key]=typeof value==='object'?this._copy(value):value;
    dossier.teamHistory=dossier.teamHistory||this._copy(defaults.teamHistory);for(const[key,value]of Object.entries(defaults.teamHistory))if(dossier.teamHistory[key]===undefined)dossier.teamHistory[key]=value;
    dossier.dossierFields=dossier.dossierFields||{};
    for(const key of ['weakness','patrol','identity','agenda','method','network','nextMove'])if(!dossier.dossierFields[key])dossier.dossierFields[key]={value:null,confidence:0,source:null};
    if(dossier.captured)dossier.status='captive';
    return dossier;
  },

  _stageFor(dossier){
    if(dossier.captured)return dossier.case.stage;
    if((dossier.knowledgeOfLair||0)>=78)return'siege';
    if((dossier.knowledgeOfLair||0)>=52)return'lair_trace';
    const score=dossier.case.evidence||0;
    return Object.values(HERO_CASE_STAGES).sort((a,b)=>b.threshold-a.threshold).find(s=>score>=s.threshold)?.id||'unaware';
  },
  stage(heroId){const d=this.ensureHero(heroId);return HERO_CASE_STAGES[d?.case.stage]||HERO_CASE_STAGES.unaware;},
  threatScore(heroId){const d=this.ensureHero(heroId);if(!d||d.converted)return 0;const unavailable=d.captured?-.8:d.status==='recovering'?-.35:1;return Math.max(0,((d.interest||0)*.55+(d.case.evidence||0)*.9+(d.knowledgeOfLair||0)*.75+(d.relationship.obsession||0)*.35+(d.active?10:0))*unavailable);},
  leadThreat(){this.ensure();return Object.keys(HEROES_V2).map(id=>({hero:HEROES_V2[id],dossier:this.ensureHero(id),score:this.threatScore(id)})).sort((a,b)=>b.score-a.score||a.hero.id.localeCompare(b.hero.id))[0]||null;},

  _pushEvent(dossier,type,text,cycle=this._missionCount()){
    dossier.recentEvents.unshift({type,text,cycle,at:Date.now()});dossier.recentEvents=dossier.recentEvents.slice(0,12);
  },
  _encounterCount(dossier){return(dossier?.career?.interventions||0)+(dossier?.career?.raids||0);},
  _updateBranch(heroId){
    const d=this.ensureHero(heroId);if(!d)return'duty';const encounters=this._encounterCount(d),last=d.story.decisions[d.story.decisions.length-1];
    let branch='duty';
    if((d.career.losses||0)>=2&&(d.confidence||0)<45)branch='shaken';
    else if((d.relationship.grievance||0)>=35||last?.stance==='exploit')branch='vendetta';
    else if((d.relationship.respect||0)>=18&&(d.relationship.grievance||0)<30)branch='honourable';
    else if(encounters>=2)branch='escalating';
    d.story.branch=branch;return branch;
  },
  storyStatus(heroId){
    const d=this.ensureHero(heroId),deep=this._deep(heroId);if(!d||!deep)return null;this._updateBranch(heroId);
    const completed=new Set(d.story.completedBeats||[]),next=deep.beats.find(b=>!completed.has(b.id))||null;
    return{profile:deep,branch:HERO_RIVALRY_BRANCHES?.[d.story.branch]||HERO_RIVALRY_BRANCHES.duty,pending:d.story.pendingBeat,next,completed:[...completed],chapterIndex:d.story.chapterIndex||0};
  },
  advanceStory(heroId,cause='case'){
    const d=this.ensureHero(heroId),deep=this._deep(heroId);if(!d||!deep||d.story.pendingBeat)return d?.story?.pendingBeat||null;
    const encounters=this._encounterCount(d),completed=new Set(d.story.completedBeats||[]),beat=deep.beats.find(b=>!completed.has(b.id));if(!beat)return null;
    const req=beat.requires||{};if((d.case.evidence||0)<(req.evidence||0)||encounters<(req.encounters||0))return null;
    d.story.pendingBeat={...this._copy(beat),cause,openedCycle:this._missionCount()};d.story.currentTitle=beat.label;d.story.lastAdvancedCycle=this._missionCount();
    this._pushEvent(d,'serial',`Personal serial opened: ${beat.label}.`);
    if(typeof NewspaperEngine!=='undefined'){NewspaperEngine.ensure();LegionState.newspaper.pendingFollowups.push({headline:`${HEROES_V2[heroId].heroName.toUpperCase()}: ${beat.label}`,body:beat.synopsis});}
    return d.story.pendingBeat;
  },
  resolveStoryBeat(heroId,stance){
    const d=this.ensureHero(heroId),deep=this._deep(heroId),beat=d?.story?.pendingBeat,response=deep?.responses?.[stance];if(!d||!beat||!response)return{error:'That rivalry decision is not available.'};
    const org=LegionState.organisation||(LegionState.organisation={});
    if(stance==='defy'){org.notoriety=(org.notoriety||0)+3;d.relationship.respect=this._clamp(d.relationship.respect+2);d.relationship.grievance=this._clamp(d.relationship.grievance+6);d.relationship.obsession=this._clamp(d.relationship.obsession+4);d.case.evidence=this._clamp(d.case.evidence+4);}
    if(stance==='respect'){org.influence=(org.influence||0)+1;d.relationship.respect=this._clamp(d.relationship.respect+8);d.relationship.grievance=this._clamp(d.relationship.grievance-4);d.publicSupport=this._clamp(d.publicSupport+2);}
    if(stance==='exploit'){org.evilness=(org.evilness||0)+4;d.case.evidence=this._clamp(d.case.evidence-10);d.publicSupport=this._clamp(d.publicSupport-6);d.relationship.grievance=this._clamp(d.relationship.grievance+12);d.relationship.obsession=this._clamp(d.relationship.obsession+7);}
    d.story.completedBeats.push(beat.id);d.story.chapterIndex=d.story.completedBeats.length;d.story.decisions.push({beatId:beat.id,beatLabel:beat.label,stance,label:response.label,cycle:this._missionCount(),at:Date.now()});d.story.pendingBeat=null;
    const next=deep.beats.find(b=>!d.story.completedBeats.includes(b.id));d.story.currentTitle=next?.label||'SERIAL COMPLETE';const branch=this._updateBranch(heroId);
    const result=`${response.label}: ${HEROES_V2[heroId].heroName}'s rivalry is now ${HERO_RIVALRY_BRANCHES[branch].label.toLowerCase()}.`;
    this._pushEvent(d,'decision',result);d.case.nextMove=this._nextMove(heroId);
    if(typeof NewspaperEngine!=='undefined'){NewspaperEngine.ensure();LegionState.newspaper.pendingFollowups.push({headline:`RIVALRY TURNS: ${response.label}`,body:`The Legion answered ${HEROES_V2[heroId].heroName}'s ${beat.label.toLowerCase()}. ${HERO_RIVALRY_BRANCHES[branch].desc}`});}
    if(typeof PortMercySave!=='undefined')PortMercySave.save();return{success:true,result,branch,beat,response,dossier:d};
  },
  voiceLine(heroId,moment='arrival'){
    const deep=this._deep(heroId),d=this.ensureHero(heroId);if(!deep)return'';if(moment==='arrival')return deep.dialogue.arrival[this._updateBranch(heroId)]||deep.dialogue.arrival.duty;return deep.dialogue[moment]||'';
  },
  arrivalBrief(heroId,fallback='',supportId=null){
    const deep=this._deep(heroId),d=this.ensureHero(heroId),branch=HERO_RIVALRY_BRANCHES?.[this._updateBranch(heroId)];if(!deep)return{quote:fallback,reason:fallback,doctrine:null,branch:null};
    const support=supportId?HEROES_V2[supportId]:null;
    return{quote:this.voiceLine(heroId,'arrival'),reason:`${deep.doctrine.label}: ${deep.doctrine.desc}${support?` ${support.heroName} joins the intervention.`:''}`,doctrine:deep.doctrine,branch,story:d.story.pendingBeat||null};
  },
  _tagsFor(hero,objective){return(objective?.activityTags||[]).map(tag=>({tag,value:hero.interestProfile[tag]||0})).filter(x=>x.value>0).sort((a,b)=>b.value-a.value);},
  _patrolDistrict(heroId,cycle){
    const profile=HERO_STRATEGY_PROFILES[heroId],d=this.ensureHero(heroId),route=profile.protectedDistricts.map(x=>this.normalizeDistrict(x));
    if(d.counters.decoyUntil>=cycle&&d.counters.decoyDistrictId)return d.counters.decoyDistrictId;
    if(HERO_CASE_STAGES[d.case.stage]?.rank>=3&&d.case.targetDistrictId&&route.includes(d.case.targetDistrictId))return d.case.targetDistrictId;
    return route[(cycle+this._hash(heroId))%route.length]||route[0];
  },
  _nextMove(heroId){
    const hero=HEROES_V2[heroId],profile=HERO_STRATEGY_PROFILES[heroId],d=this.ensureHero(heroId),stage=d.case.stage,district=this.districtLabel(d.case.targetDistrictId||d.currentDistrictId);
    if(d.converted)return{kind:'turned',method:'Serve the Legion',kicker:'FALLEN HERO',headline:`${hero.heroName} no longer hunts the Legion.`,detail:'This former hero now appears on the Legion roster; their old case is closed.',districtId:d.currentDistrictId};
    const method=profile.methods[Math.min(profile.methods.length-1,Math.max(0,(HERO_CASE_STAGES[stage]?.rank||1)-1)%profile.methods.length)];
    const rescueId=[...profile.partners,...(profile.mentor?[profile.mentor]:[])].find(id=>this.ensureHero(id)?.captured),rescue=rescueId?HEROES_V2[rescueId]:null;
    if(rescue)return{kind:'rescue',method:'Plan a recovery operation',kicker:'A HERO IS MISSING',headline:`${hero.heroName} is tracing ${rescue.heroName}'s captors.`,detail:`Their relationship has turned a case into a rescue priority. Holding-cell security and lair exposure now matter.`,districtId:d.currentDistrictId,targetHeroId:rescue.id};
    const copy={
      unaware:['patrol',`${hero.heroName} keeps to a routine patrol.`,`No Legion case is open, but a crime in ${district} can change that.`],
      watching:['watch',`${hero.heroName} watches for a repeat signature.`,`A similar crime will confirm that the Legion is becoming a pattern.`],
      investigating:['investigate',`${hero.heroName} uses “${method}.”`,`Evidence is being gathered in ${district}; the case can still be redirected.`],
      building_case:['case',`${hero.heroName} connects separate Legion operations.`,`Witnesses, routes and methods are becoming one coherent case centred on ${district}.`],
      intervention:['intervene',`${hero.heroName} prepares to intercept the next operation.`,`If the Legion strikes ${district} or repeats the case pattern, expect a named hero arrival.`],
      crackdown:['crackdown',`${hero.heroName} coordinates a district crackdown.`,`Guards, checkpoints and response times tighten around ${district}.`],
      lair_trace:['trace',`${hero.heroName} traces the Legion’s supply route.`,`The investigation is no longer just about crimes. It is looking for the headquarters.`],
      siege:['siege',`${hero.heroName} prepares a direct assault on the lair.`,`A hero-led raid is imminent unless the trail is broken or the hero is removed from play.`],
    }[stage]||['watch',`${hero.heroName} watches the Legion.`,`Their next decision is not yet clear.`];
    return{kind:copy[0],method,kicker:HERO_CASE_STAGES[stage]?.label||'HERO MOVE',headline:copy[1],detail:copy[2],districtId:d.case.targetDistrictId||d.currentDistrictId};
  },

  advanceAfterMission(record,summary,location,objective){
    const state=this.ensure(),count=this._missionCount();if(!count||state.lastProcessedMissionCount>=count)return null;
    const districtId=typeof CityStrategyEngine!=='undefined'?CityStrategyEngine.districtId(location):this.normalizeDistrict(location?.district),completed=!!record.completed;
    const changes=[];
    for(const hero of Object.values(HEROES_V2)){
      const d=this.ensureHero(hero.id),profile=HERO_STRATEGY_PROFILES[hero.id],oldStage=d.case.stage,oldDistrict=d.currentDistrictId;
      if(d.converted){d.status='turned';d.active=false;d.case.nextMove=this._nextMove(hero.id);continue;}
      if(d.captured){d.status='captive';d.case.nextMove=this._nextMove(hero.id);continue;}
      if(d.recoveryCycles>0){d.recoveryCycles--;d.status=d.recoveryCycles>0?'recovering':(d.active?'active':'watching');d.fatigue=this._clamp(d.fatigue-18);d.case.nextMove=this._nextMove(hero.id);continue;}
      const matches=this._tagsFor(hero,objective),relevance=matches.reduce((n,x)=>n+x.value,0),protectedHere=profile.protectedDistricts.map(x=>this.normalizeDistrict(x)).includes(districtId);
      if(relevance>0||protectedHere){
        const gain=(completed?5:3)+relevance*5+(protectedHere?3:0);d.case.evidence=this._clamp(d.case.evidence+gain-(d.counters.falseTrailUntil>=count?8:0));
        d.case.focusTags=matches.slice(0,3).map(x=>x.tag);d.case.targetDistrictId=districtId||d.case.targetDistrictId;d.relationship.grievance=this._clamp(d.relationship.grievance+(completed?2+relevance:1));d.relationship.obsession=this._clamp(d.relationship.obsession+(completed&&relevance>.7?2:0));
      }else d.case.evidence=this._clamp(d.case.evidence-.8);
      d.case.stage=this._stageFor(d);d.case.turnsAtStage=d.case.stage===oldStage?(d.case.turnsAtStage||0)+1:0;d.status=d.active||HERO_CASE_STAGES[d.case.stage].rank>=2?'active':HERO_CASE_STAGES[d.case.stage].rank?'watching':'unaware';
      d.previousDistrictId=oldDistrict;d.currentDistrictId=this._patrolDistrict(hero.id,count);d.case.currentMethod=profile.methods[(count+this._hash(hero.id))%profile.methods.length];d.case.nextMove=this._nextMove(hero.id);
      if(oldStage!==d.case.stage){this._pushEvent(d,'case',`Case advanced: ${HERO_CASE_STAGES[d.case.stage].label}.`,count);changes.push(`${hero.heroName}: ${HERO_CASE_STAGES[d.case.stage].label}`);}
      if(oldDistrict!==d.currentDistrictId)this._pushEvent(d,'patrol',`Patrol shifted to ${this.districtLabel(d.currentDistrictId)}.`,count);
      const story=this.advanceStory(hero.id,'case');if(story)changes.push(`${hero.heroName}: ${story.label}`);
    }
    state.lastProcessedMissionCount=count;state.patrolCycle=count;state.history.unshift({cycle:count,districtId,objectiveId:objective?.id,changes,at:Date.now()});state.history=state.history.slice(0,20);
    this._syncDistrictPressure();const friction=this._resolveNetworkFriction(count);if(friction.length)changes.push(...friction.map(x=>x.text));summary.heroStrategy={changes,friction,lead:this.leadThreat()?.hero.heroName||null,patrols:this.patrolsForDistrict(districtId).map(x=>x.hero.heroName)};
    if(typeof PortMercySave!=='undefined')PortMercySave.save();
    return summary.heroStrategy;
  },
  _syncDistrictPressure(){
    if(typeof CityStrategyEngine==='undefined'||typeof CITY_DISTRICTS==='undefined')return;
    const city=CityStrategyEngine.ensure();for(const[id,def]of Object.entries(CITY_DISTRICTS)){const named=this.patrolsForDistrict(id),casePeak=named.reduce((n,x)=>Math.max(n,x.dossier.case.evidence||0),0),floor=def.baseline.heroPressure+named.length*4+casePeak*.06;city.districts[id].heroPressure=this._clamp(Math.max(city.districts[id].heroPressure||0,floor));}
  },
  _resolveNetworkFriction(cycle=this._missionCount()){
    const seen=new Set(),out=[];for(const[id,hero]of Object.entries(HEROES_V2)){const d=this.ensureHero(id);if(d.captured||d.converted||d.status==='recovering')continue;for(const rivalId of d.network.rivals||[]){const key=[id,rivalId].sort().join(':');if(seen.has(key))continue;seen.add(key);const r=this.ensureHero(rivalId);if(!r||r.captured||r.converted||r.status==='recovering'||r.currentDistrictId!==d.currentDistrictId)continue;if(this._hash(`${cycle}:${key}`)%100>=34)continue;d.teamHistory.disagreements++;r.teamHistory.disagreements++;const text=`Hero friction: ${hero.heroName} and ${HEROES_V2[rivalId].heroName} dispute how to protect ${this.districtLabel(d.currentDistrictId)}.`;this._pushEvent(d,'friction',text,cycle);this._pushEvent(r,'friction',text,cycle);if(typeof CityStrategyEngine!=='undefined'){const city=CityStrategyEngine.ensure();if(city.districts?.[d.currentDistrictId])city.districts[d.currentDistrictId].heroPressure=this._clamp(city.districts[d.currentDistrictId].heroPressure-2);}out.push({heroIds:[id,rivalId],districtId:d.currentDistrictId,text});}}
    return out;
  },

  patrolsForDistrict(districtId){this.ensure();return Object.keys(HEROES_V2).map(id=>({hero:HEROES_V2[id],dossier:this.ensureHero(id)})).filter(x=>!x.dossier.captured&&!x.dossier.converted&&x.dossier.status!=='recovering'&&x.dossier.currentDistrictId===districtId&&x.dossier.status!=='unaware').sort((a,b)=>this.threatScore(b.hero.id)-this.threatScore(a.hero.id));},
  interventionCandidate(location,objective){
    const districtId=typeof CityStrategyEngine!=='undefined'?CityStrategyEngine.districtId(location):this.normalizeDistrict(location?.district),tags=objective?.activityTags||[];
    const candidates=Object.values(HEROES_V2).map(hero=>{const d=this.ensureHero(hero.id);if(!d.active||d.captured||d.status==='recovering')return null;const overlap=tags.reduce((n,t)=>n+(hero.interestProfile[t]||0),0),onPatrol=d.currentDistrictId===districtId,targeted=d.case.targetDistrictId===districtId&&HERO_CASE_STAGES[d.case.stage].rank>=4;if(!onPatrol&&!targeted&&(d.interest||0)<80)return null;return{hero,dossier:d,score:this.threatScore(hero.id)+overlap*18+(onPatrol?24:0)+(targeted?18:0)};}).filter(Boolean).sort((a,b)=>b.score-a.score||a.hero.id.localeCompare(b.hero.id));
    return candidates[0]||null;
  },
  missionModifiers(location,objective){
    const base={cashMult:1,researchMult:1,influenceMult:1,materialsMult:1,notorietyMult:1,heatMult:1,guardDelta:0,openingAlarm:0,escapeBonus:0,conditions:[]},districtId=typeof CityStrategyEngine!=='undefined'?CityStrategyEngine.districtId(location):this.normalizeDistrict(location?.district),patrols=this.patrolsForDistrict(districtId),candidate=this.interventionCandidate(location,objective);
    if(patrols.length){base.guardDelta=Math.min(2,patrols.length);base.openingAlarm=patrols.length*4;base.conditions.push({id:'named_hero_patrol',label:`HERO PATROL · ${patrols.map(x=>x.hero.heroName).join(' + ')}`,detail:`Named heroes are physically covering ${this.districtLabel(districtId)}. Their current cases determine who may intervene.`});}
    if(candidate&&HERO_CASE_STAGES[candidate.dossier.case.stage].rank>=4){base.openingAlarm+=5;base.heatMult=1.08;base.conditions.push({id:'hero_case_target',label:`ACTIVE CASE · ${candidate.hero.heroName}`,detail:candidate.dossier.case.nextMove?.detail||'A hero is prepared to act on this target.'});}
    return base;
  },
  prepareEncounter(heroId){
    const d=this.ensureHero(heroId),count=this._missionCount(),prepared=d.counters.preparedWeaknessUntil>=count&&!d.counters.preparedWeaknessUsed;
    if(prepared){d.counters.preparedWeaknessUsed=true;this._pushEvent(d,'counter',`The Legion exploited ${HEROES_V2[heroId].weakness} during the encounter.`);return{hpMult:.72,powerMult:.78,speedMult:.84,label:`WEAKNESS PREPARED · ${String(HEROES_V2[heroId].weakness).toUpperCase()}`};}
    const tired=d.fatigue>=60;return{hpMult:tired?.9:1,powerMult:tired?.92:1,speedMult:1,label:tired?'FATIGUED HERO':null};
  },
  applyMissionDoctrine(heroId,unit,engine,support=false){
    const deep=this._deep(heroId);if(!deep||!unit)return null;const doc=deep.doctrine;
    unit.hp*=doc.hpMult;unit.maxHp*=doc.hpMult;unit.power*=doc.powerMult*(support?.94:1);unit.speed*=doc.speedMult;unit.heroDoctrine=doc.id;unit.heroDoctrineLabel=doc.label;unit.heroDoctrineDesc=doc.desc;unit.heroPriority=doc.priority;
    if(doc.id==='warrant_service')for(const g of(engine?.guards||[]).filter(g=>!g.isHeroTarget)){g.power*=1.08;g.hp+=1;g.maxHp+=1;}
    if(doc.id==='rally_the_scene'){const now=typeof performance!=='undefined'?performance.now():Date.now();for(const g of(engine?.guards||[]).filter(g=>!g.isHeroTarget)){g._powerBuffUntil=now+6000;g._speedBuffUntil=now+6000;}}
    if(doc.id==='measured_escalation')unit._mediatorWaitUntil=(typeof performance!=='undefined'?performance.now():Date.now())+3500;
    engine?._log?.(`${HEROES_V2[heroId].heroName} adopts ${doc.label}: ${doc.mechanic}`);return doc;
  },
  missionTarget(unit,engine){
    const active=(engine?.team||[]).filter(u=>u.state==='active');if(!active.length)return null;const nearest=()=>active.slice().sort((a,b)=>Math.hypot(a.x-unit.x,a.y-unit.y)-Math.hypot(b.x-unit.x,b.y-unit.y))[0];
    const priority=unit.heroPriority||this._deep(unit.heroId)?.doctrine.priority;
    if(priority==='leader')return active.find(u=>u.role==='supervillain'||u.id==='sv')||nearest();
    if(priority==='carrier'){const carriers=new Set((engine.objectiveCargo||[]).filter(c=>!c.extracted&&c.carrierId).map(c=>c.carrierId));return active.find(u=>carriers.has(u.id))||active.find(u=>u.objectiveCargoIds?.length)||nearest();}
    if(priority==='objective_specialist')return active.find(u=>u.interactingAt)||active.find(u=>u._stageAssignment)||active.find(u=>['technician','deep_cover','infiltrator'].includes(u.standingOrder))||nearest();
    if(priority==='extraction'){const p=engine.arena?.extraction||unit;return active.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]||nearest();}
    if(priority==='power_user')return active.slice().sort((a,b)=>(b.powerUses||0)-(a.powerUses||0)||(b._lastPowerAt||0)-(a._lastPowerAt||0)||(b.power||0)-(a.power||0))[0]||nearest();
    if(priority==='weakest_will')return active.slice().sort((a,b)=>{const aw=(a.hp/Math.max(1,a.maxHp))*55+((a.loyaltyToLeader??a.loyalty??50)*.3)+((a.courage??50)*.15),bw=(b.hp/Math.max(1,b.maxHp))*55+((b.loyaltyToLeader??b.loyalty??50)*.3)+((b.courage??50)*.15);return aw-bw;})[0]||nearest();
    return nearest();
  },
  tickMissionDoctrine(unit,engine,now){
    if(!unit?.heroDoctrine)return{hold:false,target:this.missionTarget(unit,engine)};
    if(unit.heroDoctrine==='measured_escalation'&&now<(unit._mediatorWaitUntil||0)){if(!unit._termsLogged){unit._termsLogged=true;engine?._log?.('The Mediator holds fire and offers the Legion one brief chance to surrender.');}return{hold:true,target:null};}
    const target=this.missionTarget(unit,engine);if(!target)return{hold:false,target:null};const dist=Math.hypot(target.x-unit.x,target.y-unit.y);
    if(unit.heroDoctrine==='occult_seal'&&dist<2.25&&now>(unit._doctrineNextAt||0)){target._powerReadyAt=Math.max(target._powerReadyAt||0,now+2400);unit._doctrineNextAt=now+5200;engine?._log?.(`Nightshade seals ${target.name}'s active power.`);}
    if(unit.heroDoctrine==='fault_line'&&dist<2.35&&now>(unit._doctrineNextAt||0)){target._slowedUntil=now+1800;target._powerReadyAt=Math.max(target._powerReadyAt||0,now+1200);unit._doctrineNextAt=now+4800;engine?._log?.(`Psybolt finds the fear in ${target.name}'s formation.`);}
    if(unit.heroDoctrine==='rally_the_scene'&&now>(unit._doctrineNextAt||0)){for(const g of(engine?.guards||[]).filter(g=>g!==unit&&!g.isHeroTarget&&g.state!=='downed')){g._powerBuffUntil=now+5000;g._speedBuffUntil=now+5000;}unit._doctrineNextAt=now+7000;engine?._log?.('Solara rallies the security detail back into the fight.');}
    if(unit.heroDoctrine==='public_challenge'&&(engine?.alarmLevel||0)>=70)unit._powerBuffUntil=now+800;
    return{hold:false,target};
  },
  heroMissionChoice(heroId){return this._deep(heroId)?.missionChoice||null;},
  applyMissionChoice(engine,heroId,choiceId,now=(typeof performance!=='undefined'?performance.now():Date.now())){
    const choice=this.heroMissionChoice(heroId),hero=(engine?.guards||[]).find(g=>g.heroId===heroId&&g.state!=='downed'),active=(engine?.team||[]).filter(u=>u.state==='active'),d=this.ensureHero(heroId);if(!choice||choice.id!==choiceId||!engine||!hero)return{error:'That hero tactic is no longer available.'};let result=choice.stakes;
    if(heroId==='sentinel'){engine.startedAt-=8000;engine.alarmLevel=Math.max(0,engine.alarmLevel-6);d.case.evidence=this._clamp(d.case.evidence-8);result='The crew burns eight seconds erasing traces. Sentinel loses eight Evidence and the alarm falls.';}
    if(heroId==='righteous'){hero.power*=.82;engine.alarmLevel=Math.max(0,engine.alarmLevel-8);for(const u of active)u._slowedUntil=now+4200;result='The feed dies. Righteous loses the spectacle bonus, but the crew works through darkness.';}
    if(heroId==='blur'){hero._misdirectedUntil=now+7000;engine.alarmLevel=Math.min(100,engine.alarmLevel+4);result='Blur commits to the false extraction route for seven seconds.';}
    if(heroId==='magistrate'){const cargo=(engine.objectiveCargo||[]).find(c=>!c.extracted);if(cargo){const carrier=active.find(u=>u.id===cargo.carrierId);if(carrier)engine._dropCargoFor?.(carrier);engine.objectiveCargo=engine.objectiveCargo.filter(c=>c!==cargo);engine._magistrateAssetSacrificed=true;result=`The Legion destroys the ${cargo.label||'seized asset'} before it can enter evidence.`;}else{engine.startedAt-=6000;result='No asset is yet secured; the crew loses six seconds destroying the scene instead.';}d.case.evidence=this._clamp(d.case.evidence-12);}
    if(heroId==='apex'){const leader=active.find(u=>u.role==='supervillain'||u.id==='sv')||active[0];if(leader){leader._shieldStrength=(leader._shieldStrength||0)+5;leader._shieldUntil=now+12000;leader._powerBuffUntil=now+12000;}for(const u of active.filter(u=>u!==leader))u._interactionCommandUntil=now+12000;engine.alarmLevel=Math.min(100,engine.alarmLevel+10);result=`${leader?.name||'The Legion leader'} accepts Apex's duel while the specialists receive twelve seconds to work.`;}
    if(heroId==='bulwark'){engine.startedAt-=8000;for(const c of(engine.civilians||[]))c.fleeing=true;hero._misdirectedUntil=now+5000;d.relationship.respect=this._clamp(d.relationship.respect+5);result='The operation pauses for evacuation. Bulwark honours the lane and lowers his guard.';}
    if(heroId==='nightshade'){hero._misdirectedUntil=now+3500;for(const u of active)u._powerReadyAt=Math.max(u._powerReadyAt||0,now+4500);engine.alarmLevel=Math.min(100,engine.alarmLevel+8);result='The ward overloads. Nightshade is stunned, but every villain power is exhausted.';}
    if(heroId==='psybolt'){const decoy=active.slice().sort((a,b)=>(b.cunning||b.stats?.cunning||0)-(a.cunning||a.stats?.cunning||0))[0];hero._misdirectedUntil=now+6000;if(decoy)decoy._slowedUntil=now+6000;result=`${decoy?.name||'An operative'} feeds Psybolt the false thought and carries it for six seconds.`;}
    if(heroId==='solara'){hero.power*=.82;for(const g of(engine.guards||[]).filter(g=>!g.isHeroTarget))g.power*=.9;for(const u of active)u._slowedUntil=now+3500;engine.alarmLevel=Math.max(0,engine.alarmLevel-5);result='The blackout breaks Solara’s rally and weakens security, but slows the whole crew.';}
    if(heroId==='mediator'){hero._misdirectedUntil=now+5500;engine.alarmLevel=Math.max(0,engine.alarmLevel-10);d.relationship.grievance=this._clamp(d.relationship.grievance+10);result='The false surrender opens five seconds of movement and permanently damages the negotiation channel.';}
    engine._log?.(`HERO TACTIC — ${choice.label}. ${result}`);return{success:true,result,choice};
  },
  teamUpCandidate(primaryId,location,objective,force=false){
    const d=this.ensureHero(primaryId);if(!d)return null;const districtId=typeof CityStrategyEngine!=='undefined'?CityStrategyEngine.districtId(location):this.normalizeDistrict(location?.district),network=[...(d.network.partners||[]),...(d.network.mentor?[d.network.mentor]:[])];
    const primed=(HERO_CASE_STAGES[d.case.stage]?.rank||0)>=5||(d.relationship.obsession||0)>=28||(d.relationship.grievance||0)>=30;if(!force&&!primed)return null;
    const candidates=[...new Set(network)].map(id=>({hero:HEROES_V2[id],dossier:this.ensureHero(id)})).filter(x=>x.hero&&x.dossier&&x.dossier.active&&!x.dossier.captured&&!x.dossier.converted&&x.dossier.status!=='recovering'&&(force||x.dossier.currentDistrictId===districtId||(x.dossier.case.evidence||0)>=40)).sort((a,b)=>this.threatScore(b.hero.id)-this.threatScore(a.hero.id));
    if(!candidates.length)return null;if(!force&&this._hash(`${this._missionCount()}:${primaryId}:${objective?.id||'mission'}`)%100>=48)return null;return candidates[0];
  },
  recordTeamUp(primaryId,supportId){
    const a=this.ensureHero(primaryId),b=this.ensureHero(supportId);if(!a||!b)return null;a.teamHistory.teamUps++;b.teamHistory.teamUps++;const text=`${HEROES_V2[primaryId].heroName} and ${HEROES_V2[supportId].heroName} entered the same operation despite different methods.`;this._pushEvent(a,'team_up',text);this._pushEvent(b,'team_up',text);return{text,primaryId,supportId};
  },

  recordEncounter(heroId,outcome,context='mission',details={}){
    const hero=HEROES_V2[heroId],d=this.ensureHero(heroId);if(!hero||!d)return null;
    d.career.interventions+=(context==='mission'?1:0);d.career.raids+=(context==='raid'?1:0);
    if(['hero_defeated','hero_captured','legion_success','raid_repelled'].includes(outcome)){d.career.losses++;d.confidence=this._clamp(d.confidence-12);d.relationship.respect=this._clamp(d.relationship.respect+5);d.relationship.grievance=this._clamp(d.relationship.grievance+7);d.relationship.obsession=this._clamp(d.relationship.obsession+3);d.fatigue=this._clamp(d.fatigue+38);if(outcome!=='hero_captured'&&!d.captured){d.recoveryCycles=hero.stats.resilience>=9?2:1;d.status='recovering';}}
    if(['hero_victory','legion_fled','raid_success'].includes(outcome)){d.career.wins++;d.confidence=this._clamp(d.confidence+7);d.case.evidence=this._clamp(d.case.evidence+8);d.relationship.respect=this._clamp(d.relationship.respect+2);}
    if(details.legionMemberCaptured)d.career.legionMembersCaptured++;
    this._pushEvent(d,'encounter',`${context==='raid'?'Lair assault':'Field encounter'}: ${String(outcome).replace(/_/g,' ')}.`);d.personalGrievance=d.relationship.grievance;
    if(outcome==='hero_captured')this.onCaptured(heroId);
    const branch=this._updateBranch(heroId),story=this.advanceStory(heroId,'encounter'),moment=['hero_victory','legion_fled','raid_success'].includes(outcome)?'victory':['hero_captured'].includes(outcome)?'captured':'defeat';
    return{heroId,heroName:hero.heroName,outcome,status:d.status,confidence:Math.round(d.confidence),respect:Math.round(d.relationship.respect),grievance:Math.round(d.relationship.grievance),branch:HERO_RIVALRY_BRANCHES?.[branch]?.label||branch,doctrine:this._deep(heroId)?.doctrine?.label||null,line:this.voiceLine(heroId,moment),story:story?.label||d.story.currentTitle,career:{...d.career}};
  },
  onCaptured(heroId){
    const d=this.ensureHero(heroId),hero=HEROES_V2[heroId],already=!!d.captured;d.captured=true;d.status='captive';d.recoveryCycles=0;if(already)return d;d.confidence=this._clamp(d.confidence-10);this._pushEvent(d,'capture',`${hero.heroName} was taken to the Legion holding cells.`);
    this._updateBranch(heroId);this.advanceStory(heroId,'capture');
    for(const partnerId of d.network.partners){const p=this.ensureHero(partnerId);if(!p||p.captured)continue;p.active=true;p.status='active';p.teamHistory.rescuesLed++;p.case.evidence=this._clamp(Math.max(35,p.case.evidence)+10);p.relationship.grievance=this._clamp(p.relationship.grievance+12);p.relationship.obsession=this._clamp(p.relationship.obsession+10);p.case.nextMove=this._nextMove(partnerId);this._pushEvent(p,'rescue',`${hero.heroName}'s disappearance became a personal rescue case.`);this._updateBranch(partnerId);}
    return d;
  },
  onReleased(heroId,mode='release'){
    const d=this.ensureHero(heroId);d.captured=false;if(mode==='turned'){d.converted=true;d.active=false;d.status='turned';d.recoveryCycles=0;d.case.evidence=0;d.case.stage='unaware';this._pushEvent(d,'turned',`${HEROES_V2[heroId].heroName} abandoned the Canvas and joined the Legion.`);d.case.nextMove=this._nextMove(heroId);return;}
    d.status='recovering';d.recoveryCycles=1;d.fatigue=55;d.relationship.grievance=this._clamp(d.relationship.grievance+(mode==='ransom'?14:mode==='escape'?8:-7));d.relationship.respect=this._clamp(d.relationship.respect+(mode==='release'?8:1));this._pushEvent(d,'release',`${HEROES_V2[heroId].heroName} left Legion custody (${mode}).`);this._updateBranch(heroId);this.advanceStory(heroId,'release');d.case.nextMove=this._nextMove(heroId);
  },
  selectRaidHero(){
    this.ensure();const rescueTargets=new Set((LegionState.lair?.captives||[]).filter(c=>c.type==='hero').map(c=>c.refId));const candidates=Object.keys(HEROES_V2).map(id=>({hero:HEROES_V2[id],dossier:this.ensureHero(id)})).filter(x=>!x.dossier.captured&&x.dossier.status!=='recovering'&&((x.dossier.knowledgeOfLair||0)>=60||x.dossier.network.partners.some(id=>rescueTargets.has(id))));candidates.sort((a,b)=>{const ar=a.dossier.network.partners.some(id=>rescueTargets.has(id))?45:0,br=b.dossier.network.partners.some(id=>rescueTargets.has(id))?45:0;return(this.threatScore(b.hero.id)+br)-(this.threatScore(a.hero.id)+ar);});return candidates[0]||null;
  },

  _costText(cost={}){return Object.entries(cost).map(([id,n])=>id==='cash'?`£${n.toLocaleString()}`:`${n} ${id.toUpperCase()}`).join(' + ')||'FREE';},
  _canPay(cost={}){return Object.entries(cost).every(([id,n])=>id==='cash'||id==='influence'?(LegionState.organisation[id]||0)>=n:FacilityManager.resource(id)>=n);},
  _pay(cost={}){if(!this._canPay(cost))return false;for(const[id,n]of Object.entries(cost)){if(id==='cash'||id==='influence')LegionState.organisation[id]-=n;else FacilityManager.addResource(id,-n);}return true;},
  _decoyDistrict(heroId){const current=this.ensureHero(heroId).currentDistrictId,ids=Object.keys(CITY_DISTRICTS||{}).filter(id=>id!==current);ids.sort((a,b)=>(CityStrategyEngine?.districtSnapshot(a)?.heroPressure||0)-(CityStrategyEngine?.districtSnapshot(b)?.heroPressure||0)||a.localeCompare(b));return ids[0]||current;},
  counterActions(heroId){
    const state=this.ensure(),d=this.ensureHero(heroId),profile=HERO_STRATEGY_PROFILES[heroId],count=this._missionCount(),used=state.lastCounterMissionCount===count;
    return Object.values(HERO_COUNTER_OPERATIONS).map(action=>{const reasons=[];if(used)reasons.push('A Hero Watch operation has already been ordered this mission cycle');if(d.captured)reasons.push('This hero is already contained');if(d.converted)reasons.push('This former hero now serves the Legion');if(action.id==='exploit'&&!(d.dossierFields.weakness?.value||d.dossierFields.weakness?.confidence>=60))reasons.push('Requires a confirmed Weakness dossier');if(action.id==='backchannel'&&!profile.negotiable&&d.relationship.respect<35)reasons.push('This hero refuses private terms without earned respect');if(!this._canPay(action.cost))reasons.push(`Requires ${this._costText(action.cost)}`);const target=action.id==='decoy'?this._decoyDistrict(heroId):null;return{...action,costText:this._costText(action.cost),available:!reasons.length,reasons,targetDistrictId:target,effect:action.id==='decoy'?`Moves the next patrol to ${this.districtLabel(target)}; Interest and Grievance rise.`:action.effect};});
  },
  executeCounter(heroId,actionId){
    const state=this.ensure(),d=this.ensureHero(heroId),hero=HEROES_V2[heroId],action=this.counterActions(heroId).find(a=>a.id===actionId);if(!action)return{error:'Unknown Hero Watch operation.'};if(!action.available)return{error:action.reasons.join(' · ')};if(!this._pay(action.cost))return{error:`Insufficient resources: ${action.costText}.`};const count=this._missionCount();let result='';
    if(actionId==='surveillance'){for(const key of ['agenda','method','network','nextMove']){const f=d.dossierFields[key];f.confidence=100;f.source='Hero Watch';f.value=key==='agenda'?HERO_STRATEGY_PROFILES[heroId].goal:key==='method'?d.case.currentMethod:key==='network'?this.networkText(heroId):d.case.nextMove?.headline||'Routine patrol';}d.dossierFields.patrol.confidence=100;d.dossierFields.patrol.value=this.districtLabel(d.currentDistrictId);d.dossierFields.patrol.source='Hero Watch';result=`The Hero Watch maps ${hero.heroName}'s route, method, allies and intended next move.`;}
    if(actionId==='false_trail'){d.case.evidence=this._clamp(d.case.evidence-18);d.suspicion=this._clamp((d.suspicion||0)-10);d.counters.falseTrailUntil=count+1;result=`A false trail pulls ${hero.heroName}'s case away from the Legion. Evidence −18; Suspicion −10.`;}
    if(actionId==='decoy'){d.counters.decoyDistrictId=action.targetDistrictId;d.counters.decoyUntil=count+1;d.previousDistrictId=d.currentDistrictId;d.currentDistrictId=action.targetDistrictId;d.interest=this._clamp((d.interest||0)+5);d.relationship.grievance=this._clamp(d.relationship.grievance+4);result=`The decoy draws ${hero.heroName} to ${this.districtLabel(action.targetDistrictId)} for the next patrol cycle.`;}
    if(actionId==='exploit'){d.counters.preparedWeaknessUntil=count+1;d.counters.preparedWeaknessUsed=false;result=`The Legion prepares a ${hero.weakness.toUpperCase()} counter for ${hero.heroName}'s next appearance.`;}
    if(actionId==='smear'){d.publicSupport=this._clamp(d.publicSupport-18);d.case.evidence=this._clamp(d.case.evidence-5);d.relationship.grievance=this._clamp(d.relationship.grievance+10);d.counters.smearUntil=count+2;result=`The smear costs ${hero.heroName} public cooperation. Support −18; Evidence −5; Grievance +10.`;}
    if(actionId==='backchannel'){d.relationship.grievance=this._clamp(d.relationship.grievance-12);d.relationship.respect=this._clamp(d.relationship.respect+6);d.case.evidence=this._clamp(d.case.evidence-8);result=`The private channel establishes boundaries. Grievance −12; Evidence −8; Respect +6.`;}
    state.lastCounterMissionCount=count;d.case.stage=this._stageFor(d);d.case.nextMove=this._nextMove(heroId);this._pushEvent(d,'counter',result,count);state.history.unshift({cycle:count,heroId,actionId,result,at:Date.now()});if(typeof PortMercySave!=='undefined')PortMercySave.save();return{success:true,result,action,dossier:d};
  },
  networkText(heroId){const d=this.ensureHero(heroId),names=ids=>ids.map(id=>HEROES_V2[id]?.heroName).filter(Boolean).join(', ')||'None confirmed';return`Allies: ${names(d.network.partners)}${d.network.mentor?` · Mentor: ${HEROES_V2[d.network.mentor]?.heroName}`:''}${d.network.mentorOf.length?` · Mentors: ${names(d.network.mentorOf)}`:''}${d.network.rivals.length?` · Friction: ${names(d.network.rivals)}`:''}`;},
};
