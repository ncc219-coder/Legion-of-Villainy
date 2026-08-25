// GameState.js — State only. No logic.

const GameState = {

  // ── VILLAIN ───────────────────────────────────────────────
  villain: null,         // VILLAINS[id]
  week: 1,

  // ── RESOURCES ─────────────────────────────────────────────
  cash: 0,
  notoriety: 0,
  research: 0,
  activeProjects:  [],   // [{ id, projectId, method, funding, secrecy, personnel, progress, totalWeeks, weekStarted, events[] }]
  completedProjects: [], // [projectId]
  heat: { local:0, city:0, federal:0 },

  // ── TEAM ──────────────────────────────────────────────────
  henchmen: [],          // array of henchman IDs recruited
  deployments: {},       // { districtId: henchmanId }
  lairDeployments: {},   // { roomKey: henchmanId } — henchmen defending lair rooms
  henchmanState: {},     // { henchmanId: { morale, loyalty, form[], status, training, specialisation, weeksBenched, opsCount } }
  recruitmentPool: [],   // IDs available to hire this week
  specialistUnlocks: [], // specialist IDs unlocked by completing ops
  relationships:     {}, // { 'id1+id2': { bond, sharedOps, type } }
  pendingMessages:   [], // { henchmanId, text, week, responses[] }

  // ── OPERATIONS ────────────────────────────────────────────
  plannedOperation: null, // { opId, approach, henchmen }
  operationHistory: [],   // [{ opId, week, success, rewards }]

  // ── HEROES ────────────────────────────────────────────────
  heroStates: {},        // { heroId: { active, state, district, defeatedCount } }
  heroCards:  {},        // { heroId: { collected, week, bonus } }
  heroIntel:  {},        // { heroId: { tier, investProgress, investing, weeklyInvestment, assignedHenchman } }
  districtData: {},      // { districtId: { opsRun, securityMod, lastOpWeek } }

  // ── LAIR ──────────────────────────────────────────────────
  lairTier: 1,
  lairRooms: {},
  lairPositions: {},
  lairTraps:     {},   // { 'col,row': { trapId, level } }
  lairWeapons:   {},   // { 'col,row': { weaponId, roundsSinceFired:0, usesLeft:1 } }
  lairEntrance:  null, // [col, row] — auto-set based on villain, override possible
  raidWarning:   null,
  activeLairRaid:null,
  flags: {},             // { flagName: value } — set by rooms, read by operations

  // ── STORY ─────────────────────────────────────────────────
  storyChapter:  1,
  storyChoices:  {},
  heroRelationships: {},
  gazetteHistory:  [],
  henchmanMoments: {},
  cityMemory:      {},

  // ── CITY NPCs ─────────────────────────────────────────────
  cityNpcs:        {},  // { npcId: { disposition, cultivatedWeeks, leverageFound, isRecruited, weeksSinceAction } }
  cityState:       {    // city-wide state
    publicFear:       0,
    politicalClimate: 50,
    mediaFocus:       50,
    cityStability:    80,
    electionWeek:     null,
  },
  discoveredLeverage: [],  // array of leverageIds discovered
  storyChoices: [],      // player choices made in story events

  // ── EVENTS ────────────────────────────────────────────────
  weeklyEvents: [],      // events generated this week
  pendingResultCards: [], // cards queued to show after week advances

  // ── HELPERS ───────────────────────────────────────────────
  hasRoom(id)  { return (this.lairRooms[id] || 0) >= 1; },
  roomLevel(id){ return this.lairRooms[id] || 0; },
  isDeployed(henchmanId) { return Object.values(this.deployments).includes(henchmanId) || Object.values(this.lairDeployments||{}).includes(henchmanId); },
  isLairDeployed(henchmanId) { return Object.values(this.lairDeployments||{}).includes(henchmanId); },
  lairDeployedRoom(henchmanId) { return Object.entries(this.lairDeployments||{}).find(([,h])=>h===henchmanId)?.[0]||null; },
  deployedDistrict(henchmanId) {
    return Object.entries(this.deployments).find(([d,h])=>h===henchmanId)?.[0] || null;
  },
};
