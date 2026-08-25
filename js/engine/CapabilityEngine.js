// CapabilityEngine.js — connects character identity to mission planning,
// headquarters management and same-Canvas lair defence.

const CapabilityEngine = {
  defaults(){return{openingAlarm:0,teamSpeedMult:1,teamPowerMult:1,teamInteractMult:1,actorSpeedMult:1,actorPowerMult:1,actorInteractMult:1,actorHpBonus:0,guardDelta:0,guardSpeedMult:1,alarmMult:1,suspicionMult:1,concealMs:0,escapeBonus:0,heatMult:1,researchRewardMult:1,holdMult:1,carrySpeedBonus:0};},

  for(characterOrId){return teamCapabilityFor(characterOrId);},
  missionAbility(characterOrId){return this.for(characterOrId)?.mission||null;},
  defenceAbility(characterOrId){return this.for(characterOrId)?.defence||null;},

  missionOptions(people=[],objective=null,entryMode='front'){
    const tags=new Set(objective?.activityTags||[]),profile=typeof missionOperationProfileFor==='function'?missionOperationProfileFor(objective):null;
    return people.map(person=>{
      const kit=this.for(person),ability=kit?.mission;if(!ability)return null;
      const entryOk=!ability.entryModes||ability.entryModes.includes(entryMode);
      const matches=(ability.tags||[]).filter(t=>tags.has(t));
      const stageMatch=(ability.stageTypes||[]).some(t=>profile?.stages?.some(s=>s.type===t));
      let fit=42+matches.length*17+(stageMatch?10:0);
      if(entryMode==='breach'&&ability.effects?.breachAlarmDelta)fit+=18;
      if(entryMode==='cover'&&ability.entryModes?.includes('cover'))fit+=28;
      if(entryMode!=='cover'&&ability.entryModes?.includes('cover'))fit=0;
      fit=Math.max(0,Math.min(100,fit));
      return{person,kit,ability,available:entryOk,fit,matches,reason:entryOk?`${matches.length?matches.join(' · '):'general operational use'}${stageMatch?' · matches mission stages':''}`:`Requires ${ability.entryModes.map(x=>x.toUpperCase()).join(' / ')} entry`};
    }).filter(Boolean).sort((a,b)=>Number(b.available)-Number(a.available)||b.fit-a.fit||a.person.name.localeCompare(b.person.name));
  },

  recommendedMissionAbility(people,objective,entryMode){return this.missionOptions(people,objective,entryMode).find(o=>o.available)?.ability.id||null;},

  prepareMission(capabilityId,people=[],context={}){
    if(!capabilityId)return null;
    const option=this.missionOptions(people,context.objective,context.entryMode).find(o=>o.ability.id===capabilityId);
    if(!option?.available)return null;
    const e={...this.defaults(),...(option.ability.effects||{})};
    if(context.entryMode==='breach')e.openingAlarm+=(option.ability.effects?.breachAlarmDelta||0);
    return{capabilityId:option.ability.id,actorId:option.person.id,actorName:option.person.name,label:option.ability.label,icon:option.ability.icon,method:option.ability.method,desc:option.ability.desc,tradeoff:option.ability.tradeoff,fit:option.fit,stageTypes:[...(option.ability.stageTypes||[])],effects:e};
  },

  personForMissionAbility(capabilityId,people=[]){return people.find(p=>this.missionAbility(p)?.id===capabilityId)||null;},

  applyMissionPlan(plan,team,engine,now=performance.now()){
    if(!plan)return;
    const e=plan.effects,actor=team.find(u=>u.characterId===plan.actorId||u.id===plan.actorId);
    for(const u of team){
      u.speed*=e.teamSpeedMult;u.power*=e.teamPowerMult;u.carrySpeedBonus=(u.carrySpeedBonus||0)+e.carrySpeedBonus;
      if(e.concealMs)u._concealedUntil=Math.max(u._concealedUntil||0,now+e.concealMs);
    }
    if(actor){
      actor.speed*=e.actorSpeedMult;actor.power*=e.actorPowerMult;
      if(e.actorHpBonus){actor.hp+=e.actorHpBonus;actor.maxHp+=e.actorHpBonus;}
      actor._capabilityPlanLead=true;actor._capabilityPlanLabel=plan.label;
      engine?._creditTask?.(actor,`Led specialist plan: ${plan.label}`);
    }
    engine?._log?.(`${plan.actorName} activates the ${plan.label.toLowerCase()} plan: ${plan.method}`);
  },

  interactionMultiplier(plan,unit,stage){
    if(!plan)return 1;const e=plan.effects,restricted=plan.stageTypes.length&&!plan.stageTypes.includes(stage?.type);
    let mult=restricted?1:e.teamInteractMult;
    if(!restricted&&(unit?.characterId===plan.actorId||unit?.id===plan.actorId))mult*=e.actorInteractMult;
    return Math.max(.38,Math.min(1.25,mult));
  },
  guardSpeedMultiplier(plan){return plan?.effects?.guardSpeedMult||1;},
  alarmMultiplier(plan){return plan?.effects?.alarmMult||1;},
  suspicionMultiplier(plan){return plan?.effects?.suspicionMult||1;},
  holdMultiplier(plan){return plan?.effects?.holdMult||1;},
  escapeBonus(plan){return plan?.effects?.escapeBonus||0;},
  heatMultiplier(plan){return plan?.effects?.heatMult||1;},
  researchRewardMultiplier(plan){return plan?.effects?.researchRewardMult||1;},
  guardDelta(plan){return Math.round(plan?.effects?.guardDelta||0);},

  _atHeadquarters(person){
    if(!person||person.status==='captured'||person.status==='departed')return false;
    if(Object.prototype.hasOwnProperty.call(SUPERVILLAINS,person.id))return person.status==='active';
    return !['underworld','protection_racket','smuggling','intelligence_operation','recovery'].includes(person.assignment||'active_duty');
  },
  _people(){return[LegionState.personnel.supervillain,...(LegionState.personnel.villains||[])].filter(Boolean);},
  _facilityOnline(facilityId){
    if(typeof FacilityManager==='undefined')return true;
    return FacilityManager.hasFacility(facilityId)&&FacilityManager.operational(facilityId);
  },
  _focused(person,facilityId){
    // The leader contributes automatically at full strength. Recruits can be
    // taken off the field and assigned to a department for a stronger effect.
    if(Object.prototype.hasOwnProperty.call(SUPERVILLAINS,person.id))return false;
    return(facilityId==='research_lab'&&person.assignment==='research')||(facilityId==='training_room'&&person.assignment==='training')||(facilityId==='security_control'&&person.assignment==='lair_defence');
  },
  facilityContributions(facilityId,{includeUnavailable=false}={}){
    const roomOnline=this._facilityOnline(facilityId),out=[];
    for(const person of this._people())for(const contribution of this.for(person)?.lair||[]){
      if(contribution.facilityId!==facilityId)continue;
      const atHQ=this._atHeadquarters(person),active=roomOnline&&atHQ,focused=active&&this._focused(person,facilityId);
      if(active||includeUnavailable)out.push({person,contribution,active,focused,roomOnline,reason:!roomOnline?'Department offline':!atHQ?'Away, captured or recovering':focused?'Dedicated assignment':'Available at headquarters'});
    }
    return out;
  },
  _scaledModifier(value,factor){return value<1?Math.max(0,1-(1-value)*factor):1+(value-1)*factor;},
  facilityModifiers(facilityId){
    const mods={researchCostMult:1,intelYieldMult:1,counterHeatMult:1,craftCostMult:1,trainingMoraleBonus:0,securitySweepMult:1,influenceYieldMult:1,repairCostMult:1,medicalFatigueRecovery:0,medicalCraftMult:1,raidRiskDelta:0};
    for(const item of this.facilityContributions(facilityId)){
      const factor=item.focused?1.5:1;
      for(const[key,value]of Object.entries(item.contribution.effects||{})){
        if(key.endsWith('Bonus')||key.endsWith('Recovery')||key.endsWith('Delta'))mods[key]=(mods[key]||0)+value*factor;
        else mods[key]=(mods[key]||1)*this._scaledModifier(value,factor);
      }
    }
    return mods;
  },
  researchCost(base){return Math.max(1,Math.round(base*this.facilityModifiers('research_lab').researchCostMult));},
  activeResearchContributors(){return this.facilityContributions('research_lab');},
  allHeadquartersContributions(){return Object.keys(LAIR_FACILITIES).flatMap(id=>this.facilityContributions(id));},

  applyDefenceModifiers(person,unit){
    const d=this.defenceAbility(person);if(!d||!unit)return null;const e=d.effects||{};
    unit.power*=e.powerMult||1;unit.speed*=e.speedMult||1;
    if(e.hpBonus){unit.hp+=e.hpBonus;unit.maxHp+=e.hpBonus;}
    unit._defenceCapability=d.label;return d;
  },

  dossier(characterOrId){
    const kit=this.for(characterOrId),power=typeof characterPowerKit==='function'?characterPowerKit(characterOrId):null;if(!kit)return null;
    return{identity:kit.identity,summary:kit.summary,field:power?{label:power.active.label,desc:power.active.desc,passiveLabel:power.passive.label,passiveDesc:power.passive.desc}:null,mission:kit.mission,lair:[...(kit.lair||[])],defence:kit.defence};
  },
};
