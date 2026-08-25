// SaveSystem.js — Simple localStorage save/load
// Falls back to in-memory save if localStorage is unavailable (e.g. file:// protocol)

const SaveSystem = {

  KEY: 'villain_manager_save',
  _memSave: null,  // fallback when localStorage is blocked

  _canUseStorage() {
    try {
      localStorage.setItem('_vm_test', '1');
      localStorage.removeItem('_vm_test');
      return true;
    } catch(e) {
      return false;
    }
  },

  save() {
    try {
      const data = {
        villain:            GameState.villain?.id,
        week:               GameState.week,
        cash:               GameState.cash,
        notoriety:          GameState.notoriety,
        research:           GameState.research,
        activeProjects:     GameState.activeProjects,
        completedProjects:  GameState.completedProjects,
        heat:               GameState.heat,
        henchmen:           GameState.henchmen,
        deployments:        GameState.deployments,
        lairDeployments:    GameState.lairDeployments,
        henchmanState:      GameState.henchmanState,
        recruitmentPool:    GameState.recruitmentPool,
        specialistUnlocks:  GameState.specialistUnlocks,
        relationships:      GameState.relationships,
        pendingMessages:    GameState.pendingMessages,
        plannedOperation:   GameState.plannedOperation,
        operationHistory:   GameState.operationHistory,
        heroStates:         GameState.heroStates,
        heroCards:          GameState.heroCards,
        heroIntel:          GameState.heroIntel,
        districtData:       GameState.districtData,
        lairTier:           GameState.lairTier,
        lairRooms:          GameState.lairRooms,
        lairPositions:      GameState.lairPositions,
        lairTraps:          GameState.lairTraps,
        lairWeapons:        GameState.lairWeapons,
        lairEntrance:       GameState.lairEntrance,
        raidWarning:        GameState.raidWarning,
        activeLairRaid:     GameState.activeLairRaid,
        flags:              GameState.flags,
        storyChapter:       GameState.storyChapter,
        storyChoices:       GameState.storyChoices,
        heroRelationships:  GameState.heroRelationships,
        gazetteHistory:     GameState.gazetteHistory,
        henchmanMoments:    GameState.henchmanMoments,
        cityMemory:         GameState.cityMemory,
        cityNpcs:           GameState.cityNpcs,
        cityState:          GameState.cityState,
        discoveredLeverage: GameState.discoveredLeverage,
        storyChoices:       GameState.storyChoices,
        weeklyEvents:       GameState.weeklyEvents,
      };
      const json = JSON.stringify(data);
      if (this._canUseStorage()) {
        localStorage.setItem(this.KEY, json);
      } else {
        this._memSave = json;
      }
      return true;
    } catch(e) {
      console.warn('Save failed:', e);
      return false;
    }
  },

  load() {
    try {
      const raw = this._canUseStorage()
        ? localStorage.getItem(this.KEY)
        : this._memSave;
      if (!raw) return false;
      const data = JSON.parse(raw);

      GameState.villain          = VILLAINS[data.villain] || null;
      GameState.week             = data.week || 1;
      GameState.cash             = data.cash || 0;
      GameState.notoriety        = data.notoriety || 0;
      GameState.research          = data.research || 0;
      GameState.activeProjects    = data.activeProjects || [];
      GameState.completedProjects = data.completedProjects || [];
      const savedHeat = data.heat || {};
      GameState.heat = {
        local:   savedHeat.local   || 0,
        city:    savedHeat.city    || 0,
        federal: savedHeat.federal || 0,
      };
      GameState.henchmen         = data.henchmen || [];
      GameState.deployments      = data.deployments || {};
      GameState.lairDeployments  = data.lairDeployments || {};
      GameState.henchmanState    = data.henchmanState || {};
      GameState.recruitmentPool  = data.recruitmentPool || [];
      GameState.specialistUnlocks = data.specialistUnlocks || [];
      GameState.relationships    = data.relationships || {};
      GameState.pendingMessages  = data.pendingMessages || [];

      // Backfill henchmanState for henchmen loaded from old saves
      GameState.henchmen.forEach(id => {
        if (!GameState.henchmanState[id]) {
          const h = HENCHMEN[id];
          GameState.henchmanState[id] = {
            morale: 100, loyalty: h?.loyaltyStart || 50,
            form: [], status: 'available', opsCount: 0, joined: GameState.week,
            loyaltyLabel: 'Neutral',
          };
        } else {
          // Fill any missing sub-fields
          const s = GameState.henchmanState[id];
          const h = HENCHMEN[id];
          if (s.loyalty === undefined) s.loyalty = h?.loyaltyStart || 50;
          if (!s.loyaltyLabel) s.loyaltyLabel = 'Neutral';
          if (!s.form) s.form = [];
        }
      });

      // Force pool rotation if empty (old save)
      if (GameState.recruitmentPool.length === 0) {
        GameEngine._rotateRecruitmentPool();
      }
      GameState.plannedOperation = data.plannedOperation || null;
      GameState.operationHistory = data.operationHistory || [];
      GameState.heroStates       = data.heroStates || GameEngine._initHeroes();
      GameState.heroCards        = data.heroCards || {};
      GameState.heroIntel        = data.heroIntel || {};
      GameState.districtData     = data.districtData || {};
      // Backfill heroIntel for old saves
      Object.keys(HEROES).forEach(id => {
        if (!GameState.heroIntel[id]) {
          GameState.heroIntel[id] = { tier:0, totalProgress:0, investing:false, weeklyInvestment:0, assignedHenchman:null };
        }
      });
      // Backfill districtData
      Object.keys(DISTRICTS).forEach(id => {
        if (!GameState.districtData[id]) {
          GameState.districtData[id] = { opsRun:0, securityMod:0, lastOpWeek:0 };
        }
      });
      GameState.lairTier         = data.lairTier || 1;
      GameState.lairRooms        = data.lairRooms || {};
      GameState.lairPositions    = data.lairPositions || {};
      GameState.lairTraps        = data.lairTraps || {};
      GameState.lairWeapons      = data.lairWeapons || {};
      GameState.lairEntrance     = data.lairEntrance || null;
      GameState.raidWarning      = data.raidWarning || null;
      GameState.activeLairRaid   = data.activeLairRaid || null;
      GameState.flags            = data.flags || {};
      GameState.storyChapter     = data.storyChapter || 1;
      GameState.storyChoices     = data.storyChoices || {};
      GameState.heroRelationships= data.heroRelationships || {};
      GameState.gazetteHistory   = data.gazetteHistory || [];
      GameState.henchmanMoments  = data.henchmanMoments || {};
      GameState.cityMemory       = data.cityMemory || {};
      GameState.cityNpcs         = data.cityNpcs || {};
      GameState.cityState        = data.cityState || { publicFear:0, politicalClimate:50, mediaFocus:50, cityStability:80, electionWeek:null };
      GameState.discoveredLeverage = data.discoveredLeverage || [];
      GameState.storyChoices     = data.storyChoices || [];
      GameState.weeklyEvents     = data.weeklyEvents || [];

      return true;
    } catch(e) {
      console.warn('Load failed:', e);
      return false;
    }
  },

  hasSave() {
    try {
      if (this._canUseStorage()) return !!localStorage.getItem(this.KEY);
      return !!this._memSave;
    } catch(e) {
      return false;
    }
  },

  deleteSave() {
    try {
      if (this._canUseStorage()) localStorage.removeItem(this.KEY);
      this._memSave = null;
    } catch(e) {}
  },
};
