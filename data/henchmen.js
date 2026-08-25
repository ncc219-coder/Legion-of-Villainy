// data/henchmen.js

const HENCHMEN = {

  // ── STREET TIER ───────────────────────────────────────────

  knuckledust: {
    id: 'knuckledust', tier: 1,
    name: 'Knuckledust', epithet: 'The Wall of Whitechapel',
    title: 'Superstrength',
    portrait: 'Knuckledust.png', colorHex: '#cc2200',
    bio: 'Former bare-knuckle champion. Lost his title under circumstances he refuses to discuss. Extremely effective. Not the subtlest option, but then subtlety is overrated.',
    stats: { power:9, speed:2, cunning:2, resilience:8 },
    specialty: 'brute',
    approachBonus: { brute:0.18, stealth:-0.10, cunning:0.0 },
    deployYield: { cash:380, notoriety:6, heat:12, research:0 },
    bestDistricts: ['harbour','industrial'],
    chemistry: { positive: ['frostbite'], negative: ['mime'] },
    personality: 'loyal',
    loyaltyStart: 50,
    condition: null,
    hiringCost: 2000, weeklyCost: 100,
    reqNotoriety: 0,
  },

  static_cling: {
    id: 'static_cling', tier: 1,
    name: 'Static Cling', epithet: 'The Human Short-Circuit',
    title: 'Weak Electrokinesis',
    portrait: 'Static_Cling.png', colorHex: '#ddaa00',
    bio: 'Developed his ability after an incident involving a faulty van der Graaff generator and considerable personal negligence. Nervous but reliable. Sparks occasionally.',
    stats: { power:5, speed:7, cunning:6, resilience:5 },
    specialty: 'cunning',
    approachBonus: { brute:0.0, stealth:0.08, cunning:0.15 },
    deployYield: { cash:180, notoriety:4, heat:5, research:8 },
    bestDistricts: ['university','financial'],
    chemistry: { positive: ['mime'], negative: ['knuckledust'] },
    personality: 'nervous',
    loyaltyStart: 40,
    condition: null,
    hiringCost: 1500, weeklyCost: 80,
    reqNotoriety: 0,
  },

  mime: {
    id: 'mime', tier: 1,
    name: 'The Mime', epithet: 'The Invisible Man',
    title: 'Solid Illusions',
    portrait: 'The_Mime.png', colorHex: '#aaaaaa',
    bio: 'Nobody knows his real name. Nobody has heard his real voice. He communicates through gestures, notes, and occasionally extremely unsettling facial expressions. Exceptional at infiltration.',
    stats: { power:4, speed:6, cunning:8, resilience:4 },
    specialty: 'stealth',
    approachBonus: { brute:-0.05, stealth:0.20, cunning:0.05 },
    deployYield: { cash:240, notoriety:3, heat:3, research:0 },
    bestDistricts: ['oldquarter','midtown'],
    chemistry: { positive: ['static_cling', 'wraith'], negative: ['knuckledust'] },
    personality: 'silent',
    loyaltyStart: 60,
    condition: null,
    hiringCost: 1800, weeklyCost: 90,
    reqNotoriety: 0,
  },

  // ── PROFESSIONAL TIER ─────────────────────────────────────

  frostbite: {
    id: 'frostbite', tier: 2,
    name: 'Frostbite', epithet: 'The Cold Front',
    title: 'Ice Manipulation',
    portrait: 'Frostbite.png', colorHex: '#88ccff',
    bio: 'Former government research subject who declined to remain a subject. Precise, professional, and permanently cold to the touch. Works best when the objective is clearly defined.',
    stats: { power:7, speed:6, cunning:5, resilience:7 },
    specialty: 'brute',
    approachBonus: { brute:0.15, stealth:0.08, cunning:0.05 },
    deployYield: { cash:300, notoriety:5, heat:8, research:0 },
    bestDistricts: ['financial','government'],
    chemistry: { positive: ['knuckledust'], negative: ['puppeteer'] },
    personality: 'calculating',
    loyaltyStart: 45,
    condition: null,
    hiringCost: 2500, weeklyCost: 120,
    reqNotoriety: 15,
  },

  puppeteer: {
    id: 'puppeteer', tier: 2,
    name: 'The Puppeteer', epithet: 'Master of Minds',
    title: 'Mind Control',
    portrait: 'The_Puppeteer.png', colorHex: '#9944cc',
    bio: 'Spent twelve years as a very successful therapist before discovering he was solving his patients\' problems in entirely the wrong direction. One of the most dangerous people in the city.',
    stats: { power:4, speed:5, cunning:9, resilience:5 },
    specialty: 'cunning',
    approachBonus: { brute:0.0, stealth:0.10, cunning:0.22 },
    deployYield: { cash:350, notoriety:7, heat:6, research:5 },
    bestDistricts: ['government','university'],
    chemistry: { positive: ['the_broker'], negative: ['frostbite'] },
    personality: 'manipulative',
    loyaltyStart: 30,
    condition: 'Requires a War Room or Map Room in the lair.',
    conditionRooms: ['war_room','map_room'],
    hiringCost: 3000, weeklyCost: 150,
    reqNotoriety: 20,
  },

  circuit_breaker: {
    id: 'circuit_breaker', tier: 2,
    name: 'Circuit Breaker', epithet: 'The System Killer',
    title: 'Tech Override',
    portrait: 'Circuit_Breaker.png', colorHex: '#00ccaa',
    bio: 'Cybersecurity consultant until she realised that breaking security systems was considerably more interesting than building them. Has not touched a legitimate contract since.',
    stats: { power:5, speed:6, cunning:8, resilience:6 },
    specialty: 'cunning',
    approachBonus: { brute:0.0, stealth:0.12, cunning:0.20 },
    deployYield: { cash:280, notoriety:4, heat:4, research:10 },
    bestDistricts: ['financial','university'],
    chemistry: { positive: ['wraith'], negative: [] },
    personality: 'methodical',
    loyaltyStart: 50,
    condition: 'Requires a Research Lab or Communications Array.',
    conditionRooms: ['research_lab','communications_array'],
    hiringCost: 2800, weeklyCost: 140,
    reqNotoriety: 25,
  },

  // ── ELITE TIER ────────────────────────────────────────────

  wraith: {
    id: 'wraith', tier: 3,
    name: 'Wraith', epithet: 'The Ghost of Goldenharbour',
    title: 'Intangible',
    portrait: 'Wraith.png', colorHex: '#8899ff',
    bio: 'Nobody has ever confirmed what her actual power is. She has never been caught. She has never been photographed. Three separate government agencies maintain files on her that consist mostly of question marks.',
    stats: { power:5, speed:9, cunning:7, resilience:4 },
    specialty: 'stealth',
    approachBonus: { brute:0.0, stealth:0.25, cunning:0.05 },
    deployYield: { cash:200, notoriety:3, heat:1, research:0 },
    bestDistricts: ['oldquarter','midtown'],
    chemistry: { positive: ['mime', 'circuit_breaker'], negative: [] },
    personality: 'distant',
    loyaltyStart: 35,
    condition: 'Only appears after you reach Notoriety 30. She finds you — not the other way around.',
    conditionRooms: [],
    hiringCost: 3500, weeklyCost: 175,
    reqNotoriety: 30,
  },

  the_broker: {
    id: 'the_broker', tier: 3,
    name: 'The Broker', epithet: 'The Man Who Knows Everything',
    title: 'Information Dealer',
    portrait: 'The_Broker.png', colorHex: '#ccaa44',
    bio: 'Claims to have worked for twelve different criminal organisations simultaneously at one point. All twelve believed they were his only client. He keeps excellent records.',
    stats: { power:4, speed:5, cunning:9, resilience:6 },
    specialty: 'cunning',
    approachBonus: { brute:0.08, stealth:0.15, cunning:0.18 },
    deployYield: { cash:500, notoriety:5, heat:4, research:8 },
    bestDistricts: ['financial','government'],
    chemistry: { positive: ['puppeteer'], negative: [] },
    personality: 'mercenary',
    loyaltyStart: 25,
    condition: 'Requires Shadow Archive or Diplomatic Channels in the lair.',
    conditionRooms: ['shadow_archive','diplomatic_channels'],
    hiringCost: 4000, weeklyCost: 200,
    reqNotoriety: 35,
  },

  // ── SPECIALISTS (unlocked by operations) ──────────────────

  dr_crane: {
    id: 'dr_crane', tier: 3,
    name: 'Dr. Crane', epithet: 'The Rogue Academic',
    title: 'Applied Physicist',
    portrait: 'Dr_Crane.png', colorHex: '#44dd88',
    bio: 'Three times passed over for promotion. Three times she told herself it didn\'t matter. It mattered. Her expertise in resonance physics and materials science is unmatched outside classified government facilities.',
    stats: { power:2, speed:4, cunning:9, resilience:5 },
    specialty: 'cunning',
    approachBonus: { brute:0.0, stealth:0.05, cunning:0.15 },
    deployYield: { cash:100, notoriety:2, heat:1, research:20 },
    bestDistricts: ['university','industrial'],
    chemistry: { positive: ['circuit_breaker'], negative: [] },
    personality: 'brilliant',
    loyaltyStart: 60,
    condition: null,
    specialist: true,
    unlockOp: 'scientist_recruitment',
    hiringCost: 0, weeklyCost: 120,
    reqNotoriety: 10,
  },

  the_fixer: {
    id: 'the_fixer', tier: 3,
    name: 'The Fixer', epithet: 'The Problem That Solves Problems',
    title: 'Political Operative',
    portrait: 'The_Fixer.png', colorHex: '#aabb44',
    bio: 'Spent twenty years making things disappear for people who could afford to make things disappear. Now makes things disappear for you. The distinction is largely philosophical.',
    stats: { power:5, speed:6, cunning:8, resilience:7 },
    specialty: 'cunning',
    approachBonus: { brute:0.05, stealth:0.12, cunning:0.18 },
    deployYield: { cash:400, notoriety:3, heat:-5, research:0 },
    bestDistricts: ['government','oldquarter'],
    chemistry: { positive: ['the_broker'], negative: [] },
    personality: 'professional',
    loyaltyStart: 55,
    condition: null,
    specialist: true,
    unlockOp: 'diplomatic_bribe',
    hiringCost: 0, weeklyCost: 180,
    reqNotoriety: 30,
  },

  ironclad: {
    id: 'ironclad', tier: 3,
    name: 'Ironclad', epithet: 'The Immovable Object',
    title: 'Living Armour',
    portrait: 'Ironclad.png', colorHex: '#888888',
    bio: 'The result of an experiment in dermal reinforcement that exceeded all parameters and ended the research programme. Walks through walls occasionally by accident. Has apologised each time.',
    stats: { power:8, speed:3, cunning:3, resilience:10 },
    specialty: 'brute',
    approachBonus: { brute:0.20, stealth:-0.15, cunning:0.0 },
    deployYield: { cash:420, notoriety:8, heat:15, research:0 },
    bestDistricts: ['industrial','harbour'],
    chemistry: { positive: ['knuckledust'], negative: ['mime'] },
    personality: 'stoic',
    loyaltyStart: 70,
    condition: null,
    specialist: true,
    unlockOp: 'weapons_theft',
    hiringCost: 0, weeklyCost: 160,
    reqNotoriety: 30,
  },
};

