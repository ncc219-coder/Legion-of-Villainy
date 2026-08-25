// PowerSystem.js — powers as world verbs, not damage-number reskins
// (Canvas Build Spec §9)
//
// "A bank mission against the same defenders should play differently if
// the team contains a brute, a teleporter or a stealth Villain" (§9.3).
// This module is the single place that reads a unit's `powerId` and turns
// it into an actual simulation effect, called from hook points in
// MissionEngine/RaidEngine rather than scattered special-casing per
// character. Every effect here is deliberately visible/loggable — a power
// that only changes an invisible number has not satisfied the spec.

const PowerSystem = {
  get(unit) {
    return unit.powerId ? POWER_DEFINITIONS[unit.powerId] : null;
  },

  getCharacterKit(unit) {
    return typeof characterPowerKit === 'function' ? characterPowerKit(unit) : null;
  },

  // Called once when a team unit is created — passive, always-on traits.
  applyPassiveModifiers(unit) {
    const power = this.get(unit);
    if (!power) return;
    if (power.effects.includes('moveSpeedBonus')) unit.speed *= 1.35;
    if (power.effects.includes('rangedEngage')) unit.engageRange = 2.6;
    if (power.effects.includes('reducedDetection')) unit.detectionRadiusOverride = 1.4;
    if (power.effects.includes('fastInteract')) unit.interactSpeedBonus = 0.5;
    if (power.effects.includes('carryFaster')) unit.carrySpeedBonus = 0.4;
  },

  // Personal passives sit beside the broad movement archetypes above. They
  // are intentionally simple, readable advantages; the named active power
  // below is where the character changes the battlefield.
  applyCharacterModifiers(unit) {
    const passive=this.getCharacterKit(unit)?.passive;if(!passive||unit._personalPassiveApplied)return;
    unit._personalPassiveApplied=true;
    if(passive.type==='hp'){unit.hp+=passive.value;unit.maxHp+=passive.value;}
    else if(passive.type==='speed')unit.speed*=passive.value;
    else if(passive.type==='power')unit.power*=passive.value;
    else if(passive.type==='interact')unit.interactSpeedBonus=Math.max(unit.interactSpeedBonus||0,passive.value);
    else if(passive.type==='stealth')unit.detectionRadiusOverride=Math.min(unit.detectionRadiusOverride||3.2,passive.value);
    else if(passive.type==='disguise'){unit.disguiseCapable=true;unit.disguiseSuspicionMult=passive.value;}
    else if(passive.type==='ranged')unit.engageRange=Math.max(unit.engageRange||.6,2.4+passive.value);
    else if(passive.type==='cooldown')unit.powerCooldownMult=passive.value;
    else if(passive.type==='alarm')unit.alarmMultiplier=passive.value;
    else if(passive.type==='shield')unit._shieldStrength=(unit._shieldStrength||0)+passive.value;
  },

  characterStatus(unit,now=performance.now()){
    const kit=this.getCharacterKit(unit);if(!kit)return null;
    const readyAt=unit._powerReadyAt||0,remaining=Math.max(0,readyAt-now);
    return{kit,ready:remaining<=0,remainingMs:remaining,ratio:remaining<=0?1:Math.max(0,1-remaining/(kit.active.cooldownMs*(unit.powerCooldownMult||1)))};
  },

  // Shared mission/raid active-power executor. The caller supplies the two
  // sides because heroes and villains swap attacker/defender roles depending
  // on whether the Canvas is a city operation or a lair raid.
  activateCharacterPower(unit,engine,target,now,options={}){
    const kit=this.getCharacterKit(unit),active=kit?.active;
    if(!active||unit.state!=='active'&&unit.state!=='advancing')return{ok:false,reason:'No usable named power.'};
    const status=this.characterStatus(unit,now);if(!status.ready)return{ok:false,reason:`Recharging for ${(status.remainingMs/1000).toFixed(1)}s.`};
    const hostiles=(options.hostiles||[]).filter(h=>h&&h.state!=='downed'&&h.state!=='removed');
    const allies=(options.allies||[]).filter(a=>a&&a.state!=='downed'&&a.state!=='removed');
    let point=target&&Number.isFinite(target.x)&&Number.isFinite(target.y)?{x:target.x,y:target.y}:{x:unit.x,y:unit.y};
    const origin={x:unit.x,y:unit.y};
    const distance=Math.hypot(point.x-unit.x,point.y-unit.y);
    if(active.targetMode!=='self'&&distance>(active.range||0)+.2)return{ok:false,reason:'Target is outside this power’s range.'};

    let targetHostile=null,targetAlly=null;
    if(active.targetMode==='enemy'){
      targetHostile=hostiles.reduce((best,h)=>{const d=Math.hypot(h.x-point.x,h.y-point.y);return d<(best?.d??1.1)?{h,d}:best;},null)?.h||null;
      if(!targetHostile)return{ok:false,reason:'Choose a hostile target.'};point={x:targetHostile.x,y:targetHostile.y};
    }
    if(active.targetMode==='ally'){
      targetAlly=allies.reduce((best,a)=>{const d=Math.hypot(a.x-point.x,a.y-point.y);return d<(best?.d??1.1)?{a,d}:best;},null)?.a||null;
      if(!targetAlly)return{ok:false,reason:'Choose an active ally.'};point={x:targetAlly.x,y:targetAlly.y};
    }

    const inRadius=(entity,r=active.radius||.8)=>Math.hypot(entity.x-point.x,entity.y-point.y)<=r;
    let affected=hostiles.filter(h=>inRadius(h));
    if(targetHostile&&!active.effects.includes('chain'))affected=[targetHostile];
    if(options.mode==='mission'&&active.effects.includes('suspicionDrop')&&!affected.length)return{ok:false,reason:'Choose guards who can be redirected by the false identity.'};

    // A relocation power can land on open mission floor. A breach power may
    // deliberately choose a wall and turns it into new geometry first.
    if(active.effects.includes('breach')&&options.mode==='mission'){
      const tx=Math.round(point.x),ty=Math.round(point.y);
      if(engine._inBounds?.(tx,ty)&&engine.arena.grid[ty][tx]===1){engine.arena.grid[ty][tx]=0;point={x:tx,y:ty};}
    }
    if(active.effects.includes('relocate')){
      const tx=Math.round(point.x),ty=Math.round(point.y);
      const legal=options.mode==='mission'?!!(engine._inBounds?.(tx,ty)&&engine.arena.grid[ty][tx]===0):
        (typeof LairGeometry==='undefined'||LairGeometry.inBounds(tx,ty));
      if(!legal)return{ok:false,reason:'That destination is blocked.'};
      unit.x=point.x;unit.y=point.y;unit.path=null;unit.pathIdx=0;
    }

    if(active.effects.includes('damage')){
      if(!affected.length&&targetHostile)affected=[targetHostile];
      for(const h of affected){
        const base=(active.amount||1)+(unit.power||4)*.08;h.hp-=this.applyIncomingDamage(h,base,now);
        if(h.hp<=0){
          h.state=options.mode==='mission'?'downed':'removed';
          if(options.mode==='raid'&&h.isHero&&engine._handleHeroDefeated)engine._handleHeroDefeated(h);
          else if(options.mode==='raid')engine._log?.(`${h.name||'A combatant'} was taken down by ${active.label}.`);
        }
      }
    }
    if(active.effects.includes('freeze'))for(const h of affected){h._slowedUntil=now+(active.durationMs||3500);h._disabledUntil=now+(active.durationMs||3500);}
    if(active.effects.includes('disable'))for(const h of affected){h._disabledUntil=Math.max(h._disabledUntil||0,now+(active.durationMs||3000));}
    if(active.effects.includes('charm'))for(const h of affected){h._charmedUntil=now+(active.durationMs||4500);}
    if(active.effects.includes('mark'))for(const h of affected){h._markedUntil=now+(active.durationMs||4500);}
    if(active.effects.includes('disorient'))for(const h of affected){h.alerted=false;h.path=null;h._tx=null;h._ty=null;}
    if(active.effects.includes('suspicionDrop')&&options.mode==='mission')engine._applyMisdirection?.(unit,affected,now);
    if(active.effects.includes('conceal'))for(const a of allies.filter(a=>Math.hypot(a.x-unit.x,a.y-unit.y)<=(active.radius||2))){a._concealedUntil=now+(active.durationMs||5000);}
    if(active.effects.includes('shield')){
      const shieldTargets=targetAlly?[targetAlly]:active.effects.includes('chain')?allies.filter(a=>inRadius(a)): [unit];
      for(const a of shieldTargets){a._shieldStrength=(a._shieldStrength||0)+(active.amount||3);a._shieldUntil=now+(active.durationMs||6000);}
    }
    if(active.effects.includes('rally'))for(const a of allies.filter(a=>Math.hypot(a.x-unit.x,a.y-unit.y)<=(active.radius||3))){a._powerBuffUntil=now+(active.durationMs||6000);a._speedBuffUntil=now+(active.durationMs||6000);}
    if(active.effects.includes('push'))for(const h of affected)this._pushFrom(h,point,engine,options.mode);

    if(options.mode==='mission'&&Number.isFinite(engine.alarmLevel))engine.alarmLevel=Math.max(0,Math.min(100,engine.alarmLevel+(active.alarm||0)));
    unit._powerReadyAt=now+active.cooldownMs*(unit.powerCooldownMult||1);
    unit._lastPowerAt=now;unit._lastPowerLabel=active.label;unit.powerUses=(unit.powerUses||0)+1;
    engine.powerEvents=engine.powerEvents||[];engine.powerEvents.push({x:point.x,y:point.y,sourceX:origin.x,sourceY:origin.y,label:active.label,text:active.text,color:active.color,effects:[...active.effects],radius:active.radius||1,startedAt:now,duration:900,actorId:unit.id});
    const verb=options.mode==='raid'?'used':'unleashed';if(engine._log)engine._log(`${unit.name} ${verb} ${active.label}.`);else engine.log?.push(`${unit.name} ${verb} ${active.label}.`);
    return{ok:true,kit,point,affected};
  },

  _pushFrom(entity,point,engine,mode){
    const dx=entity.x-point.x,dy=entity.y-point.y,len=Math.hypot(dx,dy)||1;
    const tx=Math.round(entity.x+dx/len),ty=Math.round(entity.y+dy/len);
    const legal=mode==='mission'?!!(engine._inBounds?.(tx,ty)&&engine.arena.grid[ty][tx]===0):
      (typeof LairGeometry==='undefined'||LairGeometry.inBounds(tx,ty));
    if(legal){entity.x=tx;entity.y=ty;entity.path=null;entity.pathIdx=0;}
  },

  applyIncomingDamage(unit,amount,now=performance.now()){
    let incoming=amount;if(unit._markedUntil&&now<unit._markedUntil)incoming*=1.35;
    const shieldLive=(unit._shieldUntil===undefined||now<unit._shieldUntil)&&(unit._shieldStrength||0)>0;
    if(shieldLive){const absorbed=Math.min(unit._shieldStrength,incoming);unit._shieldStrength-=absorbed;incoming-=absorbed;}
    return incoming;
  },

  effectivePower(unit,now=performance.now()){
    return unit.power*(unit._powerBuffUntil&&now<unit._powerBuffUntil?1.3:1);
  },

  tryRaidAutoPower(unit,engine,now,hostiles,allies){
    const status=this.characterStatus(unit,now);if(!status?.ready||!hostiles.length)return false;
    const active=status.kit.active,nearest=hostiles.reduce((best,h)=>{const d=Math.hypot(h.x-unit.x,h.y-unit.y);return d<(best?.d??Infinity)?{h,d}:best;},null);
    if(active.targetMode!=='self'&&(!nearest||nearest.d>(active.range||0)))return false;
    const target=active.targetMode==='self'?unit:active.targetMode==='ally'?
      (allies.filter(a=>Math.hypot(a.x-unit.x,a.y-unit.y)<=(active.range||0)).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0]||unit):nearest.h;
    return this.activateCharacterPower(unit,engine,target,now,{mode:'raid',hostiles,allies}).ok;
  },

  // Called whenever a unit's path comes back null/blocked. Strength can
  // smash straight through one adjacent blocked cell to open a shortcut —
  // a real, visible, persistent change to the arena, not a stat check.
  tryBreakThrough(unit, engine, tx, ty) {
    const power = this.get(unit);
    if (!power || !power.effects.includes('breakWall')) return false;
    const ux = Math.round(unit.x), uy = Math.round(unit.y);
    const dx = Math.sign(tx - ux), dy = Math.sign(ty - uy);
    const candidates = [[ux + dx, uy], [ux, uy + dy]].filter(([x, y]) => dx || dy);
    for (const [x, y] of candidates) {
      if (engine._inBounds ? !engine._inBounds(x, y) : (x < 0 || y < 0 || x >= engine.arena.cols || y >= engine.arena.rows)) continue;
      if (engine.arena.grid[y][x] === 1) {
        engine.arena.grid[y][x] = 0;
        engine.log.push(`${unit.name} smashed through a wall, opening a new route.`);
        return true;
      }
    }
    return false;
  },

  // Teleport ignores one blocked cell when pathing — implemented as a
  // secondary pathfinder that treats up to one wall cell as passable, used
  // only for teleport-power units. A real "goes where others can't" effect.
  findTeleportPath(unit, engine, tx, ty) {
    const power = this.get(unit);
    if (!power || !power.effects.includes('bypassWalls')) return null;
    const cols = engine.arena.cols, rows = engine.arena.rows, grid = engine.arena.grid;
    const key = (x, y, phased) => `${x},${y},${phased}`;
    const start = { x: Math.round(unit.x), y: Math.round(unit.y), phased: false };
    const visited = new Set([key(start.x, start.y, false)]);
    const queue = [{ ...start, path: [{ x: start.x, y: start.y }] }];
    const deltas = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (queue.length) {
      const cur = queue.shift();
      for (const [dx, dy] of deltas) {
        const nx = cur.x + dx, ny = cur.y + dy;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const blocked = grid[ny][nx] === 1;
        const nextPhased = cur.phased || blocked;
        if (blocked && cur.phased) continue; // only one wall may be bypassed
        const k = key(nx, ny, nextPhased);
        if (visited.has(k)) continue;
        const nextPath = [...cur.path, { x: nx, y: ny }];
        if (nx === tx && ny === ty) return nextPath;
        visited.add(k);
        queue.push({ x: nx, y: ny, phased: nextPhased, path: nextPath });
      }
    }
    return null;
  },

  // Called each raid/mission tick for units with an active area effect.
  tickActive(unit, dt, now, nearbyHostiles) {
    const power = this.get(unit);
    if (!power) return;

    if (power.effects.includes('slowZone')) {
      for (const h of nearbyHostiles) {
        if (Math.hypot(h.x - unit.x, h.y - unit.y) <= 1.8) h._slowedUntil = now + 600;
      }
    }

    if (power.effects.includes('disableEnemy')) {
      unit._mindControlCooldown = unit._mindControlCooldown || 0;
      if (now > unit._mindControlCooldown) {
        const target = nearbyHostiles.find(h => Math.hypot(h.x - unit.x, h.y - unit.y) <= 2.2 && !h._disabledUntil);
        if (target) {
          target._disabledUntil = now + 2500;
          unit._mindControlCooldown = now + 6000;
        }
      }
    }
  },

  // Effective movement speed for this frame, honouring any active slow.
  effectiveSpeed(unit, now) {
    let speed = unit.speed;
    if (unit._slowedUntil && now < unit._slowedUntil) speed *= 0.5;
    if (unit._speedBuffUntil && now < unit._speedBuffUntil) speed *= 1.28;
    return speed;
  },

  isDisabled(unit, now) {
    return !!(unit._disabledUntil && now < unit._disabledUntil);
  },
};
