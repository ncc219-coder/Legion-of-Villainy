// GameEngine.js — Weekly cycle logic. Reads data, updates GameState. v11b

// ── CHEMISTRY DEFINITIONS ─────────────────────────────────
const CHEMISTRY = {
  'knuckledust+frostbite':  { bonus: 0.12, approach: 'brute',   desc: 'Raw power amplified. Brute ops +12%.' },
  'static_cling+mime':      { bonus: 0.15, approach: 'cunning', desc: 'Inexplicably effective. Cunning ops +15%.' },
  'mime+wraith':            { bonus: 0.18, approach: 'stealth', desc: 'Two ghosts. Stealth ops +18%.' },
  'circuit_breaker+wraith': { bonus: 0.12, approach: 'stealth', desc: 'Tech and shadow. Stealth ops +12%.' },
  'puppeteer+the_broker':   { bonus: 0.15, approach: 'cunning', desc: 'Information and influence. Cunning ops +15%.' },
  'knuckledust+mime':       { bonus: -0.12, approach: 'stealth', desc: 'He ruins every plan. Stealth ops -12%.' },
  'frostbite+puppeteer':    { bonus: -0.10, approach: 'cunning', desc: 'They do not work together. Cunning ops -10%.' },
  'ironclad+mime':          { bonus: -0.15, approach: 'stealth', desc: 'Impossible. Stealth ops -15%.' },
};

