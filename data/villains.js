const VILLAINS = {

  permafrost: {
    id: 'permafrost',
    name: 'Dr. Permafrost',
    title: 'Master of Ice',
    portrait: 'Dr__Permafrost.png',
    colorHex: '#27a7d4',
    specialty: 'stealth',
    stats: { power:6, speed:5, cunning:8, resilience:7 },
    passive: {
      name: 'Glacial Dominion',
      desc: 'Stealth operations generate 30% less heat. Hero investigations 20% slower.',
      effects: { heatMod:0.7, approachBonus:{ stealth:0.20 } }
    },
    startingCash: 5000,
    story: 'permafrost', startingRoom: 'cryo_chamber',
  },

  mayhem: {
    id: 'mayhem',
    name: 'Madam Mayhem',
    title: 'Agent of Chaos',
    portrait: 'Madam_Mayhem.png',
    colorHex: '#cc44cc',
    specialty: 'brute',
    stats: { power:9, speed:7, cunning:5, resilience:6 },
    passive: {
      name: 'Beautiful Chaos',
      desc: 'Spectacle operations generate double notoriety. All outcomes are more extreme.',
      effects: { notorietyMod:2.0, approachBonus:{ brute:0.15 } }
    },
    startingCash: 5000,
    story: 'mayhem', startingRoom: 'the_stage',
  },

  gizmatic: {
    id: 'gizmatic',
    name: 'The Gizmatic',
    title: 'Genius Inventor',
    portrait: 'The_Gizmatic.png',
    colorHex: '#44aa44',
    specialty: 'cunning',
    stats: { power:5, speed:6, cunning:9, resilience:6 },
    passive: {
      name: 'Superior Engineering',
      desc: 'Cunning operations get +25% success. Research gains doubled.',
      effects: { researchMod:2.0, approachBonus:{ cunning:0.25 } }
    },
    startingCash: 5000,
    story: 'gizmatic', startingRoom: 'the_workshop',
  },

  pulsewave: {
    id: 'pulsewave',
    name: 'Pulsewave',
    title: 'Mistress of Sound',
    portrait: 'Pulsewave.png',
    colorHex: '#dd6600',
    specialty: 'brute',
    stats: { power:8, speed:8, cunning:5, resilience:6 },
    passive: {
      name: 'Everything Louder',
      desc: 'All operations generate +50% notoriety. Spectacle operations always make the news.',
      effects: { notorietyMod:1.5, approachBonus:{ brute:0.15 } }
    },
    startingCash: 5000,
    story: 'pulsewave', startingRoom: 'sound_studio',
  },

  silhouette: {
    id: 'silhouette',
    name: 'The Silhouette',
    title: 'Ghost Operative',
    portrait: 'The_Silhouette.png',
    colorHex: '#6677cc',
    specialty: 'stealth',
    stats: { power:5, speed:9, cunning:8, resilience:5 },
    passive: {
      name: 'The Code',
      desc: 'Stealth successes generate zero heat. Failed operations leave no evidence.',
      effects: { heatMod:0.0, approachBonus:{ stealth:0.30 } }
    },
    startingCash: 5000,
    story: 'silhouette', startingRoom: 'terminal_7',
  },
};
