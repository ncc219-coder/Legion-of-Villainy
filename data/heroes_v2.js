// data/heroes_v2.js — Canonical Hero dataset (Appendix A.5, Milestone E)
//
// Migrated from the legacy tier-unlock data/heroes.js (flavor/personality/
// weakness text kept — the mechanical model is new). Interest is no longer
// a single Notoriety threshold (bible 20.1's "not a difficulty curve") —
// each hero has an interestProfile of activity tags they actually care
// about, matched against mission `activityTags` (data/mission_locations.js)
// by AttentionEngine. Runtime dossier state (interest/suspicion/knowledge/
// dossierFields) lives in LegionState.city.heroDossiers, seeded lazily.

const HEROES_V2 = {
  sentinel: {
    id: 'sentinel', heroName: 'The Sentinel',
    secretIdentity: 'Marcus Chen', publicFacts: 'Peak physical condition, methodical, avoids collateral damage.',
    portrait: 'The_Sentinel.png', colorHex: '#27a7d4',
    stats: { power: 8, speed: 6, cunning: 7, resilience: 9 },
    personality: 'Methodical. Never acts without evidence. Builds cases before acting.',
    weakness: 'cunning', // Cunning-approach operations are harder for him to predict
    patrolDistricts: ['financial', 'government', 'midtown'],
    interestProfile: { financial: 0.9, tech: 0.3, crime: 0.5, underworld: 0.3, spectacle: 0.1 },
    activationThreshold: 20, // interest level at which he becomes an active recurring threat
    raidBehavior: 'shutdown_facility', // Canvas spec 13.3 hero archetype variety
  },
  righteous: {
    id: 'righteous', heroName: 'Captain Righteous',
    secretIdentity: null, publicFacts: 'High-profile, deliberately public confrontations, federal-adjacent backing.',
    portrait: 'The_Pinnacle.png', colorHex: '#ffaa00',
    stats: { power: 9, speed: 7, cunning: 5, resilience: 8 },
    personality: 'Aggressive. Responds to spectacle and notoriety more than quiet crime.',
    weakness: 'stealth',
    patrolDistricts: ['financial', 'midtown'],
    interestProfile: { financial: 0.4, tech: 0.1, crime: 0.3, underworld: 0.2, spectacle: 0.9 },
    activationThreshold: 30,
    raidBehavior: 'arrest_leader', // Canvas spec 13.3 hero archetype variety
  },
  blur: {
    id: 'blur', heroName: 'Blur',
    secretIdentity: null, publicFacts: 'Superhuman speed, unpredictable patrol pattern, street-level focus.',
    portrait: 'The_Prodigy.png', colorHex: '#44cc88',
    stats: { power: 5, speed: 10, cunning: 6, resilience: 5 },
    personality: 'Unpredictable. Covers ground fast; hard to plan around.',
    weakness: 'brute',
    patrolDistricts: ['midtown', 'harbour', 'old_quarter'],
    interestProfile: { financial: 0.1, tech: 0.2, crime: 0.6, underworld: 0.8, spectacle: 0.3 },
    activationThreshold: 40,
    raidBehavior: 'hunt_weakest', // Canvas spec 13.3 hero archetype variety
  },
  magistrate: {
    id: 'magistrate', heroName: 'The Iron Magistrate',
    secretIdentity: null, publicFacts: 'Government-linked, evidence-focused, relentless once a case opens.',
    portrait: 'The_Iron_Magistrate.png', colorHex: '#aa88ff',
    stats: { power: 7, speed: 4, cunning: 9, resilience: 7 },
    personality: 'Relentless. Can only prosecute what she can see — needs evidence, not just heat.',
    weakness: 'stealth',
    patrolDistricts: ['government', 'financial'],
    interestProfile: { financial: 0.5, tech: 0.4, crime: 0.4, underworld: 0.2, spectacle: 0.2, government: 0.9 },
    activationThreshold: 50,
    raidBehavior: 'seize_vault', // Canvas spec 13.3 hero archetype variety
  },
  apex: {
    id: 'apex', heroName: 'Apex',
    secretIdentity: null, publicFacts: "The city's benchmark hero. Engages directly, rarely subtly.",
    portrait: 'Apex.png', colorHex: '#dd4444',
    stats: { power: 10, speed: 8, cunning: 4, resilience: 10 },
    personality: 'Dominant. Has never faced an opponent who did not engage directly.',
    weakness: 'cunning',
    patrolDistricts: ['financial', 'government', 'midtown', 'harbour'],
    interestProfile: { financial: 0.3, tech: 0.3, crime: 0.5, underworld: 0.3, spectacle: 0.6, government: 0.3 },
    activationThreshold: 65,
    raidBehavior: 'arrest_leader', // Canvas spec 13.3 hero archetype variety
    convertible: false, // "has never faced an opponent who did not engage directly" — not the profile of someone who turns
  },

  // ── MILESTONE H CONTENT EXPANSION ─────────────────────────

  bulwark: {
    id: 'bulwark', heroName: 'The Bulwark',
    secretIdentity: null, publicFacts: 'A rookie, still finding his feet, but built like a wall and twice as stubborn.',
    portrait: 'Ironclad.png', colorHex: '#6688aa',
    stats: { power: 7, speed: 3, cunning: 3, resilience: 8 },
    personality: 'Earnest. Wants to matter. Underestimates how much he already does.',
    weakness: 'cunning',
    patrolDistricts: ['old_quarter', 'riverside'],
    interestProfile: { financial: 0.1, tech: 0.1, crime: 0.6, underworld: 0.4, spectacle: 0.2 },
    activationThreshold: 12,
    raidBehavior: 'arrest_leader', // Canvas spec 13.3 hero archetype variety
  },

  nightshade: {
    id: 'nightshade', heroName: 'Nightshade',
    secretIdentity: null, publicFacts: 'Occult investigator. Shows up for the strange cases nobody else will take.',
    portrait: 'Nightshade.png', colorHex: '#442266',
    stats: { power: 5, speed: 7, cunning: 8, resilience: 5 },
    personality: 'Watchful. Treats every case as a symptom of something larger.',
    weakness: 'brute',
    patrolDistricts: ['old_quarter', 'university'],
    interestProfile: { financial: 0.1, tech: 0.2, crime: 0.3, underworld: 0.5, occult: 0.9, spectacle: 0.2 },
    activationThreshold: 28,
    raidBehavior: 'shutdown_facility', // Canvas spec 13.3 hero archetype variety
  },

  psybolt: {
    id: 'psybolt', heroName: 'Psybolt',
    secretIdentity: null, publicFacts: 'Telepath. Works closely with the police on hostage and negotiation cases.',
    portrait: 'Psybolt.png', colorHex: '#22aaaa',
    stats: { power: 3, speed: 5, cunning: 9, resilience: 4 },
    personality: 'Calm under pressure. Prefers to talk a situation down before it escalates.',
    weakness: 'brute',
    patrolDistricts: ['midtown', 'government'],
    interestProfile: { financial: 0.2, tech: 0.3, crime: 0.4, underworld: 0.2, government: 0.5, spectacle: 0.1 },
    activationThreshold: 38,
    raidBehavior: 'hunt_weakest', // Canvas spec 13.3 hero archetype variety
  },

  solara: {
    id: 'solara', heroName: 'Solara',
    secretIdentity: null, publicFacts: 'Light and radiant-energy powers. A genuine celebrity as much as a hero.',
    portrait: 'Solara.png', colorHex: '#ffcc22',
    stats: { power: 7, speed: 6, cunning: 5, resilience: 6 },
    personality: 'Warm, media-savvy, enjoys being seen doing good.',
    weakness: 'stealth',
    patrolDistricts: ['midtown', 'financial'],
    interestProfile: { financial: 0.2, tech: 0.1, crime: 0.2, underworld: 0.1, spectacle: 0.9 },
    activationThreshold: 32,
    raidBehavior: 'arrest_leader', // Canvas spec 13.3 hero archetype variety
  },

  mediator: {
    id: 'mediator', heroName: 'The Mediator',
    secretIdentity: null, publicFacts: 'Government liaison hero. De-escalates where possible, authorises force when not.',
    portrait: 'The_Mediator.png', colorHex: '#8899cc',
    stats: { power: 5, speed: 4, cunning: 7, resilience: 6 },
    personality: 'Procedural. Believes the system works if someone insists on it.',
    weakness: 'stealth',
    patrolDistricts: ['government'],
    interestProfile: { financial: 0.2, tech: 0.2, crime: 0.2, underworld: 0.1, government: 0.8, spectacle: 0.1 },
    activationThreshold: 45,
    raidBehavior: 'seize_vault', // Canvas spec 13.3 hero archetype variety
  },
};
