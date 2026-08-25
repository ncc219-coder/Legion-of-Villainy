// data/minion_pool.js — Minion pool configuration (Appendix A.4)
//
// Minions are generic, disposable Legion manpower funded from a budget
// percentage rather than recruited individually (Section 4.3). Individual
// mission Minions are ephemeral entities generated from this organisational
// state, not persistent records. This is new content — the legacy prototype
// had no equivalent concept (its "henchmen" were all persistent named
// recruits, now migrated to VILLAINS_ROSTER).

const MINION_POOL_CONFIG = {
  // Percentage of stolen/mission proceeds diverted to funding disposable
  // manpower instead of being kept as net profit.
  budgetPct: { min: 0, max: 50, default: 15 },

  qualityTiers: {
    scraped_together: { label: 'Scraped Together', costModifier: 0.6, effectivenessModifier: 0.5 },
    standard:          { label: 'Standard',          costModifier: 1.0, effectivenessModifier: 1.0 },
    professional:      { label: 'Professional',       costModifier: 1.8, effectivenessModifier: 1.6 },
  },

  equipmentTiers: {
    improvised: { label: 'Improvised', costModifier: 0.5 },
    standard:   { label: 'Standard Gear', costModifier: 1.0 },
    tactical:   { label: 'Tactical Loadout', costModifier: 2.0 },
  },

  availableArchetypes: ['thug', 'guard', 'lookout', 'driver', 'technician'],

  // Losing Minions has strategic but not personal cost — no rescue arcs,
  // no names remembered. This modifier feeds into how harshly Minion losses
  // affect ongoing capacity vs. a Henchman/Villain capture or injury.
  missionLossModifier: 1.0,

  recruitmentCostModifier: 1.0,

  startingHeadcount: 6,
  baseCapacity: 6,
  barracksCapacity: 8,

  trainingTracks: {
    operations:{id:'operations',label:'Operations',description:'Command, intelligence and diplomatic administration.',roomBonus:.08,cost:{cash:450,intel:2}},
    technical:{id:'technical',label:'Technical',description:'Research, cyber systems, workshops and specialist equipment.',roomBonus:.1,cost:{cash:550,materials:4}},
    security:{id:'security',label:'Security',description:'Vault duty, containment and coordinated lair defence.',roomBonus:.1,cost:{cash:500,materials:3}},
    logistics:{id:'logistics',label:'Logistics',description:'Vehicles, stores, escape routes and field extraction.',roomBonus:.08,cost:{cash:400,materials:3}},
    medical:{id:'medical',label:'Medical',description:'Treatment, recovery and casualty management.',roomBonus:.1,cost:{cash:500,research:2}},
    personnel:{id:'personnel',label:'Personnel',description:'Training, discipline, recruitment and barracks organisation.',roomBonus:.08,cost:{cash:350}},
  },

  recruitmentRoutes: {
    street_drive:{id:'street_drive',label:'Street Recruitment Drive',kicker:'FAST · UNTIDY',description:'Promise cash, protection and a uniform to local crews. Numerous recruits, modest standards and visible activity.',count:3,cost:{cash:650},heat:3,morale:-2,requires:{barracks:true}},
    underworld_contract:{id:'underworld_contract',label:'Underworld Contract',kicker:'RELIABLE · EXPENSIVE',description:'Buy out a trained crew through established criminal contacts.',count:4,cost:{cash:1400,intel:2},heat:1,morale:2,experience:5,requires:{barracks:true,infamy:8}},
    prison_intake:{id:'prison_intake',label:'Prison Intake Network',kicker:'HARDENED · RISKY',description:'Recruit recent escapees and released offenders. They arrive experienced, but authorities notice the pattern.',count:5,cost:{cash:1000,intel:5},heat:7,morale:-4,experience:9,requires:{barracks:true,successes:3}},
    elite_cell:{id:'elite_cell',label:'Elite Specialist Cell',kicker:'SMALL · PROFESSIONAL',description:'Hire two highly trained operators and improve every departmental training track.',count:2,cost:{cash:2200,intel:6},heat:2,morale:4,experience:12,trainingAll:1,requires:{barracks:true,infamy:18,successes:5}},
  },
};
