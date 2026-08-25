// CommandDecisionEngine.js — high-pressure decisions embedded in the live
// mission simulation. Every option applies to real MissionEngine state.

const CommandDecisionEngine = {
  reset(engine){engine.pendingDecision=null;engine.commandDecisionQueue=[];engine.commandDecisionHistory=[];engine._decisionSeen={};engine._decisionSerial=0;},

  _raise(engine,spec){
    if(!engine?.active||engine._decisionSeen?.[spec.id]||engine.commandDecisionQueue?.some(d=>d.id===spec.id))return null;
    if(engine.pendingDecision){engine.commandDecisionQueue=engine.commandDecisionQueue||[];engine.commandDecisionQueue.push(spec);return null;}
    engine._decisionSeen[spec.id]=true;
    const decision={...spec,serial:++engine._decisionSerial,raisedAt:performance.now(),pause:TacticalPauseSettings.shouldPause(spec.trigger)};
    engine.pendingDecision=decision;engine._log?.(`COMMAND DECISION — ${decision.title}.`);
    engine.onCommandDecision?.(decision,{pause:decision.pause});
    return decision;
  },
  next(engine){const spec=!engine.pendingDecision&&engine.commandDecisionQueue?.shift();return spec?this._raise(engine,spec):null;},

  _activeNamed(engine){return(engine.team||[]).filter(u=>u.isNamed&&u.state==='active');},
  _activeHostiles(engine){return(engine.guards||[]).filter(g=>g.state!=='downed'&&g.state!=='removed');},
  _nearest(list,point){return list.reduce((best,item)=>{const d=Math.hypot(item.x-point.x,item.y-point.y);return d<(best?.d??Infinity)?{item,d}:best;},null);},
  _routeBreachPoint(engine,actor,goal){
    const cells=[];for(let y=1;y<engine.arena.rows-1;y++)for(let x=1;x<engine.arena.cols-1;x++){
      if(engine.arena.grid[y][x]!==1)continue;
      const floors=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>engine.arena.grid[y+dy]?.[x+dx]===0).length;if(floors<2)continue;
      const distance=Math.hypot(x-actor.x,y-actor.y);cells.push({x,y,distance,score:Math.hypot(x-(goal?.x??x),y-(goal?.y??y))+distance*.35});
    }
    return cells.sort((a,b)=>a.score-b.score)[0]||null;
  },
  _powerFit(active,kind){
    const e=active.effects;
    if(kind==='hero')return e.some(x=>['damage','freeze','disable','charm','mark','shield','rally'].includes(x));
    if(kind==='route')return e.some(x=>['relocate','breach','conceal','alarmDrop','rally'].includes(x));
    if(kind==='cover')return e.some(x=>['suspicionDrop','conceal','alarmDrop','disable'].includes(x));
    if(kind==='wounded')return e.some(x=>['shield','rally','conceal'].includes(x));
    if(kind==='extraction')return e.some(x=>['damage','disable','freeze','push','conceal','rally','shield','relocate'].includes(x));
    if(kind==='lockdown')return e.some(x=>['alarmDrop','disable','conceal','damage','rally'].includes(x));
    return false;
  },
  _powerOptions(engine,kind,focus=null){
    const now=performance.now(),hostiles=this._activeHostiles(engine),allies=this._activeNamed(engine),out=[];
    for(const actor of allies){
      const status=PowerSystem.characterStatus(actor,now),active=status?.kit.active;if(!status?.ready||!this._powerFit(active,kind))continue;
      let target=actor;
      if(active.targetMode==='ally')target=allies.slice().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0]||actor;
      else if(active.targetMode==='enemy')target=focus&&hostiles.includes(focus)?focus:this._nearest(hostiles,actor)?.item;
      else if(active.targetMode==='point')target=kind==='route'&&active.effects.includes('breach')?(this._routeBreachPoint(engine,actor,focus)||focus||actor):(focus||this._nearest(hostiles,actor)?.item||actor);
      if(active.targetMode!=='self'&&!target)continue;
      const distance=Math.hypot(target.x-actor.x,target.y-actor.y),queued=active.targetMode!=='self'&&distance>(active.range||0)+.2;
      out.push({id:`power:${actor.id}`,kind:'power',label:`${actor.name}: ${active.label}`,tag:'USE TEAM POWER',desc:queued?`${actor.name} will intercept and unleash ${active.label} as soon as the target is in range.`:`Activate ${active.label} immediately.`,stakes:`Cooldown ${Math.round(active.cooldownMs/1000)}s · alarm ${active.alarm>0?'+':''}${active.alarm||0}`,actorId:actor.id,actorName:actor.name,actorPortrait:actor.portrait,color:active.color,powerLabel:active.label,targetId:target.id,targetPoint:{x:target.x,y:target.y}});
      if(out.length>=3)break;
    }
    return out;
  },

  heroArrival(engine,hero,target=engine.heroTarget,supportHero=null){
    const unique=typeof HeroStrategyEngine!=='undefined'?HeroStrategyEngine.heroMissionChoice(hero.id):null,brief=typeof HeroStrategyEngine!=='undefined'?HeroStrategyEngine.arrivalBrief(hero.id,hero.arrivalLine||'',supportHero?.id):null;
    const options=[...this._powerOptions(engine,'hero',target),...(unique?[{...unique,kind:'hero_tactic',heroId:hero.id}]:[]),
      {id:'intercept',label:`INTERCEPT ${hero.heroName.toUpperCase()}`,tag:'FIGHT',desc:'Enforcers turn on the hero while objective specialists keep working.',stakes:'Hero engaged · +8 alarm'},
      {id:'press_objective',label:'FINISH THE JOB UNDER PRESSURE',tag:'CARRY ON',desc:'Keep the mission team on task and use the rest as a screen.',stakes:'Faster task work · exposed specialists'},
      {id:'retreat',label:'ORDER AN IMMEDIATE WITHDRAWAL',tag:'FLEE',desc:'Abandon unfinished work and send everyone to extraction.',stakes:'Objective likely forfeited · crew survival prioritised'}];
    return this._raise(engine,{id:`hero:${hero.id}`,trigger:'heroArrival',kind:'hero',kicker:supportHero?'HERO TEAM-UP ENTERS THE PANEL':'A HERO ENTERS THE PANEL',title:supportHero?`${hero.heroName} and ${supportHero.heroName} have arrived`:`${hero.heroName} has arrived`,body:`“${brief?.quote||hero.arrivalLine||`${hero.heroName} has entered the operation area.`}”`,stakes:`${brief?.doctrine?.label||'DIRECT INTERVENTION'} — ${brief?.doctrine?.mechanic||'The operation has become a public confrontation.'} Decide who acts before the heroes impose their plan.`,heroId:hero.id,heroName:hero.heroName,heroPortrait:hero.portrait||hero.portraitFile||null,supportHeroId:supportHero?.id||null,supportHeroName:supportHero?.heroName||null,supportHeroPortrait:supportHero?.portrait||supportHero?.portraitFile||null,color:hero.colorHex||'#f0d64b',options});
  },

  routeComplication(engine,stage){
    const focus=stage.nodes?.[0]||engine.primaryObjectiveNodes?.[0]||engine.arena.entry,powers=this._powerOptions(engine,'route',focus),trigger=powers.length?'abilityOpportunity':'objectiveCrisis';
    return this._raise(engine,{id:'route_complication',trigger,kind:'route',kicker:'THE PLAN MEETS THE BUILDING',title:`Route to ${stage.short.toLowerCase()} is compromised`,body:`Security movement has closed the clean approach to ${stage.label.toLowerCase()}. The team needs a revised instruction before the window narrows.`,stakes:'Choose speed, stealth or a specialist intervention.',color:'#efca4e',options:[...powers,{id:'force_route',label:'FORCE THE DIRECT ROUTE',tag:'FAST · LOUD',desc:'Enforcers push through while the whole crew surges toward the assigned job.',stakes:'+10 alarm · 10s speed boost'},{id:'reroute',label:'TAKE THE LONG WAY ROUND',tag:'SLOW · CONTROLLED',desc:'Spend precious time finding a safer path and let security drift away.',stakes:'−12 seconds · −8 alarm'},{id:'hold_plan',label:'HOLD TO THE ORIGINAL PLAN',tag:'NO CHANGE',desc:'Trust the deployment orders and let the team solve it in motion.',stakes:'No immediate modifier'}]});
  },

  lockdown(engine){
    const focus=this._nearest(this._activeHostiles(engine),engine.primaryObjectiveNodes?.[0]||engine.arena.entry)?.item;
    return this._raise(engine,{id:'lockdown',trigger:'alarmEscalation',kind:'lockdown',kicker:'CITY SECURITY ESCALATES',title:'Full lockdown',body:'Blast doors are cycling and a fresh security detail is flooding the operation area.',stakes:'Alarm is at maximum. The remaining objective and extraction route are both under pressure.',color:'#e24a50',options:[...this._powerOptions(engine,'lockdown',focus),{id:'break_lockdown',label:'BREAK THE SECURITY CORDON',tag:'AGGRESSIVE',desc:'Put all free personnel on enforcer duty and punch through the response.',stakes:'Power boost · open combat'},{id:'scatter',label:'SCATTER AND PRESERVE THE CREW',tag:'DEFENSIVE',desc:'Named villains break toward extraction; minions keep the security detail occupied.',stakes:'Named crew withdraw · objective may be lost'},{id:'stay_course',label:'STAY ON THE OBJECTIVE',tag:'DEFIANT',desc:'Keep current assignments and accept the full response.',stakes:'No delay · maximum danger'}]});
  },

  coverCrisis(engine,operative){
    const guards=this._activeHostiles(engine).filter(g=>!g.isHeroTarget),focus=this._nearest(guards,operative)?.item;
    return this._raise(engine,{id:'cover_challenged',trigger:'coverCrisis',kind:'cover',kicker:'THE BORROWED STORY IS FRAYING',title:`${operative.name} is being challenged`,body:`Security has reached ${Math.round(engine.suspicionLevel)}% suspicion. One wrong move will expose the identity and call in the reserve crew.`,stakes:'Preserve deniability, abandon the deception, or use a specialist power.',color:'#62d6bd',options:[...this._powerOptions(engine,'cover',focus),{id:'talk_through',label:'TALK THROUGH THE CHECKPOINT',tag:'SOCIAL GAMBIT',desc:'Slow down, produce a procedural explanation and remain under cover.',stakes:'−10 seconds · −18 suspicion'},{id:'spring_reserve',label:'SPRING THE RESERVE TEAM',tag:'BLOW COVER',desc:'End the charade deliberately and bring the waiting crew through the planned access point.',stakes:'Cover blown · full team enters'},{id:'retreat',label:'ABORT THE INFILTRATION',tag:'WITHDRAW',desc:'Order the operative out before security confirms a crime.',stakes:'Objective forfeited · evidence minimised'}]});
  },

  wounded(engine,unit){
    return this._raise(engine,{id:`wounded:${unit.id}`,trigger:'woundedVillain',kind:'wounded',kicker:'A LEGION MEMBER IS IN TROUBLE',title:`${unit.name} is badly wounded`,body:`${unit.name} is down to ${Math.max(1,Math.round(unit.hp))} of ${Math.round(unit.maxHp)} health and may not survive another exchange.`,stakes:'Change the team’s priorities now or accept the capture risk.',color:unit.colorHex||'#e24a50',options:[...this._powerOptions(engine,'wounded',unit),{id:'extract_wounded',label:`GET ${unit.name.toUpperCase()} OUT`,tag:'SAVE THEM',desc:'The wounded villain breaks for extraction while a nearby ally becomes their bodyguard.',stakes:'Two operatives leave the main task'},{id:'form_guard',label:'FORM A PROTECTIVE SCREEN',tag:'HOLD TOGETHER',desc:'Assign the nearest active ally to bodyguard duty and give the wounded villain a brief shield.',stakes:'Objective staffing reduced'},{id:'fight_on',label:'ORDER THEM TO FIGHT ON',tag:'RISK CAPTURE',desc:'Maintain every current assignment despite the injury.',stakes:'No delay · severe personal risk'}]});
  },

  extraction(engine){
    const focus=this._nearest(this._activeHostiles(engine),engine.arena.extraction)?.item;
    return this._raise(engine,{id:'contested_extraction',trigger:'extractionCrisis',kind:'extraction',kicker:'THE WAY OUT IS NOT CLEAR',title:'Extraction route contested',body:'Active opposition stands between the crew, its secured assets and the exit.',stakes:'Decide what matters most before the operation unravels at the last step.',color:'#64d2a4',options:[...this._powerOptions(engine,'extraction',focus),{id:'escort_assets',label:'ESCORT EVERY SECURED ASSET',tag:'FULL PAYOUT',desc:'Carriers keep the cargo; enforcers and bodyguards clear their route.',stakes:'Slow withdrawal · protect the haul'},{id:'drop_assets',label:'DROP THE HAUL AND RUN',tag:'SAVE THE CREW',desc:'Abandon all undelivered cargo and give the crew a burst toward the exits.',stakes:'Lose undelivered rewards · faster escape'},{id:'counterattack',label:'CLEAR THE EXIT BY FORCE',tag:'COUNTERATTACK',desc:'Every free combatant attacks opposition near extraction before withdrawing.',stakes:'+6 alarm · safer route if successful'}]});
  },

  resolve(engine,optionId,now=performance.now()){
    const d=engine.pendingDecision;if(!d)return{ok:false,reason:'No command decision is waiting.'};
    const option=d.options.find(o=>o.id===optionId);if(!option)return{ok:false,reason:'That order is not available.'};
    let result=option.stakes||option.desc;
    if(option.kind==='power'){
      const actor=engine.team.find(u=>u.id===option.actorId),target=[...engine.team,...engine.guards].find(u=>u.id===option.targetId)||option.targetPoint;
      const status=actor&&PowerSystem.characterStatus(actor,now);
      if(!actor||!status?.ready)return{ok:false,reason:`${option.actorName}'s power is no longer ready.`};
      const active=status.kit.active,dist=Math.hypot((target?.x??actor.x)-actor.x,(target?.y??actor.y)-actor.y);
      if(active.targetMode==='self'||dist<=(active.range||0)+.2){const use=PowerSystem.activateCharacterPower(actor,engine,target,now,{mode:'mission',hostiles:engine.guards,allies:engine.team});if(!use.ok)return use;result=`${actor.name} used ${active.label} immediately.`;}
      else{actor._commandPower={targetId:target?.id||null,targetPoint:{x:target.x,y:target.y},label:active.label};actor.path=null;actor._manual=false;result=`${actor.name} was ordered to close the distance and unleash ${active.label}.`;}
    }else{const orderResult=this._applyOrder(engine,d,optionId,now);if(orderResult?.result)result=orderResult.result;}
    engine.commandDecisionHistory.push({id:d.id,kind:d.kind,title:d.title,trigger:d.trigger,paused:d.pause,choiceId:option.id,choiceLabel:option.label,result,at:engine._elapsedLabel()});
    engine._creditTask?.(engine.team.find(u=>u.id===option.actorId),`Command decision: ${option.label}`);
    engine._log?.(`COMMAND ORDER — ${option.label}.`);engine.pendingDecision=null;
    return{ok:true,decision:d,option,result};
  },

  _applyOrder(engine,d,id,now){
    const active=engine.team.filter(u=>u.state==='active'),named=active.filter(u=>u.isNamed),hostiles=this._activeHostiles(engine);
    if(d.kind==='hero'){const heroId=d.heroId,choice=typeof HeroStrategyEngine!=='undefined'?HeroStrategyEngine.heroMissionChoice(heroId):null;if(choice?.id===id)return HeroStrategyEngine.applyMissionChoice(engine,heroId,id,now);}
    if(id==='retreat'){engine.orderRetreat();return;}
    if(id==='intercept'){engine.alarmLevel=Math.min(100,engine.alarmLevel+8);for(const u of named.filter(u=>u.standingOrder==='enforcer'||u.role==='supervillain').slice(0,2)){u.standingOrder='enforcer';u._priorityTargetId=engine.heroTarget?.id||null;}}
    else if(id==='press_objective'){for(const u of active){if(u._stageAssignment)u._interactionCommandUntil=now+12000;else u.standingOrder='bodyguard';}}
    else if(id==='force_route'){engine.alarmLevel=Math.min(100,engine.alarmLevel+10);for(const u of active)u._speedBuffUntil=now+10000;}
    else if(id==='reroute'){engine.startedAt-=12000;engine.alarmLevel=Math.max(0,engine.alarmLevel-8);for(const g of hostiles){g.path=null;g.alerted=false;}}
    else if(id==='break_lockdown'){for(const u of active){u.standingOrder='enforcer';u._powerBuffUntil=now+10000;}}
    else if(id==='scatter'){for(const u of named)u._selfFleeing=true;for(const u of active.filter(u=>!u.isNamed))u.standingOrder='enforcer';}
    else if(id==='talk_through'){engine.startedAt-=10000;engine._changeSuspicion(-18,'The procedural explanation buys time');}
    else if(id==='spring_reserve')engine._breakCover(active.find(u=>u.disguised),'The Legion deliberately springs the reserve team');
    else if(id==='extract_wounded'){const wounded=engine.team.find(u=>d.id===`wounded:${u.id}`);if(wounded){wounded._selfFleeing=true;const guard=active.filter(u=>u!==wounded).sort((a,b)=>Math.hypot(a.x-wounded.x,a.y-wounded.y)-Math.hypot(b.x-wounded.x,b.y-wounded.y))[0];if(guard){guard.standingOrder='bodyguard';guard._bodyguardTargetId=wounded.id;}}}
    else if(id==='form_guard'){const wounded=engine.team.find(u=>d.id===`wounded:${u.id}`);if(wounded){wounded._shieldStrength=(wounded._shieldStrength||0)+4;wounded._shieldUntil=now+7000;const guard=active.filter(u=>u!==wounded).sort((a,b)=>Math.hypot(a.x-wounded.x,a.y-wounded.y)-Math.hypot(b.x-wounded.x,b.y-wounded.y))[0];if(guard){guard.standingOrder='bodyguard';guard._bodyguardTargetId=wounded.id;}}}
    else if(id==='escort_assets'){for(const u of active){u.standingOrder=u.objectiveCargoIds?.length?'carrier':u.standingOrder==='enforcer'?'enforcer':'bodyguard';}}
    else if(id==='drop_assets'){for(const u of active){engine._dropCargoFor(u);u._speedBuffUntil=now+9000;}for(const c of engine.objectiveCargo.filter(c=>!c.extracted)){c.abandoned=true;c.assignedUnitId='abandoned';}}
    else if(id==='counterattack'){engine.alarmLevel=Math.min(100,engine.alarmLevel+6);for(const u of active){u.standingOrder='enforcer';u._priorityTargetId=this._nearest(hostiles,engine.arena.extraction)?.item?.id||null;}}
  },

  handleQueuedPower(engine,unit,dt,now){
    const order=unit._commandPower;if(!order)return false;
    const status=PowerSystem.characterStatus(unit,now);if(!status?.ready){unit._commandPower=null;return false;}
    const target=[...engine.guards,...engine.team].find(e=>e.id===order.targetId&&e.state!=='downed'&&e.state!=='removed')||order.targetPoint;
    if(!target){unit._commandPower=null;return false;}
    const active=status.kit.active,dist=Math.hypot(target.x-unit.x,target.y-unit.y);
    if(dist<=(active.range||0)+.1){const use=PowerSystem.activateCharacterPower(unit,engine,target,now,{mode:'mission',hostiles:engine.guards,allies:engine.team});if(use.ok)unit._commandPower=null;return use.ok;}
    let tx=Math.round(target.x),ty=Math.round(target.y);
    if(active.effects.includes('breach')&&engine.arena.grid[ty]?.[tx]===1){
      const approaches=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:tx+dx,y:ty+dy})).filter(p=>engine.arena.grid[p.y]?.[p.x]===0).sort((a,b)=>Math.hypot(a.x-unit.x,a.y-unit.y)-Math.hypot(b.x-unit.x,b.y-unit.y));
      if(approaches[0]){tx=approaches[0].x;ty=approaches[0].y;}
    }
    engine._pathIfNeeded(unit,tx,ty);engine._advance(unit,PowerSystem.effectiveSpeed(unit,now)*1.12,dt);return true;
  },

  scan(engine,now=performance.now()){
    if(!engine.active||engine.pendingDecision)return null;
    if(engine.commandDecisionQueue?.length)return this.next(engine);
    const wounded=this._activeNamed(engine).find(u=>u.hp/u.maxHp<=.3&&!engine._decisionSeen[`wounded:${u.id}`]);
    if(wounded)return this.wounded(engine,wounded);
    return null;
  },
};
