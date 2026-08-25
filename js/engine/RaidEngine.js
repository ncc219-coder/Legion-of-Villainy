// RaidEngine.js — same-Canvas raids (Milestone C)
//
// bible Section 10: "A raid is the normal living lair changing state
// because hostile units have entered it" — not a separate screen. This
// engine spawns attacker units into the exact LairGeometry the player
// built and moves/resolves them each frame; LivingLairScreen just renders
// whatever this reports and redirects resident AI while active.
//
// Consequences (cash loss, facility damage, capture) are applied to
// LegionState the moment they happen, not deferred to a final report, so a
// raid interrupted by navigating away never leaves dangling unsaved state.

const RaidEngine = {
  active: false,
  phase: null,        // 'warning' | 'raid'
  attackerType: null,
  units: [],           // { id, x, y, path, pathIdx, hp, power, speed, objective, state }
  defenders: [],        // Minion defenders spawned from Barracks: { id, x, y, path, pathIdx, hp, power, speed, targetUnitId }
  log: [],
  startedAt: 0,
  warningUntil: 0,
  maxDurationMs: 45000,
  onEnd: null,
  onWarning: null,
  onHeroArrival: null,
  powerEvents: [],
  manualPowerUnitId: null,
  minionLosses: 0,
  participatingHeroId: null,
  heroOutcome: null,

  raidRisk() {
    if (!LegionState.lair.built) return 0;
    const { heat, notoriety, threat } = LegionState.organisation;
    const exposure = LegionState.lair.exposure || 0;
    const base = Math.min(0.35, (heat + exposure * 0.6 + notoriety * 0.2 + threat * 0.2) / 500);
    const securityOnline=typeof MinionEngine==='undefined'||MinionEngine.isOperational('security_control');
    const defenseModifier = LegionState.lair.objects.reduce((sum, o) => {
      if(typeof FacilityManager!=='undefined'&&FacilityManager.isDamaged(o))return sum;
      const f=LAIR_FACILITIES[o.facilityId],requiresControl=f?.capability==='defense_active';
      return sum+(requiresControl&&!securityOnline?0:(f?.raidRiskModifier||0));
    }, 0);
    // Restless prisoners create rescue chatter and opportunities for leaks.
    // The Security Control policy offsets that pressure, so containment and
    // security management are part of the same strategic decision.
    const captivePressure = (LegionState.lair.captives || [])
      .reduce((sum, c) => sum + (c.escapeRisk || 10), 0) / 4000;
    const policyModifier = typeof FacilityManager !== 'undefined' ? FacilityManager.raidRiskModifier() : 0;
    const rosterModifier = typeof TeamManagementEngine !== 'undefined' ? TeamManagementEngine.organisationModifiers().raidRiskDelta : 0;
    const responseMultiplier = typeof CityResponseEngine !== 'undefined' ? CityResponseEngine.raidRiskMultiplier() : 1;
    return Math.max(0.01, Math.min(0.45, (base + defenseModifier + captivePressure + policyModifier + rosterModifier) * responseMultiplier));
  },

  canTrigger() {
    return LegionState.lair.built && !this.active;
  },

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

  start(attackerTypeId = 'police') {
    const type = RAID_ATTACKER_TYPES[attackerTypeId];
    if (!type || type.comingSoon) return false;
    this.active = true;
    this.attackerType = type;
    this.phase = 'warning';
    this.startedAt = performance.now();
    this.warningUntil = this.startedAt + type.warningSeconds * 1000;
    this.units = [];
    this.defenders = [];
    this.log = [];
    this.powerEvents = [];
    this.manualPowerUnitId = null;
    this.minionLosses = 0;
    this.participatingHeroId = null;
    this.heroOutcome = null;
    this._log(`${type.label} detected approaching the perimeter.`);
    if (this.onWarning) this.onWarning(this.log[0]);
    return true;
  },

  _spawnUnits() {
    const type = this.attackerType;
    const [min, max] = type.unitCount;
    const count = min + Math.floor(Math.random() * (max - min + 1));
    const entrance = LegionState.lair.entrance;
    // "A captured hero can become part of the raid if their cell is opened/
    // rescued" (§22.4) — a live captive to free is a real, situational
    // objective, not one of the fixed pool every raid rolls from equally.
    const hasRescuableCaptive = LegionState.lair.captives.length > 0
      && LegionState.lair.objects.some((o) => ['holding_cells', 'containment_wing'].includes(o.facilityId));
    const objectivePool = hasRescuableCaptive ? [...type.objectives, 'rescue_captive'] : type.objectives;
    for (let i = 0; i < count; i++) {
      this.units.push({
        id: `atk_${i}_${Date.now()}`,
        x: entrance.x, y: entrance.y,
        path: null, pathIdx: 0,
        hp: type.unitStats.hp, maxHp: type.unitStats.hp,
        power: type.unitStats.power, speed: type.unitStats.speed,
        objective: objectivePool[Math.floor(Math.random() * objectivePool.length)],
        state: 'advancing',
      });
    }
    // A hero who has learned where the lair is may come personally
    // (bible 20.3, Milestone G) rather than send generic police.
    const strategicHero=typeof HeroStrategyEngine!=='undefined'?HeroStrategyEngine.selectRaidHero():null;
    const knowingHero = strategicHero?[strategicHero.hero.id,strategicHero.dossier]:Object.entries(LegionState.city.heroDossiers).find(([, d]) => d.knowledgeOfLair >= 60 && !d.captured);
    const siege=knowingHero&&HERO_CASE_STAGES?.[knowingHero[1]?.case?.stage]?.rank>=7;
    if (knowingHero && (siege||Math.random() < 0.7)) {
      const [heroId,dossier] = knowingHero;
      const hero = HEROES_V2[heroId];
      // Heroes don't all want the same thing (Canvas spec §13.3: "a hero
      // does not have to prioritise defeating the strongest Villain"). Each
      // hero's raidBehavior picks a real, distinct objective instead of
      // every hero making a beeline for the leader.
      const heroUnit={
        id: `hero_${heroId}_${Date.now()}`,
        characterId:heroId,name:hero.heroName,
        x: entrance.x, y: entrance.y, path: null, pathIdx: 0,
        hp: 8, maxHp: 8, power: hero.stats.power * 0.6, speed: 3,
        objective:(LegionState.lair.captives||[]).some(c=>c.type==='hero'&&(dossier.network?.partners||[]).includes(c.refId))?'rescue_captive':hero.raidBehavior || 'arrest_leader',
        state: 'advancing', isHero: true, heroId, spawnedAt:performance.now(),
      };
      if(typeof HeroStrategyEngine!=='undefined'){const prepared=HeroStrategyEngine.prepareEncounter(heroId);heroUnit.hp*=prepared.hpMult;heroUnit.maxHp*=prepared.hpMult;heroUnit.power*=prepared.powerMult;heroUnit.speed*=prepared.speedMult;if(prepared.label)this._log(`${prepared.label}: lair defenders are ready for ${hero.heroName}.`);}
      PowerSystem.applyCharacterModifiers(heroUnit);this.units.push(heroUnit);this.participatingHeroId=heroId;
      this._log(`${hero.heroName} has come personally.`);
      if (this.onHeroArrival) this.onHeroArrival(hero);
    }

    // Every Minion left at headquarters is part of the defence roster. Room
    // staff abandon their stations when the alarm sounds, so headcount — not
    // an abstract funding percentage — determines who appears on the Canvas.
    const pool = typeof MinionEngine==='undefined'?LegionState.personnel.minionPool:MinionEngine.ensure();
    const quality = MINION_POOL_CONFIG.qualityTiers[pool.qualityTier]?.effectivenessModifier || 1;
    const equipment = MINION_POOL_CONFIG.equipmentTiers[pool.equipmentTier]?.costModifier || 1;
    const defenderCount = Math.min(6,pool.headcount||0);
    for (let i = 0; i < defenderCount; i++) {
      const barracks = LegionState.lair.objects.find(o => o.facilityId === 'barracks');
      const spawn=barracks?LairGeometry.interactionPoint(barracks):LairGeometry.randomFloorCell();
      this.defenders.push({
        id: `def_${i}_${Date.now()}`,
        role:'minion',name:'Minion',isNamed:false,
        x: spawn.x, y: spawn.y,
        path: null, pathIdx: 0,
        hp: 3 * quality, maxHp: 3 * quality,
        power: 3.5 * quality * Math.min(1.25, .75 + equipment * .25), speed: 2.4,
        state: 'advancing',
      });
    }

    // The player's Supervillain now physically defends the headquarters too.
    // Their personal power is a player-usable lair-defence tool; capture is a
    // real risk, so joining the fight is meaningful rather than decorative.
    const sv=LegionState.personnel.supervillain;
    if(sv?.status==='active'){
      const start=LairGeometry.randomFloorCell(),leader={
        id:sv.id,characterId:sv.id,name:sv.name,colorHex:sv.colorHex,portrait:sv.portrait,
        role:'supervillain',isNamed:true,powerId:sv.powerId,x:start.x,y:start.y,path:null,pathIdx:0,
        hp:10,maxHp:10,power:(sv.stats?.power||5)*.9,speed:2.5,state:'advancing',courage:1,loyaltyToLeader:1,
      };PowerSystem.applyPassiveModifiers(leader);PowerSystem.applyCharacterModifiers(leader);const defence=CapabilityEngine.applyDefenceModifiers(sv,leader);if(defence)this._log(`${sv.name} prepares ${defence.label.toLowerCase()} for the raid.`);this.defenders.push(leader);
    }

    // Recruited Villains at home fight back too, with their real powers and
    // courage — plus their bound Henchmen (team hierarchy, Canvas spec §8.3:
    // "Henchmen visibly improve Villain survival"). The Supervillain still
    // evades rather than fights (bible 10) — this is deliberately unchanged.
    for (const v of LegionState.personnel.villains) {
      if (v.status !== 'active' || !TeamManagementEngine.canDefend(v)) continue;
      const start = LairGeometry.randomFloorCell();
      const unit = {
        id: v.id, characterId:v.id, name: v.name, colorHex: v.colorHex, portrait: v.portrait,
        role: 'villain', isNamed: true, powerId: v.powerId,
        x: start.x, y: start.y, path: null, pathIdx: 0,
        hp: 8, maxHp: 8, power: (v.stats?.power || 5) * 0.85, speed: 2.4,
        state: 'advancing', courage: MissionEngine._courageFromPersonality(v.personality), loyaltyToLeader: (v.loyalty || 50) / 100,
      };
      PowerSystem.applyPassiveModifiers(unit);
      PowerSystem.applyCharacterModifiers(unit);
      TeamManagementEngine.applyUnitReadiness(v,unit);
      const teamRaid=TeamManagementEngine.raidModifier(v);unit.power*=teamRaid.powerMult;unit.speed*=teamRaid.speedMult;
      const defence=CapabilityEngine.applyDefenceModifiers(v,unit);if(defence)this._log(`${v.name} prepares ${defence.label.toLowerCase()} for the raid.`);
      this.defenders.push(unit);

      const henchmen = (LegionState.personnel.henchmen || []).filter(h => h.assignedVillainId === v.id && h.status === 'available');
      for (const h of henchmen) {
        this.defenders.push({
          id: h.id, name: h.name, colorHex: v.colorHex, portrait: null,
          role: 'henchman', isNamed: true, assignedVillainId: v.id,
          x: start.x, y: start.y, path: null, pathIdx: 0,
          hp: 6, maxHp: 6, power: 2.4 + (h.competence || 5) * 0.25, speed: 2.3,
          state: 'advancing', courage: Math.min(1, Math.max(0, (h.bravery || 5) / 10)), loyaltyToLeader: (h.loyaltyToVillain || 50) / 100,
        });
      }
    }
    const responseDefense = typeof CityResponseEngine !== 'undefined' ? CityResponseEngine.lairDefenseMultiplier() : 1;
    const rosterDefense = typeof TeamManagementEngine !== 'undefined' ? TeamManagementEngine.organisationModifiers().raidDefenceMult : 1;
    if (responseDefense !== 1 || rosterDefense !== 1) for (const defender of this.defenders) defender.power *= responseDefense*rosterDefense;
  },

  _objectiveTarget(objective) {
    const { lair } = LegionState;
    if (objective === 'seize_vault') {
      const vault = lair.objects.find(o => o.facilityId === 'vault');
      const p=vault&&LairGeometry.interactionPoint(vault);
      return vault ? { x:p.x, y:p.y, kind: 'object', ref: vault } : null;
    }
    if (objective === 'shutdown_facility') {
      const occupiedCells = new Set((lair.captives || []).map(c => c.cellObjectId));
      const candidates = lair.objects.filter(o => o.facilityId !== 'vault' && !occupiedCells.has(o.id) && (typeof FacilityManager==='undefined'||!FacilityManager.isDamaged(o)));
      if (!candidates.length) return null;
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      const p=LairGeometry.interactionPoint(pick);return { x:p.x, y:p.y, kind: 'object', ref: pick };
    }
    if (objective === 'rescue_captive') {
      if (typeof CaptiveEngine !== 'undefined') CaptiveEngine.ensureAssignments();
      const captive = lair.captives[0];
      const cell = lair.objects.find(o => o.id === captive?.cellObjectId)
        || lair.objects.find(o => ['holding_cells', 'containment_wing'].includes(o.facilityId));
      const p=cell&&LairGeometry.captivePoint(cell,captive?.cellSlot||0);
      return cell ? { x:p.x, y:p.y, kind: 'captive', ref: cell } : null;
    }
    return null; // 'arrest_leader'/'flee_to_entrance' are handled directly in update() via live positions
  },

  update(dt, now, leaderPos) {
    if (!this.active) return;

    if (this.phase === 'warning') {
      if (now >= this.warningUntil) {
        this.phase = 'raid';
        this._spawnUnits();
        this._log(`${this.attackerType.label} breached the perimeter.`);
      }
      return;
    }

    if (now - this.startedAt > this.maxDurationMs) {
      this._retreatRemaining('Attackers withdrew after failing to secure their objective in time.');
      this._end();
      return;
    }

    // Move defenders toward nearest active attacker
    for (const d of this.defenders) {
      if (d.state !== 'advancing') continue;
      if(PowerSystem.isDisabled(d,now))continue;
      const target = this._nearestUnit(d.x, d.y);
      if (!target) continue;
      if(d.id!==this.manualPowerUnitId)PowerSystem.tryRaidAutoPower(d,this,now,this.units.filter(u=>u.state==='advancing'),this.defenders.filter(a=>a.state==='advancing'));
      this._stepToward(d, target.x, target.y, dt);
      if (this._dist(d, target) < 0.6) this._resolveCombat(d, target, 'defender');
    }

    // Automated turrets: stationary, fire on any attacker within range
    const securityOnline=typeof MinionEngine==='undefined'||MinionEngine.isOperational('security_control');
    for (const obj of LegionState.lair.objects) {
      if (obj.facilityId !== 'automated_turret') continue;
      if(!securityOnline)continue;
      const target = this._nearestUnit(obj.x, obj.y);
      if (!target || this._dist(obj, target) > 2.5) continue;
      target.hp -= 1.2 * dt;
      if (target.hp <= 0) {
        target.state = 'removed';
        if (target.isHero) this._handleHeroDefeated(target);
        else this._log('An automated turret repelled an attacker.');
      }
    }

    // Move attacker units toward their objective (leader position updates live)
    for (const u of this.units) {
      if (u.state !== 'advancing') continue;
      if(PowerSystem.isDisabled(u,now))continue;
      if(u.isHero)PowerSystem.tryRaidAutoPower(u,this,now,this.defenders.filter(d=>d.state==='advancing'),this.units.filter(a=>a.state==='advancing'));

      // "Arrest fleeing criminals" hero archetype: actively hunts whoever's
      // already hurt across the whole lair rather than just reacting to
      // whoever wanders nearby (Canvas spec §13.3).
      if (u.objective === 'hunt_weakest') {
        const weakest = this._weakestActiveDefender();
        if (weakest) { this._stepToward(u, weakest.x, weakest.y, dt); continue; }
      }

      // A freed captive is fleeing, not fighting — they don't seek out
      // defenders themselves, though a defender can still intercept them
      // (defenders path toward the nearest attacker on their own, below).
      if (!u.isFreedCaptive) {
        const nearbyDefender = this.defenders.find(d => d.state === 'advancing' && this._dist(u, d) < 3);
        if (nearbyDefender) { this._stepToward(u, nearbyDefender.x, nearbyDefender.y, dt); continue; }
      }

      let tx, ty, kind;
      if (u.objective === 'arrest_leader') { tx = leaderPos.x; ty = leaderPos.y; kind = 'leader'; }
      else if (u.objective === 'flee_to_entrance') { tx = LegionState.lair.entrance.x; ty = LegionState.lair.entrance.y; kind = 'entrance'; }
      else {
        const t = this._objectiveTarget(u.objective);
        if (!t) { u.state = 'retreating'; continue; }
        tx = t.x; ty = t.y; kind = t.kind; u._target = t;
      }
      this._stepToward(u, tx, ty, dt);
      if (this._dist(u, { x: tx, y: ty }) < 0.6) this._resolveObjective(u, kind);
    }

    if (this.units.every(u => u.state !== 'advancing')) this._end();
  },

  _weakestActiveDefender() {
    let best = null, bestFrac = Infinity;
    for (const d of this.defenders) {
      if (d.state !== 'advancing') continue;
      const frac = d.hp / d.maxHp;
      if (frac < bestFrac) { bestFrac = frac; best = d; }
    }
    return best;
  },

  useDefenderPower(unitId,x,y,now=performance.now()){
    const unit=this.defenders.find(d=>d.id===unitId&&d.isNamed&&d.state==='advancing');
    if(!unit)return{ok:false,reason:'That defender cannot act.'};
    return PowerSystem.activateCharacterPower(unit,this,{x,y},now,{mode:'raid',hostiles:this.units,allies:this.defenders});
  },

  _nearestUnit(x, y) {
    let best = null, bestD = Infinity;
    for (const u of this.units) {
      if (u.state !== 'advancing') continue;
      const d = Math.hypot(u.x - x, u.y - y);
      if (d < bestD) { bestD = d; best = u; }
    }
    return best;
  },

  _dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); },

  _stepToward(unit, tx, ty, dt) {
    if (!unit.path || unit._tgtX !== tx || unit._tgtY !== ty) {
      const path = LairGeometry.findPath(Math.round(unit.x), Math.round(unit.y), Math.round(tx), Math.round(ty));
      unit.path = path; unit.pathIdx = 0; unit._tgtX = tx; unit._tgtY = ty;
    }
    if (!unit.path || unit.path.length < 2) return;
    const next = unit.path[unit.pathIdx + 1];
    if (!next) return;
    const dx = next.x - unit.x, dy = next.y - unit.y;
    const dist = Math.hypot(dx, dy);
    const step = PowerSystem.effectiveSpeed(unit,performance.now()) * dt;
    if (step >= dist) { unit.x = next.x; unit.y = next.y; unit.pathIdx++; }
    else { unit.x += (dx / dist) * step; unit.y += (dy / dist) * step; }
  },

  _resolveCombat(defender, attacker, side) {
    const now=performance.now();
    defender.hp -= PowerSystem.applyIncomingDamage(defender,PowerSystem.effectivePower(attacker,now) * 0.4,now);
    attacker.hp -= PowerSystem.applyIncomingDamage(attacker,PowerSystem.effectivePower(defender,now) * 0.4,now);
    if (attacker.hp <= 0) {
      attacker.state = 'removed';
      if (attacker.isFreedCaptive) {
        // Still logically held the whole time (never removed from
        // LegionState.lair.captives) — no separate re-capture step needed.
        const captive = LegionState.lair.captives.find(c => c.id === attacker.captiveId);
        this._log(`${captive ? captive.name : 'The prisoner'} was caught trying to escape and returned to the cell.`);
      } else if (attacker.isHero) {
        this._handleHeroDefeated(attacker);
      } else {
        this._log(defender.isNamed ? `${defender.name} repelled an attacker.` : 'A Minion defender repelled an attacker.');
      }
    }
    if (defender.hp <= 0) {
      defender.state = 'removed';
      if (!defender.isNamed) {
        this.minionLosses++;
        if(typeof MinionEngine!=='undefined'){const pool=MinionEngine.ensure();pool.headcount=Math.max(0,pool.headcount-1);pool.casualties++;pool.morale=MinionEngine.clamp(pool.morale-4);pool.discipline=MinionEngine.clamp(pool.discipline-1);MinionEngine.ensure();}
        this._log('A Minion defender was taken down. Workforce headcount reduced.');return;
      }
      // A downed Villain/Henchman defender risks real capture defending home
      // turf — the same stakes a mission straggler faces (bible 15.3).
      if (Math.random() < 0.55) {
        this._log(`${defender.name} was downed defending the lair but got clear.`);
      } else {
        if(defender.role==='supervillain'){
          LegionState.personnel.supervillain.status='captured';LegionState.personnel.supervillain.capturedAt=Date.now();
        } else if (defender.role === 'henchman') {
          const h = LegionState.personnel.henchmen.find(h => h.id === defender.id);
          if (h) { h.status = 'captured'; h.capturedAt = Date.now(); }
        } else {
          const v = LegionState.personnel.villains.find(v => v.id === defender.id);
          if (v) { v.status = 'captured'; v.capturedAt = Date.now(); }
        }
        this._log(`${defender.name} was captured defending the lair!`);
      }
    }
  },

  _handleHeroDefeated(unit) {
    const hero = HEROES_V2[unit.heroId];
    if (CaptiveEngine.captureHero(unit.heroId)) {
      this._log(`${hero.heroName} was defeated and captured!`);
      this.heroOutcome='hero_captured';
    } else {
      this._log(`${hero.heroName} was repelled — no holding cell was ready to contain them.`);
      this.heroOutcome='raid_repelled';
    }
    if(typeof HeroStrategyEngine!=='undefined')HeroStrategyEngine.recordEncounter(unit.heroId,this.heroOutcome,'raid');
  },

  _resolveObjective(unit, kind) {
    if (kind === 'leader') {
      const sv = LegionState.personnel.supervillain;
      const arrestChance = Math.min(0.85, Math.max(0.1, 0.5 + (unit.power - (sv.stats?.resilience || 5)) * 0.05));
      if (Math.random() < arrestChance) {
        sv.status = 'captured';
        sv.capturedAt = Date.now();
        this._log(`${sv.name} was captured!`);
        unit.state = 'retreating';
      } else if (unit.isHero && Math.random() < 0.4) {
        this._handleHeroDefeated(unit);
        unit.state = 'removed';
      } else {
        this._log(`${sv.name} broke free of the arrest attempt.`);
        unit.state = 'retreating';
      }
      return;
    }

    // A rescue only counts once the freed prisoner physically escapes
    // (§14.2/§22.4's "a successful rescue is only counted when the
    // prisoner extracts") — reaching the entrance is that extraction.
    if (kind === 'entrance') {
      const captive = LegionState.lair.captives.find(c => c.id === unit.captiveId);
      if (captive) {
        CaptiveEngine.releaseCaptive(captive.id,'escape');
        this._log(`${captive.name} escaped custody during the chaos!`);
      }
      unit.state = 'removed';
      return;
    }

    const obj = unit._target?.ref;
    if (!obj) { unit.state = 'retreating'; return; }
    const facility = LAIR_FACILITIES[obj.facilityId];
    const actor = unit.isHero ? HEROES_V2[unit.heroId].heroName : 'Police';

    // Freeing the cell doesn't free the prisoner outright — it spawns them
    // as their own fleeing unit, who still has to make it to the entrance
    // (and can be intercepted by defenders) for the rescue to actually land.
    if (kind === 'captive') {
      if (!LegionState.lair.captives.length) { unit.state = 'retreating'; return; }
      const captive = LegionState.lair.captives[0];
      this._log(`${actor} broke ${captive.name} out of the ${facility.label}!`);
      this.units.push({
        id: `freed_${captive.id}`, x: unit.x, y: unit.y, path: null, pathIdx: 0,
        hp: 6, maxHp: 6, power: 3, speed: 3.2,
        objective: 'flee_to_entrance', state: 'advancing', isFreedCaptive: true, captiveId: captive.id,
        heroId: captive.type==='hero'?captive.refId:null,
      });
      if(typeof FacilityManager!=='undefined')FacilityManager.damageFacility(obj.id,55,'Containment breach');
      unit.state = 'retreating';
      return;
    }

    if (unit.objective === 'seize_vault') {
      const protectedCash = typeof FacilityManager !== 'undefined' ? FacilityManager.protectedCash() : 0;
      const exposedCash = Math.max(0, LegionState.organisation.cash - protectedCash);
      const stolen = Math.min(exposedCash, Math.round(exposedCash * 0.15) + 200);
      LegionState.organisation.cash -= stolen;
      this._log(stolen > 0
        ? `${actor} seized £${stolen.toLocaleString()} in evidence from the ${facility.label}.`
        : `${actor} breached the ${facility.label}, but its protected reserve held.`);
      if(typeof FacilityManager!=='undefined')FacilityManager.damageFacility(obj.id,48,'Vault breach');
    } else if (facility.unsellable) {
      if(typeof FacilityManager!=='undefined')FacilityManager.damageFacility(obj.id,58,'Sanctum sabotage');
      this._log(`${actor} shut down the ${currentLairTheme().sanctumName}; its enhanced bonus is offline until the room is repaired.`);
    } else {
      const hit=typeof FacilityManager!=='undefined'?FacilityManager.damageFacility(obj.id,52+Math.floor(Math.random()*13),'Raid sabotage'):null;
      this._log(`${actor} sabotaged the ${facility.label}${hit?`; condition ${Math.round(hit.condition)}%`:''}. The room remains in the lair and can be repaired.`);
    }
    unit.state = 'retreating';
  },

  _retreatRemaining(msg) {
    for (const u of this.units) if (u.state === 'advancing') u.state = 'retreating';
    this._log(msg);
  },

  _end() {
    this.active = false;
    const summary = {
      attackerLabel: this.attackerType.label,
      leaderCaptured: LegionState.personnel.supervillain.status === 'captured',
      minionLosses:this.minionLosses,
      powersUsed:[...this.defenders,...this.units].filter(u=>u.powerUses).map(u=>({name:u.name||HEROES_V2[u.heroId]?.heroName||'Combatant',power:PowerSystem.getCharacterKit(u)?.active.label||u._lastPowerLabel,uses:u.powerUses})),
      capabilitiesUsed:this.defenders.filter(u=>u._defenceCapability).map(u=>({name:u.name,capability:u._defenceCapability})),
      log: [...this.log],
    };
    if(this.participatingHeroId&&typeof HeroStrategyEngine!=='undefined'){
      if(!this.heroOutcome){const heroSucceeded=summary.leaderCaptured||this.log.some(line=>/seized|shut down|escaped custody|broke .* out/i.test(line));this.heroOutcome=heroSucceeded?'hero_victory':'raid_repelled';summary.heroReport=HeroStrategyEngine.recordEncounter(this.participatingHeroId,this.heroOutcome,'raid',{legionMemberCaptured:summary.leaderCaptured});}
      else summary.heroReport={heroName:HEROES_V2[this.participatingHeroId]?.heroName,outcome:this.heroOutcome};
    }
    LegionState.organisation.heat = Math.max(0, LegionState.organisation.heat - 8);
    LegionState.lair.exposure = Math.max(0, (LegionState.lair.exposure || 0) - 15);
    TeamManagementEngine.recordRaid(this.defenders.filter(d=>d.role==='villain').map(d=>d.id));

    // Villains/Henchmen who actively defended and weren't downed earn real
    // loyalty for it — capture consequences already landed in _resolveCombat.
    for (const d of this.defenders) {
      if (!d.isNamed || d.state === 'removed') continue;
      if (d.role === 'henchman') {
        const h = LegionState.personnel.henchmen.find(h => h.id === d.id);
        if (h) h.loyaltyToVillain = Math.min(100, h.loyaltyToVillain + 3);
      } else {
        const v = LegionState.personnel.villains.find(v => v.id === d.id);
        if (v) { v.loyalty = Math.min(100, v.loyalty + 3); v.respect = Math.min(100, (v.respect || 0) + 2); }
      }
    }

    if (this.onEnd) this.onEnd(summary);
  },
};