// ── TRAINING PATHS ────────────────────────────────────────
const TRAINING_PATHS = {

  knuckledust: {
    strength: {
      name: 'Strength', icon: '💪',
      levels: [
        { cost:15, weeks:1, desc:'Power +2', effect:{ power:2 } },
        { cost:35, weeks:2, desc:'Haymaker damage +25%', effect:{ haymakerMod:0.25 } },
        { cost:65, weeks:3, desc:'Unlocks Seismic Slam', effect:{ unlockMove:'seismic_slam' } },
      ]
    },
    toughness: {
      name: 'Toughness', icon: '🛡',
      levels: [
        { cost:15, weeks:1, desc:'Max HP +15', effect:{ hpBonus:15 } },
        { cost:35, weeks:2, desc:'Survive first KO at 1HP', effect:{ surviveKO:true } },
        { cost:65, weeks:3, desc:'Unlocks Hard as Nails passive', effect:{ unlockMove:'hard_as_nails' } },
      ]
    },
    leadership: {
      name: 'Leadership', icon: '✊',
      levels: [
        { cost:15, weeks:1, desc:'Unlocks Rally move', effect:{ unlockMove:'rally' } },
        { cost:35, weeks:2, desc:'Rally grants +2 Focus', effect:{ rallyFocusBonus:2 } },
        { cost:65, weeks:3, desc:'Rally also heals 5HP', effect:{ rallyHealBonus:5 } },
      ]
    },
  },

  mime: {
    illusion: {
      name: 'Illusion', icon: '🎭',
      levels: [
        { cost:15, weeks:1, desc:'Dodge chance +10%', effect:{ dodgeBonus:0.10 } },
        { cost:35, weeks:2, desc:'Illusory Double lasts 2 turns', effect:{ illusionDuration:2 } },
        { cost:65, weeks:3, desc:'Unlocks Mirror ability', effect:{ unlockMove:'mirror' } },
      ]
    },
    infiltration: {
      name: 'Infiltration', icon: '👤',
      levels: [
        { cost:15, weeks:1, desc:'Stealth ops +8% success', effect:{ stealthBonus:0.08 } },
        { cost:35, weeks:2, desc:'Never triggers security alerts alone', effect:{ noAlerts:true } },
        { cost:65, weeks:3, desc:'Can extract without retreat penalty', effect:{ freeExtract:true } },
      ]
    },
    presence: {
      name: 'Presence', icon: '🌫',
      levels: [
        { cost:15, weeks:1, desc:'Enemy Focus regen -1 per round', effect:{ enemyFocusDrain:1 } },
        { cost:35, weeks:2, desc:'Silence aura affects all nearby enemies', effect:{ silenceAoe:true } },
        { cost:65, weeks:3, desc:'Morale immune to operation failure', effect:{ moraleImmune:true } },
      ]
    },
  },

  frostbite: {
    precision: {
      name: 'Precision', icon: '🎯',
      levels: [
        { cost:15, weeks:1, desc:'Freeze Ray slow chance +20%', effect:{ slowChance:0.20 } },
        { cost:35, weeks:2, desc:'All attacks have 15% slow chance', effect:{ globalSlowChance:0.15 } },
        { cost:65, weeks:3, desc:'Unlocks Arctic Field (team-wide slow)', effect:{ unlockMove:'arctic_field' } },
      ]
    },
    defence: {
      name: 'Defence', icon: '🧊',
      levels: [
        { cost:15, weeks:1, desc:'Ice Wall duration +1 turn', effect:{ iceWallDuration:1 } },
        { cost:35, weeks:2, desc:'Ice Wall reflects 20% damage to attacker', effect:{ iceWallReflect:0.20 } },
        { cost:65, weeks:3, desc:'Unlocks Glacier (immune to damage 1 round)', effect:{ unlockMove:'glacier' } },
      ]
    },
    support: {
      name: 'Support', icon: '💚',
      levels: [
        { cost:15, weeks:1, desc:'Can heal allies 8HP per turn', effect:{ healPerTurn:8 } },
        { cost:35, weeks:2, desc:'Healing applies a 1-turn shield', effect:{ healShield:true } },
        { cost:65, weeks:3, desc:'Unlocks Cryosleep (revive KO\'d ally)', effect:{ unlockMove:'cryosleep' } },
      ]
    },
  },

  wraith: {
    phasing: {
      name: 'Phasing', icon: '👻',
      levels: [
        { cost:15, weeks:1, desc:'Dodge chance +15%', effect:{ dodgeBonus:0.15 } },
        { cost:35, weeks:2, desc:'Phase Strike ignores all shields', effect:{ phaseIgnoreShield:true } },
        { cost:65, weeks:3, desc:'Unlocks Soul Drain (steal HP + status)', effect:{ unlockMove:'soul_drain' } },
      ]
    },
    shadow: {
      name: 'Shadow', icon: '🌑',
      levels: [
        { cost:15, weeks:1, desc:'Stealth ops generate 20% less heat', effect:{ stealthHeatMod:0.8 } },
        { cost:35, weeks:2, desc:'Cunning +2', effect:{ cunning:2 } },
        { cost:65, weeks:3, desc:'Unlocks specialisation: The Phantom', effect:{ specialisation:'phantom' } },
      ]
    },
    drain: {
      name: 'Drain', icon: '🩸',
      levels: [
        { cost:15, weeks:1, desc:'Lifedrain steals +5 extra HP', effect:{ lifedrainBonus:5 } },
        { cost:35, weeks:2, desc:'Each drain heals all allies 3HP', effect:{ drainAoeHeal:3 } },
        { cost:65, weeks:3, desc:'Lifedrain ignores shields', effect:{ drainIgnoreShield:true } },
      ]
    },
  },

  static_cling: {
    voltage: {
      name: 'Voltage', icon: '⚡',
      levels: [
        { cost:15, weeks:1, desc:'Static Discharge damage +20%', effect:{ dischargeMod:0.20 } },
        { cost:35, weeks:2, desc:'Stun chance increased to 50%', effect:{ stunChance:0.50 } },
        { cost:65, weeks:3, desc:'Unlocks Overload (massive AoE stun)', effect:{ unlockMove:'overload' } },
      ]
    },
    grid: {
      name: 'Grid', icon: '🔌',
      levels: [
        { cost:15, weeks:1, desc:'Lair maintenance costs -10%', effect:{ maintenanceMod:0.9 } },
        { cost:35, weeks:2, desc:'Chain Lightning chains to 2 targets', effect:{ chainTargets:2 } },
        { cost:65, weeks:3, desc:'Unlocks specialisation: The Grid', effect:{ specialisation:'grid' } },
      ]
    },
    conductor: {
      name: 'Conductor', icon: '🌩',
      levels: [
        { cost:15, weeks:1, desc:'When stunned, auto-discharge hits all enemies', effect:{ stunDischarge:true } },
        { cost:35, weeks:2, desc:'Speed +2', effect:{ speed:2 } },
        { cost:65, weeks:3, desc:'Discharge Field stuns one random enemy', effect:{ fieldStun:true } },
      ]
    },
  },

  puppeteer: {
    control: {
      name: 'Control', icon: '🧠',
      levels: [
        { cost:15, weeks:1, desc:'Mind Grip lasts 2 turns', effect:{ mindGripDuration:2 } },
        { cost:35, weeks:2, desc:'Controlled enemies deal +30% damage', effect:{ controlDamageMod:0.30 } },
        { cost:65, weeks:3, desc:'Unlocks Mass Hysteria (control all enemies 1 turn)', effect:{ unlockMove:'mass_hysteria' } },
      ]
    },
    influence: {
      name: 'Influence', icon: '🎪',
      levels: [
        { cost:15, weeks:1, desc:'Cunning ops +10% success', effect:{ cunningBonus:0.10 } },
        { cost:35, weeks:2, desc:'Puppet Strings redirects any attack', effect:{ stringsUpgraded:true } },
        { cost:65, weeks:3, desc:'Unlocks specialisation: The Handler', effect:{ specialisation:'handler' } },
      ]
    },
    manipulation: {
      name: 'Manipulation', icon: '🕹',
      levels: [
        { cost:15, weeks:1, desc:'Psychic Bolt drains 1 Focus from target', effect:{ boltFocusDrain:1 } },
        { cost:35, weeks:2, desc:'Cunning +3', effect:{ cunning:3 } },
        { cost:65, weeks:3, desc:'Influence aura reduces all enemy stats by 3', effect:{ influenceStrength:3 } },
      ]
    },
  },

  circuit_breaker: {
    offense: {
      name: 'Offense', icon: '💥',
      levels: [
        { cost:15, weeks:1, desc:'Overcharge damage +30%', effect:{ overchargeMod:0.30 } },
        { cost:35, weeks:2, desc:'System Crash drains 2 Focus', effect:{ crashFocusDrain:2 } },
        { cost:65, weeks:3, desc:'Unlocks Blackout (all enemies lose all Focus)', effect:{ unlockMove:'blackout' } },
      ]
    },
    defense: {
      name: 'Defense', icon: '🔥',
      levels: [
        { cost:15, weeks:1, desc:'Firewall lasts 2 turns', effect:{ firewallDuration:2 } },
        { cost:35, weeks:2, desc:'Firewall also reflects status effects', effect:{ firewallReflect:true } },
        { cost:65, weeks:3, desc:'Resilience +2', effect:{ resilience:2 } },
      ]
    },
    tech: {
      name: 'Tech', icon: '🔧',
      levels: [
        { cost:15, weeks:1, desc:'Research ops yield +15%', effect:{ researchBonus:0.15 } },
        { cost:35, weeks:2, desc:'Unlocks specialisation: The Grid', effect:{ specialisation:'grid' } },
        { cost:65, weeks:3, desc:'Can hack enemy abilities mid-combat', effect:{ unlockMove:'ability_hack' } },
      ]
    },
  },

  the_broker: {
    information: {
      name: 'Information', icon: '📋',
      levels: [
        { cost:20, weeks:1, desc:'Intel gathering speed +25%', effect:{ intelSpeedMod:0.25 } },
        { cost:40, weeks:2, desc:'Reveals one hero intel tier for free each week', effect:{ freeIntelReveal:true } },
        { cost:80, weeks:3, desc:'Unlocks specialisation: The Handler', effect:{ specialisation:'handler' } },
      ]
    },
    contacts: {
      name: 'Contacts', icon: '🤝',
      levels: [
        { cost:20, weeks:1, desc:'Operation cash rewards +10%', effect:{ cashMod:0.10 } },
        { cost:40, weeks:2, desc:'Can negotiate hero exploit costs -25%', effect:{ exploitCostMod:0.75 } },
        { cost:80, weeks:3, desc:'District heat decays 30% faster', effect:{ heatDecayMod:1.30 } },
      ]
    },
    leverage: {
      name: 'Leverage', icon: '⚖',
      levels: [
        { cost:20, weeks:1, desc:'Cunning +2', effect:{ cunning:2 } },
        { cost:40, weeks:2, desc:'Psychic Bolt replaced with Blackmail (stun + loyalty drain)', effect:{ unlockMove:'blackmail' } },
        { cost:80, weeks:3, desc:'Can delay any hero activation by 2 weeks (weekly)', effect:{ heroDelayAbility:true } },
      ]
    },
  },

  // Specialists use standard paths
  dr_crane: {
    research: {
      name: 'Research', icon: '🔬',
      levels: [
        { cost:15, weeks:1, desc:'Research output +20%', effect:{ researchBonus:0.20 } },
        { cost:30, weeks:2, desc:'Can develop experimental weapons (+power to one henchman)', effect:{ experimentalWeapons:true } },
        { cost:50, weeks:3, desc:'Research ops always succeed', effect:{ researchAutoSuccess:true } },
      ]
    },
    engineering: {
      name: 'Engineering', icon: '⚙',
      levels: [
        { cost:15, weeks:1, desc:'Lair room costs -10%', effect:{ roomCostMod:0.9 } },
        { cost:30, weeks:2, desc:'Room upgrade speed +1 week faster', effect:{ upgradeSpeed:1 } },
        { cost:50, weeks:3, desc:'Unlocks unique device ability in combat', effect:{ unlockMove:'experimental_device' } },
      ]
    },
    analysis: {
      name: 'Analysis', icon: '📊',
      levels: [
        { cost:15, weeks:1, desc:'Cunning +3', effect:{ cunning:3 } },
        { cost:30, weeks:2, desc:'Reveals district security level each week', effect:{ districtAnalysis:true } },
        { cost:50, weeks:3, desc:'Hero intel progress doubled', effect:{ intelDoubleMod:true } },
      ]
    },
  },
};

