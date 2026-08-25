// NewspaperEngine.js — persistent editions, campaign reporting and off-map crime leads.

const NewspaperEngine = {
  _blank(){return{currentEdition:null,archive:[],opportunities:[],resolvedLeads:[],pendingFollowups:[],seenLeadIds:[],cityConditions:[],readIssueNo:0,nextIssueNo:1};},
  ensure(){
    const n=LegionState.newspaper||(LegionState.newspaper=this._blank());
    const defaults={archive:[],opportunities:[],resolvedLeads:[],pendingFollowups:[],seenLeadIds:[],cityConditions:[],readIssueNo:0,nextIssueNo:1};
    for(const[key,value]of Object.entries(defaults))if(n[key]===undefined)n[key]=value;
    const count=LegionState.missions.history.length;
    this._expireLeads(count);
    this._expireConditions(count);
    if(!n.currentEdition||n.currentEdition.missionCount<count)this._publish(count);
    return n;
  },
  _esc(v){return String(v??'');},
  _villainName(){return LegionState.personnel.supervillain?.name||'the unknown mastermind';},
  _missionStory(count){
    const record=LegionState.missions.history[count-1];
    if(!record)return{section:'CITY',kicker:'PORT MERCY HOLDS ITS BREATH',headline:'A NEW LEGION STIRS BENEATH THE CITY',body:`Rumours of a new criminal power have reached the Clarion. Police dismiss the name “${this._villainName()}” as underworld theatre. They may not dismiss it for long.`};
    const loc=MISSION_LOCATIONS[record.locationId],obj=loc?.objectives.find(o=>o.id===record.objectiveId),success=record.completed;
    return{section:'BREAKING',kicker:success?'CITY REELS AFTER DARING OPERATION':'SECURITY CLAIMS NARROW VICTORY',headline:success?`${(loc?.name||'CITY TARGET').toUpperCase()} FALLS TO THE LEGION`:`LEGION REPULSED AT ${(loc?.name||'CITY TARGET').toUpperCase()}`,body:record.strategicOutcome||(success?`${this._villainName()} achieved ${obj?.label||'the objective'} and escaped before authorities could contain the scene.`:`The attempt to ${obj?.label?.toLowerCase()||'complete the operation'} ended without a confirmed strategic gain.`)};
  },
  _heatStory(){const o=LegionState.organisation,h=Math.round(o.heat),n=Math.round(o.notoriety);if(h>=70)return{headline:'TASKFORCE PROMISES “NO SAFE STREET”',body:`With investigative pressure at ${h}%, police have expanded raids, surveillance and rapid response. The Legion’s public notoriety stands at ${n}.`};if(n>=35)return{headline:'CHILDREN TRADE LEGION CARDS IN SCHOOLYARDS',body:`Officials condemn a growing fascination with ${this._villainName()}, while newspapers struggle to separate public spectacle from genuine threat.`};return{headline:'POLICE DENY RUMOURS OF ORGANISED SUPER-CRIME',body:`Heat remains at ${h}%. Officials insist recent incidents are isolated, even as the same Legion name appears in witness reports across Port Mercy.`};},
  _heroStory(){
    const dossiers=Object.entries(LegionState.city.heroDossiers||{}).sort((a,b)=>(b[1].interest||0)-(a[1].interest||0));
    const pair=dossiers[0],hero=pair&&HEROES_V2?.[pair[0]],d=pair?.[1];
    if(!hero)return{headline:'CANVAS PATROL EXPANDS NIGHT WATCH',body:'The city’s costumed defenders have declined to discuss reports of an organised supervillain command structure.'};
    if(d.captured)return{headline:`WHERE IS ${hero.heroName.toUpperCase()}?`,body:`The Canvas hero has missed public appearances. Authorities refuse to confirm whether ${hero.heroName} is alive, injured or being held.`};
    return{headline:`${hero.heroName.toUpperCase()}: “WE ARE WATCHING”`,body:`The hero’s interest in the Legion is assessed at ${Math.round(d.interest||0)}%. Witnesses report more frequent patrols around recent crime scenes.`};
  },
  _lairStory(){const rooms=(LegionState.lair.objects||[]).filter(o=>o.kind==='room').length,captives=LegionState.lair.captives?.length||0,away=(LegionState.personnel.villains||[]).filter(v=>TEAM_ASSIGNMENTS?.[v.assignment]?.offSite).length;return{headline:captives?'MYSTERY DISAPPEARANCES TROUBLE CITY DESK':rooms>=5?'CONSTRUCTION NOISE HEARD AFTER MIDNIGHT':'DERELICT PROPERTIES CHANGE HANDS',body:captives?`${captives} prominent figure${captives===1?' is':'s are'} currently missing. Police have not connected the cases.`:`The underworld whispers of a headquarters containing ${rooms} operational room${rooms===1?'':'s'}; ${away} known associate${away===1?' is':'s are'} presently active elsewhere in the city.`};},
  _underworldStory(){const a=TeamManagementEngine.ensure().offsiteHistory?.[0];if(!a)return{headline:'UNDERWORLD COLUMN: WHO WORKS FOR WHOM?',body:'Protection crews and smugglers are changing allegiance, but no single account of the new criminal hierarchy can yet be confirmed.'};if(a.kind==='captured')return{headline:`KNOWN ASSOCIATE ${a.villainName.toUpperCase()} TAKEN INTO CUSTODY`,body:`Authorities report an arrest connected to “${a.jobName}”. The Legion has lost an operative in the field and a rescue may now be necessary.`};if(a.kind==='success')return{headline:`RUMOURS FOLLOW ${a.villainName.toUpperCase()} ACROSS THE CITY`,body:`Sources connect the Villain to “${a.jobName}”. Whatever occurred, money or influence has already changed hands.`};return{headline:`UNDERWORLD JOB “${String(a.jobName).toUpperCase()}” GOES QUIET`,body:`Contacts associated with ${a.villainName} produced no visible return. Police will not say whether the operation was compromised.`};},
  _availableTemplates(){
    const active=new Set(LegionState.newspaper.opportunities.filter(o=>['available','undertaken'].includes(o.status)).map(o=>o.templateId));
    const used=new Set([...LegionState.newspaper.opportunities,...LegionState.newspaper.resolvedLeads].map(o=>o.templateId));
    const eligible=Object.values(HEADLINE_OPERATION_TEMPLATES).filter(t=>!active.has(t.id)).filter(t=>{
      const objective=MISSION_LOCATIONS[t.locationId]?.objectives.find(o=>o.id===t.objectiveId);
      return !objective?.requiresInfamy||LegionState.organisation.infamy>=objective.requiresInfamy;
    });
    const fresh=eligible.filter(t=>!used.has(t.id));
    return fresh.length?fresh:eligible;
  },
  _addLead(issueNo,count){
    const live=LegionState.newspaper.opportunities.filter(o=>o.status==='available');if(live.length>=3)return null;
    const choices=this._availableTemplates();if(!choices.length)return null;
    const seed=(issueNo*7+(LegionState.personnel.supervillain?.id||'').length+count*3)%choices.length,t=choices[seed];
    const lead={id:`clarion_${issueNo}_${t.id}`,templateId:t.id,locationId:t.locationId,objectiveId:t.objectiveId,status:'available',createdIssueNo:issueNo,createdMissionCount:count,expiresMissionCount:count+t.expiryMissions,preparations:{caseAddress:false,insideContact:false,escapeKit:false},strategy:'quiet',agenda:'clean'};
    LegionState.newspaper.opportunities.push(lead);return lead;
  },
  _publish(count){
    const n=LegionState.newspaper;if(n.currentEdition)n.archive.unshift(n.currentEdition);n.archive=n.archive.slice(0,8);
    const issueNo=n.nextIssueNo++,first=this._addLead(issueNo,count),second=count>0&&issueNo%2===0?this._addLead(issueNo,count):null;
    const opportunityIds=n.opportunities.filter(o=>o.status==='available').map(o=>o.id);
    const followups=n.pendingFollowups.splice(0);
    n.currentEdition={issueNo,publishedAt:Date.now(),missionCount:count,leadStory:this._missionStory(count),articles:[...followups,this._heatStory(),this._heroStory(),this._underworldStory(),this._lairStory()].slice(0,5),opportunityIds,newOpportunityIds:[first?.id,second?.id].filter(Boolean)};
  },
  _expireLeads(count){
    const n=LegionState.newspaper;if(!n)return;
    for(const lead of n.opportunities||[])if(lead.status==='available'&&count>=lead.expiresMissionCount){lead.status='expired';const t=HEADLINE_OPERATION_TEMPLATES[lead.templateId];n.pendingFollowups.push({headline:`WINDOW CLOSES ON ${t?.headline||'UNIDENTIFIED OPPORTUNITY'}`,body:'The target moved, the schedule changed and the opening vanished. The Legion chose other priorities.'});}
  },
  currentEdition(){return this.ensure().currentEdition;},
  editions(){const n=this.ensure();return[n.currentEdition,...n.archive].filter(Boolean);},
  lead(id){this.ensure();return LegionState.newspaper.opportunities.find(o=>o.id===id)||LegionState.newspaper.resolvedLeads.find(o=>o.id===id)||null;},
  template(leadOrId){const l=typeof leadOrId==='string'?this.lead(leadOrId):leadOrId;return l?HEADLINE_OPERATION_TEMPLATES[l.templateId]:null;},
  liveLeads(){this.ensure();return LegionState.newspaper.opportunities.filter(o=>o.status==='available');},
  markRead(){const n=this.ensure();n.readIssueNo=n.currentEdition?.issueNo||n.readIssueNo;n.seenLeadIds=[...new Set([...n.seenLeadIds,...(n.currentEdition?.newOpportunityIds||[])])].slice(-30);},
  unreadCount(){const n=this.ensure();return(n.currentEdition?.issueNo>n.readIssueNo?1:0)+n.currentEdition.newOpportunityIds.filter(id=>!n.seenLeadIds.includes(id)&&n.opportunities.some(o=>o.id===id&&o.status==='available')).length;},
  missionsRemaining(lead){return Math.max(0,lead.expiresMissionCount-LegionState.missions.history.length);},
  setStrategy(id,strategy){const l=this.lead(id);if(!l||l.status!=='available'||!['quiet','precision','hammer'].includes(strategy))return false;l.strategy=strategy;PortMercySave.save();return true;},
  agendaOptions(){return{
    clean:{id:'clean',label:'LEAVE NO THREAD',detail:'Add an evidence-room task. Success reduces final Heat by 8.',short:'ERASE EVIDENCE',type:'interact',interactionMs:2500,effect:'wipe_traces',rewardText:'−8 Heat'},
    intelligence:{id:'intelligence',label:'STEAL THE SECOND FILE',detail:'Add a records-room task. Success produces 14 Intel.',short:'TAKE SECOND FILE',type:'interact',interactionMs:3000,rewardText:'+14 Intel'},
    signature:{id:'signature',label:'LEAVE A CALLING CARD',detail:'Hold a public position and announce the Legion. +6 opening Alarm; success grants +10 Notoriety and +4 Infamy, but +5 final Heat.',short:'MAKE THE STATEMENT',type:'hold',holdMs:5200,rewardText:'+10 Notoriety · +4 Infamy · +5 Heat'},
  };},
  setAgenda(id,agenda){const l=this.lead(id);if(!l||l.status!=='available'||!this.agendaOptions()[agenda])return false;l.agenda=agenda;PortMercySave.save();return true;},
  agendaStage(id){const l=this.lead(id),a=this.agendaOptions()[l?.agenda||'clean'];if(!l||!a)return null;return{id:`agenda_${a.id}`,label:a.label,short:a.short,type:a.type,source:'secondary',nodeIndex:Math.max(0,(MISSION_LOCATIONS[l.locationId]?.arena.secondary.length||1)-1),interactionMs:a.interactionMs,holdMs:a.holdMs,effect:a.effect,preferredOrders:a.type==='hold'?['enforcer','bodyguard','advance']:['technician','infiltrator','advance'],agenda:true};},
  preparationOptions(){return{
    caseAddress:{label:'CASE THE ADDRESS',cost:'5 INTEL',detail:'Reveal the full room chain and security estimate. Begin with −4 Alarm.',can:()=>FacilityManager.ensure().resources.intel>=5,buy:()=>{FacilityManager.addResource('intel',-5);}},
    insideContact:{label:'BUY AN INSIDE CONTACT',cost:'£650',detail:'Two fewer guards and a safer service entry.',can:()=>LegionState.organisation.cash>=650,buy:()=>{LegionState.organisation.cash-=650;}},
    escapeKit:{label:'CACHE AN ESCAPE KIT',cost:'8 MATERIALS',detail:'Faster hauling and +18% escape chance for anyone left behind.',can:()=>FacilityManager.ensure().resources.materials>=8,buy:()=>{FacilityManager.addResource('materials',-8);}},
  };},
  buyPreparation(id,key){const l=this.lead(id),o=this.preparationOptions()[key];if(!l||l.status!=='available'||!o||l.preparations[key])return{success:false,error:'Preparation unavailable.'};if(!o.can())return{success:false,error:`Not enough resources for ${o.label}.`};o.buy();l.preparations[key]=true;PortMercySave.save();return{success:true};},
  modifiers(id){
    const l=this.lead(id);if(!l)return{openingAlarm:0,alarmMult:1,powerMult:1,speedMult:1,interactMult:1,guardDelta:0,carryBonus:0,escapeBonus:0};
    const m={openingAlarm:0,alarmMult:1,powerMult:1,speedMult:1,interactMult:1,guardDelta:0,carryBonus:0,escapeBonus:0};
    if(l.strategy==='quiet'){m.openingAlarm-=10;m.alarmMult*=.72;m.powerMult*=.92;}
    if(l.strategy==='precision'){m.openingAlarm+=6;m.interactMult*=.75;m.speedMult*=.96;}
    if(l.strategy==='hammer'){m.openingAlarm+=20;m.powerMult*=1.25;m.guardDelta+=1;}
    if(l.preparations.caseAddress)m.openingAlarm-=4;
    if(l.preparations.insideContact){m.guardDelta-=2;m.openingAlarm-=3;}
    if(l.preparations.escapeKit){m.carryBonus+=.17;m.escapeBonus+=.18;}
    if(l.agenda==='signature')m.openingAlarm+=6;
    return m;
  },
  applyAgendaOutcome(id,summary){const l=this.lead(id);if(!l)return null;const agenda=l.agenda||'clean',a=this.agendaOptions()[agenda],out={id:agenda,label:a.label,text:a.rewardText};if(agenda==='clean'){LegionState.organisation.heat=Math.max(0,LegionState.organisation.heat-8);summary.rewards.heatReduction=(summary.rewards.heatReduction||0)+8;}else if(agenda==='intelligence'){FacilityManager.addResource('intel',14);summary.rewards.intel=(summary.rewards.intel||0)+14;}else{LegionState.organisation.notoriety+=10;LegionState.organisation.infamy+=4;LegionState.organisation.heat=Math.min(100,LegionState.organisation.heat+5);summary.rewards.notoriety=(summary.rewards.notoriety||0)+10;summary.rewards.infamy=(summary.rewards.infamy||0)+4;summary.rewards.extraHeat=(summary.rewards.extraHeat||0)+5;}summary.agendaOutcome=out;return out;},
  conditionDefinitions(){return{
    treasury_express:{id:'harrington_vacuum',label:'HARRINGTON LIQUIDITY PANIC',detail:'Financial targets are exposed: Cash rewards +15%, but financial and corporate sites add one guard.',duration:4,tags:['financial','corporate'],cashMult:1.15,guardDelta:1},
    blackglass_summit:{id:'compromised_establishment',label:'THE ESTABLISHMENT COMPROMISED',detail:'Influence rewards +25% and mission Heat −10% while officials turn on one another.',duration:5,tags:['corporate','government','financial'],influenceMult:1.25,heatMult:.9},
    tomorrow_exposition:{id:'technology_panic',label:'THE TECHNOLOGY PANIC',detail:'Research rewards +25%, but technology and government sites add one guard.',duration:4,tags:['tech','government'],researchMult:1.25,guardDelta:1},
    museum_subvault:{id:'RELIC_MARKET',label:'THE RELIC BLACK MARKET',detail:'Materials rewards +25% and occult operations create less Heat.',duration:5,tags:['occult'],materialsMult:1.25,heatMult:.88},
    midnight_broadcast:{id:'citywide_hysteria',label:'CITYWIDE LEGION HYSTERIA',detail:'Notoriety rewards +25%, while government security and Heat generation increase.',duration:4,tags:['government','broadcast','spectacle'],notorietyMult:1.25,heatMult:1.12,guardDelta:1},
    crown_witness:{id:'crown_case_collapse',label:'THE CROWN CASE COLLAPSES',detail:'Corporate and government missions create 20% less Heat; Influence rewards +15%.',duration:5,tags:['corporate','government'],heatMult:.8,influenceMult:1.15},
  };},
  _createCondition(templateId){const d=this.conditionDefinitions()[templateId];if(!d)return null;const n=this.ensure(),count=LegionState.missions.history.length+1,existing=n.cityConditions.find(c=>c.id===d.id);if(existing){existing.status='active';existing.expiresMissionCount=Math.max(existing.expiresMissionCount,count+d.duration);return existing;}const c={...d,status:'active',createdMissionCount:count,expiresMissionCount:count+d.duration};n.cityConditions.push(c);n.pendingFollowups.push({headline:d.label,body:d.detail});return c;},
  _expireConditions(count){const n=LegionState.newspaper;if(!n?.cityConditions)return;for(const c of n.cityConditions)if(c.status!=='expired'&&count>=c.expiresMissionCount){c.status='expired';n.pendingFollowups.push({headline:`${c.label} EASES`,body:'The city has adapted. Its temporary strategic effects no longer apply.'});}},
  activeConditions(){this.ensure();return LegionState.newspaper.cityConditions.filter(c=>c.status!=='expired');},
  cityModifiers(location,objective){const base={cashMult:1,researchMult:1,influenceMult:1,materialsMult:1,notorietyMult:1,heatMult:1,guardDelta:0,conditions:[]},tags=new Set([...(objective?.activityTags||[]),location?.locationType,location?.district?.toLowerCase()]);for(const c of this.activeConditions()){if(!(c.tags||[]).some(t=>tags.has(t)))continue;base.cashMult*=c.cashMult||1;base.researchMult*=c.researchMult||1;base.influenceMult*=c.influenceMult||1;base.materialsMult*=c.materialsMult||1;base.notorietyMult*=c.notorietyMult||1;base.heatMult*=c.heatMult||1;base.guardDelta+=c.guardDelta||0;base.conditions.push({id:c.id,label:c.label,detail:c.detail});}return base;},
  responseOptions(){return{
    silence:{id:'silence',label:'REFUSE COMMENT',cost:'FREE',detail:'Make no public move. No immediate statistical effect.'},
    claim:{id:'claim',label:'CLAIM THE HEADLINE',cost:'+5 HEAT',detail:'+6 Notoriety and +3 Infamy; police attention rises.'},
    misdirect:{id:'misdirect',label:'SEED A FALSE VERSION',cost:'6 INTEL',detail:'Heat −6 and the most interested free hero loses 5 Interest.'},
    threaten:{id:'threaten',label:'ISSUE A PUBLIC THREAT',cost:'+9 HEAT',detail:'+8 Notoriety, +6 Threat and +2 Evilness.'},
  };},
  respondToEdition(issueNo,responseId){const n=this.ensure(),e=[n.currentEdition,...n.archive].find(x=>x?.issueNo===issueNo),o=this.responseOptions()[responseId];if(!e||e!==n.currentEdition)return{error:'Only the current edition can be answered.'};if(e.response)return{error:'The Legion has already answered this edition.'};if(!o)return{error:'Unknown press response.'};if(responseId==='misdirect'&&FacilityManager.resource('intel')<6)return{error:'Not enough Intel.'};if(responseId==='claim'){LegionState.organisation.notoriety+=6;LegionState.organisation.infamy+=3;LegionState.organisation.heat=Math.min(100,LegionState.organisation.heat+5);}else if(responseId==='misdirect'){FacilityManager.addResource('intel',-6);LegionState.organisation.heat=Math.max(0,LegionState.organisation.heat-6);const pair=Object.entries(LegionState.city.heroDossiers||{}).filter(([,d])=>!d.captured).sort((a,b)=>(b[1].interest||0)-(a[1].interest||0))[0];if(pair)pair[1].interest=Math.max(0,(pair[1].interest||0)-5);}else if(responseId==='threaten'){LegionState.organisation.notoriety+=8;LegionState.organisation.threat=Math.min(100,LegionState.organisation.threat+6);LegionState.organisation.evilness+=2;LegionState.organisation.heat=Math.min(100,LegionState.organisation.heat+9);}e.response={id:responseId,label:o.label,at:Date.now(),effect:o.detail};n.pendingFollowups.push({headline:`LEGION RESPONSE: ${o.label}`,body:o.detail});PortMercySave.save();return{success:true,response:e.response};},
  beginOperation(id){const l=this.lead(id);if(!l||l.status!=='available')return null;l.status='undertaken';l.startedAt=Date.now();return l;},
  resolveLead(id,completed,summary){
    const n=this.ensure(),i=n.opportunities.findIndex(o=>o.id===id);if(i<0)return null;const l=n.opportunities[i],t=this.template(l);l.status=completed?'completed':'failed';l.resolvedAt=Date.now();l.result={completed,locationName:summary.locationName,captured:summary.capturedNamed?.length||0};n.opportunities.splice(i,1);n.resolvedLeads.unshift(l);n.resolvedLeads=n.resolvedLeads.slice(0,18);
    const condition=completed?this._createCondition(l.templateId):null;
    const followup=completed?{headline:`${(summary.locationName||'SECRET TARGET').toUpperCase()} DEVASTATED IN “IMPOSSIBLE” RAID`,body:`The operation first exposed by the Clarion ended in a confirmed Legion success. Authorities report ${summary.capturedNamed?.length||0} captured Legion operative${summary.capturedNamed?.length===1?'':'s'} and refuse to discuss what was taken.`}:{headline:`HEADLINE PLOT COLLAPSES AT ${(summary.locationName||'SECRET TARGET').toUpperCase()}`,body:'The Legion reached the hidden site but failed to turn the opportunity into a strategic gain. Security across the city is already changing.'};
    n.pendingFollowups.push(followup);return{lead:l,followup,condition};
  },
};
