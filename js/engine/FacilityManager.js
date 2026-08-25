// FacilityManager.js — persistent organisation management shared by every
// clickable lair facility. Missions create resources; rooms turn those
// resources into policy, equipment, intelligence and lasting upgrades.

const FacilityManager = {
  ensure() {
    if (!LegionState.management) LegionState.management = {};
    LegionState.personnel.vehicles = LegionState.personnel.vehicles || [];
    LegionState.personnel.minionPool = LegionState.personnel.minionPool || {
      budgetPct: MINION_POOL_CONFIG.budgetPct.default, qualityTier:'standard', equipmentTier:'standard',
    };
    LegionState.time = LegionState.time || { campaignStartedAt:Date.now(), eventLog:[] };
    LegionState.time.eventLog = LegionState.time.eventLog || [];
    const m = LegionState.management;
    m.resources = { research:0, intel:0, materials:0, ...(m.resources || {}) };
    m.policies = {
      commandDoctrine:'balanced', securityPosture:'standard', trainingFocus:'balanced',
      autoUseGear:true, autoUseMedical:true, ...(m.policies || {}),
    };
    m.gearKits = m.gearKits || 0;
    m.medicalKits = m.medicalKits || 0;
    m.reservePct = Number.isFinite(m.reservePct) ? m.reservePct : 0;
    m.upgrades = m.upgrades || [];
    m.escapeDrills = m.escapeDrills || 0;
    m.trainingSessions = m.trainingSessions || 0;
    m.sanctumLevel = Math.max(1,Math.min(3,m.sanctumLevel||1));
    m.lastCyberMissionCount = Number.isFinite(m.lastCyberMissionCount) ? m.lastCyberMissionCount : -1;
    m.recentActions = m.recentActions || [];
    m.operatingArrears = Math.max(0,Number(m.operatingArrears)||0);
    m.missedOperatingCycles = Math.max(0,Math.floor(m.missedOperatingCycles||0));
    m.operatingHistory = m.operatingHistory || [];
    m.lastOperatingSettlement = m.lastOperatingSettlement || null;
    m.lastOperatingMissionCount = Number.isFinite(m.lastOperatingMissionCount) ? m.lastOperatingMissionCount : (LegionState.missions?.history?.length||0);
    for(const obj of LegionState.lair?.objects||[]){obj.condition=Number.isFinite(obj.condition)?Math.max(0,Math.min(100,obj.condition)):(obj.damaged?45:100);obj.damaged=obj.condition<60;}
    return m;
  },

  hasFacility(id) { return LegionState.lair.objects.some(o=>o.facilityId===id); },
  operational(id,minEfficiency=.35){return typeof MinionEngine==='undefined'?this.hasFacility(id):MinionEngine.isOperational(id,minEfficiency);},
  hasUpgrade(id) { return this.ensure().upgrades.includes(id); },
  resource(id) { return this.ensure().resources[id] || 0; },
  addResource(id, amount) {
    const m=this.ensure();m.resources[id]=Math.max(0,(m.resources[id]||0)+amount);return m.resources[id];
  },
  facilityCondition(objOrId){const obj=typeof objOrId==='string'?LegionState.lair.objects.find(o=>o.id===objOrId):objOrId;if(!obj)return 0;if(!Number.isFinite(obj.condition))obj.condition=obj.damaged?45:100;return Math.max(0,Math.min(100,obj.condition));},
  isDamaged(objOrId){const obj=typeof objOrId==='string'?LegionState.lair.objects.find(o=>o.id===objOrId):objOrId;return !obj||this.facilityCondition(obj)<60;},
  conditionSummary(){this.ensure();const objects=LegionState.lair.objects||[],damaged=objects.filter(o=>this.isDamaged(o)),average=objects.length?Math.round(objects.reduce((n,o)=>n+this.facilityCondition(o),0)/objects.length):100;return{average,damaged,healthy:objects.length-damaged.length,total:objects.length};},
  damageFacility(objId,amount=50,source='Damage'){const obj=LegionState.lair.objects.find(o=>o.id===objId),f=obj&&LAIR_FACILITIES[obj.facilityId];if(!obj||!f)return{error:'invalid'};const before=this.facilityCondition(obj);obj.condition=Math.max(0,before-Math.max(1,amount));obj.damaged=obj.condition<60;this.log(source,`${f.label} condition fell from ${Math.round(before)}% to ${Math.round(obj.condition)}%${obj.damaged?'; the room is offline until repaired.':'.'}`);return{success:true,obj,condition:obj.condition,damaged:obj.damaged,text:`${f.label} ${obj.damaged?'OFFLINE':'DAMAGED'} · ${Math.round(obj.condition)}% condition.`};},
  repairQuote(objOrId){const obj=typeof objOrId==='string'?LegionState.lair.objects.find(o=>o.id===objOrId):objOrId,f=obj&&LAIR_FACILITIES[obj.facilityId];if(!obj||!f)return null;const missing=Math.max(0,100-this.facilityCondition(obj)),workshop=typeof MinionEngine!=='undefined'&&MinionEngine.isOperational('workshop')&&obj.facilityId!=='workshop',perkMult=typeof TeamManagementEngine!=='undefined'?TeamManagementEngine.organisationModifiers().repairCostMult:1,capabilityMult=typeof CapabilityEngine!=='undefined'?CapabilityEngine.facilityModifiers('workshop').repairCostMult:1,totalMult=perkMult*capabilityMult;return{cash:missing?Math.max(40,Math.round((f.cost*(workshop ? .045 : .08)+missing*(workshop?1.5:2.5))*totalMult)):0,materials:missing&&workshop?Math.max(2,Math.round(missing/8)):0,missing,workshop,perkMult,capabilityMult};},
  repairAllQuote(){const facilities=(LegionState.lair.objects||[]).filter(o=>this.facilityCondition(o)<100),quotes=facilities.map(o=>({o,q:this.repairQuote(o)}));return{facilities,quotes,cash:quotes.reduce((n,x)=>n+x.q.cash,0),materials:quotes.reduce((n,x)=>n+x.q.materials,0)};},
  repairFacility(objId){const obj=LegionState.lair.objects.find(o=>o.id===objId),f=obj&&LAIR_FACILITIES[obj.facilityId],q=this.repairQuote(obj);if(!obj||!f||!q)return{error:'invalid'};if(!q.missing)return{error:'max',text:`${f.label} is already at full condition.`};const spend=this._spend({cash:q.cash,materials:q.materials});if(spend.error)return spend;obj.condition=100;obj.damaged=false;this.log('Facility repaired',`${f.label} restored to full condition for £${q.cash}${q.materials?` and ${q.materials} Materials`:''}.`);return{success:true,text:`${f.label} restored to 100% condition.`};},
  repairAll(){const {facilities,quotes,cash,materials}=this.repairAllQuote();if(!facilities.length)return{error:'none',text:'Every headquarters facility is already at full condition.'};const spend=this._spend({cash,materials});if(spend.error)return spend;for(const{o}of quotes){o.condition=100;o.damaged=false;}this.log('Headquarters overhaul',`${facilities.length} facilities restored for £${cash}${materials?` and ${materials} Materials`:''}.`);return{success:true,text:`${facilities.length} facilities restored · £${cash}${materials?` + ${materials} Materials`:''}.`};},
  upkeepBreakdown(){const mult=typeof TeamManagementEngine!=='undefined'?TeamManagementEngine.organisationModifiers().upkeepMult:1,baseRooms=(LegionState.lair.objects||[]).reduce((n,o)=>n+(LAIR_FACILITIES[o.facilityId]?.weeklyCost||0),0),baseVehicles=(LegionState.personnel.vehicles||[]).reduce((n,v)=>n+Math.round((VEHICLES[v.vehicleId]?.cost||0)*.015*(v.condition==='damaged'?.65:1)),0),baseMinions=typeof MinionEngine!=='undefined'?MinionEngine.cyclePayroll():0,baseVillains=(LegionState.personnel.villains||[]).filter(v=>v.status!=='departed').reduce((n,v)=>n+(v.payTerms?.weeklyCost||0),0),rooms=Math.round(baseRooms*mult),vehicles=Math.round(baseVehicles*mult),minions=Math.round(baseMinions*mult),villains=Math.round(baseVillains*mult),baseTotal=baseRooms+baseVehicles+baseMinions+baseVillains,total=rooms+vehicles+minions+villains;return{rooms,vehicles,minions,villains,total,baseTotal,discount:baseTotal-total,perkMult:mult};},
  upkeep(){return this.upkeepBreakdown().total;},
  settleOperatingCycle(){const m=this.ensure(),missionCount=LegionState.missions?.history?.length||0;if(missionCount<=m.lastOperatingMissionCount)return m.lastOperatingSettlement;const breakdown=this.upkeepBreakdown(),due=breakdown.total,paid=Math.min(due,Math.max(0,LegionState.organisation.cash)),deficit=due-paid;LegionState.organisation.cash-=paid;m.operatingArrears+=deficit;m.missedOperatingCycles=deficit?m.missedOperatingCycles+1:0;const pool=typeof MinionEngine!=='undefined'?MinionEngine.ensure():null;if(pool){if(deficit){pool.morale=MinionEngine.clamp(pool.morale-Math.min(8,3+Math.round(deficit/500)));pool.discipline=MinionEngine.clamp(pool.discipline-2);}else if(!m.operatingArrears)pool.morale=MinionEngine.clamp(pool.morale+1);}let wear=null;if(deficit&&m.missedOperatingCycles>=2){const candidates=(LegionState.lair.objects||[]).filter(o=>!LAIR_FACILITIES[o.facilityId]?.unsellable&&!this.isDamaged(o)).sort((a,b)=>(LAIR_FACILITIES[b.facilityId]?.weeklyCost||0)-(LAIR_FACILITIES[a.facilityId]?.weeklyCost||0));if(candidates[0])wear=this.damageFacility(candidates[0].id,18,'Deferred maintenance');}const report={at:Date.now(),missionCount,breakdown,due,paid,deficit,arrears:m.operatingArrears,missedCycles:m.missedOperatingCycles,wear:wear?{facilityId:wear.obj.facilityId,condition:wear.condition,damaged:wear.damaged}:null};m.lastOperatingMissionCount=missionCount;m.lastOperatingSettlement=report;m.operatingHistory.unshift(report);m.operatingHistory=m.operatingHistory.slice(0,16);this.log(deficit?'Operating shortfall':'Operating costs paid',deficit?`Paid £${paid} of £${due}; £${deficit} added to arrears. Minion morale and discipline fell.`:`£${paid} paid across facilities, vehicles, Minions and Villain retainers.`);return report;},
  payArrears(){const m=this.ensure();if(!m.operatingArrears)return{error:'none',text:'The headquarters ledger is clear.'};if(LegionState.organisation.cash<=0)return{error:'cash'};const paid=Math.min(m.operatingArrears,LegionState.organisation.cash);LegionState.organisation.cash-=paid;m.operatingArrears-=paid;if(!m.operatingArrears){m.missedOperatingCycles=0;if(typeof MinionEngine!=='undefined'){const pool=MinionEngine.ensure();pool.morale=MinionEngine.clamp(pool.morale+4);pool.discipline=MinionEngine.clamp(pool.discipline+2);}}this.log('Arrears payment',`£${paid} paid; £${m.operatingArrears} remains outstanding.`);return{success:true,text:`Paid £${paid.toLocaleString()} · £${m.operatingArrears.toLocaleString()} arrears remain.`};},
  log(title,text) {
    const m=this.ensure();m.recentActions.unshift({at:Date.now(),title,text});m.recentActions=m.recentActions.slice(0,10);
    LegionState.time.eventLog.push({at:Date.now(),type:'management',title,text});
  },
  _spend({cash=0,research=0,intel=0,materials=0}) {
    const m=this.ensure();
    if(LegionState.organisation.cash<cash)return{error:'cash'};
    if(m.resources.research<research)return{error:'research'};
    if(m.resources.intel<intel)return{error:'intel'};
    if(m.resources.materials<materials)return{error:'materials'};
    LegionState.organisation.cash-=cash;m.resources.research-=research;m.resources.intel-=intel;m.resources.materials-=materials;return{success:true};
  },
  setPolicy(id,value) {
    const m=this.ensure();
    const allowed={commandDoctrine:['covert','balanced','aggressive'],securityPosture:['discreet','standard','lockdown'],trainingFocus:['power','speed','cunning','balanced']};
    if(!allowed[id]?.includes(value))return{error:'invalid'};
    const room={commandDoctrine:'command_centre',securityPosture:'security_control',trainingFocus:'training_room'}[id],gate=room&&typeof MinionEngine!=='undefined'?MinionEngine.actionGate(room):null;if(gate)return gate;
    m.policies[id]=value;this.log('Policy changed',`${id} set to ${value}.`);return{success:true};
  },
  setReserve(pct){const gate=typeof MinionEngine!=='undefined'?MinionEngine.actionGate('vault'):null;if(gate)return gate;const n=Number(pct);if(![0,25,50,75].includes(n))return{error:'invalid'};this.ensure().reservePct=n;this.log('Vault allocation',`${n}% of liquid cash marked as protected reserve.`);return{success:true};},
  setMinionPolicy({budgetPct,qualityTier,equipmentTier}){
    const pool=typeof MinionEngine!=='undefined'?MinionEngine.ensure():LegionState.personnel.minionPool;
    pool.budgetPct=Math.max(0,Math.min(50,Number(budgetPct)||0));
    if(MINION_POOL_CONFIG.qualityTiers[qualityTier])pool.qualityTier=qualityTier;
    if(MINION_POOL_CONFIG.equipmentTiers[equipmentTier])pool.equipmentTier=equipmentTier;
    this.log('Minion policy',`${pool.budgetPct}% funding · ${MINION_POOL_CONFIG.qualityTiers[pool.qualityTier].label} · ${MINION_POOL_CONFIG.equipmentTiers[pool.equipmentTier].label}.`);return{success:true};
  },
  counterSurveillance(){const gate=typeof MinionEngine!=='undefined'?MinionEngine.actionGate('intel_room'):null;if(gate)return gate;const s=this._spend({intel:15});if(s.error)return s;const mult=typeof CapabilityEngine!=='undefined'?CapabilityEngine.facilityModifiers('intel_room').counterHeatMult:1,reduction=Math.round(12*mult);LegionState.organisation.heat=Math.max(0,LegionState.organisation.heat-reduction);for(const d of Object.values(LegionState.city.heroDossiers))d.knowledgeOfLair=Math.max(0,d.knowledgeOfLair-8);this.log('Counter-surveillance',`False leads reduced Heat by ${reduction} and weakened hero knowledge of the headquarters.`);return{success:true,text:`Heat -${reduction}; hero lair knowledge reduced.`};},
  cyberScrape(){const gate=typeof MinionEngine!=='undefined'?MinionEngine.actionGate('cyber_suite'):null;if(gate)return gate;const m=this.ensure(),missions=LegionState.missions.history.length;if(m.lastCyberMissionCount===missions)return{error:'cooldown'};const s=this._spend({cash:250});if(s.error)return s;const mult=typeof CapabilityEngine!=='undefined'?CapabilityEngine.facilityModifiers('cyber_suite').intelYieldMult:1,intel=Math.round(12*mult);m.lastCyberMissionCount=missions;m.resources.intel+=intel;LegionState.organisation.heat=Math.min(100,LegionState.organisation.heat+4);this.log('City data scrape',`The Cyber Suite generated ${intel} Intel at the cost of a trace.`);return{success:true,text:`+${intel} Intel; +4 Heat.`};},
  workshopQuote(kind){const mods=typeof CapabilityEngine!=='undefined'?CapabilityEngine.facilityModifiers('workshop'):{craftCostMult:1},medical=typeof CapabilityEngine!=='undefined'?CapabilityEngine.facilityModifiers('medical_bay'):{medicalCraftMult:1},base=kind==='medical'?{cash:150,materials:12}:{cash:250,materials:20},mult=mods.craftCostMult*(kind==='medical'?medical.medicalCraftMult:1);return{cash:Math.max(50,Math.round(base.cash*mult)),materials:Math.max(1,Math.round(base.materials*mult)),mult};},
  craftGear(){const gate=typeof MinionEngine!=='undefined'?MinionEngine.actionGate('workshop'):null;if(gate)return gate;const q=this.workshopQuote('gear'),s=this._spend(q);if(s.error)return s;this.ensure().gearKits++;this.log('Field gear assembled',`A gear kit was assembled for £${q.cash} and ${q.materials} Materials.`);return{success:true,text:`+1 Field Gear Kit · £${q.cash} + ${q.materials} Materials.`};},
  craftMedical(){const gate=typeof MinionEngine!=='undefined'?MinionEngine.actionGate('workshop'):null;if(gate)return gate;const q=this.workshopQuote('medical'),s=this._spend(q);if(s.error)return s;this.ensure().medicalKits++;this.log('Medical kit assembled',`A medical kit was assembled for £${q.cash} and ${q.materials} Materials.`);return{success:true,text:`+1 Medical Kit · £${q.cash} + ${q.materials} Materials.`};},
  runTraining(){const gate=typeof MinionEngine!=='undefined'?MinionEngine.actionGate('training_room'):null;if(gate)return gate;const s=this._spend({cash:400});if(s.error)return s;const m=this.ensure(),bonus=typeof CapabilityEngine!=='undefined'?Math.round(CapabilityEngine.facilityModifiers('training_room').trainingMoraleBonus):0,gain=4+bonus;m.trainingSessions=Math.min(10,m.trainingSessions+1);for(const v of LegionState.personnel.villains.filter(v=>v.status==='active'))v.morale=Math.min(100,(v.morale||50)+gain);this.log('Crew training',`${m.policies.trainingFocus} drills improved coordination and morale by ${gain}.`);return{success:true,text:`Crew morale +${gain}; training bonus improved.`};},
  teamRecreation(){const s=this._spend({cash:350});if(s.error)return s;for(const v of LegionState.personnel.villains.filter(v=>v.status==='active')){v.morale=Math.min(100,(v.morale||50)+7);v.loyalty=Math.min(100,(v.loyalty||50)+2);}this.log('Team night','Private quarters hosted a rare evening without operational demands.');return{success:true,text:'Active Villains gain morale and loyalty.'};},
  treatInjuries(){const gate=typeof MinionEngine!=='undefined'?MinionEngine.actionGate('medical_bay'):null;if(gate)return gate;const injured=[LegionState.personnel.supervillain,...LegionState.personnel.villains].filter(p=>p?.injuries?.length);if(!injured.length)return{error:'none'};const s=this._spend({cash:300});if(s.error)return s;const fatigue=typeof CapabilityEngine!=='undefined'?Math.round(CapabilityEngine.facilityModifiers('medical_bay').medicalFatigueRecovery):0;for(const p of injured){p.injuries.splice(0,1);if(fatigue)p.fatigue=Math.max(0,(p.fatigue||0)-fatigue);}this.log('Medical treatment',`Treated ${injured.length} injured team member(s)${fatigue?` and removed ${fatigue} Fatigue from each`:''}.`);return{success:true,text:`Treated ${injured.length} team member(s)${fatigue?`; Fatigue -${fatigue}`:''}.`};},
  securitySweep(){const gate=typeof MinionEngine!=='undefined'?MinionEngine.actionGate('security_control'):null;if(gate)return gate;const s=this._spend({cash:500});if(s.error)return s;const mult=typeof CapabilityEngine!=='undefined'?CapabilityEngine.facilityModifiers('security_control').securitySweepMult:1,reduction=Math.round(20*mult);LegionState.lair.exposure=Math.max(0,(LegionState.lair.exposure||0)-reduction);this.log('Security sweep',`Cameras, access logs and perimeter sensors were reset. Exposure fell by ${reduction}.`);return{success:true,text:`Lair Exposure -${reduction}.`};},
  hostMeeting(){const gate=typeof MinionEngine!=='undefined'?MinionEngine.actionGate('meeting_room'):null;if(gate)return gate;const s=this._spend({cash:500});if(s.error)return s;const mult=typeof CapabilityEngine!=='undefined'?CapabilityEngine.facilityModifiers('meeting_room').influenceYieldMult:1,influence=Math.round(3*mult);LegionState.organisation.influence+=influence;LegionState.organisation.heat=Math.min(100,LegionState.organisation.heat+2);this.log('Underworld reception',`Contacts left impressed, producing ${influence} Influence; the authorities noticed the traffic.`);return{success:true,text:`+${influence} Influence; +2 Heat.`};},
  escapeDrill(){const gate=typeof MinionEngine!=='undefined'?MinionEngine.actionGate('escape_tunnel'):null;if(gate)return gate;const m=this.ensure();if(m.escapeDrills>=3)return{error:'max'};const s=this._spend({cash:250});if(s.error)return s;m.escapeDrills++;this.log('Escape drill',`Evacuation readiness is now ${m.escapeDrills}/3.`);return{success:true,text:'Mission escape chance permanently improved.'};},
  sanctumProfile(){
    const id=LegionState.personnel.supervillain.id,level=this.ensure().sanctumLevel,theme=LAIR_THEMES[id]||currentLairTheme();
    const effects={
      permafrost:['Heat from missions −4%','Heat from missions −8%'],
      mayhem:['Notoriety rewards +6%','Notoriety rewards +12%'],
      gizmatic:['Objective interactions 3% faster','Objective interactions 6% faster'],
      pulsewave:['Mission power +4%','Mission power +8%'],
      silhouette:['Escape chance +3%; raid risk −2%','Escape chance +6%; raid risk −4%'],
    }[id]||['Organisation bonus improved','Organisation bonus maximised'];
    const costs=[0,1200,2600];
    const room=LegionState.lair.objects.find(o=>o.facilityId==='signature_chamber'),online=!!room&&!this.isDamaged(room),effect=online?(level===1?'No enhanced effect yet.':effects[level-2]):'OFFLINE — repair the damaged sanctum to restore its personal bonus.';
    return{level,max:3,cost:level<3?costs[level]:0,effect,next:level<3?effects[level-1]:effects[1],theme,online};
  },
  upgradeSanctum(){const p=this.sanctumProfile();if(!p.online)return{error:'damaged',text:'Repair the sanctum before improving it.'};if(p.level>=p.max)return{error:'max'};const s=this._spend({cash:p.cost});if(s.error)return s;const m=this.ensure();m.sanctumLevel++;const next=this.sanctumProfile();this.log(`${next.theme.sanctumName} upgraded`,`Signature room reached level ${m.sanctumLevel}: ${next.effect}`);return{success:true,text:`${next.theme.sanctumName} level ${m.sanctumLevel}: ${next.effect}`};},
  researchProjects(){return[
    {id:'silent_comms',label:'Silent Communications',cost:60,desc:'Covert command protocol reduces mission Heat by a further 10%.'},
    {id:'reinforced_chassis',label:'Reinforced Chassis',cost:75,desc:'Every owned vehicle gains +1 effective durability.'},
    {id:'containment_protocols',label:'Containment Protocols',cost:70,desc:'Interrogations reveal more and conversion attempts gain +8% chance.'},
    {id:'field_coordination',label:'Field Coordination',cost:80,desc:'All deployed units move 8% faster during missions.'},
  ];},
  researchQuote(projectOrId){const p=typeof projectOrId==='string'?this.researchProjects().find(x=>x.id===projectOrId):projectOrId;if(!p)return null;const cost=typeof CapabilityEngine!=='undefined'?CapabilityEngine.researchCost(p.cost):p.cost;return{base:p.cost,cost,saving:p.cost-cost,contributors:typeof CapabilityEngine!=='undefined'?CapabilityEngine.activeResearchContributors():[]};},
  completeResearch(id){const gate=typeof MinionEngine!=='undefined'?MinionEngine.actionGate('research_lab'):null;if(gate)return gate;const p=this.researchProjects().find(p=>p.id===id);if(!p)return{error:'invalid'};if(this.hasUpgrade(id))return{error:'owned'};const q=this.researchQuote(p),s=this._spend({research:q.cost});if(s.error)return s;this.ensure().upgrades.push(id);this.log('Research completed',`${p.label}: ${p.desc}${q.saving?` Specialist capability saved ${q.saving} Research.`:''}`);return{success:true,text:`${p.label} unlocked${q.saving?` · ${q.saving} Research saved`:''}.`};},
  missionModifiers(){const m=this.ensure(),commandEff=typeof MinionEngine!=='undefined'?MinionEngine.facilityEfficiency('command_centre'):1,trainingEff=typeof MinionEngine!=='undefined'?MinionEngine.facilityEfficiency('training_room'):1,escapeEff=typeof MinionEngine!=='undefined'?MinionEngine.facilityEfficiency('escape_tunnel'):1,doctrine=commandEff>=.35?m.policies.commandDoctrine:'balanced',focus=trainingEff>=.35?m.policies.trainingFocus:'balanced',sessions=m.trainingSessions*Math.min(1,trainingEff||0),sanctum=LegionState.lair.objects.find(o=>o.facilityId==='signature_chamber'),tier=sanctum&&!this.isDamaged(sanctum)?m.sanctumLevel-1:0,id=LegionState.personnel.supervillain.id;const mods={
    heatMult:(doctrine==='covert'?.8:doctrine==='aggressive'?1.25:1)*(this.hasUpgrade('silent_comms')?.9:1),
    notorietyMult:doctrine==='covert'?.75:doctrine==='aggressive'?1.3:1,
    powerMult:doctrine==='aggressive'?1.12:1,
    speedMult:(this.hasUpgrade('field_coordination')?1.08:1)*(focus==='speed'?1+sessions*.006:1),
    cunningInteractMult:focus==='cunning'?Math.max(.82,1-sessions*.012):1,
    resilienceBonus:focus==='power'?sessions*.15:0,
    escapeBonus:m.escapeDrills*.04*Math.min(1,escapeEff||0),
  };if(id==='permafrost')mods.heatMult*=1-tier*.04;else if(id==='mayhem')mods.notorietyMult*=1+tier*.06;else if(id==='gizmatic')mods.cunningInteractMult*=1-tier*.03;else if(id==='pulsewave')mods.powerMult*=1+tier*.04;else if(id==='silhouette')mods.escapeBonus+=tier*.03;return mods;},
  raidRiskModifier(){const m=this.ensure(),securityEff=typeof MinionEngine!=='undefined'?Math.min(1,MinionEngine.facilityEfficiency('security_control')):1,p=securityEff>=.35?m.policies.securityPosture:'standard',base=(p==='discreet'?-.025:p==='lockdown'?-.07:0)*securityEff,sanctum=LegionState.lair.objects.find(o=>o.facilityId==='signature_chamber'),sanctumOnline=!!sanctum&&!this.isDamaged(sanctum),capability=typeof CapabilityEngine!=='undefined'?CapabilityEngine.facilityModifiers('security_control').raidRiskDelta:0;return base+capability+(LegionState.personnel.supervillain.id==='silhouette'&&sanctumOnline?-(m.sanctumLevel-1)*.02:0);},
  protectedCash(){const eff=typeof MinionEngine!=='undefined'?Math.min(1,MinionEngine.facilityEfficiency('vault')):1;return Math.round(LegionState.organisation.cash*this.ensure().reservePct/100*eff);},
};