// ── SPECIALISATIONS ───────────────────────────────────────
const SPECIALISATIONS = {
  wall: {
    id: 'wall', name: 'The Wall', henchman: 'knuckledust',
    desc: 'Assigned as permanent lair defender. Hero raids have 30% chance of being repelled without combat.',
    icon: '🏰', effect: { lairDefender: true, raidRepelChance: 0.30 },
  },
  ghost: {
    id: 'ghost', name: 'The Ghost', henchman: 'mime',
    desc: 'Can be sent on solo intel missions. Gathers 20 intel progress per week at any tier, no cash needed.',
    icon: '👻', effect: { soloIntel: true, intelPerWeek: 20 },
  },
  anchor: {
    id: 'anchor', name: 'The Anchor', henchman: 'frostbite',
    desc: 'Assigned to a district — that district\'s heat never exceeds 40, regardless of operations run.',
    icon: '⚓', effect: { districtHeatCap: 40 },
  },
  phantom: {
    id: 'phantom', name: 'The Phantom', henchman: 'wraith',
    desc: 'Extends holding cell captives by 2 additional weeks before they escape.',
    icon: '🌫', effect: { captiveExtension: 2 },
  },
  grid: {
    id: 'grid', name: 'The Grid', henchman: 'static_cling',
    desc: 'While in the lair, all room maintenance costs reduced by 20%.',
    icon: '⚡', effect: { maintenanceReduction: 0.20 },
  },
  handler: {
    id: 'handler', name: 'The Handler', henchman: 'puppeteer',
    desc: 'Can manage two districts simultaneously — deploy to one and passively monitor another.',
    icon: '🎭', effect: { dualDistrict: true },
  },
};

