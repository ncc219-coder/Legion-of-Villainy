// data/lair_facilities.js — Lair facility/object catalogue (bible 8.2 + Appendix C)
//
// Facilities are furnished multi-tile rooms; defensive props remain one tile.
// `capability` is the gameplay hook other systems key off (e.g. missions
// checking for a vehicle bay, Milestone G checking for holding cells).
// `raidValue` documents why a hostile force would care about this room —
// consumed by Milestone C (same-Canvas raids).

const LAIR_FACILITIES = {
  signature_chamber: {
    id:'signature_chamber', label:'Personal Sanctum', family:'personal',
    cost:0, weeklyCost:0, colorHex:'#f0d64b', capability:'signature',
    desc:'The Supervillain’s personal room and the visual heart of the headquarters.',
    raidValue:'A symbolic and practical centre of power; damaging it strikes directly at the leader.',
    hidden:true, unsellable:true, unique:true, tier:0, staffRequired:0,
  },
  command_centre: {
    id: 'command_centre', label: 'Command Centre', family: 'strategic',
    cost: 800, weeklyCost: 20, colorHex: '#f5e642',
    capability: 'command',
    desc: 'Mission planning capacity and organisation control.',
    raidValue: 'High-value target; losing it can disrupt command during a raid.',
    tier:1, staffRequired:2, staffRole:'operations', staffEffect:'Runs doctrine, planning and organisation-wide mission support.', unique:true,
  },
  intel_room: {
    id: 'intel_room', label: 'Intelligence Room', family: 'strategic',
    cost: 900, weeklyCost: 25, colorHex: '#44aaff',
    capability: 'intel',
    desc: 'Tracks hero patrols, agencies and locations.',
    raidValue: 'Contains sensitive intel attackers may seize or destroy.',
    tier:2, staffRequired:2, staffRole:'operations', staffEffect:'Produces Intel after operations and enables counter-surveillance.', unlock:{facilities:['command_centre'],successes:1},
  },
  cyber_suite: {
    id: 'cyber_suite', label: 'Cyber Suite', family: 'strategic',
    cost: 1100, weeklyCost: 30, colorHex: '#00ccaa',
    capability: 'cyber',
    desc: 'Enables hacking missions and police/corporate data access.',
    raidValue: 'Draws trace/agency attention if discovered.',
    tier:3, staffRequired:2, staffRole:'technical', staffEffect:'Produces Intel and runs city-network actions.', unlock:{facilities:['intel_room'],successes:2,infamy:8},
  },
  research_lab: {
    id: 'research_lab', label: 'Research Laboratory', family: 'strategic',
    cost: 1500, weeklyCost: 40, colorHex: '#44dd88',
    capability: 'research',
    desc: 'Processes stolen technology and power data into prototypes.',
    raidValue: 'Fragile, high-value equipment; scientist safety matters.',
    tier:3, staffRequired:3, staffRole:'technical', staffEffect:'Produces Research and operates permanent projects.', unlock:{facilities:['workshop'],missionTag:'tech',missionTagCount:1,successes:2},
  },
  workshop: {
    id: 'workshop', label: 'Workshop / Armoury', family: 'support',
    cost: 700, weeklyCost: 20, colorHex: '#dd8844',
    capability: 'workshop',
    desc: 'Builds gear, countermeasures, traps and vehicle parts.',
    raidValue: 'Explosive or valuable stock is a sabotage/theft target.',
    tier:1, staffRequired:2, staffRole:'technical', staffEffect:'Recovers Materials and assembles mission equipment.',
  },
  vehicle_bay: {
    id: 'vehicle_bay', label: 'Vehicle Bay', family: 'support',
    cost: 1300, weeklyCost: 35, colorHex: '#888888',
    capability: 'vehicle',
    desc: 'Stores and upgrades extraction vehicles.',
    raidValue: 'Provides a raid escape route; vehicles can be stolen or damaged.',
    tier:2, staffRequired:2, staffRole:'logistics', staffEffect:'Maintains vehicles and keeps mission transport available.', unlock:{facilities:['workshop'],successes:2},
  },
  barracks: {
    id: 'barracks', label: 'Barracks', family: 'support',
    cost: 600, weeklyCost: 25, colorHex: '#cc7733',
    capability: 'barracks',
    desc: 'Supports Minion capacity and quality.',
    raidValue: 'Source of defensive Minion waves; also an attacker staging target.',
    tier:1, staffRequired:0, staffRole:'personnel', staffEffect:'Adds eight Minion capacity and opens recruitment and workforce command.',
  },
  villain_quarters: {
    id: 'villain_quarters', label: 'Villain Quarters', family: 'personnel',
    cost: 500, weeklyCost: 15, colorHex: '#9944cc',
    capability: 'quarters',
    desc: 'Morale, privacy and status for a named Villain.',
    raidValue: 'Personal space; damage or intrusion here affects relationships.',
    tier:1, staffRequired:0, staffRole:'personnel', staffEffect:'Provides named-Villain capacity without consuming Minion staff.',
  },
  medical_bay: {
    id: 'medical_bay', label: 'Medical Room', family: 'personnel',
    cost: 750, weeklyCost: 20, colorHex: '#dd4466',
    capability: 'medical',
    desc: 'Improves injury recovery speed.',
    raidValue: 'Injured team members present here are vulnerable during a raid.',
    tier:2, staffRequired:2, staffRole:'medical', staffEffect:'Reduces fatigue and supports treatment between operations.', unlock:{facilities:['barracks'],successes:1},
  },
  vault: {
    id: 'vault', label: 'Vault', family: 'security',
    cost: 1000, weeklyCost: 15, colorHex: '#e6b800',
    capability: 'vault',
    desc: 'Stores cash, artefacts and valuable items.',
    raidValue: 'Primary theft target; reinforced protection matters.',
    tier:2, staffRequired:1, staffRole:'security', staffEffect:'Protects the selected cash reserve during raids.', unlock:{facilities:['command_centre'],successes:2}, unique:true,
  },
  holding_cells: {
    id: 'holding_cells', label: 'Holding Cells', family: 'security',
    cost: 1200, weeklyCost: 25, colorHex: '#666699',
    capability: 'holding',
    desc: 'Enables kidnapping, captive, ransom and side-switching mechanics.',
    raidValue: 'Hero rescue target; containment failure can release captives.',
    tier:3, staffRequired:2, staffRole:'security', staffEffect:'Guards prisoners and enables questioning, deals and ransom processing.', unlock:{facilities:['security_control'],infamy:10,successes:3},
  },
  security_control: {
    id: 'security_control', label: 'Security Control', family: 'security',
    cost: 1100, weeklyCost: 30, colorHex: '#dd2222',
    capability: 'security',
    desc: 'Cameras, alarms, locks and access systems.',
    raidValue: 'Critical node; attackers can disable networked defences here.',
    tier:2, staffRequired:2, staffRole:'security', staffEffect:'Reduces Exposure and coordinates automated lair defences.', unlock:{facilities:['command_centre'],successes:2}, unique:true,
  },
  training_room: {
    id: 'training_room', label: 'Training Area', family: 'personnel',
    cost: 650, weeklyCost: 15, colorHex: '#33aadd',
    capability: 'training',
    desc: 'Improves combat and coordination skills over time.',
    raidValue: 'Low direct raid value; useful staging area in defence.',
    tier:2, staffRequired:2, staffRole:'personnel', staffEffect:'Develops Minion specialisms and improves field readiness.', unlock:{facilities:['barracks'],successes:2}, unique:true,
  },
  meeting_room: {
    id: 'meeting_room', label: 'Meeting Room', family: 'strategic',
    cost: 550, weeklyCost: 10, colorHex: '#aabb44',
    capability: 'meeting',
    desc: 'Hosts rival negotiations and recruitment conversations.',
    raidValue: 'Diplomatic event space; low direct raid value.',
    tier:1, staffRequired:1, staffRole:'operations', staffEffect:'Supports Villain recruitment and slowly develops Influence.',
  },
  escape_tunnel: {
    id: 'escape_tunnel', label: 'Escape Tunnel', family: 'security',
    cost: 1400, weeklyCost: 10, colorHex: '#775533',
    capability: 'escape',
    desc: 'Improves leader/team evacuation from raids.',
    raidValue: 'Physical extraction point attackers may discover or block.',
    tier:3, staffRequired:1, staffRole:'logistics', staffEffect:'Maintains escape routes and improves mission and raid evacuation.', unlock:{facilities:['security_control'],successes:4,heat:20}, unique:true,
  },
  containment_wing: {
    id: 'containment_wing', label: 'Advanced Containment', family: 'security',
    cost: 3200, weeklyCost: 60, colorHex: '#cc2255',
    capability: 'containment',
    desc: 'High-tier hero captivity, power-dependent.',
    raidValue: 'Expensive and major attention if discovered or breached.',
    tier:4, staffRequired:3, staffRole:'security', staffEffect:'Safely holds powerful heroes and reduces escape risk.', unlock:{facilities:['holding_cells','research_lab'],successes:6,infamy:25}, requiresInfamy: 25, unique:true,
  },

  // ── DEFENSIVE OBJECTS (bible 8.3) — small, cheap, scattered rather than
  // room-sized facilities. Cameras/sensors quietly lower raid probability;
  // turrets are the one with a real active-combat effect (RaidEngine).
  security_camera: {
    id: 'security_camera', label: 'Security Camera', family: 'defense',
    cost: 250, weeklyCost: 5, colorHex: '#556677',
    capability: 'defense_passive',
    desc: 'Quietly reduces the chance of a raid catching the Legion unprepared.',
    raidValue: 'A networked camera attackers may disable to blind Security Control.',
    raidRiskModifier: -0.03,
    tier:1, staffRequired:0,
  },
  motion_sensor: {
    id: 'motion_sensor', label: 'Motion Sensor', family: 'defense',
    cost: 200, weeklyCost: 5, colorHex: '#557755',
    capability: 'defense_passive',
    desc: 'Early warning against infiltration.',
    raidValue: 'Low value target; mainly a nuisance to disable.',
    raidRiskModifier: -0.02,
    tier:2, staffRequired:0, unlock:{facilities:['command_centre'],successes:1},
  },
  automated_turret: {
    id: 'automated_turret', label: 'Automated Turret', family: 'defense',
    cost: 900, weeklyCost: 25, colorHex: '#dd6622',
    capability: 'defense_active',
    desc: 'Fires on hostile units that stray within range during a raid.',
    raidValue: 'Attackers may prioritise destroying it before advancing.',
    tier:3, staffRequired:0, unlock:{facilities:['workshop','security_control'],successes:3,infamy:10},
  },
  barricade: {
    id: 'barricade', label: 'Barricade', family: 'defense',
    cost: 150, weeklyCost: 0, colorHex: '#997744',
    capability: 'defense_passive',
    desc: 'Cheap, ugly, and slightly discourages casual intrusion.',
    raidValue: 'Minimal — mostly cosmetic deterrence.',
    raidRiskModifier: -0.02,
    tier:1, staffRequired:0,
  },
};

const LAIR_FACILITY_FAMILIES = {
  strategic:{id:'strategic',label:'COMMAND & INTELLIGENCE',shortLabel:'COMMAND',description:'Planning, information, research and criminal diplomacy.',order:1},
  support:{id:'support',label:'OPERATIONS & LOGISTICS',shortLabel:'OPERATIONS',description:'Equipment, vehicles and the Minion infrastructure that keeps the Legion moving.',order:2},
  personnel:{id:'personnel',label:'PERSONNEL & WELFARE',shortLabel:'PERSONNEL',description:'Living space, recovery and training for the organisation.',order:3},
  security:{id:'security',label:'SECURITY & CONTAINMENT',shortLabel:'SECURITY',description:'Protects money, prisoners, escape routes and headquarters access.',order:4},
  defense:{id:'defense',label:'TACTICAL DEFENCES',shortLabel:'DEFENCE',description:'One-cell defensive fixtures supporting the walk-in rooms.',order:5},
};
