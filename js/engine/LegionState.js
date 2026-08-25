// LegionState.js — Canonical Port Mercy campaign state (Milestone A)
//
// Deliberately separate from the legacy GameState (js/engine/GameState.js),
// which the bible (29.3) flags as mixed-generation and not a base to keep
// building on. Fields are grouped by organisation, personnel, lair,
// city/intelligence, missions, rivals and time/events, per the target
// schema described in bible Section 29.3. This starts minimal — most groups
// are filled in by later milestones (B onward) — but the shape is meant to
// hold steady rather than be reshuffled again.

const LegionState = {
  schemaVersion: SchemaVersion.CURRENT,

  // ── ORGANISATION ──────────────────────────────────────────
  // Six distinct ratings per bible Section 21 — deliberately not a single
  // "wanted level". They should not all rise together: a stealthy
  // mastermind can have high Infamy/Influence with low Notoriety; a
  // theatrical Villain can have huge Notoriety while staying poor.
  organisation: {
    cash: 0,
    notoriety: 0,   // public fame/recognisability
    infamy: 0,      // reputation inside criminal/supervillain circles — gates recruit quality
    evilness: 0,    // ruthlessness of behaviour
    heat: 0,        // immediate law-enforcement investigative pressure
    threat: 0,      // how dangerous authorities believe the Legion could become
    influence: 0,   // leverage/control over institutions and underworld networks
  },

  // ── PERSONNEL ─────────────────────────────────────────────
  personnel: {
    supervillain: null,   // { ...SUPERVILLAINS[id], status, injuries, ... }
    villains: [],          // recruited VILLAINS_ROSTER entries + live state
    henchmen: [],           // generated Henchman records (data/henchman_archetypes.js)
    promises: [],           // { id, villainId, type, description, createdAt, expiresAt, status } — bible 18.3
    conversationQueue: [],  // pending Villain-initiated events (bible 18.4)
    teamManagement: { candidates: [], relationships: {}, recruitmentHistory: [], decisions: [], actionLocks: {} },
    vehicles: [],            // owned { id, vehicleId, condition } — bible 24.3
    minionPool: {
      budgetPct: MINION_POOL_CONFIG.budgetPct.default,
      qualityTier: 'standard',
      equipmentTier: 'standard',
      headcount: MINION_POOL_CONFIG.startingHeadcount,
      morale:62, discipline:55, experience:0, casualties:0,
      roomAssignments:{}, roomPriorities:{}, training:{}, recruitmentHistory:[], shiftHistory:[], lastShift:null, lastProcessedMissionCount:0,
    },
  },

  // ── LAIR ──────────────────────────────────────────────────
  // Real Build Mode geometry — walls/doors/objects — per bible 7.2/8/Appendix
  // A.6. LairGeometry.bindTo(LegionState.lair) operates directly on this
  // object so PortMercySave's whole-state serialisation captures it as-is.
  lair: {
    propertyId: null,
    built: false,
    cols: 0, rows: 0,
    walls: {},     // "V,x,y" / "H,x,y" -> { exterior, doorType }
    objects: [],   // { id, facilityId, x, y }
    entrance: null,
    exposure: 0,   // visible activity/risk driving raid probability (Milestone C)
    captives: [],  // { id, type, refId, name, capturedAt, interrogations, failedConversions } (bible 22, Milestone G)
  },

  // ── CITY / INTELLIGENCE ───────────────────────────────────
  city: {
    heroDossiers: {},   // heroId -> { interest, suspicion, knowledgeOfLegion, ... } (Milestone E)
    strategy: null,     // CityStrategyEngine lazily fills district/opportunity state.
  },

  // ── MISSIONS ──────────────────────────────────────────────
  missions: {
    history: [],
  },

  // The Clarion is both a living campaign chronicle and a source of
  // short-lived, off-map headline operations.
  newspaper: {
    currentEdition: null, archive: [], opportunities: [], resolvedLeads: [],
    pendingFollowups: [], seenLeadIds: [], cityConditions: [], readIssueNo: 0, nextIssueNo: 1,
  },

  // ── PERSONAL CAMPAIGN / MASTER PLAN ──────────────────────
  narrative: {
    masterPlanId: null,
    chapter: 0,
    completedChapters: [],
    campaignComplete: false,
    briefingSeen: false,
    recentEvents: [],
    cityResponse: { cycleNo:0, lastProcessedMissionCount:0, pending:null, history:[], activeEffects:[] },
  },

  // Persistent management resources, policies and upgrades. Optional on old
  // saves; FacilityManager.ensure() fills any fields introduced later.
  management: {
    resources: { research:0, intel:0, materials:0 },
    policies: { commandDoctrine:'balanced', securityPosture:'standard', trainingFocus:'balanced', autoUseGear:true, autoUseMedical:true },
    gearKits:0, medicalKits:0, reservePct:0, upgrades:[], escapeDrills:0,
    trainingSessions:0, lastCyberMissionCount:-1, recentActions:[],
    operatingArrears:0, missedOperatingCycles:0, operatingHistory:[], lastOperatingSettlement:null, lastOperatingMissionCount:0,
  },

  // ── RIVALS ────────────────────────────────────────────────
  // { id, relationship: -100..100, treaties: [], grudges: [] } per faction
  // in data/rival_factions.js (bible 23, Milestone G).
  rivals: {
    factions: [],
  },

  // ── TIME / EVENTS ─────────────────────────────────────────
  time: {
    campaignStartedAt: null,
    eventLog: [],
  },

  // ── LIFECYCLE ─────────────────────────────────────────────
  startNewCampaign(supervillainId) {
    const template = SUPERVILLAINS[supervillainId];
    if (!template) throw new Error(`Unknown Supervillain: ${supervillainId}`);

    this.schemaVersion = SchemaVersion.CURRENT;
    this.organisation = { cash: template.startingCash, notoriety: 0, infamy: 0, evilness: 0, heat: 0, threat: 0, influence: 0 };
    this.personnel = {
      supervillain: { ...template, status: 'active', injuries: [] },
      villains: [],
      henchmen: [],
      promises: [],
      conversationQueue: [],
      teamManagement: { candidates: [], relationships: {}, recruitmentHistory: [], decisions: [], actionLocks: {} },
      vehicles: [],
      minionPool: {
        budgetPct: MINION_POOL_CONFIG.budgetPct.default,
        qualityTier: 'standard',
        equipmentTier: 'standard',
        headcount: MINION_POOL_CONFIG.startingHeadcount,
        morale:62, discipline:55, experience:0, casualties:0,
        roomAssignments:{}, roomPriorities:{}, training:{}, recruitmentHistory:[], shiftHistory:[], lastShift:null, lastProcessedMissionCount:0,
      },
    };
    this.lair = { propertyId: null, built: false, cols: 0, rows: 0, walls: {}, objects: [], entrance: null, exposure: 0, captives: [] };
    LairGeometry.bindTo(this.lair);
    this.city = { heroDossiers: {}, strategy:null };
    this.missions = { history: [] };
    this.newspaper = { currentEdition:null, archive:[], opportunities:[], resolvedLeads:[], pendingFollowups:[], seenLeadIds:[], cityConditions:[], readIssueNo:0, nextIssueNo:1 };
    this.narrative = { masterPlanId: supervillainId, chapter: 0, completedChapters: [], campaignComplete:false, briefingSeen: false, recentEvents: [], cityResponse:{cycleNo:0,lastProcessedMissionCount:0,pending:null,history:[],activeEffects:[]} };
    this.management = { resources:{research:0,intel:0,materials:0}, policies:{commandDoctrine:'balanced',securityPosture:'standard',trainingFocus:'balanced',autoUseGear:true,autoUseMedical:true}, gearKits:0,medicalKits:0,reservePct:0,upgrades:[],escapeDrills:0,trainingSessions:0,lastCyberMissionCount:-1,recentActions:[],operatingArrears:0,missedOperatingCycles:0,operatingHistory:[],lastOperatingSettlement:null,lastOperatingMissionCount:0 };
    this.rivals = {
      factions: Object.keys(RIVAL_FACTIONS).map(id => ({ id, relationship: 0, treaties: [], grudges: [] })),
    };
    this.time = { campaignStartedAt: Date.now(), eventLog: [] };
  },
};