// ── WEEKLY MESSAGES ───────────────────────────────────────
const HENCHMAN_MESSAGES = {
  knuckledust: {
    loyal: [
      { condition: s => s.morale >= 80 && s.opsCount > 0, text: "Good work last week. Let me know when the next one is." },
      { condition: s => s.morale >= 60, text: "Ready when you need me. Just say the word." },
      { condition: s => s.weeksBenched >= 3, text: "Been a while since you've used me. Just checking in. I'm still here." },
      { condition: s => s.morale < 40, text: "I'm not complaining. I just... I signed up to do a job. Not sit around." },
      { condition: s => s.loyalty >= 80, text: "Whatever you need. I mean that." },
    ],
  },
  static_cling: {
    nervous: [
      { condition: s => s.morale >= 70, text: "Last week went well I think? I mean I think it went well. Did it go well?" },
      { condition: s => s.weeksBenched >= 2, text: "I don't want to be a problem but... am I still on the team? I've just been sitting here sparking occasionally." },
      { condition: s => s.morale < 50, text: "I know I'm not the most reliable but I'm trying. I really am." },
      { condition: s => s.form?.slice(-1)[0] === false, text: "Sorry about last time. I got nervous. I get more nervous when I'm nervous about being nervous." },
    ],
  },
  mime: {
    silent: [
      { condition: s => s.morale >= 60, text: "[A photograph of a pigeon on a windowsill]" },
      { condition: s => s.morale >= 40, text: "[A blank notecard with a small drawing of a house]" },
      { condition: s => s.morale < 40, text: "[An empty envelope]" },
      { condition: s => s.weeksBenched >= 3, text: "[A drawing of a clock]" },
      { condition: () => true, text: "[Silence]" },
    ],
  },
  frostbite: {
    calculating: [
      { condition: s => s.morale >= 70 && s.form?.slice(-1)[0], text: "Last operation performed within acceptable parameters. No errors to report." },
      { condition: s => s.form?.slice(-1)[0] === false, text: "I've reviewed what went wrong. I've identified three points of failure. I'll forward my analysis." },
      { condition: s => s.weeksBenched >= 2, text: "I notice I haven't been assigned recently. If there's a performance concern, I prefer direct communication." },
      { condition: s => s.morale < 40, text: "My effectiveness is below optimal. This is a resource allocation problem. I'd recommend addressing it." },
      { condition: s => s.loyalty >= 70, text: "I want to note that this arrangement has been professionally satisfactory." },
    ],
  },
  puppeteer: {
    manipulative: [
      { condition: s => s.loyalty < 50, text: "I've been thinking about our arrangement. I think we should discuss terms." },
      { condition: s => s.morale >= 70, text: "Things are going well. I appreciate the opportunity to operate at this level." },
      { condition: s => s.weeksBenched >= 2, text: "Idle time is wasted potential. For both of us. I'm making observations in the meantime." },
      { condition: s => s.loyalty >= 75, text: "You've earned a degree of trust I rarely extend. Don't misuse it." },
      { condition: () => true, text: "I know things you'd find useful. Ask the right questions." },
    ],
  },
  wraith: {
    distant: [
      { condition: s => s.morale >= 70, text: "." },
      { condition: s => s.weeksBenched >= 3, text: "I'm still here. You may not have noticed." },
      { condition: s => s.morale < 40, text: ".." },
      { condition: s => s.loyalty >= 80, text: "I trust you. That's unusual for me. Don't waste it." },
      { condition: () => true, text: "." },
    ],
  },
  circuit_breaker: {
    methodical: [
      { condition: s => s.morale >= 70, text: "Systems nominal. Ready for next assignment." },
      { condition: s => s.form?.slice(-1)[0] === false, text: "Post-incident analysis complete. Root cause identified. Won't happen again." },
      { condition: s => s.weeksBenched >= 2, text: "I'm getting behind on my certifications sitting here. What's the hold-up?" },
      { condition: s => s.morale < 40, text: "This isn't why I left the private sector." },
    ],
  },
  the_broker: {
    mercenary: [
      { condition: s => s.loyalty < 40, text: "I have a standing offer from another organisation. Just so you know." },
      { condition: s => s.morale >= 70, text: "Good week for everyone. Let's keep it that way." },
      { condition: s => s.weeksBenched >= 2, text: "My time isn't free. Even when I'm doing nothing, I'm doing it expensively." },
      { condition: s => s.loyalty >= 70, text: "I've turned down three better offers this month. You should appreciate that." },
    ],
  },
  dr_crane: {
    brilliant: [
      { condition: s => s.morale >= 80, text: "The lab work is going exceptionally well. I've had three breakthroughs this week." },
      { condition: s => s.morale >= 60, text: "Progress continues. I have some ideas I'd like to discuss when you have a moment." },
      { condition: s => s.weeksBenched >= 2, text: "I could be doing a great deal more. The equipment is ready. I'm ready." },
      { condition: () => true, text: "Science doesn't sleep. Neither do I, lately." },
    ],
  },
};

