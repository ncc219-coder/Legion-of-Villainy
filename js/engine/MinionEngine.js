// MinionEngine.js — persistent anonymous workforce for the Legion's lair.
// Minions are managed as departmental manpower rather than named characters:
// finite headcount is divided between staffed rooms and the field reserve.

const MinionEngine = {
  ensure() {
    if (!LegionState.personnel.minionPool) LegionState.personnel.minionPool = {};
    const pool = LegionState.personnel.minionPool;
    pool.budgetPct = Number.isFinite(pool.budgetPct) ? pool.budgetPct : MINION_POOL_CONFIG.budgetPct.default;
    pool.qualityTier = MINION_POOL_CONFIG.qualityTiers[pool.qualityTier] ? pool.qualityTier : 'standard';
    pool.equipmentTier = MINION_POOL_CONFIG.equipmentTiers[pool.equipmentTier] ? pool.equipmentTier : 'standard';
    pool.headcount = Number.isFinite(pool.headcount) ? Math.max(0,Math.floor(pool.headcount)) : MINION_POOL_CONFIG.startingHeadcount;
    pool.morale = Number.isFinite(pool.morale) ? this.clamp(pool.morale) : 62;
    pool.discipline = Number.isFinite(pool.discipline) ? this.clamp(pool.discipline) : 55;
    pool.experience = Number.isFinite(pool.experience) ? Math.max(0,pool.experience) : 0;
    pool.casualties = Number.isFinite(pool.casualties) ? Math.max(0,pool.casualties) : 0;
    pool.roomAssignments = pool.roomAssignments || {};
    pool.roomPriorities = pool.roomPriorities || {};
    pool.training = pool.training || {};
    for (const id of Object.keys(MINION_POOL_CONFIG.trainingTracks)) pool.training[id] = Math.max(0,Math.min(5,Math.floor(pool.training[id] || 0)));
    pool.recruitmentHistory = pool.recruitmentHistory || [];
    pool.shiftHistory = pool.shiftHistory || [];
    pool.lastProcessedMissionCount = Number.isFinite(pool.lastProcessedMissionCount) ? pool.lastProcessedMissionCount : 0;
    pool.lastShift = pool.lastShift || null;
    this._cleanAssignments(pool);
    return pool;
  },

  clamp(value,min=0,max=100){return Math.max(min,Math.min(max,value));},
  capacity(){return MINION_POOL_CONFIG.baseCapacity+(LegionState.lair.objects||[]).filter(o=>o.facilityId==='barracks'&&(typeof FacilityManager==='undefined'||!FacilityManager.isDamaged(o))).length*MINION_POOL_CONFIG.barracksCapacity;},
  assignedTotal(){return Object.values(this.ensure().roomAssignments).reduce((n,v)=>n+(Number(v)||0),0);},
  reserves(){return Math.max(0,this.ensure().headcount-this.assignedTotal());},
  overCapacity(){return Math.max(0,this.ensure().headcount-this.capacity());},
  // Funding sets the desired field detachment, but it cannot conjure bodies:
  // only Minions left in reserve after room assignments can deploy.
  desiredFieldSquad(){const pct=this.ensure().budgetPct;return pct<=0?0:Math.max(1,Math.min(6,Math.round(pct/8)));},
  fieldSquadSize(){return Math.min(this.reserves(),this.desiredFieldSquad());},
  cyclePayroll(){const p=this.ensure(),q=MINION_POOL_CONFIG.qualityTiers[p.qualityTier].costModifier,e=MINION_POOL_CONFIG.equipmentTiers[p.equipmentTier].costModifier;return Math.round(p.headcount*18*q*e);},

  _cleanAssignments(pool=this.ensure()) {
    const ids=new Set((LegionState.lair.objects||[]).map(o=>o.id));
    for(const id of Object.keys(pool.roomAssignments))if(!ids.has(id)||pool.roomAssignments[id]<=0)delete pool.roomAssignments[id];
    for(const id of Object.keys(pool.roomPriorities))if(!ids.has(id))delete pool.roomPriorities[id];
    let excess=Object.values(pool.roomAssignments).reduce((n,v)=>n+(Number(v)||0),0)-pool.headcount;
    if(excess>0){
      const rooms=Object.keys(pool.roomAssignments).sort((a,b)=>(pool.roomPriorities[a]||2)-(pool.roomPriorities[b]||2));
      for(const id of rooms){if(excess<=0)break;const cut=Math.min(excess,pool.roomAssignments[id]);pool.roomAssignments[id]-=cut;excess-=cut;if(pool.roomAssignments[id]<=0)delete pool.roomAssignments[id];}
    }
  },

  unlockStatus(facility) {
    if (!facility) return {unlocked:false,reasons:['Unknown facility']};
    if (facility.hidden) return {unlocked:true,reasons:[]};
    const req=facility.unlock||{},reasons=[],history=(LegionState.missions?.history||[]).filter(m=>m.completed);
    for(const id of req.facilities||[])if(!(LegionState.lair.objects||[]).some(o=>o.facilityId===id))reasons.push(`Build ${LAIR_FACILITIES[id]?.label||id}`);
    if(req.successes&&history.length<req.successes)reasons.push(`${req.successes} successful operations (${history.length}/${req.successes})`);
    if(req.infamy&&LegionState.organisation.infamy<req.infamy)reasons.push(`${req.infamy} Infamy (${Math.round(LegionState.organisation.infamy)}/${req.infamy})`);
    if(req.heat&&LegionState.organisation.heat<req.heat)reasons.push(`${req.heat} Heat (${Math.round(LegionState.organisation.heat)}/${req.heat})`);
    if(req.missionTag){const count=history.filter(m=>(m.activityTags||[]).includes(req.missionTag)).length,target=req.missionTagCount||1;if(count<target)reasons.push(`${target} ${req.missionTag} operation${target===1?'':'s'} (${count}/${target})`);}
    if(facility.requiresInfamy&&LegionState.organisation.infamy<facility.requiresInfamy&&!req.infamy)reasons.push(`${facility.requiresInfamy} Infamy`);
    if(facility.unique&&(LegionState.lair.objects||[]).some(o=>o.facilityId===facility.id))reasons.push('Already built · unique room');
    return {unlocked:reasons.length===0,reasons,tier:facility.tier||1};
  },

  staffingStatus(roomOrId) {
    const obj=typeof roomOrId==='string'?(LegionState.lair.objects||[]).find(o=>o.id===roomOrId):roomOrId;
    if(!obj)return{state:'missing',label:'NOT BUILT',required:0,assigned:0,efficiency:0,operational:false};
    const facility=LAIR_FACILITIES[obj.facilityId],required=facility?.staffRequired||0,pool=this.ensure(),assigned=required?Math.max(0,pool.roomAssignments[obj.id]||0):0;
    if(obj.damaged)return{state:'damaged',label:'DAMAGED',required,assigned,efficiency:0,operational:false,role:facility.staffRole};
    if(required===0)return{state:'automatic',label:'SELF-SUFFICIENT',required,assigned:0,efficiency:1,operational:true,role:facility.staffRole};
    const level=pool.training[facility.staffRole]||0,track=MINION_POOL_CONFIG.trainingTracks[facility.staffRole],workforce=.74+pool.morale/500+pool.discipline/650,training=1+level*(track?.roomBonus||.08);
    const efficiency=Math.max(0,Math.min(1.35,(assigned/required)*workforce*training));
    const state=assigned===0?'idle':assigned<required?'understaffed':efficiency>=1.14?'optimised':'operational';
    return{state,label:{idle:'IDLE',understaffed:'UNDERSTAFFED',operational:'OPERATIONAL',optimised:'OPTIMISED'}[state],required,assigned,efficiency,operational:assigned>0&&efficiency>=.35,role:facility.staffRole,trainingLevel:level};
  },

  facilityEfficiency(facilityId) {
    const rooms=(LegionState.lair.objects||[]).filter(o=>o.facilityId===facilityId);
    if(!rooms.length)return 0;
    return Math.max(...rooms.map(o=>this.staffingStatus(o).efficiency));
  },
  isOperational(facilityId,minEfficiency=.35){return this.facilityEfficiency(facilityId)>=minEfficiency;},
  actionGate(facilityId,minEfficiency=.35){return this.isOperational(facilityId,minEfficiency)?null:{error:'idle',text:`Assign Minions to ${LAIR_FACILITIES[facilityId]?.label||facilityId} before issuing that order.`};},

  assign(roomId,delta) {
    const pool=this.ensure(),obj=(LegionState.lair.objects||[]).find(o=>o.id===roomId),facility=obj&&LAIR_FACILITIES[obj.facilityId];
    if(!obj||!facility||!facility.staffRequired)return{error:'invalid',text:'That room does not use assigned Minions.'};
    const current=pool.roomAssignments[roomId]||0,max=facility.staffRequired+1;
    if(delta>0&&this.reserves()<=0)return{error:'no_reserve',text:'No unassigned Minions remain. Recruit more or remove staff from another room.'};
    const next=Math.max(0,Math.min(max,current+(delta>0?1:-1)));
    if(next===current)return{error:'max_staff',text:`${facility.label} cannot use more than ${max} Minions.`};
    if(next)pool.roomAssignments[roomId]=next;else delete pool.roomAssignments[roomId];
    FacilityManager.log('Workforce reassigned',`${facility.label} now has ${next}/${facility.staffRequired} required Minions.`);
    return{success:true,text:`${facility.label}: ${this.staffingStatus(obj).label} at ${Math.round(this.staffingStatus(obj).efficiency*100)}% efficiency.`};
  },
  setPriority(roomId,priority){const obj=(LegionState.lair.objects||[]).find(o=>o.id===roomId),n=Math.max(1,Math.min(3,Number(priority)||2));if(!obj)return{error:'invalid'};this.ensure().roomPriorities[roomId]=n;return{success:true,text:`${LAIR_FACILITIES[obj.facilityId].label} priority set to ${['','LOW','NORMAL','HIGH'][n]}.`};},
  priority(roomId){return this.ensure().roomPriorities[roomId]||2;},
  autoAssign(){
    const pool=this.ensure();pool.roomAssignments={};
    const rooms=(LegionState.lair.objects||[]).filter(o=>(LAIR_FACILITIES[o.facilityId]?.staffRequired||0)>0&&(typeof FacilityManager==='undefined'||!FacilityManager.isDamaged(o))).sort((a,b)=>{
      const fa=LAIR_FACILITIES[a.facilityId],fb=LAIR_FACILITIES[b.facilityId],pa=pool.roomPriorities[a.id]||2,pb=pool.roomPriorities[b.id]||2;
      return pb-pa||(fa.tier||1)-(fb.tier||1)||(fa.id==='command_centre'?-1:fb.id==='command_centre'?1:0);
    });
    let remaining=pool.headcount;
    for(const room of rooms){if(remaining<=0)break;const need=LAIR_FACILITIES[room.facilityId].staffRequired,give=Math.min(need,remaining);if(give)pool.roomAssignments[room.id]=give;remaining-=give;}
    FacilityManager.log('Automatic staffing',`${pool.headcount-remaining} Minions assigned by room priority; ${remaining} held in field reserve.`);
    return{success:true,text:`Assigned ${pool.headcount-remaining}; ${remaining} remain available for missions.`};
  },
  clearAssignments(){this.ensure().roomAssignments={};FacilityManager.log('Workforce recalled','Every Minion returned to the unassigned field reserve.');return{success:true,text:'All Minions recalled to reserve. Every staffed room is now idle.'};},

  recruitmentStatus(routeId){
    const route=MINION_POOL_CONFIG.recruitmentRoutes[routeId];if(!route)return{available:false,reasons:['Unknown route']};
    const pool=this.ensure(),reasons=[],req=route.requires||{};
    if(req.barracks&&!(LegionState.lair.objects||[]).some(o=>o.facilityId==='barracks'&&(typeof FacilityManager==='undefined'||!FacilityManager.isDamaged(o))))reasons.push('Build or repair a Barracks');
    if(req.infamy&&LegionState.organisation.infamy<req.infamy)reasons.push(`${req.infamy} Infamy`);
    const successes=(LegionState.missions?.history||[]).filter(m=>m.completed).length;if(req.successes&&successes<req.successes)reasons.push(`${req.successes} successful operations`);
    if(pool.headcount+route.count>this.capacity())reasons.push(`${route.count} free Barracks spaces`);
    for(const[id,n]of Object.entries(route.cost||{})){const have=id==='cash'?LegionState.organisation.cash:FacilityManager.resource(id);if(have<n)reasons.push(id==='cash'?`£${n.toLocaleString()}`:`${n} ${id.toUpperCase()}`);}
    return{available:reasons.length===0,reasons,route};
  },
  recruit(routeId){
    const status=this.recruitmentStatus(routeId);if(!status.available)return{error:'recruitment_locked',text:status.reasons.join(' · ')};
    const route=status.route,pool=this.ensure();
    for(const[id,n]of Object.entries(route.cost||{})){if(id==='cash')LegionState.organisation.cash-=n;else FacilityManager.addResource(id,-n);}
    pool.headcount+=route.count;pool.morale=this.clamp(pool.morale+(route.morale||0));pool.experience+=route.experience||0;
    if(route.trainingAll)for(const id of Object.keys(pool.training))pool.training[id]=Math.min(5,pool.training[id]+route.trainingAll);
    LegionState.organisation.heat=this.clamp(LegionState.organisation.heat+(route.heat||0));
    const event={at:Date.now(),routeId,label:route.label,count:route.count,headcount:pool.headcount};pool.recruitmentHistory.unshift(event);pool.recruitmentHistory=pool.recruitmentHistory.slice(0,12);
    FacilityManager.log('Minions recruited',`${route.label} added ${route.count} Minions. Headcount is now ${pool.headcount}/${this.capacity()}.`);
    return{success:true,text:`+${route.count} Minions · ${pool.headcount}/${this.capacity()} capacity · Heat +${route.heat||0}.`};
  },
  trainingStatus(trackId){const track=MINION_POOL_CONFIG.trainingTracks[trackId],pool=this.ensure(),reasons=[];if(!track)return{available:false,reasons:['Unknown programme']};if(!this.isOperational('training_room'))reasons.push('Staff an operational Training Area');if(pool.training[trackId]>=5)reasons.push('Maximum level reached');for(const[id,n]of Object.entries(track.cost)){const have=id==='cash'?LegionState.organisation.cash:FacilityManager.resource(id);if(have<n)reasons.push(id==='cash'?`£${n}`:`${n} ${id}`);}return{available:reasons.length===0,reasons,track,level:pool.training[trackId]};},
  train(trackId){const s=this.trainingStatus(trackId);if(!s.available)return{error:'training_locked',text:s.reasons.join(' · ')};for(const[id,n]of Object.entries(s.track.cost)){if(id==='cash')LegionState.organisation.cash-=n;else FacilityManager.addResource(id,-n);}const pool=this.ensure();pool.training[trackId]++;pool.discipline=this.clamp(pool.discipline+2);FacilityManager.log('Minion training',`${s.track.label} training reached level ${pool.training[trackId]}/5.`);return{success:true,text:`${s.track.label} training ${pool.training[trackId]}/5 · Discipline +2.`};},

  roomOutput(obj,status=this.staffingStatus(obj)){
    const f=LAIR_FACILITIES[obj.facilityId],n=Math.max(0,Math.round(status.efficiency*2));
    const output={
      command:`Doctrine and mission support at ${Math.round(status.efficiency*100)}%.`,intel:`+${n} Intel after each operation.`,cyber:`+${Math.max(1,n+1)} Intel after each operation.`,research:`+${Math.max(1,n+1)} Research after each operation.`,workshop:`+${n} Materials after each operation.`,vehicle:'Maintains the assigned mission vehicle and its upgrades.',medical:`Reduces active Villain fatigue by ${n} after each operation.`,vault:`Protects ${Math.round(FacilityManager.ensure().reservePct*Math.min(1,status.efficiency))}% of cash during a raid.`,holding:'Suppresses captive escape risk after each operation.',containment:'Strongly suppresses captive escape risk after each operation.',security:`Reduces Lair Exposure by ${n} after each operation.`,training:'Builds Minion experience and morale after each operation.',meeting:'Produces Influence every second staffed shift.',escape:`Adds ${Math.round(status.efficiency*4)}% mission escape readiness.`,
    }[f.capability];
    return output||f.staffEffect||'Provides staffed headquarters support.';
  },

  _processRooms(count){
    const entries=[],pool=this.ensure(),org=typeof TeamManagementEngine!=='undefined'?TeamManagementEngine.organisationModifiers():{roomOutputMult:1,techOutputMult:1,intelOutputMult:1,researchOutputMult:1,materialsOutputMult:1,medicalRecoveryBonus:0},totals={intel:0,research:0,materials:0,influence:0,exposureReduction:0,fatigueReduction:0};
    for(const obj of LegionState.lair.objects||[]){
      const f=LAIR_FACILITIES[obj.facilityId],s=this.staffingStatus(obj);if(!f||!f.staffRequired||!s.operational)continue;
      const n=Math.max(1,Math.round(s.efficiency*2*org.roomOutputMult));let text='';
      if(f.capability==='intel'){const gain=Math.max(1,Math.round(n*org.intelOutputMult));FacilityManager.addResource('intel',gain);totals.intel+=gain;text=`+${gain} Intel`;}
      else if(f.capability==='cyber'){const gain=Math.max(1,Math.round((n+1)*org.techOutputMult*org.intelOutputMult));FacilityManager.addResource('intel',gain);totals.intel+=gain;text=`+${gain} Intel`;}
      else if(f.capability==='research'){const gain=Math.max(1,Math.round((n+1)*org.techOutputMult*org.researchOutputMult));FacilityManager.addResource('research',gain);totals.research+=gain;text=`+${gain} Research`;}
      else if(f.capability==='workshop'){const gain=Math.max(1,Math.round(n*org.techOutputMult*org.materialsOutputMult));FacilityManager.addResource('materials',gain);totals.materials+=gain;text=`+${gain} Materials`;}
      else if(f.capability==='security'){const before=LegionState.lair.exposure||0;LegionState.lair.exposure=Math.max(0,before-n);totals.exposureReduction+=before-LegionState.lair.exposure;text=`Exposure −${before-LegionState.lair.exposure}`;}
      else if(f.capability==='medical'){const gain=n+(org.medicalRecoveryBonus||0);for(const v of LegionState.personnel.villains.filter(v=>v.status==='active'))v.fatigue=Math.max(0,(v.fatigue||0)-gain);totals.fatigueReduction+=gain;text=`Active Villain fatigue −${gain}`;}
      else if(['holding','containment'].includes(f.capability)){const cut=f.capability==='containment'?2:1;for(const c of CaptiveEngine.occupantsForCell(obj.id))c.escapeRisk=Math.max(2,(c.escapeRisk||10)-cut);text=`Captive escape risk −${cut}`;}
      else if(f.capability==='training'){pool.experience+=n;pool.morale=this.clamp(pool.morale+1);text=`+${n} Minion experience · Morale +1`;}
      else if(f.capability==='meeting'&&count%2===0){LegionState.organisation.influence+=1;totals.influence+=1;text='+1 Influence';}
      else if(f.capability==='command'){pool.discipline=this.clamp(pool.discipline+.5);text='Discipline +0.5';}
      if(!text)text=this.roomOutput(obj,s);
      if(text)entries.push({roomId:obj.id,facilityId:f.id,label:f.label,text,efficiency:Math.round(s.efficiency*100)});
    }
    return{entries,totals};
  },
  afterMission(units=[],completed=false){
    const pool=this.ensure(),count=LegionState.missions?.history?.length||0;if(count<=pool.lastProcessedMissionCount)return pool.lastShift;
    const deployed=units.filter(u=>u.role==='minion'&&u.state!=='standby'),lost=deployed.filter(u=>!['extracted','active'].includes(u.state)).length;
    if(lost){pool.headcount=Math.max(0,pool.headcount-lost);pool.casualties+=lost;pool.morale=this.clamp(pool.morale-lost*5);pool.discipline=this.clamp(pool.discipline-lost*2);this._cleanAssignments(pool);}
    const survivors=Math.max(0,deployed.length-lost);pool.experience+=survivors*(completed?2:1);pool.morale=this.clamp(pool.morale+(completed&&deployed.length?2:completed?1:-2));
    if(this.overCapacity()){pool.morale=this.clamp(pool.morale-3);pool.discipline=this.clamp(pool.discipline-1);}
    const staffedFacilities=(LegionState.lair.objects||[]).filter(o=>(LAIR_FACILITIES[o.facilityId]?.staffRequired||0)>0),idle=staffedFacilities.filter(o=>this.staffingStatus(o).state==='idle').length,damaged=staffedFacilities.filter(o=>this.staffingStatus(o).state==='damaged').length;
    const rooms=this._processRooms(count),report={at:Date.now(),missionCount:count,deployed:deployed.length,lost,survivors,headcount:pool.headcount,assigned:this.assignedTotal(),reserves:this.reserves(),idleRooms:idle,damagedRooms:damaged,entries:rooms.entries,totals:rooms.totals};
    pool.lastProcessedMissionCount=count;pool.lastShift=report;pool.shiftHistory.unshift(report);pool.shiftHistory=pool.shiftHistory.slice(0,12);
    FacilityManager.log('Lair shift completed',`${rooms.entries.length} staffed room${rooms.entries.length===1?'':'s'} produced results; ${idle} room${idle===1?' is':'s are'} idle${damaged?` and ${damaged} damaged`:''}.${lost?` ${lost} field Minion${lost===1?' was':'s were'} lost.`:''}`);
    return report;
  },

  summary(){const p=this.ensure(),built=(LegionState.lair.objects||[]).filter(o=>(LAIR_FACILITIES[o.facilityId]?.staffRequired||0)>0),idle=built.filter(o=>this.staffingStatus(o).state==='idle'),damaged=built.filter(o=>this.staffingStatus(o).state==='damaged');return{headcount:p.headcount,capacity:this.capacity(),assigned:this.assignedTotal(),reserves:this.reserves(),fieldSquad:this.fieldSquadSize(),desiredFieldSquad:this.desiredFieldSquad(),morale:Math.round(p.morale),discipline:Math.round(p.discipline),experience:Math.round(p.experience),casualties:p.casualties,idleRooms:idle,damagedRooms:damaged,staffedRooms:Math.max(0,built.length-idle.length-damaged.length),overCapacity:this.overCapacity(),payroll:this.cyclePayroll()};},
};
