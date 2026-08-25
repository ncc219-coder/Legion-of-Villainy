// MissionEngine.js — real-time Canvas mission simulation (bible 13, Milestone D)
//
// "A mission is a real-time 2D Canvas simulation of characters moving
// through and acting on a physical environment" — not menus, not cards.
// Team units act autonomously toward the objective by default; the player
// may take direct control of their own Supervillain (bible 13.3) or order
// a retreat at any time (bible 15.1). Consequences (capture, recruitment,
// rescue, rewards) are applied to LegionState the moment they're earned, in
// _end(), mirroring RaidEngine's "no dangling unsaved state" approach.

const MissionEngine = {
  active: false,
  phase: null, // 'approach' | 'objective' | 'extraction' | 'resolved'
  location: null,
  objectiveDef: null,
  arena: null,
  team: [],
  guards: [],
  civilians: [],
  alarmLevel: 0,
  suspicionLevel: 0,
  coverBlown: false,
  maxAlarmLevel: 0,
  maxSuspicionLevel: 0,
  reinforcementsSpawned: { at50: false, at100: false },
  objectiveNodes: [], // [{x,y,done}]
  objectiveProgress: 0,
  missionProfile: null,
  missionStages: [],
  stageIndex: -1,
  primaryObjectiveNodes: [],
  objectiveCargo: [],
  stageHistory: [],
  securitySuppressed: false,
  retreatOrdered: false,
  startedAt: 0,
  directControlId: null,
  maxDurationMs: 120000,
  log: [],
  onEnd: null,
  onHeroArrival: null,
  onCommandDecision: null,
  deployment: null,
  loadout: null,
  newspaperLead: null,
  newspaperModifiers: null,
  cityModifiers: null,
  capabilityPlan: null,
  powerEvents: [],
  pendingDecision: null,
  commandDecisionHistory: [],

  // A timestamped major-event log, not prose (Canvas spec §21: "00:18
  // alarm triggered; 00:42 police arrived..."). The presentation layer
  // narrates; the Canvas just returns structured, ordered events.
  _elapsedLabel() {
    const totalSec = Math.max(0, Math.floor((performance.now() - this.startedAt) / 1000));
    const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const ss = String(totalSec % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  },

  _log(msg) {
    this.log.push(`${this._elapsedLabel()} ${msg}`);
  },

  start(locationId, objectiveId, loadout, deployment = null) {
    const location = MISSION_LOCATIONS[locationId];
    if (!location) return false;
    const objective = location.objectives.find(o => o.id === objectiveId);
    if (!objective) return false;

    this.active = true;
    this.phase = 'approach';
    this.location = location;
    this.objectiveDef = objective;
    this.loadout={...(loadout||{})};
    const newspaper=typeof NewspaperEngine!=='undefined'?NewspaperEngine:null;
    this.newspaperLead=this.loadout.newspaperLeadId&&newspaper?newspaper.beginOperation(this.loadout.newspaperLeadId):null;
    this.newspaperModifiers=newspaper?newspaper.modifiers(this.newspaperLead?.id):{openingAlarm:0,alarmMult:1,powerMult:1,speedMult:1,interactMult:1,guardDelta:0,carryBonus:0,escapeBonus:0};
    const newspaperCity=newspaper?newspaper.cityModifiers(location,objective):{cashMult:1,researchMult:1,influenceMult:1,materialsMult:1,notorietyMult:1,heatMult:1,guardDelta:0,conditions:[]};
    const responseCity=typeof CityResponseEngine!=='undefined'?CityResponseEngine.missionModifiers(location,objective):{cashMult:1,researchMult:1,influenceMult:1,materialsMult:1,notorietyMult:1,heatMult:1,guardDelta:0,openingAlarm:0,escapeBonus:0,conditions:[]};
    const strategyCity=typeof CityStrategyEngine!=='undefined'?CityStrategyEngine.missionModifiers(location,objective):{cashMult:1,researchMult:1,influenceMult:1,materialsMult:1,notorietyMult:1,heatMult:1,guardDelta:0,openingAlarm:0,escapeBonus:0,conditions:[]};
    const heroCity=typeof HeroStrategyEngine!=='undefined'?HeroStrategyEngine.missionModifiers(location,objective):{cashMult:1,researchMult:1,influenceMult:1,materialsMult:1,notorietyMult:1,heatMult:1,guardDelta:0,openingAlarm:0,escapeBonus:0,conditions:[]};
    this.cityModifiers={
      cashMult:(newspaperCity.cashMult||1)*(responseCity.cashMult||1)*(strategyCity.cashMult||1)*(heroCity.cashMult||1),researchMult:(newspaperCity.researchMult||1)*(responseCity.researchMult||1)*(strategyCity.researchMult||1)*(heroCity.researchMult||1),
      influenceMult:(newspaperCity.influenceMult||1)*(responseCity.influenceMult||1)*(strategyCity.influenceMult||1)*(heroCity.influenceMult||1),materialsMult:(newspaperCity.materialsMult||1)*(responseCity.materialsMult||1)*(strategyCity.materialsMult||1)*(heroCity.materialsMult||1),
      notorietyMult:(newspaperCity.notorietyMult||1)*(responseCity.notorietyMult||1)*(strategyCity.notorietyMult||1)*(heroCity.notorietyMult||1),heatMult:(newspaperCity.heatMult||1)*(responseCity.heatMult||1)*(strategyCity.heatMult||1)*(heroCity.heatMult||1),
      guardDelta:(newspaperCity.guardDelta||0)+(responseCity.guardDelta||0)+(strategyCity.guardDelta||0)+(heroCity.guardDelta||0),openingAlarm:(responseCity.openingAlarm||0)+(strategyCity.openingAlarm||0)+(heroCity.openingAlarm||0),escapeBonus:(responseCity.escapeBonus||0)+(strategyCity.escapeBonus||0)+(heroCity.escapeBonus||0),
      conditions:[...(newspaperCity.conditions||[]),...(responseCity.conditions||[]),...(strategyCity.conditions||[]),...(heroCity.conditions||[])],
    };
    this.maxDurationMs=objective.headlineOperation?210000:120000;
    this.managementModifiers=FacilityManager.missionModifiers();
    this.managementLoadout={gear:false,medical:false};
    // Every operation gets its own mutable geometry. A smashed wall belongs
    // to this mission, not to the catalogue template or the next playthrough.
    this.arena = this._cloneArena(location.arena);
    this.deployment = this._applyDeploymentGeometry(deployment, loadout);
    this.capabilityPlan=CapabilityEngine.prepareMission(this.deployment.capabilityId,this._loadoutPeople(loadout),{objective,entryMode:this.deployment.entryMode});
    this.alarmLevel = Math.max(0,Math.min(100,this.deployment.openingAlarm+(this.capabilityPlan?.effects.openingAlarm||0)+(objective.startAlarm||0)+(this.newspaperModifiers?.openingAlarm||0)+(this.cityModifiers?.openingAlarm||0)));
    this.suspicionLevel=this.deployment.coverIdentity?.openingSuspicion||0;
    this.coverBlown=false;this.maxAlarmLevel=this.alarmLevel;this.maxSuspicionLevel=this.suspicionLevel;this._coverObservedThisTick=false;
    this.reinforcementsSpawned = { at50: false, at100: false };
    this.retreatOrdered = false;
    this._anyoneExtracted = false; // §21.1: loot only counts if it actually got out, not merely touched
    this.directControlId = null;
    this.startedAt = performance.now();
    this.log = [];
    this.powerEvents = [];
    CommandDecisionEngine.reset(this);
    this.securitySuppressed = false;
    this._intervenedThisMission=false;
    this.heroTarget=null;
    this.heroSupport=null;
    this.objectiveCargo = [];
    this.stageHistory = [];
    this._log(`Approaching ${location.name}.`);
    if (this.deployment.entryMode === 'rear') this._log('The crew enters through rear service access.');
    if (this.deployment.entryMode === 'breach') this._log(`${this.deployment.breachActorName} bursts through the perimeter wall.`);
    if (this.deployment.entryMode === 'cover') this._log(`${this.deployment.disguiseActorName} enters as ${this.deployment.coverIdentity.label.toLowerCase()}; security has no confirmed threat.`);
    this._log(`Opening doctrine: ${this.deployment.doctrineLabel}.`);
    if(this.newspaperLead)this._log(`Clarion concept: ${this.newspaperLead.strategy.toUpperCase()} with ${Object.values(this.newspaperLead.preparations).filter(Boolean).length} prepared advantage(s).`);
    if(this.cityModifiers.conditions.length)this._log(`City condition active: ${this.cityModifiers.conditions.map(c=>c.label).join(' · ')}.`);

    const preferredNodes = objective.multiNode ? this.arena.secondary : this.arena.objectives;
    const fallbackNodes = objective.multiNode ? this.arena.objectives : this.arena.secondary;
    const nodes = preferredNodes.length ? preferredNodes : fallbackNodes.length ? fallbackNodes : [this._routeAnchor(this.arena.entry,this.arena.extraction,.55)];
    this.primaryObjectiveNodes = nodes.map((n,i) => ({ id:`primary_${i}`, x:n.x, y:n.y, done:false }));
    this.objectiveProgress = 0;
    this._buildMissionStages(objective, this.primaryObjectiveNodes);

    this.team = this._buildTeam(loadout);
    this.teamManagementModifiers=TeamManagementEngine.missionModifiers((loadout.villainIds||[]));
    this._applyManagementPreparation();
    this._initMissionTelemetry();
    CapabilityEngine.applyMissionPlan(this.capabilityPlan,this.team,this,this.startedAt);
    this._applyDisguiseDeployment();
    this._spreadDeploymentTeam();
    this._applyDeploymentDoctrine();
    // Picked once team size is known — a vehicle whose capacity actually
    // covers the crew beats a faster one that only carries one person out
    // (§14.1's per-vehicle strengths/weaknesses).
    this.vehicle = VehicleEngine.active(this.team.length);
    this._vehicleSlotsUsed = 0; // capacity-gated: only the first `capacity` riders get the speed bonus
    this.guards = this._spawnGuards();
    this.civilians = this._spawnCivilians();
    this._enterStage(0);
    return true;
  },

  _initMissionTelemetry(){
    this._personnelBefore={};
    for(const u of this.team){
      u.damageDealt=0;u.damageTaken=0;u.guardsDowned=0;u.heroDamage=0;u.taskContributions=[];u.cargoSecured=0;u.cargoDelivered=0;
      if(!['supervillain','villain'].includes(u.role))continue;
      const p=u.role==='supervillain'?LegionState.personnel.supervillain:LegionState.personnel.villains.find(v=>v.id===u.id);
      this._personnelBefore[u.id]={morale:p?.morale??null,loyalty:p?.loyalty??null,respect:p?.respect??null,fatigue:p?.fatigue??null,confidence:p?.confidence??null};
    }
  },

  _creditTask(u,label){if(!u?.isNamed||!label)return;u.taskContributions=u.taskContributions||[];if(!u.taskContributions.includes(label))u.taskContributions.push(label);},

  _applyManagementPreparation(){const m=FacilityManager.ensure(),mods=this.managementModifiers,teamMods=this.teamManagementModifiers||{powerMult:1,speedMult:1,gearMult:1,cohesion:50},news=this.newspaperModifiers||{powerMult:1,speedMult:1,carryBonus:0};for(const u of this.team){u.power*=mods.powerMult*teamMods.powerMult*news.powerMult;u.speed*=mods.speedMult*teamMods.speedMult*news.speedMult;u.carrySpeedBonus=(u.carrySpeedBonus||0)+news.carryBonus;u.hp+=mods.resilienceBonus;u.maxHp+=mods.resilienceBonus;}if(m.policies.autoUseGear&&m.gearKits>0){m.gearKits--;this.managementLoadout.gear=true;for(const u of this.team){u.power*=1.1*teamMods.gearMult;u.hp+=1;u.maxHp+=1;}this._log('Workshop field gear issued to the crew.');}if(m.policies.autoUseMedical&&m.medicalKits>0){m.medicalKits--;this.managementLoadout.medical=true;for(const u of this.team){u.hp+=2;u.maxHp+=2;}this._log('Medical kits issued before deployment.');}this._log(`Team cohesion assessed at ${Math.round(teamMods.cohesion)}%.`);},

  _cloneArena(source) {
    return {
      ...source,
      grid: source.grid.map(row => row.slice()),
      entry: { ...source.entry }, extraction: { ...source.extraction },
      objectives: (source.objectives || []).map(n => ({...n})), secondary: (source.secondary || []).map(n => ({...n})),
    };
  },

  _loadoutPeople(loadout) {
    const people=[];
    if(loadout.attends&&LegionState.personnel.supervillain)people.push(LegionState.personnel.supervillain);
    for(const id of loadout.villainIds||[]){const v=LegionState.personnel.villains.find(v=>v.id===id);if(v)people.push(v);}
    return people;
  },

  _applyDeploymentGeometry(raw, loadout) {
    const people=this._loadoutPeople(loadout),capabilityActor=CapabilityEngine.personForMissionAbility(raw?.capabilityId,people),requestedStrong=people.find(p=>p.id===raw?.strongCharacterId),strong=[capabilityActor,requestedStrong,...people].find(p=>p&&(characterPowerKit(p)?.active.effects.includes('breach')||p.powerId==='strength_smash'));
    const disguise=people.find(p=>characterPowerKit(p)?.passive?.type==='disguise');
    let doctrine=['covert','coordinated','shock'].includes(raw?.doctrine)?raw.doctrine:'standard';
    let entryMode=['front','rear','breach','cover'].includes(raw?.entryMode)?raw.entryMode:'front';
    if(entryMode==='cover'&&!disguise)entryMode='front';
    if(entryMode==='cover'&&doctrine==='shock')doctrine='covert';
    let breachCell=null,breachActorName=null;
    if(entryMode==='rear'){
      const old=this.arena.entry;this.arena.entry=this.arena.extraction;this.arena.extraction=old;
    }else if(entryMode==='breach'){
      const c=raw?.breachCell,x=Math.round(c?.x),y=Math.round(c?.y);
      const perimeter=x===0||y===0||x===this.arena.cols-1||y===this.arena.rows-1;
      const adjacentFloor=[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].some(([ax,ay])=>this._inBoundsForArena(ax,ay)&&this.arena.grid[ay][ax]===0);
      if(strong&&Number.isFinite(x)&&Number.isFinite(y)&&this._inBoundsForArena(x,y)&&perimeter&&this.arena.grid[y][x]===1&&adjacentFloor){
        this.arena.grid[y][x]=0;this.arena.entry={x,y};breachCell={x,y};breachActorName=strong.name;
      }else entryMode='front';
    }
    const coverIdentity=entryMode==='cover'?(MISSION_COVER_IDENTITIES[raw?.coverIdentityId]||MISSION_COVER_IDENTITIES.service_staff):null;
    const entryAlarm=entryMode==='breach'?16:entryMode==='rear'?6:0;
    const doctrineAlarm=doctrine==='shock'?18:doctrine==='coordinated'?5:0;
    return {entryMode,doctrine,doctrineLabel:{standard:'Standard Entry',covert:'Covert Approach',coordinated:'Coordinated Push',shock:'Shock Assault'}[doctrine],openingAlarm:entryAlarm+doctrineAlarm,breachCell,breachActorName,disguiseActorId:disguise?.id||null,disguiseActorName:disguise?.name||null,coverIdentityId:coverIdentity?.id||null,coverIdentity,capabilityId:raw?.capabilityId||null,orders:{...(raw?.orders||{})}};
  },

  _inBoundsForArena(x,y){return x>=0&&y>=0&&x<this.arena.cols&&y<this.arena.rows;},

  _applyDeploymentDoctrine() {
    if(this.deployment.doctrine==='standard')return;
    const until=this.startedAt+(this.deployment.doctrine==='covert'?12000:10000);
    for(const u of this.team){
      if(this.deployment.doctrine==='covert')u._concealedUntil=until;
      else if(this.deployment.doctrine==='coordinated')u._deploymentSpeedUntil=until;
      else if(this.deployment.doctrine==='shock')u._deploymentPowerUntil=until;
    }
  },

  _applyDisguiseDeployment(){
    if(this.deployment.entryMode!=='cover')return;
    const unit=this.team.find(u=>u.characterId===this.deployment.disguiseActorId||u.id===this.deployment.disguiseActorId);
    if(!unit?.disguiseCapable){this.deployment.entryMode='front';this.deployment.coverIdentity=null;return;}
    unit.disguised=true;unit.coverIdentityId=this.deployment.coverIdentityId;unit.coverIdentityLabel=this.deployment.coverIdentity.label;unit.coverIntegrity=100;
    unit.standingOrder=unit.standingOrder==='advance'?'deep_cover':unit.standingOrder;
    for(const ally of this.team){if(ally===unit)continue;ally.state='standby';ally._coverReserve=true;ally._reserveReason=`Waiting outside while ${unit.name} works under cover`;}
    this._creditTask(unit,`Assumed ${this.deployment.coverIdentity.label.toLowerCase()} identity`);
    if(this.team.some(u=>u._coverReserve))this._log('The rest of the crew holds outside as an emergency reserve; entering now would expose the borrowed identity.');
  },

  _spreadDeploymentTeam() {
    const start=this.arena.entry,key=(x,y)=>`${x},${y}`,seen=new Set([key(start.x,start.y)]),queue=[{x:start.x,y:start.y}],cells=[];
    while(queue.length&&cells.length<this.team.length){const c=queue.shift();if(this.arena.grid[c.y]?.[c.x]===0)cells.push(c);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=c.x+dx,y=c.y+dy,k=key(x,y);if(this._inBoundsForArena(x,y)&&this.arena.grid[y][x]===0&&!seen.has(k)){seen.add(k);queue.push({x,y});}}}
    const ordered=[...this.team];
    if(this.deployment.entryMode==='breach'){const strongIndex=ordered.findIndex(u=>u.powerId==='strength_smash');if(strongIndex>0)ordered.unshift(...ordered.splice(strongIndex,1));}
    ordered.forEach((u,i)=>{const c=cells[i]||start;u.x=c.x;u.y=c.y;});
  },

  // Turn one generic destination into a sequence of tactical jobs. Anchor
  // points are sampled from real walkable routes, so reconnaissance,
  // security work and cleanup happen in the physical arena rather than in a
  // modal or as instant bookkeeping.
  _routeAnchor(from,to,ratio){
    const path=this.findPath(Math.round(from.x),Math.round(from.y),Math.round(to.x),Math.round(to.y));
    if(!path?.length)return{x:to.x,y:to.y};
    return{...path[Math.max(0,Math.min(path.length-1,Math.floor((path.length-1)*ratio)))]};
  },

  _buildMissionStages(objective,primaryNodes){
    this.missionProfile=missionOperationProfileFor(objective);
    const primary=primaryNodes[0]||this.arena.entry;
    const anchors={
      recon:this._routeAnchor(this.arena.entry,primary,.34),
      security:this._routeAnchor(this.arena.entry,primary,.68),
      cleanup:this._routeAnchor(primary,this.arena.extraction,.42),
    };
    const templates=this.missionProfile.stages.map(s=>({...s}));
    if(this.deployment?.entryMode==='cover')templates.unshift({id:'pass_checkpoint',label:'PASS THE IDENTITY CHECKPOINT',short:'CHECKPOINT',type:'interact',source:'recon',interactionMs:2100,effect:'reinforce_cover',preferredOrders:['deep_cover','infiltrator']});
    if(this.newspaperLead&&typeof NewspaperEngine!=='undefined'){
      const agenda=NewspaperEngine.agendaStage(this.newspaperLead.id);
      if(agenda)templates.splice(Math.max(1,templates.length-1),0,agenda);
    }
    this.missionStages=templates.map((template,index)=>{
      let nodes;
      if(template.type==='primary')nodes=primaryNodes;
      else{
        const source=template.source==='secondary'?(this.arena.secondary[template.nodeIndex||0]||primary):template.source==='primary'?primary:(anchors[template.source]||primary);
        nodes=[{id:`${template.id}_0`,x:source.x,y:source.y,done:false}];
      }
      const holdMs=template.holdMs?Math.max(1000,Math.round(template.holdMs*CapabilityEngine.holdMultiplier(this.capabilityPlan))):template.holdMs;
      return{...template,holdMs,index,nodes,completed:false,holdProgress:0,startedAt:0};
    });
    this.stageIndex=-1;
    this.objectiveNodes=[];
  },

  currentStage(){return this.missionStages[this.stageIndex]||null;},
  currentStageLabel(){return this.phase==='extraction'?'EXTRACT THE CREW AND SECURED ASSETS':this.currentStage()?.label||'APPROACH';},

  _enterStage(index){
    this.stageIndex=index;
    if(index>=this.missionStages.length){
      this.phase='extraction';this.objectiveNodes=[];
      this._log(this.objectiveCargo.length?'Primary work complete — get the secured assets to extraction.':'Primary work complete — withdraw the crew.');
      if(this.guards.some(g=>g.state!=='downed'&&g.state!=='removed'))CommandDecisionEngine.extraction(this);
      return;
    }
    const stage=this.missionStages[index];
    stage.startedAt=performance.now();this.phase=stage.id;this.objectiveNodes=stage.nodes;
    for(const u of this.team){u.interactingAt=0;u.currentInteractionMs=0;u.path=null;u._stageAssignment=null;}
    this._log(`New instruction: ${stage.label}.`);
    if(stage.spawnHeroTarget)this._spawnHeroTarget(stage);
    if(index>0&&!stage.spawnHeroTarget)CommandDecisionEngine.routeComplication(this,stage);
  },

  _advanceStage(stage=this.currentStage()){
    if(!stage||stage.completed)return;
    stage.completed=true;
    this._applyStageEffect(stage);
    this.stageHistory.push({id:stage.id,label:stage.label,completedAt:this._elapsedLabel()});
    this._log(`${stage.label} complete.`);
    this._enterStage(this.stageIndex+1);
  },

  _applyStageEffect(stage){
    if(stage.effect==='disable_security'){
      this.securitySuppressed=true;this.alarmLevel=Math.max(0,this.alarmLevel-15);
      this._log('Cameras and local alarms are suppressed.');
    }else if(stage.effect==='wipe_traces'){
      this.alarmLevel=Math.max(0,this.alarmLevel-20);
      this._log('The crew erases its access trail.');
    }else if(stage.effect==='open_route'){
      for(const u of this.team)u._haulageRouteBonus=.08;
      this._log('A clear haulage route to the exit is established.');
    }else if(stage.effect==='reinforce_cover'){
      this._changeSuspicion(-22,'Credentials withstand inspection');
      const operative=this.team.find(u=>u.disguised);if(operative)operative.coverIntegrity=Math.min(100,(operative.coverIntegrity||100)+20);
      this._log('The borrowed identity survives the checkpoint and gains deeper access.');
    }
  },

  _spawnHeroTarget(_stage=null,forcedHero=null,reason=null){
    if(this.heroTarget&&this.heroTarget.state!=='downed')return this.heroTarget;
    const hero=forcedHero||HEROES_V2?.[this.objectiveDef.heroId]||Object.values(HEROES_V2||{})[0];
    if(!hero)return null;
    const spawn=this._routeAnchor(this.arena.extraction,this.primaryObjectiveNodes[0]||this.arena.entry,.35);
    const might=hero.stats?.power||hero.power||7,resilience=hero.stats?.resilience||7;
    this.heroTarget={id:`hero_target_${hero.id}`,heroId:hero.id,name:hero.heroName,colorHex:hero.colorHex,x:spawn.x,y:spawn.y,path:null,pathIdx:0,hp:10+resilience,maxHp:10+resilience,power:Math.max(5,might*.8),speed:2.65,state:'pursuit',alerted:true,isHeroTarget:true,waitUntil:0};
    if(typeof HeroStrategyEngine!=='undefined'){
      const prepared=HeroStrategyEngine.prepareEncounter(hero.id);this.heroTarget.hp*=prepared.hpMult;this.heroTarget.maxHp*=prepared.hpMult;this.heroTarget.power*=prepared.powerMult;this.heroTarget.speed*=prepared.speedMult;this.heroTarget.heroStrategyCondition=prepared.label;
      if(prepared.label)this._log(`${prepared.label}: the Legion's Hero Watch preparation takes effect.`);
      HeroStrategyEngine.applyMissionDoctrine(hero.id,this.heroTarget,this);
    }
    PowerSystem.applyPassiveModifiers(this.heroTarget);PowerSystem.applyCharacterModifiers(this.heroTarget);
    this.guards.push(this.heroTarget);this._intervenedThisMission=true;
    let support=null;if(typeof HeroStrategyEngine!=='undefined'){const candidate=HeroStrategyEngine.teamUpCandidate(hero.id,this.location,this.objectiveDef);if(candidate)support=this._spawnHeroSupport(candidate.hero,hero);}
    const brief=typeof HeroStrategyEngine!=='undefined'?HeroStrategyEngine.arrivalBrief(hero.id,reason||`${hero.heroName} has answered the bait and entered the operation area.`,support?.heroId):null;
    const arrivalReason=brief?.reason||reason||`${hero.heroName} has answered the bait and entered the operation area.`;
    this._log(reason?`${hero.heroName} intercepts the operation after the security alert.`:`${hero.heroName} answers the bait and enters the trap.`);
    if(support)this._log(`HERO TEAM-UP — ${support.name} joins ${hero.heroName} in the operation area.`);
    if(this.onHeroArrival)this.onHeroArrival(hero,{context:'mission',reason:arrivalReason,quote:brief?.quote||hero.arrivalLine,supportHero:support?HEROES_V2[support.heroId]:null,doctrine:brief?.doctrine||null,branch:brief?.branch||null,story:brief?.story||null});
    CommandDecisionEngine.heroArrival(this,hero,this.heroTarget,support?HEROES_V2[support.heroId]:null);
    return this.heroTarget;
  },

  _spawnHeroSupport(hero,primary){
    if(!hero||this.heroSupport)return this.heroSupport;const anchor=this._routeAnchor(this.arena.extraction,this.primaryObjectiveNodes[0]||this.arena.entry,.28),spawn={x:Math.max(1,Math.min(this.arena.cols-2,anchor.x+1)),y:anchor.y};
    const might=hero.stats?.power||hero.power||7,resilience=hero.stats?.resilience||7,unit={id:`hero_support_${hero.id}`,heroId:hero.id,name:hero.heroName,colorHex:hero.colorHex,x:spawn.x,y:spawn.y,path:null,pathIdx:0,hp:10+resilience,maxHp:10+resilience,power:Math.max(5,might*.8),speed:2.65,state:'pursuit',alerted:true,isHeroTarget:true,isHeroSupport:true,waitUntil:0};
    if(typeof HeroStrategyEngine!=='undefined'){const prepared=HeroStrategyEngine.prepareEncounter(hero.id);unit.hp*=prepared.hpMult;unit.maxHp*=prepared.hpMult;unit.power*=prepared.powerMult;unit.speed*=prepared.speedMult;unit.heroStrategyCondition=prepared.label;HeroStrategyEngine.applyMissionDoctrine(hero.id,unit,this,true);HeroStrategyEngine.recordTeamUp(primary.id,hero.id);}
    PowerSystem.applyPassiveModifiers(unit);PowerSystem.applyCharacterModifiers(unit);this.guards.push(unit);this.heroSupport=unit;return unit;
  },

  _applyStandingOrder(unit,person,defaultOrder='advance'){
    const requested=this.deployment?.orders?.[person?.id]||this.deployment?.orders?.[unit.id]||defaultOrder;
    unit.standingOrder=MISSION_STANDING_ORDERS[requested]?requested:defaultOrder;
    if(unit.standingOrder==='infiltrator'){unit.detectionRadiusOverride=Math.min(unit.detectionRadiusOverride||3.2,2.35);unit.alarmMultiplier=Math.min(unit.alarmMultiplier||1,.72);}
    if(unit.standingOrder==='deep_cover'){unit.disguiseOrderMult=.68;unit.interactionOrderBonus=.18;}
    if(unit.standingOrder==='technician')unit.interactionOrderBonus=.28;
    if(unit.standingOrder==='carrier')unit.carrySpeedBonus=(unit.carrySpeedBonus||0)+.18;
    if(unit.standingOrder==='enforcer')unit.power*=1.06;
    return unit;
  },

  _buildTeam(loadout) {
    const team = [];
    const entry = this.arena.entry;
    if (loadout.attends) {
      const sv = LegionState.personnel.supervillain;
      const unit = {
        id: 'sv', name: sv.name, colorHex: sv.colorHex, portrait: sv.portrait,
        characterId:sv.id, role: 'supervillain', isNamed: true, powerId: sv.powerId,
        x: entry.x, y: entry.y, path: null, pathIdx: 0,
        hp: 10, maxHp: 10, power: (sv.stats?.power || 5) * 0.9, speed: 2.6,
        state: 'active', interactingAt: 0,
        courage: this._courageFromPersonality(sv.personality), loyaltyToLeader: 1,
      };
      PowerSystem.applyPassiveModifiers(unit);
      PowerSystem.applyCharacterModifiers(unit);
      team.push(this._applyStandingOrder(unit,sv,recommendedMissionOrder(sv)));
    }
    for (const villainId of loadout.villainIds || []) {
      const v = LegionState.personnel.villains.find(v => v.id === villainId);
      if (!v || v.status !== 'active') continue;
      const unit = {
        id: v.id, name: v.name, colorHex: v.colorHex, portrait: v.portrait,
        characterId:v.id, role: 'villain', isNamed: true, powerId: v.powerId,
        x: entry.x, y: entry.y, path: null, pathIdx: 0,
        hp: 8, maxHp: 8, power: (v.stats?.power || 5) * 0.85, speed: 2.4,
        state: 'active', interactingAt: 0,
        courage: this._courageFromPersonality(v.personality), loyaltyToLeader: (v.loyalty || 50) / 100,
      };
      PowerSystem.applyPassiveModifiers(unit);
      PowerSystem.applyCharacterModifiers(unit);
      TeamManagementEngine.applyUnitReadiness(v,unit);
      team.push(this._applyStandingOrder(unit,v,recommendedMissionOrder(v)));

      // A Villain's Henchmen come with them — the "recognisable entourage"
      // (bible 17.2, Canvas spec §8.3). No powers of their own, but bound
      // loyalty means they defend and rescue their Villain above all else.
      const henchmen = (LegionState.personnel.henchmen || []).filter(h => h.assignedVillainId === v.id && h.status === 'available');
      for (const h of henchmen) {
        team.push(this._applyStandingOrder({
          id: h.id, name: h.name, colorHex: v.colorHex, portrait: null,
          role: 'henchman', isNamed: true, assignedVillainId: v.id,
          x: entry.x, y: entry.y, path: null, pathIdx: 0,
          hp: 6, maxHp: 6, power: 2.4 + (h.competence || 5) * 0.25, speed: 2.3,
          state: 'active', interactingAt: 0,
          courage: Math.min(1, Math.max(0, (h.bravery || 5) / 10)), loyaltyToLeader: (h.loyaltyToVillain || 50) / 100,
        },h,'bodyguard'));
      }
    }
    const pool=LegionState.personnel.minionPool,quality=MINION_POOL_CONFIG.qualityTiers[pool.qualityTier]?.effectivenessModifier||1,equipment=MINION_POOL_CONFIG.equipmentTiers[pool.equipmentTier]?.costModifier||1;
    const minionCount = typeof MinionEngine==='undefined'?(pool.budgetPct<=0?0:Math.max(1,Math.min(6,Math.round(pool.budgetPct/8)))):MinionEngine.fieldSquadSize();
    for (let i = 0; i < minionCount; i++) {
      team.push(this._applyStandingOrder({
        id: `minion_${Date.now()}_${i}`, name: 'Minion', colorHex: '#8899aa', portrait: null,
        role: 'minion', isNamed: false,
        x: entry.x, y: entry.y, path: null, pathIdx: 0,
        hp: 3*quality, maxHp: 3*quality, power: 2.2*quality*Math.min(1.25,.75+equipment*.25), speed: 2.2,
        state: 'active', interactingAt: 0,
      },null,i%2?'advance':'enforcer'));
    }
    return team;
  },

  // Maps a personality's riskTolerance to a 0-1 courage score used for
  // self-preservation behaviour (Canvas spec §7.1/§7.2) — not a stat readout.
  _courageFromPersonality(personality) {
    const risk = personality?.riskTolerance;
    if (risk === 'reckless' || risk === 'bold') return 0.9;
    if (risk === 'calculated' || risk === 'steady') return 0.6;
    if (risk === 'cautious') return 0.3;
    return 0.5;
  },

  // A vehicle's speedBonus only helps as many people as it has seats for
  // (§14.1's per-vehicle strengths/weaknesses — a motorcycle is "excellent
  // solo extraction, useless for a crew"). Each unit claims a seat at most
  // once, the first time it heads for extraction, and keeps that answer for
  // the rest of its run rather than re-rolling every tick.
  _vehicleSpeedMult(u) {
    if (!this.vehicle) return 1;
    if (u._vehicleBoosted === undefined) {
      u._vehicleBoosted = this._vehicleSlotsUsed < this.vehicle.capacity;
      if (u._vehicleBoosted) this._vehicleSlotsUsed++;
    }
    return u._vehicleBoosted ? 1 + this.vehicle.speedBonus : 1;
  },

  _vehicleDamageChance() {
    if (!this.vehicle) return 0;
    return Math.max(0.1, 0.34 - (this.vehicle.durability || 3) * 0.04);
  },

  _spawnGuards() {
    const profile = this.location.guardProfile;
    const [min, max] = profile.count;
    const count = Math.max(0,min + Math.floor(Math.random() * (max - min + 1))+(this.newspaperModifiers?.guardDelta||0)+(this.cityModifiers?.guardDelta||0)+CapabilityEngine.guardDelta(this.capabilityPlan));
    const guards = [];
    const { cols, rows, grid } = this.arena;
    for (let i = 0; i < count; i++) {
      let x, y, tries = 0;
      do {
        x = 2 + Math.floor(Math.random() * (cols - 4));
        y = 2 + Math.floor(Math.random() * (rows - 4));
        tries++;
      } while (grid[y][x] === 1 && tries < 40);
      guards.push({
        id: `guard_${i}`, x, y, path: null, pathIdx: 0,
        hp: profile.hp, maxHp: profile.hp, power: profile.power, speed: profile.speed,
        state: 'patrol', alerted: false, waitUntil: 0, _facingAngle:Math.random()*Math.PI*2,
      });
    }
    return guards;
  },

  // A few unarmed bystanders make the location feel inhabited rather than
  // a combat arena (Canvas spec §13.4). Deliberately no schedules/routines —
  // they just idle until danger is close, then flee toward extraction.
  _spawnCivilians() {
    const count = 1 + Math.floor(Math.random() * 3); // 1-3
    const civilians = [];
    for (let i = 0; i < count; i++) {
      const cell = this.randomFloorCell();
      civilians.push({
        id: `civ_${i}`, x: cell.x, y: cell.y, path: null, pathIdx: 0,
        state: 'present', fleeing: false,
      });
    }
    return civilians;
  },

  _updateCivilians(dt) {
    for (const c of this.civilians) {
      if (c.state !== 'present') continue;
      // Once startled, a civilian commits to reaching safety rather than
      // calming back down the instant danger is briefly a step further
      // away — a real panicked bystander doesn't flicker in and out of it.
      if (!c.fleeing) {
        const dangerDist = this._nearestDangerDist(c.x, c.y);
        if (dangerDist !== null && dangerDist < 3) {
          c.fleeing = true;
          this._log('A civilian flees the chaos.');
        }
      }
      if (c.fleeing) {
        this._pathIfNeeded(c, this.arena.extraction.x, this.arena.extraction.y);
        this._advance(c, 3.2, dt);
        if (Math.hypot(c.x - this.arena.extraction.x, c.y - this.arena.extraction.y) < 0.6) c.state = 'fled';
      }
    }
  },

  _nearestDangerDist(x, y) {
    let best = Infinity;
    for (const g of this.guards) {
      if (g.state === 'downed' || !g.alerted) continue;
      best = Math.min(best, Math.hypot(g.x - x, g.y - y));
    }
    for (const u of this.team) {
      if (u.state !== 'active') continue;
      best = Math.min(best, Math.hypot(u.x - x, u.y - y));
    }
    return best === Infinity ? null : best;
  },

  // ── PATHING (simple blocked-cell grid, distinct from LairGeometry's edge-wall model) ──

  _inBounds(x, y) { return x >= 0 && y >= 0 && x < this.arena.cols && y < this.arena.rows; },
  _blocked(x, y) { return !this._inBounds(x, y) || this.arena.grid[y][x] === 1; },

  findPath(x1, y1, x2, y2) {
    if (this._blocked(x2, y2)) return null;
    if (x1 === x2 && y1 === y2) return [{ x: x1, y: y1 }];
    const key = (x, y) => `${x},${y}`;
    const visited = new Set([key(x1, y1)]);
    const queue = [{ x: x1, y: y1, path: [{ x: x1, y: y1 }] }];
    const deltas = [[1,0],[-1,0],[0,1],[0,-1]];
    while (queue.length) {
      const cur = queue.shift();
      for (const [dx, dy] of deltas) {
        const nx = cur.x + dx, ny = cur.y + dy;
        if (this._blocked(nx, ny) || visited.has(key(nx, ny))) continue;
        const nextPath = [...cur.path, { x: nx, y: ny }];
        if (nx === x2 && ny === y2) return nextPath;
        visited.add(key(nx, ny));
        queue.push({ x: nx, y: ny, path: nextPath });
      }
    }
    return null;
  },

  randomFloorCell() {
    const { cols, rows, grid } = this.arena;
    let x, y, tries = 0;
    do { x = Math.floor(Math.random() * cols); y = Math.floor(Math.random() * rows); tries++; }
    while (grid[y][x] === 1 && tries < 60);
    return { x, y };
  },

  // ── DIRECT CONTROL ──────────────────────────────────────────

  setDirectControl(unitId) { this.directControlId = unitId; },
  releaseDirectControl() { this.directControlId = null; },

  moveDirectControlTo(x, y) {
    const unit = this.team.find(u => u.id === this.directControlId);
    if (!unit || unit.state !== 'active') return false;
    const path = this.findPath(Math.round(unit.x), Math.round(unit.y), x, y);
    if (path) { unit.path = path; unit.pathIdx = 0; unit._manual = true; return true; }
    return false;
  },

  useCharacterPower(unitId,x,y,now=performance.now()){
    const unit=this.team.find(u=>u.id===unitId&&u.isNamed);
    if(!unit||unit.state!=='active')return{ok:false,reason:'That character cannot act.'};
    return PowerSystem.activateCharacterPower(unit,this,{x,y},now,{mode:'mission',hostiles:this.guards,allies:this.team});
  },

  orderRetreat() {
    this.retreatOrdered = true;
    this.phase = 'extraction';
    this._log('Retreat ordered — team heading to extraction.');
  },

  // ── UPDATE ───────────────────────────────────────────────────

  update(dt, now) {
    if (!this.active) return;
    if (now - this.startedAt > this.maxDurationMs && !this.retreatOrdered) this.orderRetreat();

    this._updateAlarm(dt);
    this._coverObservedThisTick=false;
    this._updateGuards(dt, now);
    this._updateCover(dt);
    this._updateTeam(dt, now);
    this._updateMissionStage(dt, now);
    this._updateCivilians(dt);
    CommandDecisionEngine.scan(this,now);

    const allResolved = this.team.every(u => u.state !== 'active');
    if (allResolved) this._end();
  },

  // Human-readable current-goal label for one team unit — single source of
  // truth for both the debug overlay and any future AAR dump (Canvas spec
  // §21: "show AI current goal ... and reason for last goal change").
  _unitGoalLabel(u) {
    if (u.state !== 'active') return u.state;
    if (u.id === this.directControlId && u._manual) return 'player-controlled';
    if (u._selfFleeing) return 'fleeing (self-preservation)';
    if (u.rescueTargetId) {
      const t = this.team.find(t => t.id === u.rescueTargetId);
      return t?.carriedBy === u.id ? `carrying ${t.name} to extraction` : `moving to rescue ${t ? t.name : '?'}`;
    }
    if (this.retreatOrdered) return 'retreating to extraction';
    if(u.objectiveCargoIds?.length)return `carrying secured asset to extraction (${MISSION_STANDING_ORDERS[u.standingOrder]?.label||'crew order'})`;
    const order=MISSION_STANDING_ORDERS[u.standingOrder]?.label||'Advance';
    if(this.phase==='extraction')return u.standingOrder==='rearguard'?'holding the extraction route':`withdrawing under ${order}`;
    if(u._stageAssignment)return `${order}: ${this.currentStage()?.short||'mission task'}`;
    if(u.standingOrder==='enforcer')return `${order}: seeking opposition`;
    if(u.standingOrder==='bodyguard')return `${order}: covering specialist`;
    if(u.standingOrder==='rearguard')return `${order}: securing exit`;
    return `${order}: supporting ${this.currentStage()?.short||'operation'}`;
  },

  _updateAlarm(dt) {
    const anyAlerted = this.guards.some(g => g.alerted);
    const personalMult=this.team.filter(u=>u.state==='active'&&u.alarmMultiplier).reduce((m,u)=>Math.min(m,u.alarmMultiplier),1);
    const securityMult=this.securitySuppressed?.52:1;
    this.alarmLevel = Math.min(100, this.alarmLevel + (anyAlerted ? 6 : 0.5) * personalMult * securityMult * (this.newspaperModifiers?.alarmMult||1) * CapabilityEngine.alarmMultiplier(this.capabilityPlan) * dt);
    this.maxAlarmLevel=Math.max(this.maxAlarmLevel||0,this.alarmLevel);
    if (this.alarmLevel >= 50 && !this.reinforcementsSpawned.at50) {
      this.reinforcementsSpawned.at50 = true;
      this.guards.push(...this._spawnGuards().slice(0, 1));
      this._log('Additional security responds to the alarm.');
      if(!this._intervenedThisMission&&!this.objectiveDef.heroId&&typeof AttentionEngine!=='undefined'){
        const intervention=AttentionEngine.missionInterventionCandidate(this.location,this.objectiveDef);
        if(intervention){intervention.dossier.encounterHistory.push({type:'intervention',locationId:this.location.id,objectiveId:this.objectiveDef.id,at:Date.now()});this._spawnHeroTarget(null,intervention.hero,`${intervention.hero.heroName} picked up the security broadcast and has come to stop this operation.`);}
      }
    }
    if (this.alarmLevel >= 100 && !this.reinforcementsSpawned.at100) {
      this.reinforcementsSpawned.at100 = true;
      this.guards.push(...this._spawnGuards().slice(0, 2));
      this._log('Full security lockdown — reinforcements flood in.');
      CommandDecisionEngine.lockdown(this);
    }
  },

  suspicionState(){
    if(this.coverBlown||this.suspicionLevel>=100)return{label:'COVER BLOWN',className:'blown',detail:'Security has confirmed the false identity.'};
    if(this.suspicionLevel>=75)return{label:'CHALLENGED',className:'challenged',detail:'One more inconsistency may expose the operative.'};
    if(this.suspicionLevel>=45)return{label:'QUESTIONED',className:'questioned',detail:'Guards are comparing the identity against local procedure.'};
    if(this.suspicionLevel>=20)return{label:'NOTICED',className:'noticed',detail:'The disguise is attracting scrutiny.'};
    return{label:'ACCEPTED',className:'accepted',detail:'The operative currently reads as authorised personnel.'};
  },

  _changeSuspicion(amount,reason=null){
    if(!this.team.some(u=>u.disguised)||this.coverBlown)return this.suspicionLevel;
    const before=this.suspicionLevel;
    this.suspicionLevel=Math.max(0,Math.min(100,before+amount));
    this.maxSuspicionLevel=Math.max(this.maxSuspicionLevel||0,this.suspicionLevel);
    const operative=this.team.find(u=>u.disguised);if(operative)operative.coverIntegrity=Math.max(0,100-this.suspicionLevel);
    if(reason&&Math.floor(before/25)!==Math.floor(this.suspicionLevel/25))this._log(`${reason}: suspicion is now ${Math.round(this.suspicionLevel)}%.`);
    if(before<75&&this.suspicionLevel>=75&&operative)CommandDecisionEngine.coverCrisis(this,operative);
    if(this.suspicionLevel>=100)this._breakCover(operative,reason||'The false identity fails under scrutiny');
    return this.suspicionLevel;
  },

  _isCovered(unit){return!!(unit?.disguised&&!this.coverBlown&&unit.state==='active');},

  _breakCover(unit,reason='The operative is identified'){
    if(this.coverBlown)return;
    this.coverBlown=true;this.suspicionLevel=100;this.maxSuspicionLevel=100;
    if(unit){unit.disguised=false;unit.coverIntegrity=0;}
    const reserve=this.team.filter(u=>u._coverReserve&&u.state==='standby');
    for(const ally of reserve){ally.state='active';ally._coverReserve=false;ally.x=this.arena.entry.x;ally.y=this.arena.entry.y;ally.path=null;ally.pathIdx=0;}
    for(const g of this.guards)if(g.state!=='downed')g.alerted=true;
    this.alarmLevel=Math.max(35,this.alarmLevel);this.maxAlarmLevel=Math.max(this.maxAlarmLevel,this.alarmLevel);
    this._log(`${reason}. COVER BLOWN — the security network confirms a hostile identity.`);
    if(reserve.length)this._log(`Emergency signal sent — ${reserve.length} reserve operative${reserve.length===1?' enters':'s enter'} through the planned access point.`);
  },

  _scrutinizeDisguise(guard,unit,dt){
    this._coverObservedThisTick=true;guard.scrutinisingUnitId=unit.id;
    const dist=Math.hypot(unit.x-guard.x,unit.y-guard.y),stage=this.currentStage();
    const depthDen=Math.max(1,Math.hypot((this.primaryObjectiveNodes[0]?.x??this.arena.extraction.x)-this.arena.entry.x,(this.primaryObjectiveNodes[0]?.y??this.arena.extraction.y)-this.arena.entry.y));
    const depth=Math.min(1.3,Math.hypot(unit.x-this.arena.entry.x,unit.y-this.arena.entry.y)/depthDen);
    let rate=dist<1.35?5.4:2.1;if(unit.interactingAt)rate+=5.5;if(stage?.type==='primary')rate+=3.2;if(depth>.72)rate+=2.4;
    const identity=this.deployment.coverIdentity||MISSION_COVER_IDENTITIES.service_staff;
    const org=TeamManagementEngine.organisationModifiers?.().missionSuspicionMult||1;
    rate*=identity.suspicionMult*(unit.disguiseSuspicionMult||1)*(unit.disguiseOrderMult||1)*org*CapabilityEngine.suspicionMultiplier(this.capabilityPlan);
    guard.suspicion=Math.max(guard.suspicion||0,this.suspicionLevel);this._changeSuspicion(rate*dt,'Security scrutiny tightens');guard.suspicion=this.suspicionLevel;
  },

  _updateCover(dt){
    if(this.coverBlown||!this.team.some(u=>u.disguised))return;
    if(!this._coverObservedThisTick&&this.suspicionLevel>0)this._changeSuspicion(-.55*dt);
    this.maxSuspicionLevel=Math.max(this.maxSuspicionLevel||0,this.suspicionLevel);
  },

  _applyMisdirection(unit,guards,now){
    if(!this._isCovered(unit))return;
    this._changeSuspicion(-30,`${unit.name} supplies a convincing instruction`);
    for(const g of guards){g._misdirectedUntil=now+5200;g.scrutinisingUnitId=null;g.suspicion=Math.max(0,(g.suspicion||0)-35);g.alerted=false;g.path=null;g._tx=null;g._ty=null;}
    this._creditTask(unit,'Redirected security under false authority');
    this._log(`${unit.name}'s borrowed authority sends ${guards.length} guard${guards.length===1?'':'s'} away from the covert route.`);
  },

  _updateGuards(dt, now) {
    for (const g of this.guards) {
      if (g.state === 'downed') continue;
      if (PowerSystem.isDisabled(g, now)) continue; // mind control — out of the fight for a beat
      if(g._misdirectedUntil&&now<g._misdirectedUntil){if(!g.path||g.pathIdx>=g.path.length-1){const dest=this.randomFloorCell();g.path=this.findPath(Math.round(g.x),Math.round(g.y),dest.x,dest.y);g.pathIdx=0;}this._advance(g,g.speed*.72*CapabilityEngine.guardSpeedMultiplier(this.capabilityPlan),dt);continue;}
      if(g._charmedUntil&&now<g._charmedUntil){
        const other=this.guards.find(o=>o!==g&&o.state!=='downed'&&Math.hypot(o.x-g.x,o.y-g.y)<2.5);
        if(other){other.hp-=g.power*.12;if(other.hp<=0){other.state='downed';this._log('A controlled guard turned on the security detail.');}}
        continue;
      }
      if (!g.alerted) {
        const detectRange = this.securitySuppressed?2.55:3.2;
        const detected = this.team.filter(u => {
          if(u.state!=='active')return false;
          const base=u.detectionRadiusOverride||detectRange;
          const effective=u._concealedUntil&&now<u._concealedUntil?Math.min(base,2.05):base;
          return this._withinGuardAwareness(g,u,effective);
        });
        const exposed=detected.find(u=>!this._isCovered(u));
        if (exposed) { g.alerted = true;g.scrutinisingUnitId=null; this._log('A guard sounds the alarm!'); }
        else {
          for(const covered of detected)this._scrutinizeDisguise(g,covered,dt);
          if(this.coverBlown){g.alerted=true;continue;}
          if (!g.path || g.pathIdx >= g.path.length - 1) {
            if (performance.now() < g.waitUntil) continue;
            const dest = this.randomFloorCell();
            g.path = this.findPath(Math.round(g.x), Math.round(g.y), dest.x, dest.y);
            g.pathIdx = 0;
            if (!g.path) { g.waitUntil = performance.now() + 1000; continue; }
          }
          this._advance(g, g.speed * 0.6 * CapabilityEngine.guardSpeedMultiplier(this.capabilityPlan), dt);
          continue;
        }
      }
      let target;if(g.isHeroTarget&&typeof HeroStrategyEngine!=='undefined'){const doctrine=HeroStrategyEngine.tickMissionDoctrine(g,this,now);if(doctrine.hold)continue;target=doctrine.target;}else target=this._nearestActiveTeamUnit(g.x, g.y);
      if (!target) continue;
      if (!g.path || g._tx !== target.x || g._ty !== target.y || g.pathIdx >= g.path.length - 1) {
        g.path = this.findPath(Math.round(g.x), Math.round(g.y), Math.round(target.x), Math.round(target.y));
        g.pathIdx = 0; g._tx = target.x; g._ty = target.y;
      }
      this._advance(g, PowerSystem.effectiveSpeed(g, now)*CapabilityEngine.guardSpeedMultiplier(this.capabilityPlan), dt);
      if (Math.hypot(g.x - target.x, g.y - target.y) < (target.engageRange || 0.6)) this._combat(g, target);
    }
  },

  _withinGuardAwareness(guard,unit,range){
    const dx=unit.x-guard.x,dy=unit.y-guard.y,dist=Math.hypot(dx,dy);if(dist>=range)return false;if(dist<.85)return true;
    const facing=guard._facingAngle??0,target=Math.atan2(dy,dx),delta=Math.atan2(Math.sin(target-facing),Math.cos(target-facing));
    return Math.abs(delta)<.52;
  },

  // Loyalty-weighted rescue assignment (Canvas spec §8.3/§14.2): each downed
  // named teammate not already claimed gets the most loyal available active
  // teammate assigned to reach and carry them — low-loyalty units won't risk
  // it. A downed Villain's own bound Henchmen always take priority over
  // general loyalty ranking — that bond is the whole point of a Henchman.
  _assignRescuers() {
    for (const downedU of this.team) {
      if (downedU.state !== 'downed' || downedU.carriedBy || !downedU.isNamed) continue;
      if (this.team.some(t => t.rescueTargetId === downedU.id)) continue;
      const candidates = this.team.filter(t =>
        t.state === 'active' && t !== downedU && !t.rescueTargetId && !t._selfFleeing &&
        !(t.id === this.directControlId && t._manual) &&
        (t.loyaltyToLeader === undefined || t.loyaltyToLeader >= 0.35)
      );
      if (!candidates.length) continue;
      candidates.sort((a, b) => {
        const aBonded = a.role === 'henchman' && a.assignedVillainId === downedU.id;
        const bBonded = b.role === 'henchman' && b.assignedVillainId === downedU.id;
        if (aBonded !== bBonded) return aBonded ? -1 : 1;
        return (b.loyaltyToLeader ?? 0.5) - (a.loyaltyToLeader ?? 0.5) ||
          Math.hypot(a.x - downedU.x, a.y - downedU.y) - Math.hypot(b.x - downedU.x, b.y - downedU.y);
      });
      const rescuer = candidates[0];
      rescuer.rescueTargetId = downedU.id;
      const bonded = rescuer.role === 'henchman' && rescuer.assignedVillainId === downedU.id;
      this._log(bonded
        ? `${rescuer.name} rushes to defend and recover ${downedU.name}.`
        : `${rescuer.name} moves to recover ${downedU.name}.`);
    }
  },

  _prepareStageAssignments(stage){
    for(const u of this.team)u._stageAssignment=null;
    if(!stage||stage.type==='defeat'||this.phase==='extraction')return;
    const candidates=this.team.filter(u=>u.state==='active'&&!u.rescueTargetId&&!u._selfFleeing&&!(u.id===this.directControlId&&u._manual));
    candidates.sort((a,b)=>{
      const ap=stage.preferredOrders?.indexOf(a.standingOrder)??-1,bp=stage.preferredOrders?.indexOf(b.standingOrder)??-1;
      const ar=ap<0?99:ap,br=bp<0?99:bp;
      return ar-br||Number(b.isNamed)-Number(a.isNamed)||this.team.indexOf(a)-this.team.indexOf(b);
    });
    const unfinished=stage.nodes.filter(n=>!n.done);
    stage.workerIds=[];
    if(stage.type==='hold'){
      for(const u of candidates.slice(0,Math.min(2,candidates.length))){u._stageAssignment=unfinished[0]?.id;stage.workerIds.push(u.id);}
      return;
    }
    const available=[...candidates];
    for(const node of unfinished){
      let worker=available.find(u=>u.id===node.assignedUnitId);
      if(!worker){worker=available.shift();node.assignedUnitId=worker?.id||null;}
      else available.splice(available.indexOf(worker),1);
      if(worker){worker._stageAssignment=node.id;stage.workerIds.push(worker.id);}
    }
  },

  _assignedStageNode(u,stage){
    if(!stage||!u._stageAssignment)return null;
    return stage.nodes.find(n=>n.id===u._stageAssignment&&!n.done)||null;
  },

  _supportPoint(leader,u){
    const offsets=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]];
    const start=this.team.indexOf(u)%offsets.length;
    for(let i=0;i<offsets.length;i++){
      const [dx,dy]=offsets[(start+i)%offsets.length],x=Math.round(leader.x)+dx,y=Math.round(leader.y)+dy;
      if(!this._blocked(x,y))return{x,y};
    }
    return{x:Math.round(leader.x),y:Math.round(leader.y)};
  },

  _nearestLiveGuard(x,y,range=Infinity){
    let best=null,bestD=range;
    for(const g of this.guards){if(g.state==='downed')continue;const d=Math.hypot(g.x-x,g.y-y);if(d<bestD){best=g;bestD=d;}}
    return best;
  },

  _engageGuard(u,g,mySpeed,dt){
    if(!g)return false;
    g.alerted=true;this._pathIfNeeded(u,Math.round(g.x),Math.round(g.y));this._advance(u,mySpeed,dt);
    if(Math.hypot(g.x-u.x,g.y-u.y)<(u.engageRange||.72))this._combat(g,u);
    return true;
  },

  _handleStandingOrder(u,mySpeed,dt){
    const stage=this.currentStage(),workers=this.team.filter(t=>stage?.workerIds?.includes(t.id)&&t.state==='active');
    const carrier=this.team.find(t=>t.state==='active'&&t.objectiveCargoIds?.length);
    const specialist=carrier||workers[0]||this.team.find(t=>t.role==='supervillain'&&t.state==='active')||this.team.find(t=>t.state==='active');
    if(u.standingOrder==='enforcer'){
      const priority=this.guards.find(g=>g.id===u._priorityTargetId&&g.state!=='downed'),guard=priority||this._nearestLiveGuard(u.x,u.y,7);
      if(guard)return this._engageGuard(u,guard,mySpeed*1.04,dt);
    }
    const protectedUnit=this.team.find(t=>t.id===u._bodyguardTargetId&&t.state==='active');
    if(u.standingOrder==='bodyguard'&&protectedUnit&&protectedUnit!==u){
      const guard=this._nearestLiveGuard(protectedUnit.x,protectedUnit.y,4.2);
      if(guard)return this._engageGuard(u,guard,mySpeed,dt);
      const p=this._supportPoint(protectedUnit,u);this._pathIfNeeded(u,p.x,p.y);this._advance(u,mySpeed,dt);return true;
    }
    if(u.standingOrder==='bodyguard'&&specialist&&specialist!==u){
      const guard=this._nearestLiveGuard(specialist.x,specialist.y,4.2);
      if(guard)return this._engageGuard(u,guard,mySpeed,dt);
      const p=this._supportPoint(specialist,u);this._pathIfNeeded(u,p.x,p.y);this._advance(u,mySpeed,dt);return true;
    }
    if(u.standingOrder==='rearguard'){
      const guard=this._nearestLiveGuard(this.arena.extraction.x,this.arena.extraction.y,4.5);
      if(guard)return this._engageGuard(u,guard,mySpeed,dt);
      const p=this._supportPoint(this.arena.extraction,u);this._pathIfNeeded(u,p.x,p.y);this._advance(u,mySpeed,dt);return true;
    }
    if(specialist&&specialist!==u){
      const p=this._supportPoint(specialist,u);this._pathIfNeeded(u,p.x,p.y);this._advance(u,mySpeed,dt);return true;
    }
    return false;
  },

  _cargoLabel(){return{loot:'secured asset',captive:'restrained target',vehicle:'stolen vehicle'}[this.missionProfile?.carryMode]||'mission asset';},

  _secureCargo(u,node){
    if(!this.missionProfile?.carryMode||node.cargoId)return;
    const cargo={id:`cargo_${node.id}`,nodeId:node.id,type:this.missionProfile.carryMode,label:this._cargoLabel(),x:node.x,y:node.y,carrierId:u.id,assignedUnitId:null,extracted:false};
    node.cargoId=cargo.id;this.objectiveCargo.push(cargo);u.objectiveCargoIds=u.objectiveCargoIds||[];u.objectiveCargoIds.push(cargo.id);
    u.cargoSecured=(u.cargoSecured||0)+1;
    this._log(`${u.name} takes custody of the ${cargo.label}.`);
  },

  _dropCargoFor(u){
    for(const id of u.objectiveCargoIds||[]){const cargo=this.objectiveCargo.find(c=>c.id===id&&!c.extracted);if(cargo){cargo.carrierId=null;cargo.assignedUnitId=null;cargo.x=u.x;cargo.y=u.y;this._log(`${u.name} drops the ${cargo.label}.`);}}
    u.objectiveCargoIds=[];
  },

  _extractCargoOnUnit(u){
    let count=0;
    for(const id of u.objectiveCargoIds||[]){const cargo=this.objectiveCargo.find(c=>c.id===id);if(cargo&&!cargo.extracted){cargo.extracted=true;cargo.carrierId=null;cargo.x=this.arena.extraction.x;cargo.y=this.arena.extraction.y;count++;}}
    u.objectiveCargoIds=[];
    if(count){u.cargoDelivered=(u.cargoDelivered||0)+count;this._log(`${u.name} delivers ${count>1?`${count} secured assets`:`the ${this._cargoLabel()}`} to extraction.`);}
    return count;
  },

  _recoverOrExtractCargo(u,mySpeed,dt){
    if(u.objectiveCargoIds?.length){
      const penalty=this.missionProfile.carryMode==='vehicle'?1.08:.68+(u.carrySpeedBonus||0)+(u._haulageRouteBonus||0);
      this._pathIfNeeded(u,this.arena.extraction.x,this.arena.extraction.y);this._advance(u,mySpeed*penalty,dt);
      if(Math.hypot(u.x-this.arena.extraction.x,u.y-this.arena.extraction.y)<.6){this._extractCargoOnUnit(u);u.state='extracted';this._anyoneExtracted=true;this._log(`${u.name} clears the operation area.`);}return true;
    }
    const hasCarrier=this.team.some(t=>t.state==='active'&&t.standingOrder==='carrier');
    if(u.standingOrder!=='carrier'&&hasCarrier)return false;
    const cargo=this.objectiveCargo.find(c=>!c.extracted&&!c.carrierId&&(!c.assignedUnitId||c.assignedUnitId===u.id));
    if(!cargo)return false;
    cargo.assignedUnitId=u.id;this._pathIfNeeded(u,Math.round(cargo.x),Math.round(cargo.y));this._advance(u,mySpeed,dt);
    if(Math.hypot(u.x-cargo.x,u.y-cargo.y)<.6){cargo.carrierId=u.id;cargo.assignedUnitId=null;u.objectiveCargoIds=u.objectiveCargoIds||[];u.objectiveCargoIds.push(cargo.id);this._log(`${u.name} recovers the dropped ${cargo.label}.`);}return true;
  },

  _objectiveExtractionProgress(){
    if(!this.objectiveCargo.length)return this.objectiveProgress;
    return this.objectiveCargo.filter(c=>c.extracted).length/this.objectiveCargo.length;
  },

  _allMissionStagesComplete(){return this.missionStages.length>0&&this.missionStages.every(s=>s.completed);},

  _updateMissionStage(dt){
    const stage=this.currentStage();if(!stage||stage.completed)return;
    if(stage.type==='hold'){
      const node=stage.nodes[0],present=this.team.filter(u=>u.state==='active'&&Math.hypot(u.x-node.x,u.y-node.y)<1.55).length;
      stage.holdProgress=Math.max(0,Math.min(stage.holdMs,(stage.holdProgress||0)+(present?dt*1000:-dt*400)));
      if(present)this.alarmLevel=Math.min(100,this.alarmLevel+dt*.8);
      if(stage.holdProgress>=stage.holdMs){node.done=true;for(const u of this.team.filter(u=>u.state==='active'&&Math.hypot(u.x-node.x,u.y-node.y)<1.55))this._creditTask(u,stage.label);this._advanceStage(stage);}
    }else if(stage.type==='defeat'&&this.heroTarget?.state==='downed'){
      for(const node of stage.nodes)node.done=true;this._advanceStage(stage);
    }
  },

  _updateTeam(dt, now) {
    this._assignRescuers();
    this._prepareStageAssignments(this.currentStage());
    for (const u of this.team) {
      if (u.state !== 'active') continue;

      const nearbyGuards = this.guards.filter(g => g.state !== 'downed' && Math.hypot(g.x - u.x, g.y - u.y) < 3);
      PowerSystem.tickActive(u, dt, now, nearbyGuards);
      let mySpeed = PowerSystem.effectiveSpeed(u, now);
      if(u._deploymentSpeedUntil&&now<u._deploymentSpeedUntil)mySpeed*=1.15;

      if(CommandDecisionEngine.handleQueuedPower(this,u,dt,now)){
        this._checkDowned(u);
        continue;
      }

      if (u.id === this.directControlId && u._manual) {
        this._advance(u, mySpeed, dt);
        this._checkStageInteract(u,null,now);
        this._checkDowned(u);
        continue;
      }

      // Self-preservation (Canvas spec §7.1/§7.2): low-courage teammates break
      // off and run for extraction on their own once hurt badly enough — the
      // threshold scales with courage, independent of any player retreat order.
      // A unit actively rescuing someone sees the carry through instead.
      if (u.courage !== undefined && !u._selfFleeing && !this.retreatOrdered && !u.rescueTargetId) {
        const fleeThreshold = 0.15 + (1 - u.courage) * 0.35;
        if (u.hp / u.maxHp < fleeThreshold) {
          u._selfFleeing = true;
          this._log(`${u.name}'s courage broke — fleeing for extraction alone.`);
        }
      }

      if (u._selfFleeing) {
        this._pathIfNeeded(u, this.arena.extraction.x, this.arena.extraction.y);
        this._advance(u, mySpeed * this._vehicleSpeedMult(u), dt);
        if (Math.hypot(u.x - this.arena.extraction.x, u.y - this.arena.extraction.y) < 0.6) {
          u.state = 'extracted';
          this._extractCargoOnUnit(u);
          this._anyoneExtracted = true;
          this._log(`${u.name} reached extraction, alone.`);
        }
        this._checkDowned(u);
        continue;
      }

      // Rescue/carry (Canvas spec §8.3/§14.2): a unit assigned to a downed
      // ally moves to reach them, picks them up, and carries them to
      // extraction — visibly slower, and the ally is dropped if the carrier
      // goes down en route.
      if (u.rescueTargetId) {
        const target = this.team.find(t => t.id === u.rescueTargetId);
        if (!target || target.state !== 'downed') {
          u.rescueTargetId = null;
        } else if (target.carriedBy === u.id) {
          const carrySpeed = mySpeed * (0.55 + (u.carrySpeedBonus || 0));
          this._pathIfNeeded(u, this.arena.extraction.x, this.arena.extraction.y);
          this._advance(u, carrySpeed, dt);
          target.x = u.x; target.y = u.y;
          this._checkDowned(u);
          if (u.state === 'downed') {
            target.carriedBy = null;
            u.rescueTargetId = null;
            this._log(`${u.name} was downed while carrying ${target.name} — they were left behind.`);
          } else if (Math.hypot(u.x - this.arena.extraction.x, u.y - this.arena.extraction.y) < 0.6) {
            u.state = 'extracted';
            this._extractCargoOnUnit(u);
            target.state = 'extracted';
            target.carriedBy = null;
            u.rescueTargetId = null;
            u.rescuesThisMission = (u.rescuesThisMission || 0) + 1;
            this._anyoneExtracted = true;
            this._log(`${u.name} carried ${target.name} to extraction.`);
          }
          continue;
        } else {
          this._pathIfNeeded(u, Math.round(target.x), Math.round(target.y));
          this._advance(u, mySpeed, dt);
          this._checkDowned(u);
          if (u.state === 'downed') {
            u.rescueTargetId = null;
          } else if (Math.hypot(u.x - target.x, u.y - target.y) < 0.6) {
            target.carriedBy = u.id;
            this._log(`${u.name} reached ${target.name} and began carrying them out.`);
          }
          continue;
        }
      }

      if (this.retreatOrdered) {
        this._pathIfNeeded(u, this.arena.extraction.x, this.arena.extraction.y);
        this._advance(u, mySpeed * this._vehicleSpeedMult(u), dt);
        if (Math.hypot(u.x - this.arena.extraction.x, u.y - this.arena.extraction.y) < 0.6) {
          u.state = 'extracted';
          this._extractCargoOnUnit(u);
          this._anyoneExtracted = true;
          this._log(`${u.name} reached extraction.`);
        }
        this._checkDowned(u);
        continue;
      }

      if(this.phase==='extraction'){
        if(this._recoverOrExtractCargo(u,mySpeed,dt)){this._checkDowned(u);continue;}
        const pendingCargo=this.objectiveCargo.some(c=>!c.extracted),otherCrew=this.team.some(t=>t!==u&&t.state==='active');
        if(u.standingOrder==='rearguard'&&(pendingCargo||otherCrew)){this._handleStandingOrder(u,mySpeed,dt);this._checkDowned(u);continue;}
        this._pathIfNeeded(u, this.arena.extraction.x, this.arena.extraction.y);
        this._advance(u, mySpeed * this._vehicleSpeedMult(u), dt);
        if (Math.hypot(u.x - this.arena.extraction.x, u.y - this.arena.extraction.y) < 0.6) {
          u.state = 'extracted';
          this._anyoneExtracted = true;
          this._log(`${u.name} reached extraction.`);
        }
        this._checkDowned(u);continue;
      }

      const stage=this.currentStage(),nextNode=this._assignedStageNode(u,stage);
      if(nextNode){
        this._pathIfNeeded(u,nextNode.x,nextNode.y);this._advance(u,mySpeed,dt);this._checkStageInteract(u,nextNode,now);
      }else this._handleStandingOrder(u,mySpeed,dt);
      this._checkDowned(u);
    }
  },

  _pathIfNeeded(u, tx, ty) {
    if (!u.path || u._tx !== tx || u._ty !== ty || u.pathIdx >= u.path.length - 1) {
      // Teleport: a route through one wall other characters can't use (§9.2)
      const teleportPath = PowerSystem.findTeleportPath(u, this, tx, ty);
      const normalPath = this.findPath(Math.round(u.x), Math.round(u.y), tx, ty);
      if (teleportPath && (!normalPath || teleportPath.length < normalPath.length)) {
        if (teleportPath.length < (normalPath?.length || Infinity)) this._log(`${u.name} phased through a wall.`);
        u.path = teleportPath;
      } else if (normalPath) {
        u.path = normalPath;
      } else {
        // Strength: smash a shortcut through an adjacent wall and retry (§9.1)
        if (PowerSystem.tryBreakThrough(u, this, tx, ty)) {
          u.path = this.findPath(Math.round(u.x), Math.round(u.y), tx, ty);
        } else {
          u.path = null;
        }
      }
      u.pathIdx = 0; u._tx = tx; u._ty = ty;
    }
  },

  _checkStageInteract(u,node,now=performance.now()) {
    const stage=this.currentStage();
    if(!stage||stage.type==='hold'||stage.type==='defeat')return;
    const target=node||stage.nodes.filter(n=>!n.done).sort((a,b)=>Math.hypot(u.x-a.x,u.y-a.y)-Math.hypot(u.x-b.x,u.y-b.y))[0];
    if(!target||target.done)return;
    if(Math.hypot(u.x-target.x,u.y-target.y)>=.6){u.interactingAt=0;u.currentInteractionMs=0;return;}
    if(stage.type==='reach'){
      target.done=true;this._creditTask(u,stage.label);this._log(`${u.name} reaches the ${stage.short.toLowerCase()} position.`);
      if(stage.nodes.every(n=>n.done))this._advanceStage(stage);return;
    }
    const baseMs=stage.interactionMs||this.objectiveDef.interactionTimeMs||1400;
    const commandBonus=(u._interactionCommandUntil&&now<u._interactionCommandUntil) ? 0.18 : 0;
    const skill=Math.min(.72,(u.interactSpeedBonus||0)+(u.interactionOrderBonus||0)+commandBonus);
    const coverInteract=this._isCovered(u)?(this.deployment.coverIdentity?.interactMult||1):1;
    const interactMs=baseMs*(1-skill)*coverInteract*(this.managementModifiers?.cunningInteractMult||1)*(this.teamManagementModifiers?.interactMult||1)*(this.newspaperModifiers?.interactMult||1)*CapabilityEngine.interactionMultiplier(this.capabilityPlan,u,stage)/(u.managementCommitment||1);
    u.currentInteractionMs=interactMs;u.interactingAt=u.interactingAt||now;
    if(now-u.interactingAt<interactMs)return;
    target.done=true;u.interactingAt=0;u.currentInteractionMs=0;
    this._creditTask(u,stage.label);
    if(stage.type==='primary'){
      this.objectiveProgress=this.primaryObjectiveNodes.filter(n=>n.done).length/Math.max(1,this.primaryObjectiveNodes.length);
      if(this._isCovered(u)&&!this._primaryActionBreaksCover())this._changeSuspicion((this.objectiveDef.alarmPerNode??15)*.45,`${u.name}'s objective work tests the identity`);
      else{
        if(this._isCovered(u))this._breakCover(u,`${u.name}'s overt objective action cannot be explained by the borrowed identity`);
        this.alarmLevel=Math.min(100,this.alarmLevel+(this.objectiveDef.alarmPerNode??15));
      }
      this._secureCargo(u,target);
    }else if(this._isCovered(u))this._changeSuspicion(3,`${u.name} attracts procedural scrutiny`);
    else this.alarmLevel=Math.min(100,this.alarmLevel+4);
    this.maxAlarmLevel=Math.max(this.maxAlarmLevel||0,this.alarmLevel);
    const verb={case_route:'finishes casing the approach',network_access:'opens a secure network route',copy_data:'copies the target records',erase_logs:'erases the intrusion logs',locate:'confirms the target',isolate:'isolates the target area',open_route:'opens the haulage route',rig_trap:'arms the containment trap',restrain:'locks the restraints',blackout:'kills the cell-block controls',open_cell:'opens the target cell',obtain_keys:'obtains the access credentials',immobiliser:'defeats the immobiliser'}[stage.id]||`completes ${stage.short.toLowerCase()}`;
    this._log(`${u.name} ${verb}.`);
    if(stage.nodes.every(n=>n.done))this._advanceStage(stage);
  },

  _primaryActionBreaksCover(){
    const reward=this.objectiveDef?.rewardType,type=this.missionProfile?.carryMode,operation=this.objectiveDef?.operationType;
    return!!(type||['cash','materials','captive','captive_hero','vehicle','notoriety'].includes(reward)||['diversion','hero_trap','tactical_raid','headline_spectacle','headline_heist','headline_abduction'].includes(operation));
  },

  // Compatibility for power/tests that still invoke the old semantic hook.
  _checkObjectiveInteract(u,node){return this._checkStageInteract(u,node,performance.now());},

  _nearestActiveTeamUnit(x, y) {
    let best = null, bestD = Infinity;
    for (const u of this.team) {
      if (u.state !== 'active') continue;
      const d = Math.hypot(u.x - x, u.y - y);
      if (d < bestD) { bestD = d; best = u; }
    }
    return best;
  },

  _advance(entity, speed, dt) {
    if (!entity.path) return;
    const next = entity.path[entity.pathIdx + 1];
    if (!next) return;
    const dx = next.x - entity.x, dy = next.y - entity.y;
    if(Math.abs(dx)+Math.abs(dy)>.01)entity._facingAngle=Math.atan2(dy,dx);
    const dist = Math.hypot(dx, dy);
    const step = speed * dt;
    if (step >= dist) { entity.x = next.x; entity.y = next.y; entity.pathIdx++; }
    else { entity.x += (dx / dist) * step; entity.y += (dy / dist) * step; }
  },

  _combat(guard, unit) {
    if(this._isCovered(unit))this._breakCover(unit,`${unit.name} resorts to open violence`);
    const openingForce=unit._deploymentPowerUntil&&performance.now()<unit._deploymentPowerUntil?1.35:1;
    const now=performance.now();
    const guardWasUp=guard.state!=='downed',dealt=PowerSystem.applyIncomingDamage(guard,PowerSystem.effectivePower(unit,now) * openingForce * 0.35,now),taken=PowerSystem.applyIncomingDamage(unit,guard.power * 0.35,now);
    guard.hp-=dealt;unit.hp-=taken;unit.damageDealt=(unit.damageDealt||0)+dealt;unit.damageTaken=(unit.damageTaken||0)+taken;if(guard.isHeroTarget)unit.heroDamage=(unit.heroDamage||0)+dealt;
    if (guard.hp <= 0&&guardWasUp) { guard.state = 'downed';unit.guardsDowned=(unit.guardsDowned||0)+1;if(guard.isHeroTarget)this._creditTask(unit,`Neutralized ${guard.name}`);this._log(guard.isHeroTarget?`${unit.name} brings down ${guard.name}.`:'A guard was taken down.'); }
    if (unit.hp <= 0) { this._checkDowned(unit); }
  },

  _checkDowned(u) {
    if (u.hp <= 0 && u.state === 'active') {
      this._dropCargoFor(u);
      u.state = 'downed';
      this._log(`${u.name} was downed.`);
    }
  },

  _buildVillainReports(summary){
    return this.team.filter(u=>['supervillain','villain'].includes(u.role)).map(u=>{
      const p=u.role==='supervillain'?LegionState.personnel.supervillain:LegionState.personnel.villains.find(v=>v.id===u.id),before=this._personnelBefore?.[u.id]||{};
      const captured=summary.capturedNamed.includes(u.id),outcome=captured?'CAPTURED':u.state==='extracted'?'EXTRACTED':u.state==='standby'?'HELD IN RESERVE':u.state==='downed'?'LEFT BEHIND':'WITHDREW';
      const order=MISSION_STANDING_ORDERS[u.standingOrder]||MISSION_STANDING_ORDERS.advance,role=u.role==='supervillain'?'LEGION LEADER':(TEAM_ROLES[p?.teamRole]||TEAM_ROLES.none).label;
      const tasks=[...(u.taskContributions||[])],health=Math.max(0,Math.round(u.hp)),healthPct=Math.round(Math.max(0,u.hp)/Math.max(1,u.maxHp)*100);
      let assessment;
      if(captured)assessment=`${u.name} did not make extraction and is now unavailable until rescued.`;
      else if(u.state==='standby')assessment=`Held outside the perimeter as the emergency reserve, preserving the disguise operation instead of exposing the entry team.`;
      else if(u.disguiseCapable&&summary.covert?.ghosted)assessment=`Maintained ${summary.covert.identityLabel.toLowerCase()} cover through every checkpoint; security never confirmed that a crime was in progress.`;
      else if(u.rescuesThisMission)assessment=`Held the team together under pressure and extracted ${u.rescuesThisMission} downed ${u.rescuesThisMission===1?'ally':'allies'}.`;
      else if((u.cargoDelivered||0)>0)assessment=`Delivered ${u.cargoDelivered} secured mission asset${u.cargoDelivered===1?'':'s'} to extraction.`;
      else if((u.guardsDowned||0)>=2)assessment=`Acted as the operation’s main enforcer, accounting for ${u.guardsDowned} hostile takedowns.`;
      else if(tasks.length)assessment=`Completed ${tasks.length} assigned tactical task${tasks.length===1?'':'s'} and ${outcome==='EXTRACTED'?'returned with the team':'was forced out of action'}.`;
      else assessment=outcome==='EXTRACTED'?'Provided cover and reached extraction.':'Was unable to complete a recorded task before the operation ended.';
      const roleFit=u.role==='villain'?TeamManagementEngine.roleFit(p):null,contract=u.role==='villain'?TeamManagementEngine.contractStatus(p):null,managementAdvice=u.role==='villain'?TeamManagementEngine.managementAssessment(p):null;
      return{id:u.id,characterId:u.characterId||u.id,name:u.name,portrait:u.portrait,colorHex:u.colorHex,role,roleFit,contract,managementAdvice,commitment:Math.round((u.managementCommitment||1)*100),order:order.label,outcome,health,healthMax:Math.round(u.maxHp),healthPct,damageDealt:Math.round((u.damageDealt||0)*10)/10,damageTaken:Math.round((u.damageTaken||0)*10)/10,takedowns:u.guardsDowned||0,heroDamage:Math.round((u.heroDamage||0)*10)/10,tasks,cargoSecured:u.cargoSecured||0,cargoDelivered:u.cargoDelivered||0,rescues:u.rescuesThisMission||0,power:PowerSystem.getCharacterKit(u)?.active.label||null,powerUses:u.powerUses||0,moraleBefore:before.morale,moraleAfter:p?.morale??null,loyaltyBefore:before.loyalty,loyaltyAfter:p?.loyalty??null,respectBefore:before.respect,respectAfter:p?.respect??null,fatigueBefore:before.fatigue,fatigueAfter:p?.fatigue??null,confidenceBefore:before.confidence,confidenceAfter:p?.confidence??null,assessment};
    });
  },

  // ── RESOLUTION ───────────────────────────────────────────────

  _end() {
    this.active = false;
    this.phase = 'resolved';
    const objective = this.objectiveDef;
    // Per Canvas spec §21.1: "bank loot only counts if extracted, not merely
    // picked up" — completing every objective node means nothing if the
    // whole team was captured or downed before anyone made it out.
    const extractionProgress=this._objectiveExtractionProgress();
    const completed = this._allMissionStagesComplete() && extractionProgress>=1 && this._anyoneExtracted;
    this.maxAlarmLevel=Math.max(this.maxAlarmLevel||0,this.alarmLevel);this.maxSuspicionLevel=Math.max(this.maxSuspicionLevel||0,this.suspicionLevel);
    const covertAttempted=this.deployment?.entryMode==='cover',ghosted=!!(completed&&covertAttempted&&!this.coverBlown&&this.maxAlarmLevel<35);
    const covert={attempted:covertAttempted,ghosted,coverBlown:this.coverBlown,identityId:this.deployment?.coverIdentityId||null,identityLabel:this.deployment?.coverIdentity?.label||null,actorId:this.deployment?.disguiseActorId||null,actorName:this.deployment?.disguiseActorName||null,finalSuspicion:Math.round(this.suspicionLevel),maxSuspicion:Math.round(this.maxSuspicionLevel),finalAlarm:Math.round(this.alarmLevel),maxAlarm:Math.round(this.maxAlarmLevel),grade:ghosted?'GHOST OPERATION':covertAttempted&&!this.coverBlown?'COVER PRESERVED':covertAttempted?'COVER COMPROMISED':'NO COVER PLAN'};
    const extractedNamed = this.team.filter(u => u.isNamed && u.state === 'extracted');
    const summary = { locationName: this.location.name, objectiveLabel: objective.label, completed, covert, headlineOperation:!!objective.headlineOperation, newspaperLeadId:this.newspaperLead?.id||null, newspaperPlan:this.newspaperLead?{strategy:this.newspaperLead.strategy,agenda:this.newspaperLead.agenda||'clean',preparations:{...this.newspaperLead.preparations}}:null, capabilityPlan:this.capabilityPlan?{capabilityId:this.capabilityPlan.capabilityId,actorId:this.capabilityPlan.actorId,actorName:this.capabilityPlan.actorName,label:this.capabilityPlan.label,method:this.capabilityPlan.method,desc:this.capabilityPlan.desc,fit:this.capabilityPlan.fit}:null, activeCityConditions:[...(this.cityModifiers?.conditions||[])], operationProfile:this.missionProfile?.label||'TACTICAL OPERATION', stages:this.missionStages.map(s=>({id:s.id,label:s.label,completed:s.completed,agenda:!!s.agenda})), orders:this.team.filter(u=>u.isNamed).map(u=>({id:u.id,name:u.name,order:u.standingOrder,label:MISSION_STANDING_ORDERS[u.standingOrder]?.label||u.standingOrder})), commandDecisions:[...(this.commandDecisionHistory||[])], extractionProgress, deployment:{entryMode:this.deployment?.entryMode,doctrine:this.deployment?.doctrine,breachCell:this.deployment?.breachCell||null,coverIdentityId:this.deployment?.coverIdentityId||null,coverIdentityLabel:this.deployment?.coverIdentity?.label||null,capabilityId:this.deployment?.capabilityId||null}, managementLoadout:{...this.managementLoadout,commandDoctrine:FacilityManager.ensure().policies.commandDoctrine,vehicle:this.vehicle?.label||null}, rosterSupport:[...(this.teamManagementModifiers?.perkEffects||[])], powersUsed:this.team.filter(u=>u.powerUses).map(u=>({name:u.name,power:PowerSystem.getCharacterKit(u)?.active.label||u._lastPowerLabel,uses:u.powerUses})), log: [...this.log], rewards: {}, recruit: null, rescued: null, captive:null, capturedNamed: [] };

    // Stragglers: escape roll for anyone downed but not extracted (bible 15.3)
    for (const u of this.team) {
      if (u.state === 'downed' && u.isNamed) {
        const escapeChance = 0.35 + (this.vehicle?.escapeBonus || 0) + (this.managementModifiers?.escapeBonus||0)+(this.newspaperModifiers?.escapeBonus||0)+(this.cityModifiers?.escapeBonus||0)+CapabilityEngine.escapeBonus(this.capabilityPlan);
        if (Math.random() < escapeChance) {
          u.state = 'extracted';
          summary.log.push(`${this._elapsedLabel()} ${u.name} broke free and made it out.`);
        } else {
          summary.capturedNamed.push(u.id);
          if (u.id === 'sv') {
            LegionState.personnel.supervillain.status = 'captured';
            LegionState.personnel.supervillain.capturedAt = Date.now();
          } else if (u.role === 'henchman') {
            const h = LegionState.personnel.henchmen.find(h => h.id === u.id);
            if (h) { h.status = 'captured'; h.capturedAt = Date.now(); }
          } else {
            const v = LegionState.personnel.villains.find(v => v.id === u.id);
            if (v) { v.status = 'captured'; v.capturedAt = Date.now(); }
          }
          summary.log.push(`${this._elapsedLabel()} ${u.name} was captured.`);
        }
      }
    }

    // A vehicle used on a mission that ended badly can take real damage
    // (bible 24.3) — not on every mission, and never on a clean success.
    // durability (§14.1's "strengths/weaknesses") lowers that chance — an
    // armoured van shrugs off far more than a motorcycle does.
    if (this.vehicle && (!completed || summary.capturedNamed.length) && Math.random() < this._vehicleDamageChance()) {
      const damaged = VehicleEngine.damageRandomVehicle();
      if (damaged) summary.log.push(`${this._elapsedLabel()} The ${VEHICLES[damaged.vehicleId].label} took damage during extraction.`);
    }

    if (completed) {
      const scale = this.objectiveCargo.length ? extractionProgress : (this.objectiveDef.multiNode ? this.objectiveProgress : 1);
      if (objective.rewardType === 'cash') {
        const [lo, hi] = objective.reward;
        const gross = Math.round((lo + Math.random() * (hi - lo)) * scale*(this.cityModifiers?.cashMult||1));
        const minionAllocation = Math.round(gross * LegionState.personnel.minionPool.budgetPct / 100);
        const distributable = gross - minionAllocation;
        const contractShares=TeamManagementEngine.applyProfitShares(this.team.filter(u=>u.role==='villain').map(u=>u.id),distributable);
        const cash = contractShares.net;
        LegionState.organisation.cash += cash;
        summary.rewards.cash = cash;
        summary.rewards.minionAllocation = minionAllocation;
        summary.rewards.contractShares = contractShares;
      } else if (objective.rewardType === 'research') {
        const [lo, hi] = objective.reward;
        const research=Math.round((lo + Math.random() * (hi - lo))*(this.cityModifiers?.researchMult||1)*CapabilityEngine.researchRewardMultiplier(this.capabilityPlan));FacilityManager.addResource('research',research);summary.rewards.research=research;
      } else if (objective.rewardType === 'recruit') {
        summary.recruit = this._offerRecruit();
      } else if (objective.rewardType === 'rescue') {
        summary.rescued = this._resolveRescue();
      } else if (objective.rewardType === 'heat_reduction') {
        const [lo, hi] = objective.reward;
        const reduction = Math.round(lo + Math.random() * (hi - lo));
        LegionState.organisation.heat = Math.max(0, LegionState.organisation.heat - reduction);
        summary.rewards.heatReduction = reduction;
      } else if (objective.rewardType === 'influence') {
        const [lo, hi] = objective.reward;
        const influence = Math.round((lo + Math.random() * (hi - lo))*(this.cityModifiers?.influenceMult||1));
        LegionState.organisation.influence += influence;
        summary.rewards.influence = influence;
      } else if (objective.rewardType === 'notoriety') {
        const [lo, hi] = objective.reward;
        const notoriety = Math.round((lo + Math.random() * (hi - lo))*(this.cityModifiers?.notorietyMult||1));
        LegionState.organisation.notoriety += notoriety;
        summary.rewards.notoriety = notoriety;
      } else if(objective.rewardType==='materials'){
        const[lo,hi]=objective.reward,materials=Math.round((lo+Math.random()*(hi-lo))*scale*(this.cityModifiers?.materialsMult||1));FacilityManager.addResource('materials',materials);summary.rewards.materials=materials;
      } else if(objective.rewardType==='intel'){
        const[lo,hi]=objective.reward,intel=Math.round((lo+Math.random()*(hi-lo))*scale);FacilityManager.addResource('intel',intel);summary.rewards.intel=intel;
      } else if(objective.rewardType==='captive'){
        const captive=CaptiveEngine.captureTarget(objective.captiveTarget||{});summary.captive=captive;summary.rewards.captive=captive?.name||null;
      } else if(objective.rewardType==='captive_hero'){
        const captured=CaptiveEngine.captureHero(objective.heroId);summary.captive=captured?LegionState.lair.captives.find(c=>c.type==='hero'&&c.refId===objective.heroId):null;summary.rewards.captive=summary.captive?.name||null;
      } else if(objective.rewardType==='vehicle'){
        const acquired=VehicleEngine.acquire(objective.vehicleId);summary.rewards.vehicle=acquired.success?VEHICLES[objective.vehicleId].label:null;
      }
      const notorietyGain = Math.round((objective.notorietyGain || 0)*(this.managementModifiers?.notorietyMult||1));
      LegionState.organisation.notoriety += notorietyGain;
      LegionState.organisation.infamy += Math.round(notorietyGain * 0.6);
      LegionState.organisation.threat = Math.min(100, LegionState.organisation.threat + this.location.securityLevel * 1.5);
      if (objective.rewardType === 'rescue' || objective.rewardType === 'recruit') {
        LegionState.organisation.influence += 3;
      }
      if(ghosted){LegionState.organisation.influence+=3;summary.rewards.covertInfluence=3;this._log('No confirmed intrusion: the Legion gains three Influence from private leverage and deniability.');}
    }

    // Relationship consequences for deployed Villains (bible 17.2, 18) —
    // success/injury/capture are the "recent mission history" conversations
    // draw on, and repeated success is how a Villain earns a Henchman.
    for (const u of extractedNamed) {
      if (u.id === 'sv') continue;
      const v = LegionState.personnel.villains.find(v => v.id === u.id);
      if (!v) continue;
      v.opsCount = (v.opsCount || 0) + 1;
      if (completed) {
        v.morale = Math.min(100, v.morale + 8);
        v.loyalty = Math.min(100, v.loyalty + 4);
        v.respect = Math.min(100, v.respect + 3);
      } else {
        v.morale = Math.max(0, v.morale - 4);
      }
      RelationshipEngine.checkHenchmanGrowth(v);
    }
    // Deployed Henchmen build their own record independent of their
    // Villain's morale swing — operations count, bond loyalty, and any
    // rescues they pulled off while carrying a downed teammate out.
    for (const u of extractedNamed) {
      if (u.role !== 'henchman') continue;
      const h = LegionState.personnel.henchmen.find(h => h.id === u.id);
      if (!h) continue;
      h.operations = (h.operations || 0) + 1;
      h.loyaltyToVillain = Math.max(0, Math.min(100, h.loyaltyToVillain + (completed ? 4 : -2)));
      if (u.rescuesThisMission) h.rescues = (h.rescues || 0) + u.rescuesThisMission;
    }
    // Villains who made it out take a captured ally's loss personally.
    if (summary.capturedNamed.some(id => id !== 'sv')) {
      for (const teammate of extractedNamed) {
        if (teammate.id === 'sv') continue;
        const tv = LegionState.personnel.villains.find(v => v.id === teammate.id);
        if (tv) tv.morale = Math.max(0, tv.morale - 6);
      }
    }
    const covertHeatMult=ghosted ? .42 : covertAttempted&&!this.coverBlown ? .72 : 1;
    LegionState.organisation.heat = Math.min(100, LegionState.organisation.heat + (objective.heatGain || 0) * (completed ? 1 : 0.4) * covertHeatMult * (this.managementModifiers?.heatMult||1)*(this.teamManagementModifiers?.heatMult||1)*(this.cityModifiers?.heatMult||1)*CapabilityEngine.heatMultiplier(this.capabilityPlan));
    if(completed&&this.newspaperLead&&typeof NewspaperEngine!=='undefined')NewspaperEngine.applyAgendaOutcome(this.newspaperLead.id,summary);
    if(this.vehicle?.ownedId){const owned=LegionState.personnel.vehicles.find(v=>v.id===this.vehicle.ownedId);if(owned)owned.missions=(owned.missions||0)+1;}
    LegionState.lair.exposure = Math.min(100, (LegionState.lair.exposure || 0) + 5);
    if(this.newspaperLead&&typeof NewspaperEngine!=='undefined'){const resolved=NewspaperEngine.resolveLead(this.newspaperLead.id,completed,summary);summary.newspaperFollowup=resolved?.followup||null;summary.newCityCondition=resolved?.condition||null;}
    const missionRecord = {
      locationId: this.location.id, objectiveId: objective.id, completed,
      at: Date.now(), activityTags: [...(objective.activityTags || []),...(ghosted?['covert_success','disguise']:[])], newspaperLeadId:this.newspaperLead?.id||null, headlineOperation:!!objective.headlineOperation, covertGrade:covert.grade,
    };
    LegionState.missions.history.push(missionRecord);
    if(typeof MinionEngine!=='undefined')summary.lairShift=MinionEngine.afterMission(this.team,completed);
    summary.operatingCycle=FacilityManager.settleOperatingCycle();
    TeamManagementEngine.recordMission(this.team.filter(u=>u.role==='villain'&&u.state!=='standby').map(u=>u.id),completed);
    summary.villainReports=this._buildVillainReports(summary);
    const namedHeroes=[this.heroTarget,this.heroSupport].filter(Boolean);summary.teamOutcome={deployed:summary.villainReports.length,extracted:summary.villainReports.filter(r=>r.outcome==='EXTRACTED').length,reserve:summary.villainReports.filter(r=>r.outcome==='HELD IN RESERVE').length,captured:summary.villainReports.filter(r=>r.outcome==='CAPTURED').length,assetsDelivered:this.objectiveCargo.filter(c=>c.extracted).length,hostilesDowned:this.guards.filter(g=>g.state==='downed'&&!g.isHeroTarget).length,heroNeutralized:!!this.heroTarget&&this.heroTarget.state==='downed',heroesNeutralized:namedHeroes.filter(h=>h.state==='downed').length,heroesPresent:namedHeroes.length};
    NarrativeEngine.recordMission(missionRecord, summary, objective);
    AttentionEngine.applyMissionConsequences(this.location, objective, completed);
    if(namedHeroes.length&&typeof HeroStrategyEngine!=='undefined'){
      summary.heroReports=namedHeroes.map(unit=>{const captured=(LegionState.lair.captives||[]).some(c=>c.type==='hero'&&c.refId===unit.heroId),outcome=captured?'hero_captured':unit.state==='downed'?'hero_defeated':completed?'legion_success':'hero_victory';return HeroStrategyEngine.recordEncounter(unit.heroId,outcome,'mission',{completed,teamUp:namedHeroes.length>1});});
      missionRecord.heroId=this.heroTarget?.heroId||namedHeroes[0].heroId;missionRecord.heroIds=namedHeroes.map(h=>h.heroId);missionRecord.heroOutcome=summary.heroReports[0].outcome;summary.heroReport=summary.heroReports[0];
    }
    if(typeof CityStrategyEngine!=='undefined')CityStrategyEngine.recordMission(missionRecord,summary,this.location,objective);
    if(typeof HeroStrategyEngine!=='undefined')HeroStrategyEngine.advanceAfterMission(missionRecord,summary,this.location,objective);

    if (this.onEnd) this.onEnd(summary);
  },

  _offerRecruit() {
    return TeamManagementEngine.createMissionLead(this.objectiveDef?.activityTags||[]);
  },

  _resolveRescue() {
    const captiveVillain = LegionState.personnel.villains.find(v => v.status === 'captured');
    if (captiveVillain) { captiveVillain.status = 'active'; captiveVillain.capturedAt = null;captiveVillain.assignment='active_duty';captiveVillain.offsiteOperation=null; return captiveVillain.name; }
    const sv = LegionState.personnel.supervillain;
    if (sv.status === 'captured') { sv.status = 'active'; sv.capturedAt = null; return sv.name; }
    return null;
  },
};