// ── PERSONAL EVENTS ───────────────────────────────────────
const HENCHMAN_PERSONAL_EVENTS = {
  knuckledust: [
    { weight:30, text: "{name} got into a fight at the Crown and Anchor. He won.", morale:+8, heat:+3 },
    { weight:20, text: "{name} sent you a birthday card. It just says 'Boss' inside.", morale:+5 },
    { weight:15, text: "{name} has been teaching the new recruits to box. Morale up.", morale:+10 },
    { weight:10, text: "{name} broke a vending machine in the lair. Deducting from maintenance.", morale:0, cash:-200 },
    { weight:25, text: "{name} covered for a rookie during a patrol. Good instincts.", morale:+5, loyalty:+3 },
  ],
  static_cling: [
    { weight:25, text: "{name} had a power surge in his sleep. Three phones were destroyed.", morale:-5, cash:-150 },
    { weight:30, text: "{name} accidentally shorted the lair's wifi. For the fourth time.", morale:-3 },
    { weight:20, text: "{name} managed to charge his phone wirelessly using his own hand. He seems proud.", morale:+8 },
    { weight:15, text: "{name} sparked at the wrong moment during a briefing. Embarrassing. He apologised seven times.", morale:-5 },
    { weight:10, text: "{name} fixed the lair's lighting by accident. Saving £50/month on electricity.", morale:+5, cash:+50 },
  ],
  mime: [
    { weight:40, text: "{name} left a single flower on your desk. No note.", morale:0 },
    { weight:25, text: "{name} performed an impromptu mime show for the team. Reviews were mixed.", morale:+3 },
    { weight:20, text: "{name} was seen following someone through the city for six hours. Surveillance or hobby — unclear.", morale:0, intelBonus:10 },
    { weight:15, text: "{name} communicated an entire mission briefing in mime. Somehow everyone understood.", morale:+8 },
  ],
  frostbite: [
    { weight:30, text: "{name} submitted a 47-page performance review of herself. It's thorough. Brutally thorough.", morale:0 },
    { weight:25, text: "{name} froze the coffee machine by accident. Again.", morale:-3 },
    { weight:25, text: "{name} stayed late to optimise the lair's cooling system. Saving on running costs.", cash:+100, morale:+3 },
    { weight:20, text: "{name} rejected a social invitation from the rest of the team. Professionally. In writing.", morale:-2 },
  ],
  puppeteer: [
    { weight:30, text: "{name} was observed 'having a conversation' with a delivery driver for 45 minutes. The driver seemed very agreeable afterward.", morale:+5 },
    { weight:25, text: "A random loyalty check: one henchman seems slightly more cooperative than usual this week. You suspect {name}.", morale:0 },
    { weight:25, text: "{name} requested a private meeting. You declined. He nodded as if he expected this.", morale:-3 },
    { weight:20, text: "{name} sent you a dossier on a police officer. Unsolicited. Detailed.", morale:0, intelBonus:15 },
  ],
  wraith: [
    { weight:40, text: "{name} was not seen this week. She was definitely there.", morale:0 },
    { weight:25, text: "A security camera in the lair corridor shows static for 3 hours. {name} was probably just passing through.", morale:0 },
    { weight:20, text: "{name} left a note: 'I noticed something you should know about. I won't say what yet.'", morale:0, intelBonus:5 },
    { weight:15, text: "{name} appeared behind someone in the briefing room. They screamed. She seemed mildly apologetic.", morale:+5 },
  ],
  circuit_breaker: [
    { weight:30, text: "{name} spent the weekend auditing the lair's network security. Found and fixed six vulnerabilities.", morale:+5, cash:+50 },
    { weight:25, text: "{name} submitted an expenses claim. It is itemised to four decimal places.", morale:0 },
    { weight:25, text: "{name} created a backup system for all operations planning. 'Just in case.'", morale:+3 },
    { weight:20, text: "{name} tried to automate henchman scheduling. It worked, then it didn't. Chaos for a day.", morale:-3 },
  ],
  the_broker: [
    { weight:30, text: "{name} mentions he ran into an old contact. 'Useful,' he says, without elaborating.", intelBonus:10 },
    { weight:25, text: "{name} brokered a side deal this week. He's keeping 10%. You weren't consulted.", morale:0, cash:-200 },
    { weight:25, text: "{name} provided unsolicited financial advice. It was good advice.", cash:+150 },
    { weight:20, text: "{name} compiled a dossier on a local politician. You didn't ask for this. It's useful.", intelBonus:20 },
  ],
  dr_crane: [
    { weight:30, text: "{name} had a breakthrough in the lab. Research output this week was exceptional.", research:+15 },
    { weight:25, text: "{name} requisitioned unusual materials. You approved. Probably fine.", cash:-100 },
    { weight:25, text: "{name} worked through the night. Again. The results are impressive.", research:+10, morale:-3 },
    { weight:20, text: "{name} submitted a paper to an academic journal under a pseudonym. It was accepted.", morale:+10 },
  ],
};