const GameEngine = {

  // ── INITIALISE ────────────────────────────────────────────
  init(villainId) {
    const villain = VILLAINS[villainId];
    if (!villain) return false;

    GameState.villain     = villain;
    GameState.week        = 1;
    GameState.cash        = villain.startingCash;
    GameState.notoriety   = 0;
    GameState.research    = 0;
    GameState.heat        = { local:0, city:0, federal:0 };
    GameState.henchmen    = [];
    GameState.deployments = {};
    GameState.henchmanState = {};
    GameState.plannedOperation  = null;
    GameState.operationHistory  = [];
    GameState.heroStates        = this._initHeroes();
    this._initHeroIntel();
    GameState.heroCards         = {};
    GameState.lairTier          = 1;
    GameState.lairRooms         = {};
    GameState.lairPositions     = {};

    // Place starting room at centre of grid
    const startRoom = villain.startingRoom || 'war_room';
    const startCol  = 4; // centre of 9-wide grid
    const startRow  = 1; // upper-centre of 7-tall grid (far from entrance)
    const startSize = typeof VILLAIN_SANCTUMS !== 'undefined' && villain.story
      ? (VILLAIN_SANCTUMS[villain.story]?.size || [2,2])
      : (ROOMS[startRoom]?.size || [1,1]);
    // lairPositions stores [col, row, w, h]
    GameState.lairPositions[startRoom] = [startCol, startRow, startSize[0], startSize[1]];
    GameState.lairRooms[startRoom]     = 1;
    GameState.flags                    = {};
    GameState.storyChapter      = 1;
    GameState.storyChoices      = [];
    GameState.weeklyEvents      = [];
    GameState.pendingResultCards = [];

    this._generateWeeklyEvents();
    return true;
  },

  _initHeroes() {
    const states = {};
    Object.values(HEROES).forEach(h => {
      states[h.id] = {
        active: false,
        state: 'off_grid',
        district: null,
        defeatedCount: 0,
        knownStats: {},
        weaknessRevealed: false,
      };
    });
    return states;
  },

  // ── ADVANCE WEEK ──────────────────────────────────────────
  advanceWeek() {
    // Ensure heat is always fully structured
    if (!GameState.heat) GameState.heat = { local:0, city:0, federal:0 };
    if (GameState.heat.federal === undefined) GameState.heat.federal = 0;
    if (!GameState.cityNpcs) GameState.cityNpcs = {};
    if (!GameState.cityState) GameState.cityState = { publicFear:0, politicalClimate:50, mediaFocus:50, cityStability:80, electionWeek:null };
    if (!GameState.discoveredLeverage) GameState.discoveredLeverage = [];

    const cards = [];

    // 0. Weekly summary card
    const prevWeek = GameState.week;
    cards.push({
      type: 'week_summary',
      week: prevWeek,
      cash: GameState.cash,
      notoriety: GameState.notoriety,
      heat: GameState.heat.local + GameState.heat.city,
      henchmen: GameState.henchmen.length,
      events: GameState.weeklyEvents.slice(0, 2),
    });

    // 1. Process deployments — generate passive income
    cards.push(...this._processDeployments());

    // 2. Pay weekly costs
    this._processWeeklyCosts();

    // 3. Execute planned operation if any
    if (GameState.plannedOperation) {
      const opResult = this._executeOperation(GameState.plannedOperation);
      // opResult is always an array now (encounter_incoming card included if combat pending)
      const opCards = Array.isArray(opResult) ? opResult : (opResult?.cards || []);
      cards.push(...opCards);

      // Track form on result card
      const resultCard = opCards.find(c => c.type === 'op_result');
      if (resultCard) {
        const success = resultCard.success;
        const assignedHenchmen = GameState.plannedOperation?.henchmen || [];
        assignedHenchmen.forEach(id => {
          if (GameState.henchmanState[id]) {
            const form = GameState.henchmanState[id].form || [];
            form.push(success);
            if (form.length > 10) form.shift();
            GameState.henchmanState[id].form = form;
            GameState.henchmanState[id].morale = Math.min(100, Math.max(0,
              (GameState.henchmanState[id].morale || 100) + (success ? 5 : -10)));
          }
        });
      }
      GameState.plannedOperation = null;
    }

    // 4. Hero activations and movements
    this._processHeroes();

    // 5. Process hero intel investments
    this._processHeroIntel();

    // 6. Process active research projects
    this._processResearchProjects();

    // 6. Process training progress
    this._processTraining();

    // 7. Apply standing order effects
    this._applyOrderEffects();

    // 8. Apply loyalty behaviour effects
    this._applyLoyaltyEffects();

    // 9. Update henchman morale, loyalty, benched weeks
    this._updateHenchmanStates();

    // 8. Generate weekly messages from henchmen
    this._generateHenchmanMessages();

    // 9. Generate personal events
    this._generatePersonalEvents();

    // 6. Heat decay
    this._decayHeat();

    // 7. Decay district security ratings
    this._decayDistrictSecurity();

    // 8. Check story triggers
    cards.push(...this._checkStoryTriggers());

    // 8b. Check henchman story moments
    cards.push(...this._checkHenchmanMoments());

    // 8c. Check lair raid triggers
    cards.push(...this._checkRaidTriggers());

    // 8d. Process city NPCs — their weekly actions
    cards.push(...this._processNpcs());

    // 8e. Update city state
    this._updateCityState();

    // 8f. Generate gazette entry
    this._generateGazetteEntry();

    // 8. Rotate recruitment pool weekly
    this._rotateRecruitmentPool();

    // 9. Generate next week's events (keep hero activation events from _processHeroes)
    const heroEvents = GameState.weeklyEvents.filter(e => e.type === 'threat');
    GameState.weeklyEvents = [...heroEvents];
    this._generateWeeklyEvents();

    // 8. Advance week
    GameState.week++;

    // 9. Check win / game over conditions
    const endState = this._checkEndConditions();
    if (endState) {
      GameState.flags.endState = endState;
    }

    // Queue result cards for display
    GameState.pendingResultCards = cards;

    // Save
    SaveSystem.save();

    return cards;  // normal return — array of cards
  },

  // ── DEPLOYMENTS ───────────────────────────────────────────
  _processDeployments() {
    const cards = [];
    let totalCash = 0, totalNot = 0, totalHeat = 0, totalRp = 0;

    Object.entries(GameState.deployments).forEach(([districtId, henchmanId]) => {
      const h = HENCHMEN[henchmanId];
      const d = DISTRICTS[districtId];
      if (!h || !d) return;

      // Yield modified by best district match
      const isBest = h.bestDistricts.includes(districtId);
      const mod = isBest ? 1.3 : 1.0;

      const cash  = Math.round(d.deployYield.cash  * mod);
      const not   = Math.round(d.deployYield.notoriety * mod);
      const heat  = Math.round(d.deployYield.heat  * mod);
      const rp    = Math.round(d.deployYield.research * mod);

      totalCash  += cash;
      totalNot   += not;
      totalHeat  += heat;
      totalRp    += rp;
    });

    if (totalCash > 0 || totalNot > 0) {
      GameState.cash       += totalCash;
      GameState.notoriety  += totalNot;
      GameState.heat.local += totalHeat;
      GameState.research   += totalRp;

      if (totalCash > 0) cards.push({
        type: 'deployment',
        title: 'Empire Report',
        text: `Your operatives report in. £${totalCash.toLocaleString()} earned across ${Object.keys(GameState.deployments).length} district${Object.keys(GameState.deployments).length!==1?'s':''}. Notoriety +${totalNot}.`,
        rewards: { cash:totalCash, notoriety:totalNot, heat:totalHeat, research:totalRp },
      });
    }

    return cards;
  },

  // ── WEEKLY COSTS ──────────────────────────────────────────
  _processWeeklyCosts() {
    let costs = 0;

    // Henchman wages
    GameState.henchmen.forEach(id => {
      costs += HENCHMEN[id]?.weeklyCost || 0;
    });

    // Lair maintenance — reduced by power_generator
    const roomCount = Object.keys(GameState.lairRooms).length;
    let maintPerRoom = 50;
    const genLevel = GameState.lairRooms['power_generator'] || 0;
    if (genLevel >= 1) maintPerRoom = Math.round(maintPerRoom * 0.90);
    if (genLevel >= 2) maintPerRoom = Math.round(maintPerRoom * 0.80);
    if (genLevel >= 3) maintPerRoom = Math.round(maintPerRoom * 0.65);
    costs += roomCount * maintPerRoom;

    // Medical bay: henchman morale recovery
    const medLevel = GameState.lairRooms['medical_bay'] || 0;
    const moraleRecovery = medLevel >= 3 ? 20 : medLevel >= 2 ? 10 : 0;
    if (moraleRecovery > 0) {
      GameState.henchmen.forEach(id => {
        if (GameState.henchmanState[id]) {
          GameState.henchmanState[id].morale = Math.min(100,
            (GameState.henchmanState[id].morale || 100) + moraleRecovery);
        }
      });
    }

    GameState.cash -= costs;
    if (GameState.cash < 0) GameState.cash = 0;

    // Bankruptcy check — signal via flag
    if (GameState.cash <= 0 && costs > 0) {
      GameState.flags.bankruptWeeks = (GameState.flags.bankruptWeeks || 0) + 1;
    } else {
      GameState.flags.bankruptWeeks = 0;
    }
  },

  // ── OPERATION EXECUTION ───────────────────────────────────
  _executeOperation(plan) {
    const op  = OPERATIONS.find(o => o.id === plan.opId);
    if (!op) return [];

    // Support district override from planner (op.district is fallback)
    const districtId = plan.district || plan.districtId || op.district;
    const district   = DISTRICTS[districtId];

    const cards = [];
    const villain = GameState.villain;

    // Card 1 — Setup
    cards.push({
      type: 'op_setup',
      title: op.name.toUpperCase(),
      text: `${district?.name || districtId}. Week ${GameState.week}. Your team is in position.`,
      district: districtId,
      approach: plan.approach,
    });

    // Calculate success chance
    const chance = this._calcSuccessChance(op, plan);

    // Roll
    const roll = Math.random();
    const success = roll <= chance;

    // Card 2 — Approach
    const approachNames = { brute:'Brute Force', stealth:'Stealth', cunning:'Cunning' };
    cards.push({
      type: 'op_approach',
      title: `${approachNames[plan.approach] || plan.approach} Approach`,
      text: success
        ? `The ${plan.approach} approach works exactly as planned. ${op.successCards?.[0]?.text || 'The operation proceeds.'}`
        : `The ${plan.approach} approach encounters resistance. ${op.failCards?.[0]?.text || 'Something goes wrong.'}`,
      success,
    });

    // Card 3 — Complication (chance-based)
    let complicationFired = false;
    for (const event of (op.events || [])) {
      if (Math.random() < event.chance) {
        complicationFired = true;
        cards.push({
          type: 'op_complication',
          title: event.title,
          text: event.desc,
          effect: event.effect,
        });
        // Apply complication effects to state
        if (event.effect?.heatMod)    GameState.heat.local = Math.round(GameState.heat.local * event.effect.heatMod);
        if (event.effect?.cashMod)    plan._cashMod = event.effect.cashMod;
        if (event.effect?.federalHeat) GameState.heat.federal += event.effect.federalHeat;
        break; // one complication per op
      }
    }

    // Card 4 — Hero Encounter — add dramatic card, store combat data, let cards play first
    const heroEncounterData = this._checkHeroEncounterData(op, success);
    if (heroEncounterData) {
      const hero = HEROES[heroEncounterData.heroId];
      cards.push({
        type: 'encounter_incoming',
        trigger: 'hero',
        enemyId: heroEncounterData.heroId,
        heroName: hero?.name || 'Unknown Hero',
        heroColor: hero?.colorHex || '#d4171a',
        heroPortrait: hero?.portrait,
        district: op.district,
        title: `${hero?.name || 'A Hero'} Arrives`,
        text: `${hero?.name || 'A Hero'} intercepts the operation. This will not resolve quietly.`,
        opId: op.id,
        plan: { ...plan },
      });
      // Store combat data for after cards play
      GameState.pendingCombat = {
        trigger: 'hero', enemyId: heroEncounterData.heroId,
        districtId: op.district, opId: op.id, plan,
      };
    }

    // Security response
    const secMod = this.getDistrictSecurityMod(op.district);
    if (!heroEncounterData && secMod >= 30 && op.category === 'heist' && Math.random() < 0.35) {
      cards.push({
        type: 'encounter_incoming',
        trigger: 'security',
        title: 'Security Response',
        text: 'Alarms triggered. Armed security are converging on your position.',
        district: op.district,
        opId: op.id,
        plan: { ...plan },
      });
      GameState.pendingCombat = {
        trigger: 'security', enemyId: null,
        districtId: op.district, opId: op.id, plan,
      };
    }

    // Police response
    const totalHeat = GameState.heat.local + GameState.heat.city;
    if (!heroEncounterData && !GameState.pendingCombat && totalHeat >= 60 && (op.category === 'spectacle' || plan.approach === 'brute') && Math.random() < 0.3) {
      cards.push({
        type: 'encounter_incoming',
        trigger: 'police',
        title: 'Police Response',
        text: 'Armed units are closing in. The noise attracted attention.',
        district: op.district,
        opId: op.id,
        plan: { ...plan },
      });
      GameState.pendingCombat = {
        trigger: 'police', enemyId: null,
        districtId: op.district, opId: op.id, plan,
      };
    }

    // If combat is pending, stop here — op resolves AFTER combat via resolveOperationAfterCombat
    if (GameState.pendingCombat) {
      return cards; // contains: setup, approach, complication (maybe), encounter_incoming
    }

    // Card 5 — Resolution
    let cash = 0, notoriety = 0, research = 0;
    if (success) {
      cash      = Math.round(op.rewards.cash * (plan._cashMod || 1.0));
      notoriety = op.rewards.notoriety;
      research  = op.rewards.research || 0;

      // Villain passive modifiers
      if (villain.passive.effects.notorietyMod) notoriety = Math.round(notoriety * villain.passive.effects.notorietyMod);
      if (villain.passive.effects.researchMod)  research  = Math.round(research  * villain.passive.effects.researchMod);

      // Vault cash cap
      const vaultLevel = GameState.lairRooms['vault'] || 0;
      const cashCap = vaultLevel >= 3 ? 500000 : vaultLevel >= 2 ? 150000 : vaultLevel >= 1 ? 50000 : 25000;
      GameState.cash = Math.min(cashCap, GameState.cash + cash);
      GameState.notoriety += notoriety;
      GameState.research  += research;

      // Heat from op — default to 0 if operation has no heat defined
      const opHeat  = op.heat || { local: 10, city: 5 };
      let heatLocal = opHeat.local || 0;
      let heatCity  = opHeat.city  || 0;
      if (villain.passive.effects.heatMod && plan.approach === 'stealth') {
        heatLocal = Math.round(heatLocal * villain.passive.effects.heatMod);
        heatCity  = Math.round(heatCity  * villain.passive.effects.heatMod);
      }
      GameState.heat.local += heatLocal;
      GameState.heat.city  += heatCity;

      cards.push({
        type: 'op_result',
        success: true,
        title: op.successCards?.[1]?.title || 'Operation Successful',
        text: op.successCards?.[1]?.text || 'The operation succeeds.',
        rewards: { cash, notoriety, research },
      });
    } else {
      // Failure — less heat, but escape_tunnel can negate it entirely
      const escapeTunnel = GameState.lairRooms['escape_tunnel'] || 0;
      const noFailHeat   = escapeTunnel >= 2 || (escapeTunnel >= 1 && Math.random() < 0.5);
      if (!noFailHeat) {
        if (!GameState.heat) GameState.heat = { local:0, city:0, federal:0 };
        GameState.heat.local += Math.round((op.heat?.local || 10) * 0.5);
      }
      if (GameState.villain?.id === 'silhouette') {
        GameState.heat.local = Math.max(0, GameState.heat.local - Math.round((op.heat?.local || 10) * 0.5));
      }
      cards.push({
        type: 'op_result',
        success: false,
        title: op.failCards?.[0]?.title || 'Operation Failed',
        text: op.failCards?.[0]?.text || 'The operation fails.',
        rewards: { cash:0, notoriety:0, research:0 },
      });
    }

    // Update relationships between assigned henchmen
    if ((plan.henchmen || []).length > 1) {
      this._updateRelationships(plan.henchmen);
    }

    // Record history and update district data
    GameState.operationHistory.push({
      opId: op.id, week: GameState.week, success,
      rewards: { cash, notoriety, research }, district: op.district,
    });
    this._updateDistrictData(op.id, districtId, success);
    this._updateCityMemory(districtId, { success });

    // Check if this op unlocks a specialist
    if (success) this._checkSpecialistUnlocks(op.id);

    // Card 5 — Aftermath
    cards.push({
      type: 'op_aftermath',
      title: 'Aftermath',
      text: success
        ? `Heat in ${DISTRICTS[op.district]?.name || op.district} rises. The city takes notice.`
        : `The operation leaves no trace. No arrests. The heat settles.`,
      heat: { local: GameState.heat.local, city: GameState.heat.city },
      notoriety: GameState.notoriety,
    });

    return cards;
  },

  // ── HERO ENCOUNTER ────────────────────────────────────────
  _checkHeroEncounterData(op, opSuccess) {
    // Find active heroes that patrol this district
    const activeHeroes = Object.entries(GameState.heroStates)
      .filter(([id, state]) => state.active && HEROES[id]?.patrolDistricts.includes(op.district))
      .map(([id]) => HEROES[id]);

    if (activeHeroes.length === 0) return null;

    // Pick one at random
    const hero = activeHeroes[Math.floor(Math.random() * activeHeroes.length)];
    const state = GameState.heroStates[hero.id];

    // Encounter chance based on heat and hero investigation level
    const profilingBonus = (GameState.flags['research_hero_profiling'] || 0) * 0.10;
    const encChance = Math.max(0.05, 0.25 + (GameState.heat.local / 200) + (state.investigationLevel || 0) * 0.1 - profilingBonus);
    if (Math.random() > encChance) return null;

    // Mark as encountered — unlock tier 1 intel
    state.investigationLevel = Math.min(5, (state.investigationLevel || 0) + 1);
    this.autoUnlockIntel(hero.id, false);

    // Return encounter data — combat will be resolved in CombatScreen
    return { heroId: hero.id, heroName: hero.name };
  },

  // ── HERO CARD AWARD ───────────────────────────────────────
  _awardHeroCard(heroId) {
    if (GameState.heroCards[heroId]) return null; // already have it
    const hero = HEROES[heroId];
    if (!hero) return null;

    GameState.heroCards[heroId] = {
      collected: true,
      week: GameState.week,
      bonus: hero.cardBonus,
    };

    return {
      type: 'hero_card',
      title: 'Hero Card Collected',
      text: `You have collected the ${hero.name} card. ${hero.cardBonus}`,
      heroId,
      heroName: hero.name,
      heroColor: hero.colorHex,
    };
  },

  // ── HERO REACTIVATION ─────────────────────────────────────
  _calcSuccessChance(op, plan) {
    let chance = op.baseChance;
    const villain = GameState.villain;

    // Approach modifier
    if (plan.approach) {
      const suited = op.approaches.includes(plan.approach);
      if (!suited) {
        chance -= 0.25;
      } else {
        const bonus = villain.passive.effects.approachBonus?.[plan.approach] || 0;
        chance += bonus;
      }
    }

    // Henchman bonuses
    (plan.henchmen || []).forEach(id => {
      const h = HENCHMEN[id];
      if (h && plan.approach) {
        chance += h.approachBonus[plan.approach] || 0;
      }
    });

    // Training room bonus
    const trainLevel = GameState.lairRooms['training'] || 0;
    if (trainLevel >= 1) chance += 0.05;
    if (trainLevel >= 2) chance += 0.05;
    if (trainLevel >= 3) chance += 0.10;

    // Hero intel weakness bonus — if tier 5 on a hero patrolling this district
    Object.values(HEROES).forEach(hero => {
      if (hero.patrolDistricts.includes(op.district)) {
        const tier = this.getHeroIntelTier(hero.id);
        if (tier >= 5 && hero.weakness === plan.approach) chance += 0.25;
        else if (tier >= 3 && hero.weakness === plan.approach) chance += 0.10;
      }
    });
    // Sub-approach modifier
    const subMods = { frontal:0, explosive:0.05, perimeter:0.08, impersonate:0.05, bribe:0.10, hack:0.12, rooftop:0, sewers:-0.05, insideman:0.15 };
    chance += subMods[plan.subApproach] || 0;
    const secMod = this.getDistrictSecurityMod(op.district);
    if (secMod > 0) chance -= (secMod / 100) * 0.4;

    const chemBonus = this.getChemistryBonus(plan.henchmen || [], plan.approach);
    chance += chemBonus;
    const researchLevel = (id) => GameState.flags[`research_${id}`] || 0;
    if (plan.approach === 'cunning') chance += researchLevel('master_forger') * 0.10;
    if (plan.approach === 'brute')   chance += researchLevel('heavy_hitters') * 0.10;
    // Hero profiling reduces encounter chance (applied in _checkHeroEncounter)

    // Weekly event modifiers
    GameState.weeklyEvents.forEach(ev => {
      if (!ev.effect) return;
      if (ev.effect.districtBonus === op.district) chance += 0.10;
      if (ev.effect.districtPenalty === op.district) chance -= 0.10;
      if (ev.effect.approachBonus === plan.approach) chance += 0.10;
      if (ev.effect.approachPenalty === plan.approach) chance -= 0.10;
    });

    // Heat penalty
    const totalHeat = GameState.heat.local + GameState.heat.city * 0.5;
    if (totalHeat > 50) chance -= 0.10;
    if (totalHeat > 75) chance -= 0.15;

    return Math.max(0.05, Math.min(0.97, chance));
  },

  // ── HEROES ───────────────────────────────────────────────
  _processHeroes() {
    Object.values(HEROES).forEach(hero => {
      const state = GameState.heroStates[hero.id];
      if (!state) return;

      // Reactivate defeated heroes after rest period
      if (!state.active && state.reactivateWeek && GameState.week >= state.reactivateWeek) {
        state.active = true;
        state.reactivateWeek = null;
        state.investigationLevel = 0;
        state.state = 'patrolling';
        state.district = hero.patrolDistricts[0];
      }

      // Activate if notoriety threshold reached (and not resting)
      if (!state.active && !state.reactivateWeek &&
          GameState.notoriety >= hero.activatesAt.notoriety) {
        state.active = true;
        state.state  = 'patrolling';
        state.district = hero.patrolDistricts[0];
        // Push activation event to show in overview
        if (!GameState.weeklyEvents.some(e => e.heroId === hero.id)) {
          GameState.weeklyEvents.push({
            type: 'threat',
            title: `${hero.name} Activates`,
            desc: `${hero.name} has begun patrolling Goldenharbour. Your notoriety has attracted attention.`,
            heroId: hero.id,
          });
        }
      }

      // Hero movement — move toward heat source or cycle patrol
      if (state.active) {
        const highHeatDistrict = this._highestHeatDistrict(hero.patrolDistricts);
        if (highHeatDistrict) {
          state.district = highHeatDistrict;
          state.state = 'investigating';
        } else {
          const idx = hero.patrolDistricts.indexOf(state.district);
          state.district = hero.patrolDistricts[(idx + 1) % hero.patrolDistricts.length];
          state.state = 'patrolling';
        }
      }
    });
  },

  _highestHeatDistrict(districts) {
    // Returns district with highest heat if above threshold
    const recent = GameState.operationHistory
      .filter(o => o.week === GameState.week - 1 && districts.includes(o.district));
    return recent.length > 0 ? recent[0].district : null;
  },

  // ── RESEARCH PROJECTS ─────────────────────────────────────

  startResearchProject(projectId, method, funding, secrecy, personnel) {
    const villain  = GameState.villain;
    if (!villain) return { success:false, message:'No villain selected.' };
    const projects = typeof RESEARCH_PROJECTS!=='undefined' ? (RESEARCH_PROJECTS[villain.id]||[]) : [];
    const project  = projects.find(p => p.id === projectId);
    if (!project) return { success:false, message:'Project not found.' };
    if ((GameState.completedProjects||[]).includes(projectId)) return { success:false, message:'Already completed.' };
    if ((GameState.activeProjects||[]).some(p => p.projectId === projectId)) return { success:false, message:'Already in progress.' };
    const maxProjects = GameState.hasRoom('research_lab') ? 3 : 2;
    if ((GameState.activeProjects||[]).length >= maxProjects) return { success:false, message:`Maximum ${maxProjects} concurrent projects.` };
    if (project.reqNotoriety && GameState.notoriety < project.reqNotoriety) return { success:false, message:`Requires Notoriety ${project.reqNotoriety}.` };

    const meth = typeof RESEARCH_METHODS!=='undefined' ? RESEARCH_METHODS[method] : { speedMod:1.0, riskMod:0.0 };
    const fund = typeof RESEARCH_FUNDING!=='undefined' ? RESEARCH_FUNDING[funding] : { speedMod:1.0, costPerWeek:100 };
    const secr = typeof RESEARCH_SECRECY!=='undefined' ? RESEARCH_SECRECY[secrecy] : { speedMod:1.0, heatPerWeek:2 };

    const totalWeeks = Math.max(2, Math.round(
      project.baseWeeks / ((meth.speedMod||1) * (fund.speedMod||1) * (secr.speedMod||1))
    ));

    const activeProject = {
      id:          `proj_${projectId}_${GameState.week}`,
      projectId,
      method, funding, secrecy,
      personnel:   personnel || [],
      progress:    0,
      totalWeeks,
      weekStarted: GameState.week,
      events:      [],
      riskLevel:   Math.round((meth.riskMod||0) * 100),
    };

    GameState.activeProjects = GameState.activeProjects || [];
    GameState.activeProjects.push(activeProject);
    SaveSystem.save();
    return { success:true, message:`${project.name} project started. Est. ${totalWeeks} weeks.`, project: activeProject };
  },

  cancelResearchProject(activeId) {
    GameState.activeProjects = (GameState.activeProjects||[]).filter(p => p.id !== activeId);
    SaveSystem.save();
  },

  _processResearchProjects() {
    if (!GameState.activeProjects?.length) return;
    const villain = GameState.villain;
    if (!villain) return;
    const projects = typeof RESEARCH_PROJECTS!=='undefined' ? (RESEARCH_PROJECTS[villain.id]||[]) : [];

    const toComplete = [];

    GameState.activeProjects.forEach(ap => {
      const project  = projects.find(p => p.id === ap.projectId);
      const meth     = typeof RESEARCH_METHODS!=='undefined' ? RESEARCH_METHODS[ap.method] : {};
      const fund     = typeof RESEARCH_FUNDING!=='undefined' ? RESEARCH_FUNDING[ap.funding] : {};
      const secr     = typeof RESEARCH_SECRECY!=='undefined' ? RESEARCH_SECRECY[ap.secrecy] : {};

      // Weekly cost
      const weeklyCost = fund.costPerWeek || 100;
      if (GameState.cash >= weeklyCost) {
        GameState.cash -= weeklyCost;
      } else {
        // Can't afford — project pauses
        ap.events.push({ week: GameState.week, type:'paused', desc:'Insufficient funds. Project paused.' });
        return;
      }

      // Heat from open research
      if (secr.heatPerWeek) GameState.heat.local = Math.min(100, GameState.heat.local + secr.heatPerWeek);

      // Personnel bonus
      let personnelMod = 1.0;
      (ap.personnel||[]).forEach(hId => {
        if (hId === 'circuit_breaker' && ['weaponry','infiltration_tech','team_equipment'].includes(project?.category)) personnelMod += 0.3;
        if (hId === 'frostbite'       && ['cryo_applications','biological','containment'].includes(project?.category))  personnelMod += 0.2;
        if (hId === 'dr_crane')       personnelMod += 0.25;
      });

      // Roll for weekly event
      const roll = Math.random();
      let progressThisWeek = 1 * personnelMod;

      if (ap.method === 'reckless' && Math.random() < (meth.accidentChance||0)) {
        // Accident
        const dmg = Math.floor(Math.random()*3+1);
        ap.events.push({ week:GameState.week, type:'accident', desc:`Lab accident. ${dmg} weeks of progress lost. Henchman may be injured.` });
        progressThisWeek -= dmg;
        GameState.heat.local += 5;
        // Injure a random personnel
        if (ap.personnel?.length) {
          const vic = ap.personnel[Math.floor(Math.random()*ap.personnel.length)];
          if (GameState.henchmanState[vic]) { GameState.henchmanState[vic].status='injured'; GameState.henchmanState[vic].injuredUntil=GameState.week+2; }
        }
      } else if (roll < (meth.breakthroughChance||0)) {
        // Breakthrough
        progressThisWeek += 2;
        ap.events.push({ week:GameState.week, type:'breakthrough', desc:'Breakthrough! Significant progress ahead of schedule.' });
        GameState.weeklyEvents.push({ type:'opportunity', title:`Research Breakthrough`, desc:`${project?.name||'Research project'} has achieved a breakthrough.` });
      } else if (roll < (meth.setbackChance||0) + (meth.breakthroughChance||0)) {
        // Setback
        progressThisWeek -= Math.random() < 0.5 ? 1 : 2;
        ap.events.push({ week:GameState.week, type:'setback', desc:'Setback. Experiment failed. Reviewing methodology.' });
      } else if (meth.discoveryChance && roll < (meth.discoveryChance||0) + (meth.setbackChance||0) + (meth.breakthroughChance||0)) {
        // Unexpected discovery
        ap.events.push({ week:GameState.week, type:'discovery', desc:'Unexpected discovery! Side benefit unlocked.' });
        GameState.heat.local = Math.max(0, GameState.heat.local - 5); // minor bonus
      }

      ap.progress = Math.max(0, ap.progress + progressThisWeek);

      // Check completion
      if (ap.progress >= ap.totalWeeks) {
        toComplete.push(ap);
      }
    });

    // Complete projects
    toComplete.forEach(ap => {
      const project = projects.find(p => p.id === ap.projectId);
      this._applyResearchEffect(project);
      GameState.completedProjects = GameState.completedProjects || [];
      GameState.completedProjects.push(ap.projectId);
      GameState.activeProjects = GameState.activeProjects.filter(p => p.id !== ap.id);
      GameState.weeklyEvents.push({
        type:'opportunity',
        title:`✓ Research Complete`,
        desc:`${project?.name||ap.projectId} completed. Effect applied.`,
      });
      // Notification card
      GameState.pendingResultCards = GameState.pendingResultCards || [];
      GameState.pendingResultCards.push({
        type:'research_complete',
        title:`RESEARCH COMPLETE`,
        text:`${project?.name||ap.projectId} — ${project?.desc||'New capability unlocked.'}`,
      });
    });
  },

  _applyResearchEffect(project) {
    if (!project?.effect) return;
    const fx = project.effect;
    // Store effect flags for engine to read
    Object.entries(fx).forEach(([key, val]) => {
      GameState.flags[`research_effect_${key}`] = val;
    });
    // Immediate numeric effects
    if (fx.henchmanHPBonus) {
      GameState.henchmen.forEach(id => {
        if (GameState.henchmanState[id]) GameState.henchmanState[id].hpBonus = (GameState.henchmanState[id].hpBonus||0) + fx.henchmanHPBonus;
      });
    }
    if (fx.injuryRecoveryBonus) GameState.flags.injuryRecoveryBonus = fx.injuryRecoveryBonus;
  },

  getVillainResearchProjects() {
    const villain = GameState.villain;
    if (!villain) return [];
    return typeof RESEARCH_PROJECTS!=='undefined' ? (RESEARCH_PROJECTS[villain.id]||[]) : [];
  },

  getResearchIdentity() {
    const villain = GameState.villain;
    if (!villain) return null;
    return typeof RESEARCH_IDENTITY!=='undefined' ? RESEARCH_IDENTITY[villain.id] : null;
  },

  // ── LAIR RAID SYSTEM ──────────────────────────────────────

  _checkRaidTriggers() {
    const cards = [];
    if (GameState.raidWarning && GameState.raidWarning.week === GameState.week) {
      const raid = GameState.raidWarning;
      GameState.raidWarning = null;
      return this._buildRaidSequence(raid);
    }
    if (GameState.raidWarning) return cards;

    const not = GameState.notoriety || 0;
    const hasGuardPost = GameState.hasRoom('guard_post');
    const hasSecHub    = GameState.hasRoom('security_hub');
    const warningWeeks = hasGuardPost ? (hasSecHub ? 2 : 1) : 0;

    if (not >= 60 && Math.random() < 0.18) {
      const raid = { source:'police', attacker:'police', week: GameState.week + warningWeeks };
      if (warningWeeks > 0) {
        GameState.raidWarning = raid;
        cards.push({ type:'event', isStory:true, title:'⚠ LAIR BREACH INCOMING',
          text:`Intelligence confirms a police tactical unit is planning to raid your lair. You have ${warningWeeks} week${warningWeeks>1?'s':''} to strengthen your defenses.\n\nPlace traps and ensure your corridors route them through maximum damage before they reach your sanctum.`,
          image:'government' });
      } else {
        return this._buildRaidSequence(raid);
      }
      return cards;
    }

    const revengeEntry = Object.entries(GameState.heroStates||{}).find(([,s]) => s.active && s.revengeRaid && s.revengeRaid > GameState.week - 2);
    if (revengeEntry) {
      const [heroId] = revengeEntry;
      const hero = HEROES[heroId];
      delete GameState.heroStates[heroId].revengeRaid;
      const raid = { source:'hero', attacker:heroId, week: GameState.week + warningWeeks };
      if (warningWeeks > 0) {
        GameState.raidWarning = raid;
        cards.push({ type:'event', isStory:true, title:`⚠ ${hero?.name?.toUpperCase()||'HERO'} IS COMING`,
          text:`${hero?.name||'The hero'} has tracked your lair location. A direct assault is imminent. You have ${warningWeeks} week${warningWeeks>1?'s':''} to prepare.`,
          image:'government' });
      } else {
        return this._buildRaidSequence(raid);
      }
    }

    return cards;
  },

  // ── LAIR PATHFINDING (multi-cell room aware) ────────────

  _getBlockedCells() {
    const blocked = new Set();
    Object.values(GameState.lairPositions || {}).forEach(([c, r, w=1, h=1]) => {
      for (let dc=0; dc<(w||1); dc++)
        for (let dr=0; dr<(h||1); dr++)
          blocked.add(`${c+dc},${r+dr}`);
    });
    return blocked;
  },

  _roomAtCell(col, row) {
    return Object.entries(GameState.lairPositions || {}).find(([,[c,r,w=1,h=1]]) =>
      col>=c && col<c+(w||1) && row>=r && row<r+(h||1)) || null;
  },

  _getLairPath() {
    const COLS=9, ROWS=7;
    const positions = GameState.lairPositions || {};
    const villain   = GameState.villain;
    const blocked   = this._getBlockedCells();
    const sanctumId = typeof VILLAIN_SANCTUMS!=='undefined' && villain
      ? (VILLAIN_SANCTUMS[villain.story]?.id || Object.keys(positions)[0])
      : Object.keys(positions)[0];
    const sEntry = positions[sanctumId];
    if (!sEntry) return [[Math.floor(COLS/2), ROWS-1]];
    const [sc, sr] = sEntry;
    const entrance = GameState.lairEntrance || [Math.floor(COLS/2), ROWS-1];
    const startKey = `${entrance[0]},${entrance[1]}`;
    const goalKey  = `${sc},${sr}`;
    const queue = [[startKey, [entrance]]];
    const visited = new Set([startKey]);
    while (queue.length) {
      const [cur, path] = queue.shift();
      if (cur===goalKey) return path;
      const [cc,cr] = cur.split(',').map(Number);
      for (const [dc,dr] of [[0,-1],[0,1],[-1,0],[1,0]]) {
        const nc=cc+dc, nr=cr+dr;
        if (nc<0||nc>=COLS||nr<0||nr>=ROWS) continue;
        const nk=`${nc},${nr}`;
        if (visited.has(nk)) continue;
        if (blocked.has(nk)&&nk!==goalKey) continue;
        visited.add(nk); queue.push([nk,[...path,[nc,nr]]]);
      }
    }
    return [entrance];
  },

  _wouldBlockPath(col, row, w=1, h=1) {
    const COLS=9, ROWS=7;
    const positions = GameState.lairPositions || {};
    const villain   = GameState.villain;
    const sanctumId = typeof VILLAIN_SANCTUMS!=='undefined' && villain
      ? (VILLAIN_SANCTUMS[villain.story]?.id || Object.keys(positions)[0])
      : Object.keys(positions)[0];
    const sEntry = positions[sanctumId];
    if (!sEntry) return false;
    const blocked = this._getBlockedCells();
    for (let dc=0; dc<(w||1); dc++) for (let dr=0; dr<(h||1); dr++) blocked.add(`${col+dc},${row+dr}`);
    const entrance = GameState.lairEntrance || [Math.floor(COLS/2), ROWS-1];
    const start = `${entrance[0]},${entrance[1]}`;
    const goal  = `${sEntry[0]},${sEntry[1]}`;
    const visited = new Set([start]); const queue = [start];
    while (queue.length) {
      const cur=queue.shift(); if (cur===goal) return false;
      const [cc,cr]=cur.split(',').map(Number);
      for (const [dc,dr] of [[0,-1],[0,1],[-1,0],[1,0]]) {
        const nc=cc+dc, nr=cr+dr;
        if (nc<0||nc>=COLS||nr<0||nr>=ROWS) continue;
        const nk=`${nc},${nr}`;
        if (visited.has(nk)||blocked.has(nk)&&nk!==goal) continue;
        visited.add(nk); queue.push(nk);
      }
    }
    return true;
  },

  getChokepoints() {
    const path=this._getLairPath(); const COLS=9,ROWS=7;
    const blocked=this._getBlockedCells(); const chokes=new Set();
    path.forEach(([c,r])=>{
      let open=0;
      for (const [dc,dr] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        const nc=c+dc,nr=r+dr;
        if (nc<0||nc>=COLS||nr<0||nr>=ROWS) continue;
        if (!blocked.has(`${nc},${nr}`)) open++;
      }
      if (open<=2) chokes.add(`${c},${r}`);
    });
    return chokes;
  },

  // ── ROOM PLACEMENT (multi-cell) ──────────────────────────

  placeRoom(roomId, col, row) {
    const room=ROOMS[roomId]||(typeof VILLAIN_SANCTUMS!=='undefined'
      ?Object.values(VILLAIN_SANCTUMS).find(s=>s.id===roomId):null);
    if (!room) return false;
    if ((GameState.lairRooms[roomId]||0)>0) return false;
    if ((room.reqTier||1)>GameState.lairTier) return false;
    if (room.reqNotoriety&&GameState.notoriety<room.reqNotoriety) return false;
    const cost=room.levels[0].cost||0;
    if (GameState.cash<cost) return false;
    const [w,h]=room.size||[1,1];
    const COLS=9,ROWS=7;
    const blocked=this._getBlockedCells();
    for (let dc=0;dc<w;dc++) for (let dr=0;dr<h;dr++) {
      const nc=col+dc,nr=row+dr;
      if (nc<0||nc>=COLS||nr<0||nr>=ROWS) return false;
      if (blocked.has(`${nc},${nr}`)) return false;
    }
    if (!this._isAdjacentMulti(col,row,w,h)) return false;
    if (Object.keys(GameState.lairPositions).length>0&&this._wouldBlockPath(col,row,w,h)) return 'blocked';
    GameState.cash-=cost;
    GameState.lairRooms[roomId]=1;
    GameState.lairPositions[roomId]=[col,row,w,h];
    // Clear any traps or weapons on cells this room now occupies
    for (let dc=0;dc<w;dc++) for (let dr=0;dr<h;dr++) {
      const k=`${col+dc},${row+dr}`;
      if (GameState.lairTraps?.[k])   delete GameState.lairTraps[k];
      if (GameState.lairWeapons?.[k]) delete GameState.lairWeapons[k];
    }
    if (room.levels[0]?.unlocks) Object.entries(room.levels[0].unlocks).forEach(([k,v])=>GameState.flags[k]=v);
    GameState.flags[`${roomId}_level`]=1;
    if (roomId==='surveillance_hub') this.autoUnlockSurveillance?.();
    this._checkLairTier();
    SaveSystem.save();
    return true;
  },

  _isAdjacentMulti(col,row,w,h) {
    if (Object.keys(GameState.lairPositions||{}).length===0) return true;
    const blocked=this._getBlockedCells();
    const newCells=[];
    for (let dc=0;dc<w;dc++) for (let dr=0;dr<h;dr++) newCells.push([col+dc,row+dr]);
    for (const [nc,nr] of newCells) {
      for (const [dc,dr] of [[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,1],[1,-1],[-1,-1]]) {
        const ac=nc+dc,ar=nr+dr;
        if (blocked.has(`${ac},${ar}`)&&!newCells.some(([c,r])=>c===ac&&r===ar)) return true;
      }
    }
    return false;
  },

  _isAdjacent(col,row) { return this._isAdjacentMulti(col,row,1,1); },

  buildRoom(roomId) {
    const room=ROOMS[roomId]||(typeof VILLAIN_SANCTUMS!=='undefined'
      ?Object.values(VILLAIN_SANCTUMS).find(s=>s.id===roomId):null);
    if (!room) return false;
    const cur=GameState.lairRooms[roomId]||0;
    if (cur>=room.levels.length) return false;
    const next=room.levels[cur];
    if (!next||GameState.cash<next.cost) return false;
    GameState.cash-=next.cost;
    GameState.lairRooms[roomId]=cur+1;
    if (next.unlocks) Object.entries(next.unlocks).forEach(([k,v])=>GameState.flags[k]=v);
    GameState.flags[`${roomId}_level`]=cur+1;
    this._checkLairTier();
    SaveSystem.save();
    return true;
  },

    // ── WEAPON PLACEMENT ──────────────────────────────────────

  placeWeapon(col, row, weaponId) {
    const w = typeof WEAPON_DEFS !== 'undefined' ? WEAPON_DEFS[weaponId] : null;
    if (!w) return { success:false, msg:'Unknown weapon.' };
    const villain = GameState.villain;
    if (w.villainsOnly && !w.villainsOnly.includes(villain?.story)) return { success:false, msg:'Villain-specific weapon.' };
    if (GameState.cash < w.cost) return { success:false, msg:`Need £${w.cost.toLocaleString()}.` };
    const key = `${col},${row}`;
    // Weapons must be placed in corridors — not on room cells
    if (this._getBlockedCells().has(key)) return { success:false, msg:'Weapons go in corridors, not rooms.' };
    // Must be near the enemy path — only enforce when path is meaningful (>3 steps)
    const wPath=this._getLairPath();
    if (wPath.length > 3) {
      const wPathSet=new Set(wPath.map(([c,r])=>`${c},${r}`));
      const nearPath=wPathSet.has(key)||
        [[0,-1],[0,1],[-1,0],[1,0]].some(([dc,dr])=>wPathSet.has(`${col+dc},${row+dr}`));
      if(!nearPath) return {success:false,msg:'Place weapons on the enemy path (highlighted cells).'};
    }
    // Can't stack weapons
    if (GameState.lairWeapons?.[key]) return { success:false, msg:'Weapon already here.' };
    GameState.cash -= w.cost;
    GameState.lairWeapons = GameState.lairWeapons || {};
    GameState.lairWeapons[key] = { weaponId, roundsSinceFired:99, usesLeft:w.singleUse?1:99 };
    SaveSystem.save();
    return { success:true };
  },

  removeWeapon(col, row) {
    const key = `${col},${row}`;
    if (GameState.lairWeapons?.[key]) { delete GameState.lairWeapons[key]; SaveSystem.save(); return true; }
    return false;
  },

  // Override placeRoom to validate path not blocked

  // ── WEAPON FIRING IN RAID ─────────────────────────────────

  _fireWeaponsAtStep(step, team, raidRound) {
    const events = [];
    const weapons = GameState.lairWeapons || {};
    const [sc, sr] = step;
    const villain  = GameState.villain;

    Object.entries(weapons).forEach(([key, wState]) => {
      if (wState.usesLeft <= 0) return;
      const wDef = typeof WEAPON_DEFS !== 'undefined' ? WEAPON_DEFS[wState.weaponId] : null;
      if (!wDef) return;

      // Check villain restriction
      if (wDef.villainsOnly && !wDef.villainsOnly.includes(villain?.story)) return;

      // Check fire rate (cooldown)
      if (raidRound - (wState.lastFiredRound||0) < wDef.fireRate) return;

      // Check range — weapon at [wc,wr], attacker at [sc,sr]
      const [wc, wr] = key.split(',').map(Number);
      const dist = Math.abs(wc-sc) + Math.abs(wr-sr);
      if (dist > wDef.range) return;

      // Line of sight check for laser grid
      if (wDef.lineOfSightOnly && wc!==sc && wr!==sr) return;

      // Set distance for effect function
      const teamWithDist = team.map(a=>({...a,distFromWeapon:dist}));
      const result = wDef.effect(teamWithDist, wDef.range);

      if (result.hits.length > 0) {
        team = result.attackers.map(a=>{const{distFromWeapon,...rest}=a;return rest;});
        wState.lastFiredRound = raidRound;
        if (result.consumed) wState.usesLeft = 0;

        result.hits.forEach(hit => {
          events.push({
            type:'weapon', icon:wDef.icon, col:wDef.color,
            text:`${wDef.icon} ${wDef.name}${hit.damage>0?` — ${hit.name}: -${hit.damage} HP`:''}${hit.status?` (${hit.status})`:''}`
          });
        });
      }
    });

    return { team, events };
  },

  // ── RAID SEQUENCE (updated with weapons) ─────────────────

  _buildRaidRoomSequence(path, attackers) {
    const rooms    = [];
    const traps    = GameState.lairTraps   || {};
    const weapons  = GameState.lairWeapons || {};
    const positions= GameState.lairPositions || {};
    const lairDeps = GameState.lairDeployments || {};

    path.forEach((step, i) => {
      const key    = `${step[0]},${step[1]}`;
      const entry  = this._roomAtCell(step[0], step[1]);
      const roomId = entry ? entry[0] : null;
      const trap   = traps[key];
      const weapon = weapons[key];
      const henchId= Object.entries(lairDeps).find(([rk])=>rk===key||rk===roomId)?.[1];
      const isSanctum = i===path.length-1;

      rooms.push({
        index:i, key, step, roomId:roomId||null,
        trapId:trap?.trapId||null,
        weaponKey:weapon?key:null,
        henchmanId:henchId||null,
        isSanctum, isEntrance:i===0,
        requiresDecision:!!(henchId),
      });
    });
    return rooms;
  },

  processRaidRoom(roomIndex, henchmanAction) {
    const raid = GameState.activeLairRaid;
    if (!raid||raid.complete) return {done:true};
    const room = raid.rooms[roomIndex];
    if (!room) return {done:true};

    let   team   = raid.teamState.filter(a=>!a.eliminated&&a.hp>0);
    const events = [];
    const raidRound = roomIndex; // use room index as round counter for weapon cooldowns

    // ── WEAPONS fire at this step ─────────────────────────
    const wResult = this._fireWeaponsAtStep(room.step, team, raidRound);
    team = wResult.team.filter(a=>a.hp>0);
    events.push(...wResult.events);

    // ── TRAP ─────────────────────────────────────────────
    if (room.trapId && typeof TRAP_DEFS !== 'undefined' && TRAP_DEFS[room.trapId]) {
      const trap = TRAP_DEFS[room.trapId];
      const beforeHp = team.map(a=>a.hp);
      let   double   = team.some(a=>a.nextTrapDouble);
      team = trap.effect(team.map(a=>({...a}))).map(a=>{
        if (double && a.nextTrapDouble) {
          const extraDmg = beforeHp[team.indexOf(a)] - a.hp;
          a.hp = Math.max(0, a.hp - extraDmg);
          delete a.nextTrapDouble;
        }
        return a;
      });
      team.forEach((a,i)=>{
        const dmg = Math.max(0, Math.round((beforeHp[i]||0)-a.hp));
        const dl  = a.damageLog||[];
        if (dl.length>0) events.push({type:'trap',icon:trap.icon||'💥',col:trap.color,text:dl[dl.length-1]});
        if ((a.hp<=0||a.eliminated)&&(beforeHp[i]||0)>0) events.push({type:'eliminate',icon:'💀',col:'#d4171a',text:`${a.name} stopped by ${trap.name}.`});
      });
      team = team.filter(a=>!a.eliminated&&a.hp>0);
    }

    // ── GUARD POST ────────────────────────────────────────
    if (room.roomId==='guard_post'&&team.length>0) {
      const gl=GameState.lairRooms['guard_post']||1;
      const gs=gl>=3?GUARD_STATS.elite:gl>=2?GUARD_STATS.armed:GUARD_STATS.basic;
      const armMult=GameState.hasRoom('armory')?1.3:1;
      let gHp=Math.round(gs.hp*gs.count*armMult);
      for (let r=0;r<3&&gHp>0&&team.length>0;r++) {
        team.forEach(a=>{gHp-=Math.max(1,(a.power||4)*(a.statuses?.some(s=>s.type==='stunned')?0.5:1));});
        team=team.map(a=>({...a,hp:Math.max(0,a.hp-gs.power)})).filter(a=>a.hp>0);
      }
      events.push({type:'guards',icon:gs.icon,col:'#ff8c00',text:`${gs.icon} Guard Post — ${gHp>0?'held':'fell'}. ${team.length} attacker${team.length!==1?'s':''} continuing.`});
    }

    // ── HENCHMAN INTERCEPT ────────────────────────────────
    if (room.henchmanId&&team.length>0) {
      const hId=room.henchmanId, hench=HENCHMEN[hId], hState=GameState.henchmanState[hId]||{};
      const action=henchmanAction||'engage';
      const sp=this._applyHenchmanSpecialPower(hId,team);
      if (sp){events.push(sp);if(sp.newTeam)team=sp.newTeam.filter(a=>a.hp>0);}
      const hPower=(hench?.stats?.power||5)+(hState.powerBonus||0);
      const hSpeed=(hench?.stats?.speed||5)+(hState.speedBonus||0);
      let henchHp=30+hPower*4, totalDmg=0;
      const rounds=action==='engage'?3:action==='delay'?1:0;
      for (let r=0;r<rounds&&henchHp>10&&team.length>0;r++) {
        const dmg=Math.round(hPower*(1+hSpeed*0.1));
        team=team.map(a=>({...a,hp:Math.max(0,a.hp-dmg)}));
        totalDmg+=dmg;
        henchHp-=Math.round(team.reduce((t,a)=>t+Math.max(1,(a.power||4)*(a.statuses?.some(s=>s.type==='stunned')?0.5:1)),0)/team.length);
      }
      team=team.filter(a=>a.hp>0);
      if (henchHp/(30+hPower*4)<0.25&&action==='engage') {
        if(GameState.henchmanState[hId]){GameState.henchmanState[hId].status='injured';GameState.henchmanState[hId].injuredUntil=GameState.week+2;}
        events.push({type:'henchman_injured',icon:'🚑',col:'#ff8c00',text:`${hench?.name} was overwhelmed and is injured for 2 weeks.`});
      }
      const ad={engage:'ENGAGED — fought all rounds',delay:'DELAYED — fell back after 1 round',hold:'HELD BACK — waiting at sanctum'}[action];
      events.push({type:'henchman',icon:'⚔',col:hench?.colorHex||'#888',henchmanId:hId,text:`${hench?.name}: ${ad}. ${totalDmg>0?`${totalDmg} total damage. `:''}${team.length} attacker${team.length!==1?'s':''} continuing.`});
    }

    // ── HOLDING CELL ──────────────────────────────────────
    if (room.roomId==='holding_cell') {
      team=team.filter(a=>{
        if((a.hp/a.maxHp)<0.30){events.push({type:'capture',icon:'⛓',col:'#2adb2a',text:`${a.name} incapacitated and captured.`});return false;}
        return true;
      });
    }

    // Update state
    raid.teamState=[...raid.teamState.filter(a=>a.eliminated||a.hp<=0),...team];
    raid.log.push(...events.map(e=>({...e,roomIndex,key:room.key})));
    raid.currentRoom=roomIndex+1;

    const isLast=roomIndex>=raid.rooms.length-1;
    if (!team.length) { raid.complete=true; GameState.heat.local=Math.max(0,GameState.heat.local-5); SaveSystem.save(); return {done:true,result:'repelled',survivors:[],events}; }
    if (isLast) { raid.complete=true; GameState.pendingRaidSurvivors=team; SaveSystem.save(); return {done:true,result:'combat',survivors:team,events}; }
    SaveSystem.save();
    return {done:false,survivors:team,events,nextRoom:raid.rooms[roomIndex+1]};
  },

  // ── TEST MODE ─────────────────────────────────────────────

  startTestRaid(config) {
    // Snapshot game state
    GameState._testSnapshot = {
      cash:       GameState.cash,
      heat:       {...GameState.heat},
      notoriety:  GameState.notoriety,
      henchmanState: JSON.parse(JSON.stringify(GameState.henchmanState||{})),
      lairWeapons: JSON.parse(JSON.stringify(GameState.lairWeapons||{})),
    };

    // Build test attacker team
    const attackers = this._buildTestTeam(config);

    const path  = this._getLairPath();
    const rooms = this._buildRaidRoomSequence(path, attackers);

    GameState.activeLairRaid = {
      raid: { source:config.source||'police', attacker:config.heroId||'police', isTest:true },
      attackers: attackers.map(a=>({...a})),
      rooms, currentRoom:0,
      teamState: attackers.map(a=>({...a})),
      log:[], week:GameState.week, complete:false,
    };

    return { attackers, rooms };
  },

  _buildTestTeam(config) {
    const presets = {
      light:    [{ id:'o1',name:'Officer Chen',  hp:40,maxHp:40,power:4,speed:5},{ id:'o2',name:'Officer Walsh', hp:40,maxHp:40,power:4,speed:5}],
      standard: [{ id:'o1',name:'Officer Chen',  hp:55,maxHp:55,power:5,speed:5},{ id:'o2',name:'Officer Walsh', hp:55,maxHp:55,power:5,speed:5},{id:'o3',name:'Officer Park',hp:55,maxHp:55,power:5,speed:5}],
      heavy:    [{ id:'s1',name:'Sergeant Reed', hp:90,maxHp:90,power:8,speed:6},{id:'o1',name:'Officer Chen',hp:70,maxHp:70,power:6,speed:5},{id:'o2',name:'Officer Walsh',hp:70,maxHp:70,power:6,speed:5},{id:'o3',name:'Officer Park',hp:70,maxHp:70,power:6,speed:5}],
    };

    let team = presets[config.preset||'standard'] || presets.standard;

    if (config.heroId && HEROES[config.heroId]) {
      const h = HEROES[config.heroId];
      const baseHp = config.heroHp || 100;
      team = [{id:h.id,name:h.name,portrait:h.portrait,colorHex:h.colorHex,isHero:true,hp:baseHp,maxHp:baseHp,power:h.stats?.power||8,speed:h.stats?.speed||7}];
      if (config.withEscort) team.push({id:'escort',name:'Police Escort',hp:35,maxHp:35,power:4,speed:5});
    }

    const mult = config.powerMult || 1.0;
    return team.map(a=>({...a, hp:Math.round(a.hp*mult), maxHp:Math.round(a.maxHp*mult), power:Math.round((a.power||4)*mult), statuses:[], damageLog:[], eliminated:false, missChance:0}));
  },

  endTestRaid() {
    const snap = GameState._testSnapshot;
    if (!snap) return;
    // Restore all state
    GameState.cash      = snap.cash;
    GameState.heat      = {...snap.heat};
    GameState.notoriety = snap.notoriety;
    GameState.henchmanState = snap.henchmanState;
    // Reset weapon fire timers
    Object.values(GameState.lairWeapons||{}).forEach(w=>{ w.lastFiredRound=0; w.usesLeft=typeof WEAPON_DEFS!=='undefined'&&WEAPON_DEFS[w.weaponId]?.singleUse?1:99; });
    delete GameState._testSnapshot;
    GameState.activeLairRaid = null;
    SaveSystem.save();
  },

  generateDefenseReport() {
    const raid = GameState.activeLairRaid;
    if (!raid) return null;
    const log   = raid.log || [];
    const initial = raid.attackers.reduce((t,a)=>t+a.maxHp,0);
    const surviving = (raid.teamState||[]).filter(a=>a.hp>0).reduce((t,a)=>t+a.hp,0);
    const totalDmg  = initial - surviving;
    const trapDmg   = log.filter(e=>e.type==='trap').length * 15; // approximate
    const weaponDmg = log.filter(e=>e.type==='weapon').length * 15;
    const henchDmg  = log.filter(e=>e.type==='henchman').length * 20;
    const eliminated= log.filter(e=>e.type==='eliminate').length;
    const pathLen   = raid.rooms?.length || 0;

    // Find weak spots — rooms with no weapons/traps
    const covered   = new Set(log.map(e=>e.key).filter(Boolean));
    const uncovered = (raid.rooms||[]).filter(r=>!r.isSanctum&&!r.isEntrance&&!covered.has(r.key));

    return {
      pathLength:    pathLen,
      totalDamage:   Math.round(totalDmg),
      trapDamage:    trapDmg,
      weaponDamage:  weaponDmg,
      henchmanDamage:henchDmg,
      eliminated,
      survivors:     (raid.teamState||[]).filter(a=>a.hp>0).length,
      survivalHpPct: Math.round((surviving/Math.max(1,initial))*100),
      uncoveredRooms:uncovered.length,
      weakSpots:     uncovered.slice(0,3).map(r=>r.key),
      rating:        this.getLairDefenseRating(),
    };
  },

  // Called by LairDefenseScreen to process one room with a chosen action

  _applyHenchmanSpecialPower(henchmanId, team) {
    const h = HENCHMEN[henchmanId];
    if (!h) return null;

    switch(henchmanId) {
      case 'frostbite': {
        const newTeam = team.map(a => ({...a, speed: Math.max(1, (a.speed||5)-2),
          statuses:[...(a.statuses||[]),{type:'slowed',turnsLeft:99}],
          damageLog:[...(a.damageLog||[]),'❄ Frostbite — Speed -2 (permanent for raid)'] }));
        return { type:'special', icon:'❄', col:'#27a7d4', henchmanId, newTeam,
          text:`❄ Frostbite's cryo field — all attackers -2 speed for rest of raid` };
      }
      case 'knuckledust': {
        const dmg = 20;
        const newTeam = team.map(a => ({...a, hp: Math.max(0, a.hp-dmg),
          damageLog:[...(a.damageLog||[]),`💪 Knuckledust Seismic Slam — ${dmg} damage`] }));
        return { type:'special', icon:'💪', col:'#888', henchmanId, newTeam,
          text:`💪 Knuckledust's Seismic Slam — ${dmg} damage to all attackers` };
      }
      case 'mime': {
        // 30% chance one attacker misses the room — re-triggers last trap
        if (Math.random() < 0.30 && team.length > 0) {
          const target = team[Math.floor(Math.random()*team.length)];
          return { type:'special', icon:'🪞', col:'#cc44cc', henchmanId,
            text:`🪞 Mime's Misdirection — ${target.name} became lost, re-triggered previous trap` };
        }
        return null;
      }
      case 'puppeteer': {
        if (team.length > 1) {
          const victim = team[0];
          const target = team[1];
          const dmg    = Math.round((victim.power||4) * 0.8);
          const newTeam= team.map((a,i) => i===1 ? {...a,hp:Math.max(0,a.hp-dmg)} : a);
          return { type:'special', icon:'🧠', col:'#9944cc', henchmanId, newTeam,
            text:`🧠 Puppeteer's Psychic Influence — ${victim.name} attacks ${target.name} for ${dmg} damage` };
        }
        return null;
      }
      case 'wraith': {
        if (team.length > 0) {
          const victim = team[0];
          return { type:'special', icon:'👻', col:'#6677cc', henchmanId,
            text:`👻 Wraith phases ${victim.name} into a side corridor — triggers next trap twice` };
        }
        return null;
      }
      case 'static_cling': {
        const newTeam = team.map(a => ({...a,
          statuses:[...(a.statuses||[]),{type:'hacked',turnsLeft:2}],
          power: Math.max(1, (a.power||4)-2),
          damageLog:[...(a.damageLog||[]),'⚡ Static Cling EMP — power -2 for raid'] }));
        return { type:'special', icon:'⚡', col:'#f5e642', henchmanId, newTeam,
          text:`⚡ Static Cling EMP — all attacker gadgets disabled, power -2` };
      }
      case 'circuit_breaker': {
        const newTeam = team.map(a => ({...a,
          missChance: Math.min(0.75, (a.missChance||0)+0.25),
          damageLog:[...(a.damageLog||[]),'💻 Circuit Breaker hack — +25% miss chance'] }));
        return { type:'special', icon:'💻', col:'#44aa44', henchmanId, newTeam,
          text:`💻 Circuit Breaker hacks attacker systems — +25% miss chance for rest of raid` };
      }
      case 'the_broker': {
        // Reveals attacker stats — gives player info but no damage
        return { type:'special', icon:'📋', col:'#cc8844', henchmanId,
          text:`📋 The Broker's intel — attacker weaknesses and patrol routes identified` };
      }
      default: return null;
    }
  },

  deployHenchmanToLair(henchmanId, roomKey) {
    if (!GameState.lairDeployments) GameState.lairDeployments = {};
    // Remove from any existing lair deployment
    Object.keys(GameState.lairDeployments).forEach(k => {
      if (GameState.lairDeployments[k] === henchmanId) delete GameState.lairDeployments[k];
    });
    // Also remove from district deployment
    Object.keys(GameState.deployments || {}).forEach(k => {
      if (GameState.deployments[k] === henchmanId) delete GameState.deployments[k];
    });
    if (roomKey) GameState.lairDeployments[roomKey] = henchmanId;
    SaveSystem.save();
  },

  _buildAttackerTeam(raid) {
    const not = GameState.notoriety || 0;
    if (raid.source === 'police') {
      const count = Math.min(4, 2 + Math.floor(not/30));
      const names = ['Chen','Walsh','Park','Rivera'];
      return Array.from({length:count},(_,i)=>({
        id:`officer_${i}`, name:`Officer ${names[i]||i+1}`,
        hp: Math.round(40+not*0.3), maxHp: Math.round(40+not*0.3),
        power:4+Math.floor(not/20), speed:5, statuses:[], damageLog:[], eliminated:false, missChance:0,
      }));
    }
    const hero = HEROES[raid.attacker];
    if (!hero) return [];
    const baseHp = Math.round(100 + (GameState.heroStates[raid.attacker]?.defeatedCount||0)*10);
    const team = [{ id:hero.id, name:hero.name, portrait:hero.portrait, colorHex:hero.colorHex,
      hp:baseHp, maxHp:baseHp, power:hero.stats?.power||8, speed:hero.stats?.speed||7,
      statuses:[], damageLog:[], eliminated:false, missChance:0, isHero:true }];
    if (not >= 70) team.push({ id:'escort_1', name:'Police Escort', hp:35, maxHp:35, power:4, speed:5, statuses:[], damageLog:[], eliminated:false, missChance:0 });
    return team;
  },

  _getLairPath() {
    const positions = GameState.lairPositions||{};
    const corridors = GameState.lairCorridors||[];
    const villain   = GameState.villain;
    const sanctumId = villain ? (typeof VILLAIN_SANCTUMS!=='undefined' ? (VILLAIN_SANCTUMS[villain.story]?.id||Object.keys(positions)[0]) : Object.keys(positions)[0]) : Object.keys(positions)[0];
    const entrance  = GameState.lairEntrance;
    const sanctumPos= positions[sanctumId];
    if (!entrance||!sanctumPos) return Object.values(positions);

    const graph={};
    corridors.forEach(([c1,r1,c2,r2])=>{
      const k1=`${c1},${r1}`,k2=`${c2},${r2}`;
      (graph[k1]=graph[k1]||[]).push([c2,r2]);
      (graph[k2]=graph[k2]||[]).push([c1,r1]);
    });

    const start=`${entrance[0]},${entrance[1]}`, goal=`${sanctumPos[0]},${sanctumPos[1]}`;
    const queue=[[start,[entrance]]], visited=new Set([start]);
    while(queue.length){
      const [cur,path]=queue.shift();
      if(cur===goal) return path;
      for(const next of (graph[cur]||[])){
        const nk=`${next[0]},${next[1]}`;
        if(!visited.has(nk)){visited.add(nk);queue.push([nk,[...path,next]]);}
      }
    }
    return Object.values(positions);
  },

  placeTrap(col, row, trapId) {
    const trap=TRAP_DEFS[trapId]; if(!trap) return {success:false,msg:'Unknown trap.'};
    const villain=GameState.villain;
    if(trap.villainsOnly&&!trap.villainsOnly.includes(villain?.story)) return {success:false,msg:'Villain-specific trap.'};
    if(GameState.cash<trap.cost) return {success:false,msg:`Need £${trap.cost.toLocaleString()}.`};
    // Traps must be in corridors — not on room cells
    if(this._getBlockedCells().has(`${col},${row}`)) return {success:false,msg:'Traps go in corridors, not rooms.'};
    // Must be near the enemy path — but only enforce when path is meaningful (>3 steps)
    const path=this._getLairPath();
    if(path.length > 3) {
      const pathSet=new Set(path.map(([c,r])=>`${c},${r}`));
      const nearPath=pathSet.has(`${col},${row}`)||
        [[0,-1],[0,1],[-1,0],[1,0]].some(([dc,dr])=>pathSet.has(`${col+dc},${row+dr}`));
      if(!nearPath) return {success:false,msg:'Place traps on the enemy path (highlighted cells).'};
    }
    GameState.cash-=trap.cost;
    GameState.lairTraps=GameState.lairTraps||{};
    GameState.lairTraps[`${col},${row}`]={trapId,level:1,week:GameState.week};
    SaveSystem.save(); return {success:true};
  },

  removeTrap(col, row) {
    const key=`${col},${row}`;
    if(GameState.lairTraps?.[key]){delete GameState.lairTraps[key];SaveSystem.save();return true;}
    return false;
  },

  addCorridor(col1,row1,col2,row2) {
    GameState.lairCorridors=GameState.lairCorridors||[];
    const ex=GameState.lairCorridors.some(([c1,r1,c2,r2])=>(c1===col1&&r1===row1&&c2===col2&&r2===row2)||(c1===col2&&r1===row2&&c2===col1&&r2===row1));
    if(ex) return false;
    GameState.lairCorridors.push([col1,row1,col2,row2]);
    SaveSystem.save(); return true;
  },

  removeCorridor(col1,row1,col2,row2) {
    GameState.lairCorridors=(GameState.lairCorridors||[]).filter(([c1,r1,c2,r2])=>
      !((c1===col1&&r1===row1&&c2===col2&&r2===row2)||(c1===col2&&r1===row2&&c2===col1&&r2===row1)));
    SaveSystem.save();
  },

  setLairEntrance(col, row) { GameState.lairEntrance=[col,row]; SaveSystem.save(); },

  getLairDefenseRating() {
    const traps    = Object.keys(GameState.lairTraps||{}).length;
    const weapons  = Object.keys(GameState.lairWeapons||{}).length;
    const pathLen  = this._getLairPath().length;
    const defenders= Object.keys(GameState.lairDeployments||{}).length;
    return Math.min(100,
      traps*8 + weapons*12 + defenders*15 +
      (GameState.hasRoom('guard_post')?20:0) +
      (GameState.hasRoom('security_hub')?15:0) +
      (GameState.hasRoom('armory')?10:0) +
      pathLen*2
    );
  },

  // ── STANDING ORDERS ───────────────────────────────────────

  setOrder(henchmanId, orderId) {
    const state = GameState.henchmanState[henchmanId];
    if (!state) return false;
    state.order = orderId || null;
    SaveSystem.save();
    return true;
  },

  _applyOrderEffects() {
    GameState.henchmen.forEach(id => {
      const state = GameState.henchmanState[id];
      if (!state?.order) { state.deploymentMod=1.0; state.heroWatcher=false; return; }
      const order = typeof STANDING_ORDERS!=='undefined' ? STANDING_ORDERS[state.order] : null;
      if (!order) return;
      state.deploymentMod = order.effect?.deploymentMod || 1.0;
      state.heroWatcher   = !!order.effect?.heroWarningBonus;
      if (order.effect?.intelBonus) {
        const targetHero = Object.keys(GameState.heroIntel||{}).find(hid => GameState.heroStates[hid]?.active);
        if (targetHero && GameState.heroIntel[targetHero]) {
          GameState.heroIntel[targetHero].totalProgress = (GameState.heroIntel[targetHero].totalProgress||0) + order.effect.intelBonus;
        }
      }
    });
  },

  getLoyaltyTier(henchmanId) {
    const loyalty = GameState.henchmanState[henchmanId]?.loyalty || 50;
    if (loyalty >= 80) return 'devoted';
    if (loyalty >= 60) return 'loyal';
    if (loyalty >= 40) return 'neutral';
    if (loyalty >= 20) return 'resentful';
    return 'hostile';
  },

  _applyLoyaltyEffects() {
    GameState.henchmen.forEach(id => {
      const state = GameState.henchmanState[id];
      if (!state) return;
      const tier = this.getLoyaltyTier(id);
      state.loyaltyMod = tier==='resentful' ? 0.95 : tier==='hostile' ? 0.85 : 1.0;

      if (tier==='hostile') {
        if (id==='puppeteer') {
          const randId = GameState.henchmen.filter(h=>h!==id)[Math.floor(Math.random()*GameState.henchmen.length)];
          if (randId && GameState.henchmanState[randId]) GameState.henchmanState[randId].loyalty = Math.max(0,(GameState.henchmanState[randId].loyalty||50)-5);
        }
        if (id==='the_broker') {
          const ah = Object.keys(GameState.heroIntel||{}).find(h=>GameState.heroStates[h]?.active);
          if (ah && GameState.heroIntel[ah]) GameState.heroIntel[ah].totalProgress=Math.max(0,(GameState.heroIntel[ah].totalProgress||0)-15);
        }
      }

      if (state.loyalty<=0) {
        if (!state.quitWarning) { state.quitWarning=GameState.week; GameState.weeklyEvents.push({type:'threat',title:`${HENCHMEN[id]?.name} — Resignation Warning`,desc:`${HENCHMEN[id]?.name} is on the verge of leaving. Morale must improve.`,henchmanId:id}); }
        else if (GameState.week-state.quitWarning>=2) { this.dismissHenchman(id); GameState.weeklyEvents.push({type:'threat',title:`${HENCHMEN[id]?.name} Has Left`,desc:`${HENCHMEN[id]?.name} walked out. No notice.`,henchmanId:id}); }
      } else { state.quitWarning=null; }
    });
  },

  sendDirectAddress(henchmanId, promptKey) {
    const h=HENCHMEN[henchmanId]; const state=GameState.henchmanState[henchmanId];
    if (!h||!state) return null;
    const addrs = typeof DIRECT_ADDRESS!=='undefined' ? DIRECT_ADDRESS[henchmanId] : null;
    if (!addrs?.[promptKey]) return null;
    const prompt=addrs[promptKey];
    const tier=state.loyalty>=70?'high':state.loyalty>=35?'mid':'low';
    const response=prompt.response[tier];
    const fx={praise:{morale:8,loyalty:5},task:{morale:3,loyalty:2},concern:{morale:-5,loyalty:-3},authority:{morale:10,loyalty:8},warning:{morale:-3,loyalty:2}}[promptKey]||{};
    if (fx.morale)  state.morale  = Math.min(100,Math.max(0,(state.morale||100)+fx.morale));
    if (fx.loyalty) state.loyalty = Math.min(100,Math.max(0,(state.loyalty||50)+fx.loyalty));
    GameState.pendingMessages=GameState.pendingMessages||[];
    GameState.pendingMessages.push({henchmanId,isDirectAddress:true,promptKey,villainText:prompt.villain,text:response,week:GameState.week,read:true});
    SaveSystem.save();
    return {villain:prompt.villain,response};
  },

  useSpecialistAbility(henchmanId) {
    const state=GameState.henchmanState[henchmanId];
    if (!state) return {success:false,message:'Not found.'};
    const profile = typeof POWER_PROFILES!=='undefined' ? POWER_PROFILES[henchmanId] : null;
    const spec=profile?.specialAbility;
    if (!spec) return {success:false,message:'No special ability.'};
    const key=`specAbility_${henchmanId}_usedWeek`;
    const cd=spec.cooldown||4;
    const last=GameState.flags[key]||0;
    if (GameState.week-last<cd) return {success:false,message:`${spec.name} available in ${cd-(GameState.week-last)} week(s).`};
    GameState.flags[key]=GameState.week;
    const results={
      static_cling: ()=>{ const th=Object.values(HEROES).find(h=>GameState.heroStates[h.id]?.active); if(th){GameState.flags[`hero_${th.id}_blinded`]=GameState.week+2; return `${th.name}'s surveillance disabled for 2 weeks.`;} return 'No active heroes.'; },
      mime:         ()=>{ GameState.flags['lair_concealed_until']=GameState.week+1; return 'Lair concealed from surveillance this week.'; },
      frostbite:    ()=>{ GameState.flags['evidence_freeze_available']=true; return 'Evidence Freeze ready. Next failed op generates no heat.'; },
      puppeteer:    ()=>{ GameState.heat.local=Math.max(0,GameState.heat.local-20); GameState.heat.city=Math.max(0,GameState.heat.city-10); return 'Witness memories revised. Heat reduced significantly.'; },
      circuit_breaker:()=>{ GameState.flags['hero_patrol_revealed_week']=GameState.week+1; return 'Hero comms tapped. Next week patrol districts visible.'; },
      wraith:       ()=>{ GameState.flags['phase_extract_available']=true; return 'Phase Extract ready. Next op bypasses all security checks.'; },
      the_broker:   ()=>{ if(GameState.cash<1500) return 'Insufficient funds (£1,500 required).'; GameState.cash-=1500; GameState.flags['broker_intel_bonus']=true; return 'Inside information purchased. Next op +20%.'; },
      knuckledust:  ()=>{ GameState.flags['forced_entry_available']=true; return 'Forced Entry ready. Security barriers bypassed next op.'; },
    };
    const fn=results[henchmanId];
    const msg=fn?fn():'Ability applied.';
    SaveSystem.save();
    return {success:true,message:msg};
  },

  // ── HEAT DECAY ────────────────────────────────────────────
  _decayHeat() {
    let decayLocal   = 8;
    let decayCity    = 4;
    let decayFederal = 2;

    const safeLevel = GameState.lairRooms['safe_houses'] || 0;
    if (safeLevel >= 1) { decayLocal += 4;  decayCity += 2; }
    if (safeLevel >= 2) { decayLocal += 6;  decayCity += 3; }
    if (safeLevel >= 3) { decayLocal += 10; decayCity += 5; }

    // Research heatDecayBonus
    if (GameState.flags.heatDecayBonus) {
      decayLocal   += GameState.flags.heatDecayBonus;
      decayCity    += Math.floor(GameState.flags.heatDecayBonus / 2);
    }

    // Weekly event heat decay modifier
    GameState.weeklyEvents.forEach(ev => {
      if (ev.effect?.heatDecayMod) {
        decayLocal   = Math.round(decayLocal   * ev.effect.heatDecayMod);
        decayCity    = Math.round(decayCity    * ev.effect.heatDecayMod);
      }
    });

    GameState.heat.local   = Math.max(0, GameState.heat.local   - decayLocal);
    GameState.heat.city    = Math.max(0, GameState.heat.city    - decayCity);
    GameState.heat.federal = Math.max(0, GameState.heat.federal - decayFederal);
  },

  // ── STORY TRIGGERS ────────────────────────────────────────
  _checkStoryTriggers() {
    const cards = [];
    const story = this._getStory();
    if (!story) return cards;
    if (GameState.storyChapter > story.length) return cards;

    const chapter = story[GameState.storyChapter - 1];
    if (!chapter) return cards;

    const trigger = chapter.trigger;
    let triggered = false;

    switch(trigger.type) {
      case 'operation_complete':
        triggered = (GameState.operationHistory||[]).length >= trigger.count; break;
      case 'district_operations':
        triggered = (GameState.operationHistory||[]).filter(o => o.district === trigger.district && o.success).length >= trigger.count; break;
      case 'notoriety':
        triggered = GameState.notoriety >= trigger.threshold; break;
      case 'hero_encounter':
        triggered = GameState.heroStates[trigger.hero]?.active === true; break;
      case 'week':
        triggered = GameState.week >= trigger.count; break;
      case 'week_range':
        triggered = GameState.week >= trigger.min && GameState.week <= trigger.max; break;
    }

    if (triggered) {
      chapter.cards.forEach(card => {
        // Handle conditional text based on previous choices
        const processedCard = { ...card, isStory:true };
        if (card.conditional && GameState.storyChoices[card.conditional.flag] === card.conditional.value) {
          processedCard.text = card.conditional.alternate;
        }
        if (card.henchmanConditional) {
          const hc = card.henchmanConditional;
          const hasHenchman = (GameState.henchmen||[]).includes(hc.id);
          processedCard.text = processedCard.text + '\n\n' + (hasHenchman ? hc.present : hc.absent);
        }
        cards.push(processedCard);
      });

      // Generate gazette entry
      if (chapter.gazette) this._addGazetteEntry(chapter.gazette);

      // Hero relationship event
      if (chapter.heroRelationshipEvent) {
        const ev = chapter.heroRelationshipEvent;
        this._updateHeroRelationship(ev.hero, ev.score, ev.event, ev.text);
      }

      GameState.storyChapter++;
    }

    return cards;
  },

  // Process choice flag from result screen
  recordStoryChoice(flag, value, effects, loyaltyEffect) {
    if (flag) GameState.storyChoices[flag] = value;
    if (effects) {
      if (effects.notoriety) GameState.notoriety = Math.max(0, GameState.notoriety + effects.notoriety);
      if (effects.cash)      GameState.cash      = Math.max(0, GameState.cash + effects.cash);
      if (effects.heat)      GameState.heat.local = Math.max(0, GameState.heat.local + effects.heat);
      if (effects.research)  GameState.research   = Math.max(0, (GameState.research||0) + effects.research);
    }
    if (loyaltyEffect) {
      Object.entries(loyaltyEffect).forEach(([id, delta]) => {
        if (id === 'all') {
          GameState.henchmen.forEach(hId => {
            if (GameState.henchmanState[hId]) GameState.henchmanState[hId].loyalty = Math.min(100, Math.max(0, (GameState.henchmanState[hId].loyalty||50) + delta));
          });
        } else if (GameState.henchmanState[id]) {
          GameState.henchmanState[id].loyalty = Math.min(100, Math.max(0, (GameState.henchmanState[id].loyalty||50) + delta));
        }
      });
    }
    SaveSystem.save();
  },

  // ── CITY NPC SYSTEM ───────────────────────────────────────

  _initNpcState(npcId) {
    if (!GameState.cityNpcs) GameState.cityNpcs = {};
    if (!GameState.cityNpcs[npcId]) {
      GameState.cityNpcs[npcId] = {
        disposition:     (typeof CITY_NPCS !== 'undefined' ? CITY_NPCS[npcId]?.baseDisposition : null) || 'unaware',
        cultivatedWeeks: 0, leverageFound:false, isRecruited:false, weeksSinceAction:0,
      };
    }
    return GameState.cityNpcs[npcId];
  },

  _escalateNpc(npcId, steps=1) {
    if (typeof NPC_DISPOSITION_LEVELS === 'undefined') return;
    const state = this._initNpcState(npcId);
    const idx = NPC_DISPOSITION_LEVELS.indexOf(state.disposition);
    state.disposition = NPC_DISPOSITION_LEVELS[Math.min(NPC_DISPOSITION_LEVELS.length-1, idx+steps)];
  },

  _deescalateNpc(npcId, steps=1) {
    if (typeof NPC_DISPOSITION_LEVELS === 'undefined') return;
    const state = this._initNpcState(npcId);
    const idx = NPC_DISPOSITION_LEVELS.indexOf(state.disposition);
    state.disposition = NPC_DISPOSITION_LEVELS[Math.max(0, idx-steps)];
  },

  _processNpcs() {
    if (typeof CITY_NPCS === 'undefined' || typeof NPC_DISPOSITION_LEVELS === 'undefined') return [];
    if (!GameState.heat) GameState.heat = { local:0, city:0, federal:0 };
    if (!GameState.heat.federal) GameState.heat.federal = 0;
    if (!GameState.cityNpcs) GameState.cityNpcs = {};
    if (!GameState.cityState) GameState.cityState = { publicFear:0, politicalClimate:50, mediaFocus:50, cityStability:80, electionWeek:null };
    if (!GameState.discoveredLeverage) GameState.discoveredLeverage = [];
    const cards   = [];
    const not     = GameState.notoriety || 0;
    const fedHeat = GameState.heat.federal || 0;

    Object.values(CITY_NPCS).forEach(npc => {
      if (npc.appearsAt) {
        if (npc.appearsAt.federalHeat && fedHeat < npc.appearsAt.federalHeat) return;
        if (npc.appearsAt.cityStability && (GameState.cityState?.cityStability||80) > npc.appearsAt.cityStability) return;
      }
      const state = this._initNpcState(npc.id);
      if (state.isRecruited) return;
      if (state.kidnappedUntil && state.kidnappedUntil > GameState.week) return;

      // Auto-escalate gradually based on notoriety
      const threshold = { suspicious:30, investigating:50, hostile:70, crusading:85 };
      const targetDisp = Object.entries(threshold).reverse().find(([,v]) => not >= v)?.[0];
      if (targetDisp && NPC_DISPOSITION_LEVELS.indexOf(state.disposition) < NPC_DISPOSITION_LEVELS.indexOf(targetDisp)) {
        if ((state.weeksSinceAction||0) >= 2) { this._escalateNpc(npc.id,1); state.weeksSinceAction=0; }
      }
      state.weeksSinceAction = (state.weeksSinceAction||0)+1;

      const action = npc.weeklyAction[state.disposition];
      if (!action||action.type==='nothing') return;
      let card = null;

      switch(action.type) {
        case 'heat':
          GameState.heat.local = Math.min(100,(GameState.heat.local||0)+(action.amount||0));
          if (NPC_DISPOSITION_LEVELS.indexOf(state.disposition)>=2) card=this._buildNpcCard(npc,state,action);
          break;
        case 'hero_boost':
          Object.values(GameState.heroStates||{}).forEach(hs=>{if(hs.active)hs.responseBonus=(hs.responseBonus||0)+(action.heroBoost||0);});
          card=this._buildNpcCard(npc,state,action);
          break;
        case 'federal':
          GameState.heat.federal=Math.min(100,(GameState.heat.federal||0)+(action.amount||0));
          card=this._buildNpcCard(npc,state,action);
          break;
        case 'interfere':
          GameState.cityNpcs[npc.id].opPenalty=action.opPenalty||0;
          if (NPC_DISPOSITION_LEVELS.indexOf(state.disposition)>=2) card=this._buildNpcCard(npc,state,action);
          break;
        case 'hero_intel':
          Object.keys(GameState.heroStates||{}).slice(0,1).forEach(hId=>{if(GameState.heroIntel)GameState.heroIntel[hId]=Math.min(3,(GameState.heroIntel[hId]||0)+(action.amount||1));});
          if (NPC_DISPOSITION_LEVELS.indexOf(state.disposition)>=2) card=this._buildNpcCard(npc,state,action);
          break;
        case 'id_risk':
          GameState.flags.identityRisk=(GameState.flags.identityRisk||0)+1;
          card=this._buildNpcCard(npc,state,action);
          break;
        case 'tip_off':
          GameState.heat.local=Math.min(100,(GameState.heat.local||0)+10);
          card=this._buildNpcCard(npc,state,action);
          break;
        case 'wildcard':
          if (Math.random()<0.4) cards.push({type:'event',isStory:true,title:'🃏 THE FIXER',
            text:"A message arrives through untraceable channels. \"I know what you're doing. I can help. Rate negotiable.\" — The Fixer",
            npcId:'fixer',npcAction:'contact',isChoice:true,
            options:[{text:'Hire for a specific task (£6,000)',flag:'hired_fixer',value:'yes'},{text:'Ignore for now',flag:'hired_fixer',value:'no'}]});
          break;
        case 'gazette_neutral':
          if(GameState.cityState)GameState.cityState.mediaFocus=Math.min(100,(GameState.cityState.mediaFocus||50)+5);
          break;
        case 'hero_profile':
          if(GameState.cityState)GameState.cityState.publicFear=Math.max(0,(GameState.cityState.publicFear||0)-5);
          break;
      }
      if(card)cards.push(card);
    });
    return cards;
  },

  _buildNpcCard(npc, state, action) {
    return {
      type:'npc_action', isStory:true, npcId:npc.id,
      title:`${npc.icon} ${npc.name.toUpperCase()}`,
      subtitle:`${npc.title} · ${state.disposition.toUpperCase()}`,
      text:npc.dialogue?.[state.disposition]||action.desc,
      actionDesc:action.desc, disposition:state.disposition,
      npcColor:npc.colorHex, hasOptions:true,
    };
  },

  _updateCityState() {
    if (!GameState.cityState) GameState.cityState={publicFear:0,politicalClimate:50,mediaFocus:50,cityStability:80,electionWeek:null};
    const cs=GameState.cityState;
    const not=GameState.notoriety||0;
    const heat=(GameState.heat.local||0)+(GameState.heat.city||0);
    const fearTarget=Math.round(not*0.6+heat*0.3);
    cs.publicFear=Math.min(100,Math.round(cs.publicFear*0.85+fearTarget*0.15));
    cs.cityStability=Math.max(0,Math.min(100,100-cs.publicFear*0.4-(GameState.heat.federal||0)*0.3));
    if(typeof CITY_NPCS!=='undefined'&&typeof NPC_DISPOSITION_LEVELS!=='undefined'){
      const solisDisp=GameState.cityNpcs?.solis?.disposition||'unaware';
      const solisIdx=NPC_DISPOSITION_LEVELS.indexOf(solisDisp);
      const mediaTarget=80-solisIdx*15;
      cs.mediaFocus=Math.round(cs.mediaFocus*0.8+mediaTarget*0.2);
    }
  },

  executeNpcInteraction(npcId, action, options={}) {
    if (typeof CITY_NPCS==='undefined') return {success:false,msg:'NPC system not loaded'};
    const npc=CITY_NPCS[npcId], state=this._initNpcState(npcId);
    if(!npc) return {success:false,msg:'Unknown NPC'};
    switch(action) {
      case 'intimidate': {
        const hReq=npc.interactionOptions?.intimidate?.henchReq||[];
        const has=hReq.length===0||hReq.some(id=>GameState.henchmen.includes(id));
        if(!has) return {success:false,msg:`Requires ${hReq.join(' or ')}.`};
        if(Math.random()*10>=(npc.fearThreshold||6)){
          this._deescalateNpc(npcId,1);GameState.heat.local=Math.min(100,(GameState.heat.local||0)+8);
          return {success:true,msg:`${npc.name} backed down. Heat +8.`};
        } else {this._escalateNpc(npcId,1);return {success:false,msg:`${npc.name} didn't scare. Disposition worsened.`};}
      }
      case 'bribe': {
        const cost=npc.interactionOptions?.bribe?.minCash||5000;
        if(npc.greed<3) return {success:false,msg:`${npc.name} cannot be bought.`};
        if(GameState.cash<cost) return {success:false,msg:`Need £${cost.toLocaleString()}.`};
        GameState.cash-=cost; this._deescalateNpc(npcId,1);
        return {success:true,msg:`${npc.name} persuaded. -£${cost.toLocaleString()}.`};
      }
      case 'cultivate': {
        state.cultivatedWeeks=(state.cultivatedWeeks||0)+1;
        const req=npc.interactionOptions?.cultivate?.minWeeks||3;
        if(state.cultivatedWeeks>=req){this._deescalateNpc(npcId,1);state.cultivatedWeeks=0;return {success:true,msg:`${npc.name} has become more amenable.`};}
        return {success:true,msg:`Cultivation in progress. ${req-state.cultivatedWeeks} more week(s).`};
      }
      case 'expose': {
        if(!GameState.discoveredLeverage?.includes(npc.leverage)) return {success:false,msg:"You don't have the leverage yet."};
        this._initNpcState('solis').activeStory=npcId;
        this._deescalateNpc(npcId,3);GameState.heat.local=Math.min(100,(GameState.heat.local||0)+15);
        return {success:true,msg:`${npc.name}'s secrets exposed. Career-defining blow.`};
      }
      case 'blackmail': {
        if(!GameState.discoveredLeverage?.includes(npc.leverage)) return {success:false,msg:'No leverage discovered yet.'};
        this._deescalateNpc(npcId,2);return {success:true,msg:`Private arrangement in place.`};
      }
      case 'kidnap': {
        const hc=npc.interactionOptions?.kidnap?.heatCost||30;
        GameState.heat.local=Math.min(100,(GameState.heat.local||0)+hc);
        GameState.heat.federal=Math.min(100,(GameState.heat.federal||0)+20);
        state.kidnappedUntil=GameState.week+4; state.disposition='unaware';
        return {success:true,msg:`${npc.name} removed for 4 weeks. Federal heat +20.`};
      }
      case 'recruit': {
        if((state.cultivatedWeeks||0)<4) return {success:false,msg:'Insufficient cultivation.'};
        if(GameState.notoriety>(npc.interactionOptions?.recruit?.maxNotoriety||45)) return {success:false,msg:'Notoriety too high.'};
        state.isRecruited=true;return {success:true,msg:`${npc.name} is now cooperating.`};
      }
      case 'negotiate': {
        const cost=npc.interactionOptions?.negotiate?.minCash||3000;
        if(GameState.cash<cost) return {success:false,msg:`Need £${cost.toLocaleString()}.`};
        GameState.cash-=cost;state.opPenalty=0;this._deescalateNpc(npcId,1);
        return {success:true,msg:`Deal struck. -£${cost.toLocaleString()}.`};
      }
      case 'fund': {
        const cost=npc.interactionOptions?.fund?.minCash||4000;
        if(GameState.cash<cost) return {success:false,msg:`Need £${cost.toLocaleString()}.`};
        GameState.cash-=cost;this._deescalateNpc(npcId,2);
        return {success:true,msg:`Anonymous grant accepted. Research redirected. -£${cost.toLocaleString()}.`};
      }
      case 'burn_lab': {
        const hc=npc.interactionOptions?.burn_lab?.heatCost||20;
        GameState.heat.local=Math.min(100,(GameState.heat.local||0)+hc);
        state.labBurnedUntil=GameState.week+4;this._deescalateNpc(npcId,2);
        return {success:true,msg:'Lab destroyed. Research set back 4 weeks.'};
      }
      case 'feed_story': {
        const target=options.targetNpc;
        if(!target) return {success:false,msg:'Specify a target.'};
        this._initNpcState('solis').activeStory=target;this._deescalateNpc('solis',1);
        return {success:true,msg:"Solis has her story."};
      }
      case 'plant_story': {
        if(GameState.cityState)GameState.cityState.mediaFocus=Math.min(100,(GameState.cityState.mediaFocus||50)+20);
        return {success:true,msg:'False narrative planted. Media diverted.'};
      }
      default: return {success:false,msg:'Unknown action.'};
    }
  },

  discoverNpcLeverage(npcId) {
    if (typeof CITY_NPCS==='undefined') return false;
    const npc=CITY_NPCS[npcId];
    if(!npc?.leverage) return false;
    if(!GameState.discoveredLeverage) GameState.discoveredLeverage=[];
    if(!GameState.discoveredLeverage.includes(npc.leverage)){
      GameState.discoveredLeverage.push(npc.leverage);return true;
    }
    return false;
  },

  getNpcStatus(npcId) {
    if (typeof CITY_NPCS==='undefined') return null;
    const npc=CITY_NPCS[npcId];
    const state=GameState.cityNpcs?.[npcId]||{disposition:'unaware'};
    if(!npc) return null;
    return {...npc,...state,
      hasLeverage:GameState.discoveredLeverage?.includes(npc.leverage||'')||false,
      isKidnapped:!!(state.kidnappedUntil&&state.kidnappedUntil>GameState.week),
      isLabBurned:!!(state.labBurnedUntil&&state.labBurnedUntil>GameState.week),
      dispositionIdx:typeof NPC_DISPOSITION_LEVELS!=='undefined'?NPC_DISPOSITION_LEVELS.indexOf(state.disposition):0,
    };
  },

  _getStory() {
    const id = GameState.villain?.story;
    if (id === 'permafrost') return STORY_PERMAFROST;
    if (id === 'mayhem')     return STORY_MAYHEM;
    if (id === 'gizmatic')   return STORY_GIZMATIC;
    if (id === 'pulsewave')  return STORY_PULSEWAVE;
    if (id === 'silhouette') return STORY_SILHOUETTE;
    return null;
  },

  // ── HERO RELATIONSHIPS ────────────────────────────────────

  _updateHeroRelationship(heroId, scoreDelta, event, text) {
    if (!GameState.heroRelationships[heroId]) {
      GameState.heroRelationships[heroId] = { score:0, encounters:0, defeats:0, events:[] };
    }
    const rel = GameState.heroRelationships[heroId];
    rel.score = (rel.score||0) + scoreDelta;
    if (event) rel.events = [...(rel.events||[]).slice(-9), { event, text, week:GameState.week }];
  },

  getHeroRelationshipStatus(heroId) {
    const score = GameState.heroRelationships[heroId]?.score || 0;
    if (score >= 60) return { label:'MUTUAL RESPECT',  col:'#2adb2a' };
    if (score >= 30) return { label:'PROFESSIONAL',    col:'#f5e642' };
    if (score >= 10) return { label:'ADVERSARIAL',     col:'#ff8c00' };
    if (score >= 0)  return { label:'UNKNOWN',         col:'rgba(255,255,255,0.4)' };
    return             { label:'HOSTILE',          col:'#d4171a' };
  },

  // ── GAZETTE ───────────────────────────────────────────────

  _addGazetteEntry(entry) {
    const v = GameState.villain;
    const villainName = v?.name || 'The Villain';
    const fill = (str) => str
      .replace(/{villain}/gi, villainName)
      .replace(/{cash}/gi, Math.round((GameState.cash||0)/100))
      .replace(/{district}/gi, DISTRICTS[GameState.plannedOperation?.district]?.name || 'the city')
      .replace(/{week}/gi, GameState.week);

    GameState.gazetteHistory = GameState.gazetteHistory || [];
    GameState.gazetteHistory.push({
      week: GameState.week,
      headline: fill(entry.headline),
      story: fill(entry.story),
      tag: entry.tag || 'LATEST',
    });
    // Cap at 20 entries
    if (GameState.gazetteHistory.length > 20) GameState.gazetteHistory.shift();
  },

  _generateGazetteEntry() {
    const templates = typeof GAZETTE_TEMPLATES !== 'undefined' ? GAZETTE_TEMPLATES : {};
    const v = GameState.villain;
    const villainName = v?.name || 'The Villain';
    const not = GameState.notoriety || 0;
    const fill = (str) => str
      .replace(/{villain}/gi, villainName)
      .replace(/{cash}/gi, Math.round((GameState.cash||0)/100))
      .replace(/{district}/gi, DISTRICTS[GameState.plannedOperation?.district]?.name || 'Financial District');

    let pool = [];

    // Notoriety milestones
    if (not >= 75 && !GameState.flags.gazette_not75) { GameState.flags.gazette_not75=true; pool = templates.notoriety_75||[]; }
    else if (not >= 50 && !GameState.flags.gazette_not50) { GameState.flags.gazette_not50=true; pool = templates.notoriety_50||[]; }
    else if (not >= 25 && !GameState.flags.gazette_not25) { GameState.flags.gazette_not25=true; pool = templates.notoriety_25||[]; }

    // Recent op result
    const lastOp = (GameState.operationHistory||[]).slice(-1)[0];
    if (!pool.length && lastOp) {
      pool = lastOp.success ? (templates.heist_success||[]) : (templates.heist_fail||[]);
    }

    if (!pool.length && Math.random() < 0.3) pool = templates.low_heat_week||[];
    if (!pool.length) return;

    const tmpl = pool[Math.floor(Math.random()*pool.length)];
    this._addGazetteEntry({ headline: fill(tmpl.headline), story: fill(tmpl.story) });
  },

  // ── CITY MEMORY ───────────────────────────────────────────

  _updateCityMemory(districtId, opResult) {
    if (!districtId) return;
    GameState.cityMemory = GameState.cityMemory || {};
    if (!GameState.cityMemory[districtId]) {
      GameState.cityMemory[districtId] = { opsCount:0, successes:0, reputation:'Unknown' };
    }
    const mem = GameState.cityMemory[districtId];
    mem.opsCount++;
    if (opResult?.success) mem.successes++;
    mem.lastWeek = GameState.week;

    // Update reputation
    const successRate = mem.successes / mem.opsCount;
    if (mem.opsCount >= 5 && successRate >= 0.8) mem.reputation = 'Feared';
    else if (mem.opsCount >= 3 && successRate >= 0.6) mem.reputation = 'Known';
    else if (mem.opsCount >= 2) mem.reputation = 'Noticed';
    else mem.reputation = 'Unknown';
  },

  getDistrictNarrative(districtId) {
    const mem = GameState.cityMemory?.[districtId];
    const d   = DISTRICTS[districtId];
    if (!mem || mem.opsCount === 0) return null;

    const rep = mem.reputation;
    const narratives = {
      Feared:   `Your name is known here. The guards leave gaps they don\'t notice. The civilians look away when you pass.`,
      Known:    `The ${d?.name||districtId} remembers you. Three operations have left their mark on how people move here.`,
      Noticed:  `Someone in the ${d?.name||districtId} is paying attention. Two incidents, and patterns form.`,
    };
    return narratives[rep] || null;
  },

  // ── HENCHMAN STORY MOMENTS ────────────────────────────────

  _checkHenchmanMoments() {
    if (typeof HENCHMAN_STORY_MOMENTS === 'undefined') return [];
    const cards = [];

    GameState.henchmen.forEach(id => {
      const moments = HENCHMAN_STORY_MOMENTS[id];
      if (!moments) return;
      const state   = GameState.henchmanState[id] || {};
      const doneMoments = GameState.henchmanMoments[id] || {};

      moments.forEach(moment => {
        if (doneMoments[moment.id]) return;

        const t = moment.trigger;
        let triggered = false;
        if (t.type === 'week_range') triggered = GameState.week >= t.min && GameState.week <= t.max;
        else if (t.type === 'after_combat') triggered = GameState.flags[`combat_damage_taken_week_${GameState.week-1}`];

        if (!triggered) return;
        if (moment.condition && !moment.condition(state)) return;

        // Trigger this moment
        moment.cards.forEach(card => cards.push({ ...card, isStory:true, isMoment:true, henchmanId:id }));
        GameState.henchmanMoments[id] = { ...doneMoments, [moment.id]: true };
      });
    });

    return cards;
  },

  _getStory() {
    const id = GameState.villain?.story;
    if (id === 'permafrost') return STORY_PERMAFROST;
    if (id === 'mayhem')     return STORY_MAYHEM;
    if (id === 'gizmatic')   return STORY_GIZMATIC;
    if (id === 'pulsewave')  return STORY_PULSEWAVE;
    if (id === 'silhouette') return STORY_SILHOUETTE;
    return null;
  },

  // ── WEEKLY EVENTS ─────────────────────────────────────────
  _generateWeeklyEvents() {
    const cityEvents = [
      { type:'opportunity', title:'Police Strike', desc:'Officers working to rule. Operations generate 30% less heat.', effect:{ heatMod:0.7 } },
      { type:'opportunity', title:'Security Conference', desc:'Senior law enforcement away. Lighter patrols everywhere.', effect:{ heatMod:0.8 } },
      { type:'opportunity', title:'Bank Holiday', desc:'Reduced security across financial institutions.', effect:{ districtBonus:'financial' } },
      { type:'opportunity', title:'City Council Chaos', desc:'Political infighting downtown. Government district unmonitored.', effect:{ districtBonus:'government' } },
      { type:'opportunity', title:'Dock Workers Strike', desc:'Harbour security is skeletal. Smuggling operations wide open.', effect:{ districtBonus:'harbour' } },
      { type:'opportunity', title:'Power Outage', desc:'Rolling blackouts in industrial zone. Security cameras offline.', effect:{ districtBonus:'industrial' } },
      { type:'opportunity', title:'Festival Week', desc:'City-wide celebrations. Everyone distracted. Heat decays 50% faster.', effect:{ heatDecayMod:1.5 } },
      { type:'opportunity', title:'New Commissioner', desc:'Force in transition. All operations 20% less heat.', effect:{ heatMod:0.8 } },
      { type:'opportunity', title:'University Open Day', desc:'Campus flooded with visitors. Excellent cover for research ops.', effect:{ districtBonus:'university' } },
      { type:'opportunity', title:'Informant Tip', desc:'A contact passed something useful. Operation rewards +20% this week.', effect:{ incomeMod:1.2 } },
      { type:'opportunity', title:'Rival Gang Arrested', desc:'Competition removed. Operations face 15% less resistance.', effect:{ heatMod:0.85 } },
      { type:'threat', title:'Police Crackdown', desc:'Extra patrols following recent incidents. Heat decays 50% slower.', effect:{ heatDecayMod:0.5 } },
      { type:'threat', title:'Federal Task Force', desc:'Federal agents in the city. Operations risk federal heat spikes.', effect:{ federalHeatRisk:true } },
      { type:'threat', title:'Neighbourhood Watch', desc:'Civilian surveillance active. Stealth ops harder in old quarter.', effect:{ districtPenalty:'oldquarter' } },
      { type:'threat', title:'Security Upgrade', desc:'Financial district hardened. Ops there take +20% heat.', effect:{ districtPenalty:'financial' } },
      { type:'threat', title:'Press Attention', desc:'Journalists watching. Spectacle ops — double notoriety and double heat.', effect:{ spectacleMod:2.0 } },
      { type:'threat', title:'City on Alert', desc:'Mayor declared state of alert. All operations +30% heat.', effect:{ heatMod:1.3 } },
      { type:'threat', title:'Informant Burned', desc:'A contact compromised. Cunning ops -10% success this week.', effect:{ approachPenalty:'cunning' } },
      { type:'threat', title:'Military Exercise', desc:'Armed forces in industrial zone. Brute ops face extra resistance.', effect:{ districtPenalty:'industrial' } },
      { type:'neutral', title:'Chronicle Crime Series', desc:'Newspaper running crime coverage. Notoriety gains +15%.', effect:{ notorietyMod:1.15 } },
      { type:'neutral', title:'Celebrity Scandal', desc:'City distracted by gossip. Heat decay accelerated.', effect:{ heatDecayMod:1.3 } },
      { type:'neutral', title:'Tech Conference', desc:'Security experts in town. Cunning ops +10% success.', effect:{ approachBonus:'cunning' } },
    ];

    const numEvents = (GameState.heat.local > 50 || GameState.notoriety > 40) ? 2 : 1;
    const chance    = GameState.notoriety > 60 ? 0.9 : GameState.notoriety > 30 ? 0.65 : 0.45;

    if (Math.random() < chance) {
      const shuffled = [...cityEvents].sort(() => Math.random() - 0.5);
      shuffled.slice(0, numEvents).forEach(e => GameState.weeklyEvents.push(e));
    }

    // Hero-specific events
    Object.values(HEROES).forEach(hero => {
      const state = GameState.heroStates[hero.id];
      if (state?.active && state.state === 'investigating') {
        GameState.weeklyEvents.push({
          type: 'threat',
          title: `${hero.name} Closes In`,
          desc: `${hero.name} is investigating operations in ${DISTRICTS[state.district]?.name || 'the city'}. Expect interception.`,
          heroId: hero.id,
          effect: { heroSurge: hero.id },
        });
      }
    });

    // Repeat op penalty
    const hist = GameState.operationHistory;
    if (hist.length >= 2 && hist[hist.length-1].opId === hist[hist.length-2].opId) {
      GameState.weeklyEvents.push({
        type: 'threat',
        title: 'Pattern Detected',
        desc: 'Running the same operation twice has raised suspicions. Heat elevated.',
        effect: { districtHeat: hist[hist.length-1].district },
      });
      GameState.heat.local = Math.min(100, GameState.heat.local + 10);
    }

    // Notoriety milestones
    [25, 50, 75, 90].forEach(m => {
      if (GameState.notoriety >= m && !GameState.flags[`milestone_${m}`]) {
        GameState.flags[`milestone_${m}`] = true;
        GameState.weeklyEvents.push({
          type: 'threat',
          title: `Notoriety ${m}`,
          desc: m === 25 ? 'Your name is on police briefings.'
              : m === 50 ? 'Federal intelligence has opened a file on you.'
              : m === 75 ? 'You are the most wanted person in Goldenharbour.'
              : 'Interpol has been notified. The city is yours.',
          milestone: m,
        });
      }
    });
  },

  // ── PLAN OPERATION ────────────────────────────────────────
  planOperation(opId, approach, henchmen) {
    const op = OPERATIONS.find(o => o.id === opId);
    if (!op) return false;

    // Check requirements
    if (op.reqNotoriety > GameState.notoriety) return false;
    if (op.reqRooms?.some(r => !GameState.hasRoom(r))) return false;

    GameState.plannedOperation = { opId, approach, henchmen };
    return true;
  },

  // ── TRAINING SYSTEM ───────────────────────────────────────

  startTraining(henchmanId, path) {
    const h     = HENCHMEN[henchmanId];
    const state = GameState.henchmanState[henchmanId];
    if (!h || !state) return false;
    if (state.training) return false; // already training

    const paths  = TRAINING_PATHS[henchmanId];
    if (!paths?.[path]) return false;

    const pathData = paths[path];
    const currentLevel = state.trainingLevels?.[path] || 0;
    if (currentLevel >= pathData.levels.length) return false;

    const levelData = pathData.levels[currentLevel];
    if ((GameState.research || 0) < levelData.cost) return false;

    GameState.research -= levelData.cost;
    state.training = {
      path,
      level: currentLevel + 1,
      weeksLeft: levelData.weeks,
      totalWeeks: levelData.weeks,
    };
    state.status = 'training';
    SaveSystem.save();
    return true;
  },

  _processTraining() {
    GameState.henchmen.forEach(id => {
      const state = GameState.henchmanState[id];
      if (!state?.training) return;

      state.training.weeksLeft--;

      if (state.training.weeksLeft <= 0) {
        // Training complete — apply effect
        const paths = TRAINING_PATHS[id];
        const path  = paths?.[state.training.path];
        const level = path?.levels[state.training.level - 1];

        if (!state.trainingLevels) state.trainingLevels = {};
        state.trainingLevels[state.training.path] = state.training.level;

        // Apply stat effects
        if (level?.effect) {
          const fx = level.effect;
          if (fx.power)      state.powerBonus      = (state.powerBonus||0) + fx.power;
          if (fx.speed)      state.speedBonus      = (state.speedBonus||0) + fx.speed;
          if (fx.cunning)    state.cunningBonus    = (state.cunningBonus||0) + fx.cunning;
          if (fx.resilience) state.resilienceBonus = (state.resilienceBonus||0) + fx.resilience;
          if (fx.hpBonus)    state.hpBonus         = (state.hpBonus||0) + fx.hpBonus;
          if (fx.dodgeBonus) state.dodgeBonus      = (state.dodgeBonus||0) + fx.dodgeBonus;
          if (fx.specialisation) state.specialisation = fx.specialisation;
        }

        // Morale boost from completing training
        state.morale = Math.min(100, (state.morale||100) + 10);
        state.loyalty = Math.min(100, (state.loyalty||50) + 5);
        state.status = 'available';

        // Push notification
        const hData = HENCHMEN[id];
        GameState.pendingResultCards = GameState.pendingResultCards || [];
        GameState.pendingResultCards.push({
          type: 'training_complete',
          title: `${hData?.name} — Training Complete`,
          text: `${hData?.name} has completed ${path?.name} training level ${state.training.level}. ${level?.desc}.`,
          henchmanId: id,
        });

        state.training = null;
      }
    });
  },

  getTrainingStatus(henchmanId) {
    const state = GameState.henchmanState[henchmanId];
    if (!state?.training) return null;
    return state.training;
  },

  getTrainingPaths(henchmanId) {
    const paths  = TRAINING_PATHS[henchmanId] || {};
    const state  = GameState.henchmanState[henchmanId] || {};
    return Object.entries(paths).map(([key, path]) => ({
      key,
      ...path,
      currentLevel: state.trainingLevels?.[key] || 0,
      maxLevel: path.levels.length,
      isMaxed: (state.trainingLevels?.[key] || 0) >= path.levels.length,
    }));
  },

  // ── WEEKLY MESSAGES ───────────────────────────────────────

  _generateHenchmanMessages() {
    GameState.henchmen.forEach(id => {
      const h     = HENCHMEN[id];
      const state = GameState.henchmanState[id];
      if (!h || !state) return;
      if (Math.random() > 0.45) return; // 45% chance each week

      const msgPool = HENCHMAN_MESSAGES[id];
      if (!msgPool) return;
      const personality = h.personality || 'loyal';
      const msgs = msgPool[personality] || Object.values(msgPool)[0] || [];

      // Find first matching condition
      const stateCtx = {
        morale:       state.morale || 100,
        loyalty:      state.loyalty || 50,
        weeksBenched: state.weeksBenched || 0,
        opsCount:     state.opsCount || 0,
        form:         state.form || [],
      };

      const msg = msgs.find(m => m.condition(stateCtx));
      if (!msg) return;

      // Check we haven't sent same message recently
      const recent = (GameState.pendingMessages || []).find(m => m.henchmanId === id);
      if (recent) return;

      GameState.pendingMessages = GameState.pendingMessages || [];
      GameState.pendingMessages.push({
        henchmanId: id,
        text: msg.text,
        week: GameState.week,
        read: false,
        responses: this._getMessageResponses(id, h, stateCtx),
      });
    });
  },

  _getMessageResponses(id, h, stateCtx) {
    const morale  = stateCtx.morale;
    const loyalty = stateCtx.loyalty;
    const benched = stateCtx.weeksBenched;

    const responses = [];

    if (morale < 50) {
      responses.push({ text: '"You\'re a valued part of this operation."', moraleEffect: +15, loyaltyEffect: +5 });
      responses.push({ text: '"Results matter more than feelings."', moraleEffect: -5, loyaltyEffect: -5 });
    }
    if (benched >= 2) {
      responses.push({ text: '"I\'ll have something for you next week."', moraleEffect: +10, loyaltyEffect: +8 });
      responses.push({ text: '"When I need you, I\'ll call you."', moraleEffect: -8, loyaltyEffect: -3 });
    }
    if (loyalty >= 70) {
      responses.push({ text: '"Your loyalty hasn\'t gone unnoticed."', moraleEffect: +8, loyaltyEffect: +10, cashEffect: 0 });
    }
    if (loyalty < 40) {
      responses.push({ text: '"Let\'s talk terms."', moraleEffect: +5, loyaltyEffect: +15, cashEffect: -500 });
      responses.push({ text: '"Terms are non-negotiable."', moraleEffect: -10, loyaltyEffect: -10 });
    }

    // Always have a dismiss option
    if (!responses.length) {
      responses.push({ text: '"Noted."', moraleEffect: 0, loyaltyEffect: 0 });
      responses.push({ text: '"Keep up the good work."', moraleEffect: +5, loyaltyEffect: +3 });
    }

    return responses;
  },

  respondToMessage(messageIdx, responseIdx) {
    const msg = (GameState.pendingMessages || [])[messageIdx];
    if (!msg || !msg.responses?.[responseIdx]) return false;

    const resp  = msg.responses[responseIdx];
    const state = GameState.henchmanState[msg.henchmanId];

    if (state) {
      if (resp.moraleEffect)  state.morale  = Math.min(100, Math.max(0, (state.morale||100) + resp.moraleEffect));
      if (resp.loyaltyEffect) state.loyalty = Math.min(100, Math.max(0, (state.loyalty||50) + resp.loyaltyEffect));
    }
    if (resp.cashEffect) GameState.cash = Math.max(0, GameState.cash + resp.cashEffect);

    msg.read = true;
    msg.playerResponse = resp.text;
    SaveSystem.save();
    return true;
  },

  // ── PERSONAL EVENTS ───────────────────────────────────────

  _generatePersonalEvents() {
    GameState.henchmen.forEach(id => {
      if (Math.random() > 0.2) return; // 20% per henchman per week

      const events = HENCHMAN_PERSONAL_EVENTS[id];
      if (!events?.length) return;

      const total  = events.reduce((t, e) => t + e.weight, 0);
      let   roll   = Math.random() * total;
      const event  = events.find(e => { roll -= e.weight; return roll <= 0; }) || events[0];
      const h      = HENCHMEN[id];
      const state  = GameState.henchmanState[id];
      if (!state) return;

      const text = event.text.replace('{name}', h?.name || id);

      // Apply effects
      if (event.morale)     state.morale  = Math.min(100, Math.max(0, (state.morale||100) + event.morale));
      if (event.loyalty)    state.loyalty = Math.min(100, Math.max(0, (state.loyalty||50) + event.loyalty));
      if (event.cash)       GameState.cash = Math.max(0, GameState.cash + event.cash);
      if (event.research)   GameState.research = (GameState.research||0) + event.research;
      if (event.heat)       GameState.heat.local = Math.min(100, GameState.heat.local + event.heat);
      if (event.intelBonus) {
        // Give intel progress on a random active hero
        const activeHero = Object.keys(GameState.heroIntel || {}).find(hid => GameState.heroStates[hid]?.active);
        if (activeHero && GameState.heroIntel[activeHero]) {
          GameState.heroIntel[activeHero].totalProgress = (GameState.heroIntel[activeHero].totalProgress || 0) + event.intelBonus;
        }
      }

      // Add to weekly events feed
      GameState.weeklyEvents.push({
        type: 'neutral',
        title: h?.name || id,
        desc: text,
        henchmanId: id,
        isPersonal: true,
      });
    });
  },

  // ── RELATIONSHIPS ─────────────────────────────────────────

  _updateRelationships(assignedHenchmen) {
    // Track shared ops between henchmen
    for (let i = 0; i < assignedHenchmen.length; i++) {
      for (let j = i + 1; j < assignedHenchmen.length; j++) {
        const a   = assignedHenchmen[i];
        const b   = assignedHenchmen[j];
        const key = [a, b].sort().join('+');

        if (!GameState.relationships[key]) {
          GameState.relationships[key] = { bond: 0, sharedOps: 0, type: null };
        }

        const rel = GameState.relationships[key];
        rel.sharedOps++;

        // Check chemistry
        const chemKey1 = `${a}+${b}`, chemKey2 = `${b}+${a}`;
        const chem = CHEMISTRY[chemKey1] || CHEMISTRY[chemKey2];

        if (chem) {
          if (chem.bonus > 0) {
            rel.bond = Math.min(100, rel.bond + 5);
            if (rel.sharedOps >= 5 && rel.bond >= 50 && !rel.type) {
              rel.type = 'bond';
            }
          } else {
            rel.bond = Math.max(-100, rel.bond - 3);
            if (rel.bond <= -30 && !rel.type) {
              rel.type = 'rivalry';
            }
          }
        } else {
          rel.bond = Math.min(100, rel.bond + 1);
        }
      }
    }
  },

  getRelationship(id1, id2) {
    const key = [id1, id2].sort().join('+');
    return GameState.relationships[key] || null;
  },
  _updateDistrictData(opId, districtId, success) {
    if (!GameState.districtData[districtId]) {
      GameState.districtData[districtId] = { opsRun:0, securityMod:0, lastOpWeek:0 };
    }
    const d = GameState.districtData[districtId];
    d.opsRun++;
    d.lastOpWeek = GameState.week;

    if (success) {
      // Each successful op raises district security by 3-8 points
      d.securityMod = Math.min(50, d.securityMod + Math.floor(Math.random() * 6) + 3);
    } else {
      // Failed ops raise it slightly less
      d.securityMod = Math.min(50, d.securityMod + 2);
    }
  },

  _decayDistrictSecurity() {
    Object.values(GameState.districtData).forEach(d => {
      if (d.securityMod > 0) {
        // Decay by 2 per week — takes ~25 weeks to fully cool down
        d.securityMod = Math.max(0, d.securityMod - 2);
      }
    });
  },

  getDistrictSecurityMod(districtId) {
    return GameState.districtData[districtId]?.securityMod || 0;
  },

  // Cost in progress points to reach each tier (100 = 1 tier)
  INTEL_TIER_COSTS: [0, 100, 250, 500, 900, 1500],

  // Weekly progress per investment level
  INTEL_WEEKLY_PROGRESS: {
    500:   8,
    1000: 18,
    2000: 35,
    5000: 80,
  },

  _initHeroIntel() {
    GameState.heroIntel = {};
    Object.keys(HEROES).forEach(id => {
      GameState.heroIntel[id] = {
        tier:              0,
        totalProgress:     0,
        investing:         false,
        weeklyInvestment:  0,
        assignedHenchman:  null,
      };
    });
  },

  getHeroIntelTier(heroId) {
    return GameState.heroIntel[heroId]?.tier || 0;
  },

  startInvestment(heroId, weeklyAmount) {
    const intel = GameState.heroIntel[heroId];
    if (!intel) return false;
    if (intel.tier >= 5) return false;
    intel.investing = true;
    intel.weeklyInvestment = weeklyAmount;
    SaveSystem.save();
    return true;
  },

  stopInvestment(heroId) {
    const intel = GameState.heroIntel[heroId];
    if (!intel) return;
    intel.investing = false;
    intel.weeklyInvestment = 0;
    intel.assignedHenchman = null;
    SaveSystem.save();
  },

  assignHenchmanToIntel(heroId, henchmanId) {
    const intel = GameState.heroIntel[heroId];
    if (!intel) return false;
    // Remove from any other assignment
    Object.values(GameState.heroIntel).forEach(i => {
      if (i.assignedHenchman === henchmanId) i.assignedHenchman = null;
    });
    intel.assignedHenchman = henchmanId;
    intel.investing = true;
    SaveSystem.save();
    return true;
  },

  _processHeroIntel() {
    Object.entries(GameState.heroIntel).forEach(([heroId, intel]) => {
      if (intel.tier >= 5) return;
      if (!intel.investing) return;

      // Calculate weekly progress
      let progress = 0;

      // Cash investment
      if (intel.weeklyInvestment > 0) {
        const available = [500, 1000, 2000, 5000].filter(v => v <= intel.weeklyInvestment).pop() || 0;
        progress += this.INTEL_WEEKLY_PROGRESS[available] || 0;
        GameState.cash = Math.max(0, GameState.cash - intel.weeklyInvestment);
      }

      // Henchman bonus
      if (intel.assignedHenchman && GameState.henchmen.includes(intel.assignedHenchman)) {
        const h = HENCHMEN[intel.assignedHenchman];
        const cunBonus = h ? Math.round(h.stats.cunning * 3) : 0;
        progress += cunBonus;
      }

      // Surveillance hub bonus
      const survLevel = GameState.lairRooms['surveillance_hub'] || 0;
      if (survLevel >= 1) progress = Math.round(progress * 1.3);
      if (survLevel >= 2) progress = Math.round(progress * 1.5);
      if (survLevel >= 3) progress = Math.round(progress * 2.0);

      // Comms room bonus for tier 3+
      if (intel.tier >= 2 && (GameState.lairRooms['communications_room'] || 0) >= 1) {
        progress = Math.round(progress * 1.25);
      }

      // Shadow archive bonus for tier 4+
      if (intel.tier >= 3 && (GameState.lairRooms['shadow_archive'] || 0) >= 1) {
        progress = Math.round(progress * 1.3);
      }

      intel.totalProgress += progress;

      // Check tier advance
      const nextTierCost = this.INTEL_TIER_COSTS[intel.tier + 1];
      if (intel.totalProgress >= nextTierCost) {
        intel.tier++;
        intel.investing = false;
        intel.weeklyInvestment = 0;

        // Push unlock notification
        const hero = HEROES[heroId];
        const tierData = hero?.intel?.[`tier${intel.tier}`];
        GameState.pendingResultCards = GameState.pendingResultCards || [];
        GameState.pendingResultCards.push({
          type: 'intel_unlock',
          title: `Intel: ${hero?.name}`,
          text: `New intelligence tier unlocked: ${tierData?.label || `Tier ${intel.tier}`}. Check the Intelligence screen.`,
          heroId,
          heroColor: hero?.colorHex || '#27a7d4',
          tierLabel: tierData?.label,
        });
      }
    });
  },

  // Auto-unlock tier 1 on encounter, tier 2 on defeat
  autoUnlockIntel(heroId, fromDefeat) {
    const intel = GameState.heroIntel[heroId];
    if (!intel) return;

    if (intel.tier === 0) {
      intel.tier = 1;
      intel.totalProgress = this.INTEL_TIER_COSTS[1];
    }
    if (fromDefeat && intel.tier < 2) {
      intel.tier = 2;
      intel.totalProgress = this.INTEL_TIER_COSTS[2];
    }
  },

  // Auto-unlock tier 1 on all heroes when surveillance hub built
  autoUnlockSurveillance() {
    Object.keys(HEROES).forEach(id => {
      const intel = GameState.heroIntel[id];
      if (intel && intel.tier === 0) intel.tier = 1;
    });
  },

  // Exploit a hero (delay activation) — costs cash
  exploitHero(heroId) {
    const intel   = GameState.heroIntel[heroId];
    const hero    = HEROES[heroId];
    const state   = GameState.heroStates[heroId];
    if (!intel || intel.tier < 5 || !state) return false;

    const cost = { sentinel:8000, righteous:0, blur:12000, magistrate:0, apex:0 }[heroId] || 10000;
    if (GameState.cash < cost) return false;

    GameState.cash -= cost;
    state.active = false;
    state.reactivateWeek = GameState.week + 3;
    SaveSystem.save();
    return true;
  },

  // Progress needed to next tier (for display)
  intelProgressToNext(heroId) {
    const intel = GameState.heroIntel[heroId];
    if (!intel || intel.tier >= 5) return { current:0, needed:0, pct:100 };
    const tierStart = this.INTEL_TIER_COSTS[intel.tier];
    const tierEnd   = this.INTEL_TIER_COSTS[intel.tier + 1];
    const current   = intel.totalProgress - tierStart;
    const needed    = tierEnd - tierStart;
    return { current, needed, pct: Math.min(100, Math.round(current / needed * 100)) };
  },
  deployHenchman(henchmanId, districtId) {
    if (!GameState.henchmen.includes(henchmanId)) return false;
    if (!DISTRICTS[districtId]) return false;
    if (!HENCHMEN[henchmanId]) return false;

    // Remove from any current deployment
    Object.keys(GameState.deployments).forEach(d => {
      if (GameState.deployments[d] === henchmanId) delete GameState.deployments[d];
    });

    GameState.deployments[districtId] = henchmanId;
    return true;
  },

  recallHenchman(henchmanId) {
    Object.keys(GameState.deployments).forEach(d => {
      if (GameState.deployments[d] === henchmanId) delete GameState.deployments[d];
    });
  },

  // ── HIRE HENCHMAN ─────────────────────────────────────────
  hireHenchman(henchmanId) {
    const h = HENCHMEN[henchmanId];
    if (!h) return false;
    if (GameState.henchmen.includes(henchmanId)) return false;
    if (GameState.henchmen.length >= 8) return false;
    if (h.reqNotoriety && GameState.notoriety < h.reqNotoriety) return false;

    // Specialist henchmen are free — already unlocked by op
    const cost = h.specialist ? 0 : h.hiringCost;
    if (GameState.cash < cost) return false;

    GameState.cash -= cost;
    GameState.henchmen.push(henchmanId);
    GameState.henchmanState[henchmanId] = {
      morale:   100,
      loyalty:  h.loyaltyStart || 50,
      form:     [],
      status:   'available',
      opsCount: 0,
      joined:   GameState.week,
    };
    // Remove from recruitment pool
    GameState.recruitmentPool = GameState.recruitmentPool.filter(id => id !== henchmanId);
    SaveSystem.save();
    return true;
  },

  // ── DISMISS HENCHMAN ──────────────────────────────────────
  dismissHenchman(henchmanId) {
    const h     = HENCHMEN[henchmanId];
    const state = GameState.henchmanState[henchmanId];
    if (!h || !state) return false;

    // Loyal henchmen cost severance; resentful leave free
    const loyalty  = state.loyalty || 50;
    const severance = loyalty >= 60 ? Math.round(h.weeklyCost * 4) : 0;
    if (GameState.cash < severance) return false;

    GameState.cash -= severance;
    GameState.henchmen = GameState.henchmen.filter(id => id !== henchmanId);
    this.recallHenchman(henchmanId);
    delete GameState.henchmanState[henchmanId];
    SaveSystem.save();
    return { severance };
  },

  // ── WEEKLY HENCHMAN UPDATE ────────────────────────────────
  _updateHenchmanStates() {
    const barracksLevel  = GameState.lairRooms['barracks']  || 0;
    const loungeLevel    = GameState.lairRooms['lounge']     || 0;
    const medLevel       = GameState.lairRooms['medical_bay']|| 0;

    GameState.henchmen.forEach(id => {
      const h     = HENCHMEN[id];
      const state = GameState.henchmanState[id];
      if (!h || !state) return;

      // Morale changes
      let moraleDelta = 0;
      if (barracksLevel >= 1) moraleDelta += 5;
      if (barracksLevel >= 2) moraleDelta += 5;
      if (barracksLevel >= 3) moraleDelta += 10;
      if (medLevel >= 2) moraleDelta += 5;

      // Benched penalty — track weeks not deployed or on op
      const deployed  = GameState.isDeployed(id);
      const onOp      = GameState.plannedOperation?.henchmen?.includes(id);
      const training  = state.status === 'training';

      if (!deployed && !onOp && !training) {
        state.weeksBenched = (state.weeksBenched || 0) + 1;
        moraleDelta -= 3;
      } else {
        state.weeksBenched = 0;
      }

      // Best district bonus
      if (deployed) {
        const dist = GameState.deployedDistrict(id);
        if (h.bestDistricts.includes(dist)) moraleDelta += 3;
      }

      state.morale = Math.min(100, Math.max(0, (state.morale || 100) + moraleDelta));

      // Loyalty changes — rises slowly with time, drops on dismissal attempts
      let loyaltyDelta = 0;
      if ((state.opsCount || 0) > 0) loyaltyDelta += 1;
      if (state.morale >= 80) loyaltyDelta += 1;
      if (state.morale <= 20) loyaltyDelta -= 2;
      state.loyalty = Math.min(100, Math.max(0, (state.loyalty || 50) + loyaltyDelta));

      // Loyalty status label
      const loy = state.loyalty;
      state.loyaltyLabel = loy >= 80 ? 'Devoted'
                         : loy >= 60 ? 'Loyal'
                         : loy >= 40 ? 'Neutral'
                         : loy >= 20 ? 'Resentful'
                         : 'Hostile';

      // Morale consequences
      if (state.morale === 0) {
        // Henchman quits
        GameState.henchmen = GameState.henchmen.filter(i => i !== id);
        this.recallHenchman(id);
        delete GameState.henchmanState[id];
        GameState.pendingResultCards = GameState.pendingResultCards || [];
        GameState.pendingResultCards.push({
          type: 'henchman_quit',
          title: `${h.name} Quits`,
          text: `${h.name} has had enough. They pack up and leave without a word. Morale at zero — you pushed them too far.`,
        });
      }
    });
  },

  // ── RECRUITMENT POOL ROTATION ─────────────────────────────
  _rotateRecruitmentPool() {
    const recruited = new Set(GameState.henchmen);

    // All non-specialist, non-recruited henchmen appear in pool
    // conditionCheck only affects whether they can be hired, not whether they appear
    const regulars = Object.values(HENCHMEN).filter(h =>
      !h.specialist && !recruited.has(h.id)
    );

    // Sort: affordable and unlocked first, then by tier, then cost
    const sorted = regulars.sort((a, b) => {
      const aOk = GameState.notoriety >= (a.reqNotoriety || 0);
      const bOk = GameState.notoriety >= (b.reqNotoriety || 0);
      if (aOk !== bOk) return aOk ? -1 : 1;
      const aAfford = GameState.cash >= a.hiringCost;
      const bAfford = GameState.cash >= b.hiringCost;
      if (aAfford !== bAfford) return aAfford ? -1 : 1;
      return a.tier - b.tier;
    });

    GameState.recruitmentPool = sorted.map(h => h.id);

    // Add unlocked specialists not yet hired
    const unlocked = new Set(GameState.specialistUnlocks || []);
    Object.values(HENCHMEN)
      .filter(h => h.specialist && unlocked.has(h.id) && !recruited.has(h.id))
      .forEach(h => {
        if (!GameState.recruitmentPool.includes(h.id)) GameState.recruitmentPool.push(h.id);
      });
  },

  // ── SPECIALIST UNLOCK (called after op success) ───────────
  _checkSpecialistUnlocks(opId) {
    Object.values(HENCHMEN).forEach(h => {
      if (h.specialist && h.unlockOp === opId) {
        if (!GameState.specialistUnlocks?.includes(h.id)) {
          GameState.specialistUnlocks = GameState.specialistUnlocks || [];
          GameState.specialistUnlocks.push(h.id);
          // Add announcement card
          GameState.pendingResultCards = GameState.pendingResultCards || [];
          GameState.pendingResultCards.push({
            type: 'specialist_unlock',
            title: 'New Recruit Available',
            text: `${h.name} — ${h.epithet} — has heard about your work. They want to talk. Check the Team screen.`,
            henchmanId: h.id,
            colorHex: h.colorHex,
          });
        }
      }
    });
  },

  // ── CHEMISTRY BONUS ───────────────────────────────────────
  getChemistryBonus(henchmanIds, approach) {
    let total = 0;
    const active = new Set(henchmanIds);
    Object.entries(CHEMISTRY).forEach(([key, chem]) => {
      const [a, b] = key.split('+');
      if (active.has(a) && active.has(b) && chem.approach === approach) {
        total += chem.bonus;
      }
    });
    return total;
  },

  // ── LAIR ──────────────────────────────────────────────────
  // ── PLACE ROOM (first build, requires adjacency) ──────────


  // ── UPGRADE ROOM (must already be placed) ─────────────────

  _checkLairTier() {
    const roomCount = Object.keys(GameState.lairRooms).length;
    if (roomCount >= 12 && GameState.lairTier < 2) GameState.lairTier = 2;
    if (roomCount >= 24 && GameState.lairTier < 3) GameState.lairTier = 3;
  },

  // ── END CONDITIONS ────────────────────────────────────────
  _checkEndConditions() {
    // Win: completed story (chapter exceeded story length = win trigger fired)
    const story = this._getStory();
    if (story && GameState.storyChapter > story.length) {
      return 'win';
    }
    // Win: doomsday chamber level 3 built
    if ((GameState.lairRooms['doomsday_chamber'] || 0) >= 3 &&
        GameState.flags.doomsday_available) {
      return 'win_doomsday';
    }
    // Bankruptcy: 3 consecutive broke weeks
    if ((GameState.flags.bankruptWeeks || 0) >= 3) {
      return 'bankrupt';
    }
    // Heat game over: federal heat maxed
    if (GameState.heat.federal >= 100) {
      return 'captured';
    }
    return null;
  },

  // Called after combat victory to complete the operation
  resolveOperationAfterCombat(opId, plan) {
    const op = OPERATIONS.find(o => o.id === opId);
    if (!op) return [];

    const cards = [];
    const villain = GameState.villain;

    let cash      = Math.round(op.rewards.cash * (plan._cashMod || 1.0));
    let notoriety = op.rewards.notoriety;
    let research  = op.rewards.research || 0;

    if (villain.passive.effects.notorietyMod) notoriety = Math.round(notoriety * villain.passive.effects.notorietyMod);
    if (villain.passive.effects.researchMod)  research  = Math.round(research  * villain.passive.effects.researchMod);

    const vaultLevel = GameState.lairRooms['vault'] || 0;
    const cashCap    = vaultLevel >= 3 ? 500000 : vaultLevel >= 2 ? 150000 : vaultLevel >= 1 ? 50000 : 25000;
    GameState.cash       = Math.min(cashCap, GameState.cash + cash);
    GameState.notoriety += notoriety;
    GameState.research  += research;
    GameState.heat.local += op.heat.local;
    GameState.heat.city  += op.heat.city;

    GameState.operationHistory.push({
      opId, week: GameState.week, success: true,
      rewards: { cash, notoriety, research }, district: op.district,
    });
    this._updateDistrictData(opId, op.district, true);
    this._checkSpecialistUnlocks(opId);

    cards.push({
      type: 'op_result', success: true,
      title: op.successCards?.[1]?.title || 'Operation Successful',
      text: op.successCards?.[1]?.text || 'Despite the opposition, the operation succeeds.',
      rewards: { cash, notoriety, research },
    });

    cards.push({
      type: 'op_aftermath', title: 'Aftermath',
      text: `Heat: ${GameState.heat.local + GameState.heat.city} · Notoriety: ${GameState.notoriety}`,
      heat: { local: GameState.heat.local, city: GameState.heat.city },
      notoriety: GameState.notoriety,
    });

    SaveSystem.save();
    return cards;
  },
  getAvailableOperations(districtId) {
    return OPERATIONS.filter(op => {
      if (districtId && op.district !== districtId) return false;
      if (op.reqNotoriety > GameState.notoriety) return false;
      if (op.reqRooms?.some(r => !GameState.hasRoom(r))) return false;
      return true;
    });
  },

  getLockedOperations(districtId) {
    return OPERATIONS.filter(op => {
      if (districtId && op.district !== districtId) return false;
      if (op.reqNotoriety <= GameState.notoriety && !op.reqRooms?.some(r => !GameState.hasRoom(r))) return false;
      return true;
    });
  },
};
