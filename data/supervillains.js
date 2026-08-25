// data/supervillains.js — Canonical Supervillain leader archetypes (Appendix A.1)
//
// A Supervillain is the player's own character: founder and leader of the
// organisation. Power is not the same as rank (bible 4.1) — these are
// defined by ambition, leadership style and strategic identity, not just
// combat stats. Migrated from the legacy VILLAINS dataset (data/villains.js),
// which conflated this role with the "Villain" (recruitable rogues-gallery
// member) rank — see Section 4 of the game bible.

const SUPERVILLAINS = {

  permafrost: {
    id: 'permafrost',
    name: 'Dr. Permafrost',
    archetype: 'The Cold Strategist',
    portrait: 'Dr__Permafrost.png',
    colorHex: '#27a7d4',
    powers: ['Cryokinesis', 'Thermal Suppression Field'],
    powerId: 'ice_control',
    stats: { power: 6, speed: 5, cunning: 8, resilience: 7 },
    personality: { riskTolerance: 'cautious', cruelty: 'pragmatic', ego: 'quiet' },
    strategicTraits: {
      name: 'Glacial Dominion',
      desc: 'Stealth-oriented operations attract less attention. Hero investigations progress more slowly.',
      effects: { heatMod: 0.7, approachBonus: { stealth: 0.20 } },
    },
    conversationVoice: 'Measured, clinical, rarely raises her voice. Treats crime as an engineering problem.',
    lairPreferences: { favoursSecrecy: true, favoursSpectacle: false },
    startingCash: 5000,
    startingRoom: 'cryo_chamber',
  },

  mayhem: {
    id: 'mayhem',
    name: 'Madam Mayhem',
    archetype: 'The Agent of Chaos',
    portrait: 'Madam_Mayhem.png',
    colorHex: '#cc44cc',
    powers: ['Kinetic Disruption', 'Adrenal Overdrive'],
    powerId: 'strength_smash',
    stats: { power: 9, speed: 7, cunning: 5, resilience: 6 },
    personality: { riskTolerance: 'reckless', cruelty: 'theatrical', ego: 'loud' },
    strategicTraits: {
      name: 'Beautiful Chaos',
      desc: 'Spectacle-driven operations generate outsized notoriety. Outcomes trend more extreme in both directions.',
      effects: { notorietyMod: 2.0, approachBonus: { brute: 0.15 } },
    },
    conversationVoice: 'Loud, delighted by destruction, treats the whole enterprise as performance art.',
    lairPreferences: { favoursSecrecy: false, favoursSpectacle: true },
    startingCash: 5000,
    startingRoom: 'the_stage',
  },

  gizmatic: {
    id: 'gizmatic',
    name: 'The Gizmatic',
    archetype: 'The Genius Inventor',
    portrait: 'The_Gizmatic.png',
    colorHex: '#44aa44',
    powers: ['Rapid Prototyping', 'Improvised Devices'],
    powerId: 'telekinesis',
    stats: { power: 5, speed: 6, cunning: 9, resilience: 6 },
    personality: { riskTolerance: 'calculated', cruelty: 'detached', ego: 'proud' },
    strategicTraits: {
      name: 'Superior Engineering',
      desc: 'Cunning-driven operations succeed more often. Research progress is doubled.',
      effects: { researchMod: 2.0, approachBonus: { cunning: 0.25 } },
    },
    conversationVoice: 'Excitable about technical problems, impatient with anything that isn’t.',
    lairPreferences: { favoursSecrecy: true, favoursSpectacle: false },
    startingCash: 5000,
    startingRoom: 'the_workshop',
  },

  pulsewave: {
    id: 'pulsewave',
    name: 'Pulsewave',
    archetype: 'The Mistress of Sound',
    portrait: 'Pulsewave.png',
    colorHex: '#dd6600',
    powers: ['Sonic Manipulation', 'Resonant Concussion'],
    powerId: 'energy_blast',
    stats: { power: 8, speed: 8, cunning: 5, resilience: 6 },
    personality: { riskTolerance: 'bold', cruelty: 'careless', ego: 'loud' },
    strategicTraits: {
      name: 'Everything Louder',
      desc: 'All operations generate significantly more notoriety. Spectacle operations always make the news.',
      effects: { notorietyMod: 1.5, approachBonus: { brute: 0.15 } },
    },
    conversationVoice: 'Brash, competitive, treats every operation as a chance to be the headline.',
    lairPreferences: { favoursSecrecy: false, favoursSpectacle: true },
    startingCash: 5000,
    startingRoom: 'sound_studio',
  },

  silhouette: {
    id: 'silhouette',
    name: 'The Silhouette',
    archetype: 'The Ghost Operative',
    portrait: 'The_Silhouette.png',
    colorHex: '#6677cc',
    powers: ['Umbrakinesis', 'Silent Movement'],
    powerId: 'stealth',
    stats: { power: 5, speed: 9, cunning: 8, resilience: 5 },
    personality: { riskTolerance: 'cautious', cruelty: 'surgical', ego: 'private' },
    strategicTraits: {
      name: 'The Code',
      desc: 'Successful stealth operations attract almost no attention. Failed operations leave little evidence.',
      effects: { heatMod: 0.0, approachBonus: { stealth: 0.30 } },
    },
    conversationVoice: 'Sparse, deliberate, says exactly as much as is useful and no more.',
    lairPreferences: { favoursSecrecy: true, favoursSpectacle: false },
    startingCash: 5000,
    startingRoom: 'terminal_7',
  },
};