// ── POWER PROFILES ────────────────────────────────────────
const POWER_PROFILES = {

  knuckledust: {
    powerClass:    'SUPERHUMAN STRENGTH',
    threatLevel:   8,
    powerSummary:  'Knuckledust\'s strength exceeds the structural tolerance of most materials. He has torn vault doors from their hinges, punched through reinforced concrete, and once stopped a moving armoured vehicle with one hand.',
    powerAtMax:    'At full development: can generate seismic shockwaves, structural demolition with a single strike, and projects an aura of physical terror that makes enemies hesitate before attacking.',
    specialAbility: {
      name: 'Forced Entry',
      desc: 'Once per operation, Knuckledust physically tears open any locked door, vault, or security barrier — bypassing all security checks entirely.',
      icon: '🚪',
    },
    personalityAttrs: { ambition:3, nerve:9, ego:4 },
    loyaltyBehaviour: {
      devoted:   'Would take a bullet. Has offered to.',
      loyal:     'Follows orders without question. Expects to be used.',
      neutral:   'Professional. Does the job. Goes home.',
      resentful: 'Slower to act. Sighs a lot. Will mention it once.',
      hostile:   'Walks out. Doesn\'t explain. Doesn\'t come back.',
    },
  },

  static_cling: {
    powerClass:    'WEAK ELECTROKINESIS',
    threatLevel:   5,
    powerSummary:  'Static Cling generates and controls electromagnetic fields, though with less precision than he\'d like. Security systems, electronic locks, and communications equipment fail around him. He is working on the "less precision" part.',
    powerAtMax:    'At full development: city-block EMP, can communicate through electrical infrastructure, and can supercharge allies\' electronic equipment for a combat bonus.',
    specialAbility: {
      name: 'System Blackout',
      desc: 'Once per week, Static Cling can disable one hero\'s surveillance and communication equipment for 2 weeks. They cannot update intel on your operations during this period.',
      icon: '📡',
    },
    personalityAttrs: { ambition:4, nerve:3, ego:5 },
    loyaltyBehaviour: {
      devoted:   'Anxiously devoted. Will remind you of this frequently.',
      loyal:     'Tries his best. Apologises when things spark.',
      neutral:   'Nervous professionalism. Does the job. Worries about it.',
      resentful: 'Very visibly anxious. Sparks more than usual.',
      hostile:   'Quietly panicking. May short out important equipment accidentally.',
    },
  },

  mime: {
    powerClass:    'SOLID ILLUSIONS / REALITY DISTORTION',
    threatLevel:   7,
    powerSummary:  'The Mime can render objects — and people — effectively invisible, duplicate appearances, and bend light around targets with surprising precision. Whether this is a genuine superpower or an extremely advanced form of misdirection remains unclear. The distinction may not matter.',
    powerAtMax:    'At full development: can make the entire lair invisible to aerial surveillance for one week, create perfect doubles of any person, and maintain illusions indefinitely without concentration.',
    specialAbility: {
      name: 'Lair Concealment',
      desc: 'Once per week, The Mime can make your lair invisible to hero surveillance — preventing any hero from gaining intel through passive observation that week.',
      icon: '🌫',
    },
    personalityAttrs: { ambition:5, nerve:8, ego:2 },
    loyaltyBehaviour: {
      devoted:   '[A small drawing of a heart]',
      loyal:     '[A thumbs up gesture]',
      neutral:   '[A neutral expression]',
      resentful: '[A slightly disappointed wave]',
      hostile:   '[Silence. He is simply not there one morning.]',
    },
  },

  frostbite: {
    powerClass:    'CRYOKINESIS — CLASSIFIED GRADE 4',
    threatLevel:   9,
    powerSummary:  'Frostbite\'s power extends to temperatures approaching absolute zero. She can drop an entire city block by 40 degrees, freeze water mains mid-flow, and encase a target in ice thick enough that even Apex cannot break free in under three turns. She does not consider this impressive. She considers this baseline.',
    powerAtMax:    'At full development: weather manipulation at district scale, ice construct creation (bridges, barriers, weapons), and the ability to freeze the evidence trail on a failed operation — eliminating all heat generated.',
    specialAbility: {
      name: 'Evidence Freeze',
      desc: 'Once per month, Frostbite can freeze the evidence trail from one failed operation — preventing any heat from being generated, as though the op never happened.',
      icon: '🧊',
    },
    personalityAttrs: { ambition:6, nerve:10, ego:3 },
    loyaltyBehaviour: {
      devoted:   'Will note your performance is satisfactory. This is high praise.',
      loyal:     'Reliable. Efficient. Will send performance reviews unsolicited.',
      neutral:   'Professional. Expects the same in return.',
      resentful: 'Her reports become notably terser. The temperature near her drops.',
      hostile:   'Formally terminates the arrangement in writing. Three days notice.',
    },
  },

  puppeteer: {
    powerClass:    'PSYCHIC INFLUENCE — UNCLASSIFIED',
    threatLevel:   10,
    powerSummary:  'The Puppeteer can read, influence, and rewrite thoughts with a precision that makes conventional interrogation look crude. He has turned police officers into informants, convinced witnesses they saw nothing, and once made a hero believe they had already arrested him.',
    powerAtMax:    'At full development: group psychic control affecting up to a dozen targets simultaneously, permanent memory alteration, and the ability to implant false identities that hold up to scrutiny.',
    specialAbility: {
      name: 'Memory Revision',
      desc: 'Once per week, The Puppeteer can implant a false memory in a key witness or official — removing heat from one operation entirely, as though it was never observed.',
      icon: '🧠',
    },
    personalityAttrs: { ambition:9, nerve:7, ego:9 },
    loyaltyBehaviour: {
      devoted:   'Genuinely loyal. This should concern you. It concerns him.',
      loyal:     'Finds the arrangement mutually beneficial. For now.',
      neutral:   'Watching. Always watching. Taking notes.',
      resentful: 'Has begun influencing your other henchmen. Subtly.',
      hostile:   'Is selling your information. Has been for two weeks. You noticed now.',
    },
  },

  circuit_breaker: {
    powerClass:    'TECHNOKINESIS — INTEGRATED CYBERNETICS',
    threatLevel:   7,
    powerSummary:  'Circuit Breaker interfaces directly with technology — no hardware required. She can hack encrypted systems by touch, communicate through electrical infrastructure, and disable any networked device within 30 metres. Her cybernetic augmentations are self-maintaining.',
    powerAtMax:    'At full development: can tap hero communication channels directly, deploy autonomous electronic drones, and upload her consciousness into networked systems temporarily for perfect reconnaissance.',
    specialAbility: {
      name: 'Signal Intercept',
      desc: 'Once per week, Circuit Breaker taps into hero communication channels — revealing exactly which district each active hero will patrol next week.',
      icon: '💻',
    },
    personalityAttrs: { ambition:5, nerve:8, ego:4 },
    loyaltyBehaviour: {
      devoted:   'Has optimised her schedule around yours. Efficient devotion.',
      loyal:     'Reliable. Delivers on specifications. Expects the same.',
      neutral:   'Professional engagement. Will flag inefficiencies.',
      resentful: 'Begins documenting everything. A bad sign.',
      hostile:   'Has given notice. Properly. With two weeks handover.',
    },
  },

  wraith: {
    powerClass:    'INTANGIBILITY — CLASSIFIED / DISPUTED',
    threatLevel:   9,
    powerSummary:  'Wraith exists in a state of partial phase with physical reality. She can pass through solid matter, become visually imperceptible, and operate in spaces that should be inaccessible. Three agencies dispute whether her power is physical or something else entirely. She has not clarified.',
    powerAtMax:    'At full development: can bring others into phase with her, extract objects from locked vaults by walking through the walls, and deliver a "death touch" from phase — instantly defeating a target at full health.',
    specialAbility: {
      name: 'Phase Extract',
      desc: 'Once per month, Wraith can phase through any vault, cell, or locked space — extracting one item or person without triggering any security system.',
      icon: '👻',
    },
    personalityAttrs: { ambition:4, nerve:10, ego:1 },
    loyaltyBehaviour: {
      devoted:   'Still here. That means something from her.',
      loyal:     'Does what is required. Nothing more or less.',
      neutral:   'Present. Watching.',
      resentful: '.',
      hostile:   'Was not there one morning. Left nothing.',
    },
  },

  the_broker: {
    powerClass:    'INFORMATION NETWORK — CIVILIAN COVER',
    threatLevel:   8,
    powerSummary:  'The Broker has no superpower. What he has is better: complete information. He maintains a network of informants across every major institution in Goldenharbour. He knows which heroes are compromised, which officials are for sale, and which of your rivals are having financial difficulties.',
    powerAtMax:    'At full development: can predict hero movements two weeks in advance, permanently blackmail any city official for ongoing benefits, and run a parallel operation weekly at no cost using his own resources.',
    specialAbility: {
      name: 'Guaranteed Intel',
      desc: 'Once per operation, The Broker can purchase guaranteed success information — paying £1,500 to add +20% to any operation\'s success chance through inside knowledge.',
      icon: '📋',
    },
    personalityAttrs: { ambition:8, nerve:6, ego:7 },
    loyaltyBehaviour: {
      devoted:   'Has turned down three better offers this month. He will mention this.',
      loyal:     'Reliable. Expensive. Worth it.',
      neutral:   'Professional. Business is business.',
      resentful: 'Is quietly assessing alternatives. Has three lined up.',
      hostile:   'Is selling your schedule to the highest bidder. Has been for a week.',
    },
  },
};

