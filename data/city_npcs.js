// city_npcs.js — Goldenharbour's power players

const CITY_NPCS = {

  drake: {
    id: 'drake', name: 'Commissioner Harlan Drake',
    title: 'Chief of Police', icon: '🚔',
    portrait: 'drake.png',
    colorHex: '#c8960a',
    personality: 'methodical, career-driven, incorruptible',
    district: 'government',
    leverage: 'being_blackmailed',      // discoverable at intel tier 2
    leverageDesc: 'Drake is being blackmailed by a former informant over a case he buried in 2009.',
    baseDisposition: 'unaware',          // unaware | suspicious | investigating | hostile | crusading
    greed: 0,                            // 0-10: how bribable
    fearThreshold: 8,                    // how much intimidation it takes to move disposition
    weeklyAction: {
      unaware:      { type: 'nothing',     desc: 'Focused on routine crime statistics.' },
      suspicious:   { type: 'heat',        amount: 5,  desc: 'Increasing patrols in high-activity areas.' },
      investigating:{ type: 'heat',        amount: 12, desc: 'Task force actively investigating reports of a supervillain.' },
      hostile:      { type: 'hero_boost',  heroBoost: 15, desc: 'Coordinating with known heroes. Hero response times faster.' },
      crusading:    { type: 'federal',     amount: 10, desc: 'Requesting federal support. Federal heat rising.' },
    },
    dialogue: {
      unaware:      "Commissioner Drake is focused on the city's organised crime problem. No sign he suspects anything unusual.",
      suspicious:   "Drake has noticed the pattern. He's not sure what he's dealing with yet — but he's paying attention.",
      investigating:"The Commissioner has opened a formal investigation. He's building a file.",
      hostile:      "Drake has declared war. He's called in every favour he has and is working directly with hero response teams.",
      crusading:    "Drake has gone public. He's on every news channel calling it a crisis. This has federal attention now.",
    },
    interactionOptions: {
      intimidate: { minHeat: 0,         henchReq: ['knuckledust','wraith'],      desc: 'Send a message. Slows his investigation by one level.' },
      bribe:      { minCash: 8000,      available: false,                         desc: 'Drake cannot be bought.' },
      cultivate:  { minWeeks: 4,        desc: 'Build an unlikely back-channel. Requires patience.' },
      expose:     { requiresLeverage: true, leverageId: 'drake_blackmail',        desc: 'Release the 2009 case files to Solis.' },
      kidnap:     { minHench: 2,        heatCost: 30,                             desc: 'Extreme. Removes him for 4 weeks. Causes federal response.' },
    },
  },

  voss: {
    id: 'voss', name: 'Mayor Eliza Voss',
    title: 'Mayor of Goldenharbour', icon: '🏛',
    portrait: 'voss.png',
    colorHex: '#3a8fd4',
    personality: 'pragmatic, poll-driven, morally flexible',
    district: 'midtown',
    leverage: 'campaign_donors',
    leverageDesc: 'Voss accepted campaign donations from Holt\'s shell companies. She knows it. He knows it.',
    baseDisposition: 'unaware',
    greed: 8,
    fearThreshold: 4,
    weeklyAction: {
      unaware:      { type: 'nothing',     desc: 'Focused on the upcoming budget vote.' },
      suspicious:   { type: 'nothing',     desc: 'Quietly asking Drake for an assessment.' },
      investigating:{ type: 'heat',        amount: 5,  desc: 'Has commissioned a public safety review.' },
      hostile:      { type: 'hero_boost',  heroBoost: 10, desc: 'Increased city hero liaison budget.' },
      crusading:    { type: 'heat',        amount: 15, desc: 'Running for re-election on a supervillain crackdown platform.' },
    },
    dialogue: {
      unaware:      'Mayor Voss is consumed with the city budget. She has no idea anything unusual is happening.',
      suspicious:   "Voss has seen the headlines. She's asked Drake for a briefing but isn't treating it as a priority yet.",
      investigating:"The Mayor has made public safety her talking point this quarter. Resources are flowing to Drake's office.",
      hostile:      "Voss has decided this is her re-election issue. She's all in against you now.",
      crusading:    "Voss is running a crusade campaign. The entire city administration is aligned against you.",
    },
    interactionOptions: {
      intimidate: { henchReq: ['knuckledust','the_puppeteer'], desc: 'Remind her what priorities really matter.' },
      bribe:      { minCash: 5000, desc: 'Redirect police resources. She\'ll accept — quietly.' },
      cultivate:  { minWeeks: 3,   desc: 'Position yourself as a solution to the city\'s problems.' },
      expose:     { requiresLeverage: true, leverageId: 'voss_donors', desc: 'Leak the donor connections to Solis. Ends her career.' },
      blackmail:  { requiresLeverage: true, desc: 'Private pressure. She cooperates or the story runs.' },
    },
  },

  solis: {
    id: 'solis', name: 'Petra Solis',
    title: 'Editor, Goldenharbour Gazette', icon: '📰',
    portrait: 'solis.png',
    colorHex: '#d4450f',
    personality: 'principled, ambitious, anti-establishment',
    district: 'university',
    leverage: 'source_protection',
    leverageDesc: 'Solis burned a source two years ago to protect a bigger story. The source knows.',
    baseDisposition: 'unaware',
    greed: 2,
    fearThreshold: 6,
    activeStory: null,   // what she's currently investigating
    weeklyAction: {
      unaware:      { type: 'gazette_neutral', desc: 'Running a corruption investigation into the Financial District.' },
      suspicious:   { type: 'heat',            amount: 5,  desc: 'Running a story on unusual incidents around the city.' },
      investigating:{ type: 'heat',            amount: 15, desc: 'Running a major exposé on supervillain activity.' },
      hostile:      { type: 'hero_profile',    desc: 'Running hero profiles — boosting public trust in heroes.' },
      crusading:    { type: 'heat',            amount: 20, desc: 'Full editorial crusade. Every edition features the villain threat.' },
    },
    dialogue: {
      unaware:      "Solis is deep in a Financial District corruption story. She hasn't looked up from that yet.",
      suspicious:   "Solis noticed the pattern of incidents. She's asking questions. She's good at this.",
      investigating:"Solis is running the story of her career. She knows more than you'd like.",
      hostile:      "Solis has made you her cause. Every week another piece. Heroes are being lionised in print.",
      crusading:    "Solis is fully mobilised. The Gazette is running a daily series. The city is reading it.",
    },
    interactionOptions: {
      intimidate:  { henchReq: ['wraith','silhouette'], desc: 'She\'s harder to rattle than she looks. Might backfire.' },
      cultivate:   { minWeeks: 3, desc: 'Feed her a better story. She\'ll chase that instead.' },
      feed_story:  { desc: 'Give her dirt on Holt, Voss, or Drake. She\'ll run it. Changes her focus.' },
      expose:      { requiresLeverage: true, desc: 'Expose the source incident. Destroys her credibility.' },
      plant_story: { henchReq: ['circuit_breaker','the_broker'], desc: 'Plant a false narrative. Redirects public attention.' },
    },
  },

  holt: {
    id: 'holt', name: 'Vincent Holt',
    title: 'Crime Boss, Old Town', icon: '🎰',
    portrait: 'holt.png',
    colorHex: '#8a3a8a',
    personality: 'patient, territorial, professionally respectful',
    district: 'oldtown',
    leverage: 'offshore_accounts',
    leverageDesc: 'Three accounts in different jurisdictions. The details are on a hard drive in a warehouse in the Harbour District.',
    baseDisposition: 'unaware',
    greed: 7,
    fearThreshold: 5,
    weeklyAction: {
      unaware:      { type: 'nothing',    desc: 'Running his business. Hasn\'t noticed you.' },
      suspicious:   { type: 'interfere',  opPenalty: -10, desc: 'His people are watching. Operations in Old Town harder.' },
      investigating:{ type: 'interfere',  opPenalty: -20, desc: 'Holt is actively disrupting your operations in his territory.' },
      hostile:      { type: 'interfere',  opPenalty: -30, desc: 'Holt has declared competition. Serious interference.' },
      crusading:    { type: 'tip_off',    desc: 'Holt is tipping off Drake. Holt and Drake working together is unusual.' },
    },
    dialogue: {
      unaware:      "Holt is running his operations as normal. He doesn't know you exist yet.",
      suspicious:   "Word has reached Holt that someone new is operating in the city. He's watching.",
      investigating:"Holt has identified you as competition. He's not called Drake yet — that would be beneath him. But he's moving.",
      hostile:      "Holt has decided you're a problem. He doesn't call the police. He solves problems directly.",
      crusading:    "Holt has done the unthinkable — he's made a deal with Drake. A common enemy.",
    },
    interactionOptions: {
      negotiate:   { minCash: 3000, desc: 'Pay a territory fee. Holt respects business. Reduces interference.' },
      intimidate:  { henchReq: ['knuckledust','frostbite'], desc: 'He responds to strength. Might work.' },
      cultivate:   { minWeeks: 5, desc: 'Build a working relationship. Holt as an ally is genuinely useful.' },
      expose:      { requiresLeverage: true, desc: 'The offshore accounts go to Drake. Holt goes to prison.' },
      eliminate:   { minHench: 3, desc: 'Risky. Creates a power vacuum that may be worse.' },
    },
  },

  osei: {
    id: 'osei', name: 'Dr. Amara Osei',
    title: 'Professor, Metahuman Studies', icon: '🔬',
    portrait: 'osei.png',
    colorHex: '#2adb8a',
    personality: 'curious, ethical, genuinely excited about the science',
    district: 'university',
    leverage: 'source_protection',
    leverageDesc: 'Osei\'s last research paper had a significant methodological error she concealed from her co-authors.',
    baseDisposition: 'unaware',
    greed: 1,
    fearThreshold: 7,
    weeklyAction: {
      unaware:      { type: 'nothing',       desc: 'Publishing research on metahuman physiology.' },
      suspicious:   { type: 'hero_intel',    amount: 1,  desc: 'Analysing incident reports. Slowly building a picture.' },
      investigating:{ type: 'hero_intel',    amount: 2,  desc: 'Her analysis is helping heroes understand villain capabilities.' },
      hostile:      { type: 'hero_intel',    amount: 3,  desc: 'She\'s profiling villain patterns. Heroes are adapting.' },
      crusading:    { type: 'id_risk',       desc: 'She may be close to identifying the villain\'s real identity.' },
    },
    dialogue: {
      unaware:      "Dr. Osei is absorbed in her research. Nothing about you has crossed her desk.",
      suspicious:   "She's noticed the incident pattern. She's framing it as a research question — her instinct is curiosity, not alarm.",
      investigating:"Osei is building a capability profile. She doesn't know who you are but she's understanding what you can do.",
      hostile:      "Her research is being used operationally. Heroes are adapting based on her analysis.",
      crusading:    "She's close. Her pattern recognition is exceptional. This needs to be resolved.",
    },
    interactionOptions: {
      cultivate:   { minWeeks: 4, desc: 'She\'s recruitable if you appeal to her curiosity. Requires low notoriety.' },
      intimidate:  { henchReq: ['wraith'], desc: 'She\'ll stop — but she won\'t forget. And she\'ll tell someone.' },
      recruit:     { requiresCultivated: true, maxNotoriety: 45, desc: 'Turn her research to your advantage. Rare outcome.' },
      fund:        { minCash: 4000, desc: 'Anonymous research grant redirects her focus entirely.' },
      burn_lab:    { heatCost: 20, desc: 'Destroys her research. Crude but effective. Sets her back 4 weeks.' },
    },
  },

  webb: {
    id: 'webb', name: 'Senator Marcus Webb',
    title: 'Federal Oversight Committee', icon: '🏛',
    portrait: 'webb.png',
    colorHex: '#cc2222',
    personality: 'ambitious, nationally minded, genuinely dangerous',
    district: 'government',
    leverage: 'financial_history',
    leverageDesc: 'Webb\'s investment portfolio shows foreknowledge of three city contracts. Technically legal. Politically fatal.',
    baseDisposition: 'unaware',
    greed: 5,
    fearThreshold: 9,
    appearsAt: { federalHeat: 50 },     // only appears when federal heat >= 50
    weeklyAction: {
      unaware:      { type: 'nothing',    desc: 'Not paying attention to Goldenharbour.' },
      suspicious:   { type: 'federal',    amount: 5,  desc: 'Requesting briefings from Drake.' },
      investigating:{ type: 'federal',    amount: 15, desc: 'Formal federal investigation underway.' },
      hostile:      { type: 'hero_boost', heroBoost: 25, desc: 'Federal hero deployment authorised.' },
      crusading:    { type: 'federal',    amount: 25, desc: 'Full federal intervention. This is a national crisis now.' },
    },
    dialogue: {
      unaware:      "Webb hasn't heard of Goldenharbour's situation. He's focused on national issues.",
      suspicious:   "Someone in Webb's office mentioned the pattern of incidents. He's asked for a briefing.",
      investigating:"Webb has opened a federal investigation. This is escalating beyond local police.",
      hostile:      "Webb is personally overseeing the federal response. He's making this his career-defining issue.",
      crusading:    "Webb has declared a federal emergency. The full weight of the government is now involved.",
    },
    interactionOptions: {
      intimidate:  { henchReq: ['knuckledust','frostbite','wraith'], desc: 'Extremely high risk. Federal retaliation guaranteed.' },
      bribe:       { minCash: 15000, desc: 'He might take it. The amount would need to be significant.' },
      expose:      { requiresLeverage: true, desc: 'The investment records go to every outlet. Ends his career.' },
      cultivate:   { available: false, desc: 'Webb cannot be cultivated. He is not that kind of man.' },
    },
  },

  fixer: {
    id: 'fixer', name: 'The Fixer',
    title: 'Independent Contractor', icon: '🃏',
    portrait: 'fixer.png',
    colorHex: '#f5e642',
    personality: 'amoral, professional, deeply unreliable',
    district: null,      // roaming
    leverage: null,
    baseDisposition: 'unaware',
    greed: 10,
    fearThreshold: 3,
    appearsAt: { cityStability: 40 },   // appears when city stability drops below 40
    weeklyAction: {
      unaware:  { type: 'nothing',    desc: 'The Fixer is between jobs.' },
      aware:    { type: 'wildcard',   desc: 'The Fixer has noticed you. He may contact you — or someone else.' },
    },
    dialogue: {
      unaware:    "Nobody knows where the Fixer is. That's how he prefers it.",
      aware:      "The Fixer has noticed you. That's either very useful or very dangerous. Possibly both.",
    },
    interactionOptions: {
      hire:     { minCash: 6000, desc: 'Contract the Fixer for a specific task. He delivers. Usually.' },
      cultivate:{ minWeeks: 2,   desc: 'Build a working relationship. Cheaper rates. Marginally more reliable.' },
    },
  },
};

// NPC disposition levels in order
const NPC_DISPOSITION_LEVELS = ['unaware','suspicious','investigating','hostile','crusading'];

// City state structure
const CITY_STATE_DEFAULTS = {
  publicFear:       0,    // 0-100: how scared the public is
  politicalClimate: 50,   // 0-100: 0=anti-villain, 100=distracted/chaos
  mediaFocus:       50,   // 0-100: 0=villain story dominating, 100=other stories dominating
  cityStability:    80,   // 0-100: 100=stable, 0=chaos
  electionWeek:     null, // week number of upcoming election
};