// ── STANDING ORDERS ───────────────────────────────────────
const STANDING_ORDERS = {
  prioritise_notoriety: {
    id: 'prioritise_notoriety', label: 'Prioritise High-Profile Operations',
    desc: 'Assign this operative to spectacle and high-notoriety ops first.',
    icon: '📣',
    effect: { notorietyMod: 1.15, moraleDelta: +3 },
  },
  stay_back: {
    id: 'stay_back', label: 'Hold Back in Combat',
    desc: 'Operate from the rear. Lower combat contribution but reduces injury risk.',
    icon: '🛡',
    effect: { combatRoleMod: 0.7, survivalBonus: 0.3 },
  },
  report_heroes: {
    id: 'report_heroes', label: 'Monitor Hero Movement',
    desc: 'Dedicate time to watching the heroes. Grants early warning of hero state changes.',
    icon: '👁',
    effect: { heroWarningBonus: true },
  },
  focus_training: {
    id: 'focus_training', label: 'Focus on Development',
    desc: 'Accelerate training. Reduces training time by 1 week per path.',
    icon: '📚',
    effect: { trainingSpeedBonus: 1 },
  },
  cover_district: {
    id: 'cover_district', label: 'Hold the District',
    desc: 'Treat assigned district as primary responsibility. +20% deployment yield.',
    icon: '📍',
    effect: { deploymentMod: 1.20 },
  },
  aggressive: {
    id: 'aggressive', label: 'Maximum Aggression',
    desc: 'Go in hard. +15% damage in combat but more likely to be targeted.',
    icon: '⚔',
    effect: { combatDamageMod: 1.15, targetPriority: true },
  },
  low_profile: {
    id: 'low_profile', label: 'Maintain Low Profile',
    desc: 'Stay out of the news. -30% heat generated from all activities.',
    icon: '🤫',
    effect: { heatMod: 0.7 },
  },
  intel_sweep: {
    id: 'intel_sweep', label: 'Run Intel Sweeps',
    desc: 'Spend downtime gathering information. +8 intel progress on current target hero per week.',
    icon: '🔍',
    effect: { intelBonus: 8 },
  },
};

// ── DIRECT ADDRESS OPTIONS ────────────────────────────────
const DIRECT_ADDRESS = {

  knuckledust: {
    task:      { villain: 'I have a task that requires your specific capabilities.', response: { high: 'Tell me where to be.', mid: 'What kind of task?', low: 'Depends what it pays.' } },
    praise:    { villain: 'Your performance last week was noted. Well done.', response: { high: 'Good. That\'s what I\'m here for.', mid: 'Right. Okay.', low: 'Noted that you noticed.' } },
    concern:   { villain: 'There are concerns about your commitment.', response: { high: 'I\'ve been here every time you needed me. What concerns?', mid: 'What concerns?', low: 'Then we should talk.' } },
    authority: { villain: 'I\'m expanding your authority in this operation.', response: { high: 'Just tell me what you need.', mid: 'Alright. What does that mean exactly?', low: 'I\'ll need more than authority.' } },
    warning:   { villain: 'Prepare for a high-risk operation.', response: { high: 'Good. I was getting restless.', mid: 'How high-risk?', low: 'What\'s in it for me?' } },
  },

  static_cling: {
    task:      { villain: 'I have a task that requires your specific capabilities.', response: { high: 'Of course. I\'ll do my best. I won\'t let you down.', mid: 'I can try. What specifically?', low: 'I\'ll try. No promises about the sparking.' } },
    praise:    { villain: 'Your performance last week was noted. Well done.', response: { high: 'Really? That means — thank you. I was worried it wasn\'t good enough.', mid: 'Oh. Thank you. That\'s good to hear.', low: 'I messed up the third part though.' } },
    concern:   { villain: 'There are concerns about your commitment.', response: { high: 'I can do better. Tell me what I\'m doing wrong.', mid: 'I didn\'t know. I\'m sorry.', low: 'I just — I\'m trying.' } },
    authority: { villain: 'I\'m expanding your authority in this operation.', response: { high: 'That\'s — okay. I can do that. I think I can do that.', mid: 'Oh. Okay. What does that involve?', low: 'I\'m not sure I\'m ready for that.' } },
    warning:   { villain: 'Prepare for a high-risk operation.', response: { high: 'How high-risk? Specifically?', mid: 'I\'ll be ready. Probably.', low: 'How bad are we talking?' } },
  },

  mime: {
    task:      { villain: 'I have a task that requires your specific capabilities.', response: { high: '[A single nod]', mid: '[Tilts head. Gestures for more information]', low: '[Considers. Then a slow nod]' } },
    praise:    { villain: 'Your performance last week was noted. Well done.', response: { high: '[A small, precise bow]', mid: '[A thumbs up. Returns to whatever he was doing]', low: '[A photograph of a sunset left on your desk later]' } },
    concern:   { villain: 'There are concerns about your commitment.', response: { high: '[Stops. Looks directly at you. A long pause. Then continues walking]', mid: '[A questioning expression]', low: '[Leaves a blank notecard on your desk]' } },
    authority: { villain: 'I\'m expanding your authority in this operation.', response: { high: '[Nods once. Seems satisfied]', mid: '[Raises an eyebrow. Gestures: what does that mean?]', low: '[Shrugs. Will figure it out]' } },
    warning:   { villain: 'Prepare for a high-risk operation.', response: { high: '[Already prepared. Was waiting for you to ask]', mid: '[Nods. Begins making preparations immediately]', low: '[A drawing of a clock on your desk]' } },
  },

  frostbite: {
    task:      { villain: 'I have a task that requires your specific capabilities.', response: { high: 'Specify the parameters and I\'ll prepare accordingly.', mid: 'What are the requirements?', low: 'Forward the brief. I\'ll review it.' } },
    praise:    { villain: 'Your performance last week was noted. Well done.', response: { high: 'I\'m aware. I\'ve sent you my full performance analysis.', mid: 'Thank you. I had some concerns about the exit timing.', low: 'I\'ve noted three areas for improvement.' } },
    concern:   { villain: 'There are concerns about your commitment.', response: { high: 'I would like those concerns documented and addressed directly.', mid: 'What specifically?', low: 'I am performing to specification.' } },
    authority: { villain: 'I\'m expanding your authority in this operation.', response: { high: 'I\'ll require a full brief and clear parameters.', mid: 'Define the scope.', low: 'I\'ll need that in writing.' } },
    warning:   { villain: 'Prepare for a high-risk operation.', response: { high: 'Define high-risk. Quantify the risk coefficient.', mid: 'I\'ll prepare a contingency plan.', low: 'I\'ll adjust my insurance accordingly.' } },
  },

  puppeteer: {
    task:      { villain: 'I have a task that requires your specific capabilities.', response: { high: 'Of course. I\'ve been expecting this conversation.', mid: 'Interesting. Tell me more about why you chose me.', low: 'I\'m listening. Though I already know what you\'re going to say.' } },
    praise:    { villain: 'Your performance last week was noted. Well done.', response: { high: 'I appreciate you saying so. Your opinion matters to me — more than you know.', mid: 'Your observation is accurate. I performed well.', low: 'You noticed the surface. There was considerably more happening.' } },
    concern:   { villain: 'There are concerns about your commitment.', response: { high: 'I\'m more committed to this arrangement than you are. We both know it.', mid: 'Define your concerns. Precisely.', low: 'You should think carefully about why you\'re raising this.' } },
    authority: { villain: 'I\'m expanding your authority in this operation.', response: { high: 'Good. There\'s been a vacancy in that area I\'ve been eyeing.', mid: 'Interesting. I\'ll consider how best to use it.', low: 'Generous. I wonder what you want in return.' } },
    warning:   { villain: 'Prepare for a high-risk operation.', response: { high: 'I\'ve been prepared for three weeks.', mid: 'High-risk for whom, exactly?', low: 'Define high-risk. Your threshold and mine may differ.' } },
  },

  wraith: {
    task:      { villain: 'I have a task that requires your specific capabilities.', response: { high: '.', mid: '[She\'s already left to do it]', low: '...' } },
    praise:    { villain: 'Your performance last week was noted. Well done.', response: { high: '.', mid: '[A nod]', low: '[Nothing. But she doesn\'t leave]' } },
    concern:   { villain: 'There are concerns about your commitment.', response: { high: 'I\'m still here.', mid: '[Long pause] That\'s surprising.', low: '.' } },
    authority: { villain: 'I\'m expanding your authority in this operation.', response: { high: '[No response. But she takes the brief]', mid: '[A slight tilt of the head]', low: '[Nothing. But she seems to have noted it]' } },
    warning:   { villain: 'Prepare for a high-risk operation.', response: { high: '[She\'s been prepared since she arrived]', mid: '.', low: '[Looks at you. Then away. Begins preparing]' } },
  },

  the_broker: {
    task:      { villain: 'I have a task that requires your specific capabilities.', response: { high: 'Of course. I\'ve already done some preliminary research.', mid: 'What\'s the budget?', low: 'My time has a value. You know this.' } },
    praise:    { villain: 'Your performance last week was noted. Well done.', response: { high: 'Good. I\'ve turned down two better offers this week alone. Remember that.', mid: 'I always perform well. That\'s what you\'re paying for.', low: 'A compliment. Noted. Not the same as compensation.' } },
    concern:   { villain: 'There are concerns about your commitment.', response: { high: 'My commitment is to the arrangement. The arrangement remains lucrative.', mid: 'State your concerns. I may be able to address them, for a fee.', low: 'Perhaps we should renegotiate terms.' } },
    authority: { villain: 'I\'m expanding your authority in this operation.', response: { high: 'That\'s worth something. I\'ll note it.', mid: 'Define the compensation adjustment.', low: 'Authority without additional compensation is just extra work.' } },
    warning:   { villain: 'Prepare for a high-risk operation.', response: { high: 'I\'ve already identified three exit strategies.', mid: 'High-risk means additional compensation.', low: 'Risk premium applies. My rate goes up.' } },
  },

  circuit_breaker: {
    task:      { villain: 'I have a task that requires your specific capabilities.', response: { high: 'Systems are ready. What are the specifications?', mid: 'What\'s the target infrastructure?', low: 'Forward the technical brief.' } },
    praise:    { villain: 'Your performance last week was noted. Well done.', response: { high: 'I\'ve identified three optimisations for the next run.', mid: 'Acknowledged. I wasn\'t satisfied with the network response time.', low: 'The job was within parameters.' } },
    concern:   { villain: 'There are concerns about your commitment.', response: { high: 'Cite specific examples. I\'ll address each one.', mid: 'That\'s unexpected. What specifically?', low: 'Noted. I\'ll review my performance logs.' } },
    authority: { villain: 'I\'m expanding your authority in this operation.', response: { high: 'Understood. I\'ll update my access protocols accordingly.', mid: 'Define scope. I need clear parameters.', low: 'I\'ll need system access credentials to match.' } },
    warning:   { villain: 'Prepare for a high-risk operation.', response: { high: 'Systems have been at 97% readiness for two weeks.', mid: 'What are the target systems?', low: 'Define risk parameters.' } },
  },
};
