// data/mission_locations.js — Mission location catalogue (bible 11.2, Appendix B, Milestone D)
//
// A location is not one mission (11.2) — objectives[] lists what's available
// there. Arenas are hand-authored ASCII maps: '#' wall, '.' floor, 'E' entry,
// 'X' extraction, 'O' primary objective node, 'o' secondary objective node
// (for multi-node objectives like cargo pickups). Parsed into a grid by
// MissionEngine. Four locations are fully playable this milestone, each
// with a meaningfully different arena and objective per bible 16 — the rest
// of the Appendix B catalogue is real strategic content but arrives with
// Milestone H's content pass (marked comingSoon so planning code can list
// them honestly rather than pretending they're absent).

function parseArenaMap(lines) {
  const rows = lines.length, cols = lines[0].length;
  const grid = [];
  let entry = null, extraction = null;
  const objectives = [], secondary = [];
  for (let y = 0; y < rows; y++) {
    const row = [];
    for (let x = 0; x < cols; x++) {
      const ch = lines[y][x];
      if (ch === '#') row.push(1);
      else row.push(0);
      if (ch === 'E') entry = { x, y };
      if (ch === 'X') extraction = { x, y };
      if (ch === 'O') objectives.push({ x, y });
      if (ch === 'o') secondary.push({ x, y });
    }
    grid.push(row);
  }
  return { cols, rows, grid, entry, extraction, objectives, secondary };
}

const MISSION_LOCATIONS = {

  neighbourhood_bank: {
    id: 'neighbourhood_bank', name: 'Neighbourhood Bank', district: 'Midtown',
    locationType: 'bank', comingSoon: false,
    description: 'A modest branch bank. Forgiving, readable, and the traditional first job.',
    securityLevel: 1,
    guardProfile: { count: [1, 2], power: 3, hp: 3, speed: 2.0 },
    objectives: [
      { id: 'cash_robbery', label: 'Cash Robbery', operationType:'smash_and_grab', interactionTimeMs:1400, alarmPerNode:15, rewardType: 'cash', reward: [1200, 2200], heatGain: 8, notorietyGain: 4, activityTags: ['financial', 'crime'] },
      { id:'abduct_bank_auditor',label:'Abduct the Harrington Auditor',operationType:'abduction',interactionTimeMs:3600,alarmPerNode:28,rewardType:'captive',requiresFacility:'holding_cells',requiresCellSpace:true,captiveTarget:{type:'official',name:'Evelyn March',role:'Harrington Foundation auditor',publicFacts:'Knows which corporate books are real and which exist for regulators.',ransomValue:3600,intelValue:14},heatGain:15,notorietyGain:7,activityTags:['financial','corporate','crime','abduction'] },
    ],
    arena: parseArenaMap([
      '##############',
      '#............#',
      '#..##....##..#',
      '#............#',
      '#.....OO.....#',
      '#............#',
      '#..##....##..#',
      '#............#',
      'E............X',
      '##############',
    ]),
  },

  docklands_terminal: {
    id: 'docklands_terminal', name: 'Docklands Freight Terminal', district: 'Harbour',
    locationType: 'docks', comingSoon: false,
    description: 'A sprawling container yard. Open sightlines, multiple cargo pickups, heavier response.',
    securityLevel: 2,
    guardProfile: { count: [2, 4], power: 4, hp: 4, speed: 2.4 },
    objectives: [
      { id: 'cargo_theft', label: 'Cargo Theft', rewardType: 'cash', reward: [1800, 3200], heatGain: 12, notorietyGain: 6, multiNode: true, activityTags: ['underworld', 'crime'] },
      {id:'strip_machine_parts',label:'Strip Industrial Machine Parts',operationType:'salvage',interactionTimeMs:2300,alarmPerNode:12,rewardType:'materials',reward:[30,48],multiNode:true,heatGain:10,notorietyGain:3,activityTags:['infrastructure','underworld','tech','environmental_harm']},
      {id:'steal_armoured_van',label:'Steal an Armoured Van',operationType:'vehicle_theft',interactionTimeMs:4200,alarmPerNode:30,rewardType:'vehicle',vehicleId:'van',requiresFacility:'vehicle_bay',heatGain:14,notorietyGain:8,activityTags:['vehicle','financial','crime']},
    ],
    arena: parseArenaMap([
      '####################',
      '#.....o....o....o..#',
      '#..##...##...##....#',
      '#..##...##...##....#',
      '#..................#',
      '#..................#',
      '#..##...##...##....#',
      '#..##...##...##....#',
      'E..................X',
      '####################',
    ]),
  },

  research_campus: {
    id: 'research_campus', name: 'Research Campus Lab', district: 'University',
    locationType: 'lab', comingSoon: false,
    description: 'A private research facility. Alarm-triggered lockdowns make speed matter.',
    securityLevel: 3,
    guardProfile: { count: [2, 3], power: 4, hp: 4, speed: 2.6 },
    objectives: [
      { id: 'steal_prototype', label: 'Steal Prototype', rewardType: 'research', reward: [25, 45], heatGain: 10, notorietyGain: 3, activityTags: ['tech', 'crime'] },
      {id:'abduct_project_director',label:'Abduct the Project Director',operationType:'abduction',interactionTimeMs:3800,alarmPerNode:26,rewardType:'captive',requiresFacility:'holding_cells',requiresCellSpace:true,captiveTarget:{type:'official',name:'Dr. Safiya Kade',role:'Thermal research director',publicFacts:'Understands the campus prototypes, their funders and their weaknesses.',ransomValue:4200,intelValue:18},heatGain:16,notorietyGain:6,activityTags:['tech','corporate','crime','abduction']},
    ],
    arena: parseArenaMap([
      '##################',
      '#................#',
      '#..#....##....#..#',
      '#..#..........#..#',
      '#.......OO.......#',
      '#..#..........#..#',
      '#..#....##....#..#',
      '#................#',
      'E................X',
      '##################',
    ]),
  },

  metahuman_prison: {
    id: 'metahuman_prison', name: 'Metahuman Prison', district: 'Old Quarter',
    locationType: 'prison', comingSoon: false,
    description: 'High-security containment. A rescue route for captured allies, or a recruitment opportunity.',
    securityLevel: 4,
    guardProfile: { count: [3, 5], power: 5, hp: 5, speed: 2.2 },
    objectives: [
      { id: 'free_recruit', label: 'Free a Potential Recruit', rewardType: 'recruit', heatGain: 14, notorietyGain: 8, activityTags: ['crime', 'government'] },
      { id: 'rescue_captive', label: 'Rescue a Captured Ally', rewardType: 'rescue', heatGain: 14, notorietyGain: 5, requiresCaptive: true, activityTags: ['crime', 'government'] },
    ],
    arena: parseArenaMap([
      '######################',
      '#..........O.........#',
      '#..##..##..##..##....#',
      '#..##..##..##..##....#',
      '#....................#',
      '#....................#',
      '#..##..##..##..##....#',
      '#..##..##..##..##....#',
      'E....................X',
      '######################',
    ]),
  },

  museum: {
    id: 'museum', name: 'Port Mercy Museum', district: 'Old Quarter',
    locationType: 'museum', comingSoon: false,
    description: 'A gallery of donated artefacts, some more ordinary than their owners let on.',
    securityLevel: 2,
    guardProfile: { count: [1, 3], power: 3, hp: 3, speed: 2.1 },
    objectives: [
      { id: 'steal_artefact', label: 'Steal Artefact', rewardType: 'cash', reward: [1500, 2600], heatGain: 9, notorietyGain: 5, activityTags: ['occult', 'crime'] },
      {id:'replace_with_forgery',label:'Replace an Artefact with a Forgery',operationType:'infiltration',interactionTimeMs:4800,alarmPerNode:6,rewardType:'influence',reward:[6,10],heatGain:4,notorietyGain:1,activityTags:['occult','infiltration','data','disguise']},
    ],
    arena: parseArenaMap([
      '################',
      '#..............#',
      '#...#......#...#',
      '#...#......#...#',
      '#......OO......#',
      '#..............#',
      '#...#......#...#',
      '#...#......#...#',
      'E..............X',
      '################',
    ]),
  },
  police_hq: {
    id: 'police_hq', name: 'Police HQ', district: 'Government',
    locationType: 'police_hq', comingSoon: false,
    description: 'Steal case files to blunt an active investigation — this job pays in reduced Heat, not cash.',
    securityLevel: 4,
    guardProfile: { count: [3, 5], power: 5, hp: 4, speed: 2.5 },
    objectives: [
      { id: 'steal_case_files', label: 'Steal Case Files', rewardType: 'heat_reduction', reward: [25, 40], heatGain: 6, notorietyGain: 2, activityTags: ['government', 'crime'] },
      {id:'steal_taskforce_intel',label:'Copy Taskforce Intelligence',operationType:'data_theft',interactionTimeMs:3900,alarmPerNode:18,rewardType:'intel',reward:[22,35],heatGain:11,notorietyGain:3,activityTags:['government','data','evidence']},
    ],
    arena: parseArenaMap([
      '##################',
      '#.......OO.......#',
      '#..##...##...##..#',
      '#..##...##...##..#',
      '#..##...##...##..#',
      '#................#',
      '#..##...##...##..#',
      '#..##...##...##..#',
      '#..##...##...##..#',
      'E................X',
      '##################',
    ]),
  },
  corporate_tower: {
    id: 'corporate_tower', name: 'Corporate Tower', district: 'Financial',
    locationType: 'corporate', comingSoon: false,
    description: 'A glass-walled executive floor. Two offices worth raiding, more security between them than the bank ever had.',
    securityLevel: 3,
    guardProfile: { count: [2, 4], power: 4, hp: 4, speed: 2.3 },
    objectives: [
      { id: 'corporate_espionage', label: 'Corporate Espionage', rewardType: 'cash', reward: [2000, 3400], heatGain: 11, notorietyGain: 6, multiNode: true, activityTags: ['financial', 'crime'] },
      {id:'abduct_harrington_executive',label:'Abduct a Harrington Executive',operationType:'abduction',interactionTimeMs:4200,alarmPerNode:30,rewardType:'captive',requiresFacility:'holding_cells',requiresCellSpace:true,captiveTarget:{type:'official',name:'Marcus Bell',role:'Harrington acquisitions director',publicFacts:'Approves the shell companies used to bury inconvenient research and people.',ransomValue:5200,intelValue:20},heatGain:18,notorietyGain:10,activityTags:['corporate','financial','crime','abduction']},
    ],
    arena: parseArenaMap([
      '################',
      '#E....##....o..#',
      '#.....##.......#',
      '#..............#',
      '#..##......##..#',
      '#..##......##..#',
      '#......o.......#',
      '#.......##.....#',
      '#.......##....X#',
      '################',
    ]),
  },
  government_archive: {
    id: 'government_archive', name: 'Government Archive', district: 'Government',
    locationType: 'police_hq', comingSoon: false,
    description: 'Identity records, sealed programme files and inconvenient paper trails live below the civic registry.',
    securityLevel: 3, guardProfile: { count:[2,4], power:4, hp:4, speed:2.3 },
    objectives: [
      { id:'copy_black_files', label:'Copy the Black Files', rewardType:'research', reward:[30,50], heatGain:10, notorietyGain:3, activityTags:['government','data','evidence','infiltration'] },
      { id:'erase_legion_records', label:'Erase the Legion’s Records', rewardType:'heat_reduction', reward:[18,32], heatGain:5, notorietyGain:1, multiNode:true, activityTags:['government','data','evidence'] },
      {id:'seize_case_officer',label:'Seize the Programme Case Officer',operationType:'abduction',interactionTimeMs:4400,alarmPerNode:24,rewardType:'captive',requiresFacility:'holding_cells',requiresCellSpace:true,captiveTarget:{type:'official',name:'Case Officer Rook',role:'Domestic programme liaison',publicFacts:'A professional keeper of names, routes and deniable orders.',ransomValue:3400,intelValue:24},heatGain:17,notorietyGain:5,activityTags:['government','data','evidence','abduction']},
    ],
    arena: parseArenaMap([
      '##################','#E....##....o....#','#.....##.........#','#................#','#..##..OO..##....#','#..##......##....#','#.........o......#','#....##......##..#','#....##.........X#','##################',
    ]),
  },
  broadcast_station: {
    id: 'broadcast_station', name: 'Broadcast Station', district: 'Midtown',
    locationType: 'corporate', comingSoon: false,
    description: 'Studios below, transmitter control above, and a live citywide audience one switch away.',
    securityLevel: 3, guardProfile: { count:[2,4], power:4, hp:4, speed:2.5 },
    objectives: [
      { id:'hijack_broadcast', label:'Hijack the Evening Broadcast', rewardType:'notoriety', reward:[10,16], heatGain:12, notorietyGain:14, activityTags:['broadcast','spectacle','crime'] },
      { id:'steal_frequency_map', label:'Steal the Emergency Frequency Map', rewardType:'research', reward:[24,42], heatGain:9, notorietyGain:4, activityTags:['broadcast','data','infrastructure'] },
      {id:'broadcast_false_emergency',label:'Broadcast a False Emergency',operationType:'diversion',interactionTimeMs:5000,alarmPerNode:20,rewardType:'intel',reward:[18,28],heatGain:13,notorietyGain:10,activityTags:['broadcast','spectacle','government']},
    ],
    arena: parseArenaMap([
      '##################','#E....##.........#','#.....##....o....#','#................#','#...##..OO..##...#','#...##......##...#','#................#','#....o....##.....#','#.........##....X#','##################',
    ]),
  },
  airport: {
    id: 'airport', name: 'Port Mercy Airfield', district: 'Harbour',
    locationType: 'docks', comingSoon: false,
    description: 'A freight apron used by private contractors, government couriers and people who dislike customs forms.',
    securityLevel: 3, guardProfile: { count:[2,5], power:4, hp:4, speed:2.6 },
    objectives: [
      { id:'steal_avionics', label:'Steal Experimental Avionics', rewardType:'research', reward:[28,48], heatGain:12, notorietyGain:5, multiNode:true, activityTags:['tech','infrastructure','corporate'] },
      { id:'intercept_courier', label:'Intercept the Government Courier', rewardType:'cash', reward:[2300,3900], heatGain:13, notorietyGain:7, activityTags:['government','data','crime'] },
      {id:'steal_helicopter',label:'Steal the Contractor Helicopter',operationType:'vehicle_theft',interactionTimeMs:5200,alarmPerNode:34,rewardType:'vehicle',vehicleId:'helicopter',requiresFacility:'vehicle_bay',heatGain:20,notorietyGain:13,activityTags:['vehicle','government','spectacle']},
    ],
    arena: parseArenaMap([
      '####################','#....o.........o...#','#..##....##....##..#','#..##....##....##..#','#..................#','#.......OO.........#','#..##....##....##..#','#..##....##....##..#','E..................X','####################',
    ]),
  },
  crown_anchor_casino: {
    id:'crown_anchor_casino', name:'Crown & Anchor Casino', district:'Financial', locationType:'bank', comingSoon:false,
    description:'The public floor is noise and velvet; the private cage holds cash, blackmail ledgers and marker books.',
    securityLevel:2, guardProfile:{count:[2,4],power:4,hp:3,speed:2.4},
    objectives:[
      {id:'raid_casino_cage',label:'Raid the Casino Cage',rewardType:'cash',reward:[2400,4100],heatGain:11,notorietyGain:8,activityTags:['financial','crime','spectacle']},
      {id:'steal_marker_ledger',label:'Steal the Marker Ledger',rewardType:'influence',reward:[5,9],heatGain:8,notorietyGain:3,activityTags:['financial','data','underworld']},
      {id:'abduct_casino_fixer',label:'Abduct the House Fixer',operationType:'abduction',interactionTimeMs:3300,alarmPerNode:24,rewardType:'captive',requiresFacility:'holding_cells',requiresCellSpace:true,captiveTarget:{type:'official',name:'Nico Vale',role:'Casino fixer and debt collector',publicFacts:'Knows who owes whom across the harbour underworld.',ransomValue:3000,intelValue:20},heatGain:14,notorietyGain:8,activityTags:['underworld','financial','crime','abduction']},
    ],
    arena:parseArenaMap(['################','#E.............#','#..##......##..#','#..##..o...##..#','#......OO......#','#..............#','#..##...o..##..#','#..##......##..#','#.............X#','################']),
  },
  municipal_power_station: {
    id:'municipal_power_station', name:'Municipal Power Station', district:'Riverside', locationType:'lab', comingSoon:false,
    description:'The switching hall feeds three districts. Its experimental storage core was never meant to leave the building.',
    securityLevel:4, guardProfile:{count:[3,5],power:5,hp:5,speed:2.3},
    objectives:[
      {id:'steal_grid_core',label:'Steal the Grid Storage Core',rewardType:'research',reward:[38,60],heatGain:15,notorietyGain:8,activityTags:['infrastructure','tech','government']},
      {id:'install_grid_backdoor',label:'Install a Grid Backdoor',rewardType:'influence',reward:[7,11],heatGain:12,notorietyGain:5,multiNode:true,activityTags:['infrastructure','data','infiltration']},
      {id:'strip_transformer_alloys',label:'Strip Metahuman-Grade Alloys',operationType:'salvage',interactionTimeMs:2600,alarmPerNode:18,rewardType:'materials',reward:[42,65],multiNode:true,heatGain:14,notorietyGain:6,activityTags:['infrastructure','tech','crime','environmental_harm']},
    ],
    arena:parseArenaMap(['####################','#E....##...........#','#.....##...o...##..#','#..........##..##..#','#..##....OO........#','#..##........##....#','#......o.....##....#','#..##..........##..#','#..##.............X#','####################']),
  },
  harbour_customs_house: {
    id:'harbour_customs_house', name:'Harbour Customs House', district:'Harbour', locationType:'police_hq', comingSoon:false,
    description:'Impounded contraband and shipping manifests sit behind reinforced counters at the edge of the docks.',
    securityLevel:3, guardProfile:{count:[2,4],power:4,hp:4,speed:2.4},
    objectives:[
      {id:'recover_contraband',label:'Recover Impounded Contraband',rewardType:'cash',reward:[2100,3500],heatGain:11,notorietyGain:6,multiNode:true,activityTags:['underworld','government','crime']},
      {id:'rewrite_manifests',label:'Rewrite the Shipping Manifests',rewardType:'influence',reward:[6,10],heatGain:8,notorietyGain:2,activityTags:['data','infiltration','infrastructure','disguise']},
      {id:'seize_customs_intelligence',label:'Seize the Customs Intelligence Cache',operationType:'data_theft',interactionTimeMs:3600,alarmPerNode:17,rewardType:'intel',reward:[20,34],heatGain:10,notorietyGain:4,activityTags:['data','government','underworld']},
    ],
    arena:parseArenaMap(['##################','#E...##.......o..#','#....##..........#','#................#','#..##...OO...##..#','#..##........##..#','#.........o......#','#....##......##..#','#....##.........X#','##################']),
  },
  st_mercy_annex: {
    id:'st_mercy_annex', name:'St. Mercy Research Annex', district:'University', locationType:'lab', comingSoon:false,
    description:'A closed medical-research wing containing rare power-treatment data and one expert held under contract.',
    securityLevel:2, guardProfile:{count:[1,3],power:3,hp:3,speed:2.2},
    objectives:[
      {id:'steal_treatment_data',label:'Steal Metahuman Treatment Data',rewardType:'research',reward:[24,40],heatGain:8,notorietyGain:2,activityTags:['tech','data','medical']},
      {id:'extract_specialist',label:'Extract the Coerced Specialist',rewardType:'influence',reward:[6,9],heatGain:7,notorietyGain:3,activityTags:['medical','infiltration','recruitment']},
      {id:'steal_medical_supplies',label:'Steal Metahuman Medical Supplies',operationType:'salvage',interactionTimeMs:2200,alarmPerNode:10,rewardType:'materials',reward:[24,38],multiNode:true,heatGain:7,notorietyGain:2,activityTags:['medical','tech','infiltration']},
    ],
    arena:parseArenaMap(['##################','#E...............#','#..##...##...##..#','#..##........##..#','#.......OO.......#','#..##........##..#','#..##...o....##..#','#................#','#................X','##################']),
  },
  bellweather_auction: {
    id:'bellweather_auction', name:'Bellweather Auction House', district:'Old Quarter', locationType:'museum', comingSoon:false,
    description:'Private collectors are bidding on artefacts with histories too strange for the museum catalogue.',
    securityLevel:3, guardProfile:{count:[2,4],power:4,hp:4,speed:2.2},
    objectives:[
      {id:'steal_occult_lot',label:'Steal the Occult Lot',rewardType:'cash',reward:[2600,4300],heatGain:12,notorietyGain:8,activityTags:['occult','financial','crime']},
      {id:'copy_buyer_registry',label:'Copy the Buyer Registry',rewardType:'influence',reward:[7,10],heatGain:8,notorietyGain:3,multiNode:true,activityTags:['data','underworld','financial']},
      {id:'abduct_auctioneer',label:'Abduct the Private Auctioneer',operationType:'abduction',interactionTimeMs:3400,alarmPerNode:22,rewardType:'captive',requiresFacility:'holding_cells',requiresCellSpace:true,captiveTarget:{type:'official',name:'Celeste Bellweather',role:'Private auctioneer',publicFacts:'Connects respectable collectors to objects nobody can admit owning.',ransomValue:4400,intelValue:18},heatGain:15,notorietyGain:9,activityTags:['occult','underworld','financial','abduction']},
    ],
    arena:parseArenaMap(['################','#E....o.........#','#...#......#....#','#...#......#....#','#......OO......#','#..............#','#...#......#....#','#...#...o..#....#','#..............X','################']),
  },
  old_quarter_courthouse: {
    id:'old_quarter_courthouse', name:'Old Quarter Courthouse', district:'Old Quarter', locationType:'police_hq', comingSoon:false,
    description:'Evidence vaults below the court contain tomorrow’s convictions and yesterday’s sealed scandals.',
    securityLevel:4, guardProfile:{count:[3,5],power:5,hp:4,speed:2.4},
    objectives:[
      {id:'destroy_evidence',label:'Destroy the Legion Evidence',rewardType:'heat_reduction',reward:[22,38],heatGain:7,notorietyGain:4,multiNode:true,activityTags:['government','evidence','crime']},
      {id:'steal_sealed_testimony',label:'Steal the Sealed Testimony',rewardType:'influence',reward:[8,12],heatGain:11,notorietyGain:5,activityTags:['government','data','evidence']},
      {id:'ambush_bulwark',label:'Lure and Capture the Bulwark',operationType:'hero_trap',interactionTimeMs:5600,alarmPerNode:38,rewardType:'captive_hero',heroId:'bulwark',requiresFacility:'holding_cells',requiresCellSpace:true,requiresInfamy:8,heatGain:22,notorietyGain:15,activityTags:['hero','spectacle','government']},
    ],
    arena:parseArenaMap(['####################','#E....##...........#','#.....##....o......#','#..##....##....##..#','#..##...OO.....##..#','#..................#','#..##....##....##..#','#......o.##........#','#..................X','####################']),
  },
  sentinel_foundation: {
    id:'sentinel_foundation', name:'Sentinel Foundation Gala', district:'Financial', locationType:'museum', comingSoon:false,
    description:'Heroes, donors and defence contractors gather under one roof. The guest list is worth more than the silverware.',
    securityLevel:4, guardProfile:{count:[3,5],power:5,hp:5,speed:2.5},
    objectives:[
      {id:'steal_donor_network',label:'Steal the Donor Network',rewardType:'influence',reward:[9,14],heatGain:14,notorietyGain:7,multiNode:true,activityTags:['data','corporate','financial','infiltration']},
      {id:'plant_false_intel',label:'Plant False Hero Intelligence',rewardType:'heat_reduction',reward:[18,30],heatGain:9,notorietyGain:5,activityTags:['data','evidence','infiltration','disguise']},
      {id:'capture_psybolt',label:'Isolate and Capture Psybolt',operationType:'hero_trap',interactionTimeMs:6200,alarmPerNode:42,rewardType:'captive_hero',heroId:'psybolt',requiresFacility:'holding_cells',requiresCellSpace:true,requiresInfamy:18,heatGain:25,notorietyGain:18,activityTags:['hero','government','spectacle']},
    ],
    arena:parseArenaMap(['##################','#E.......o.......#','#...##......##...#','#...##......##...#','#.......OO.......#','#................#','#...##......##...#','#...##...o..##...#','#................X','##################']),
  },
};

// Complete briefings and consequence copy are kept beside the catalogue so
// planning and after-action screens can state exactly what a job accomplishes.
const MISSION_OBJECTIVE_COPY = {
  cash_robbery:{briefing:'The branch closes with a weekend cash reserve still in the vault. Get in, secure the reserve and extract before the district response arrives.',whyItMatters:'Provides immediate construction money for the first functional rooms in your lair.',successText:'The stolen reserve can now fund concrete expansion of the Legion.',failureText:'The branch kept its reserve; the Legion gained attention but no building capital.'},
  cargo_theft:{briefing:'Three marked containers hold unregistered high-value cargo. Secure as many as possible, then reach extraction.',whyItMatters:'Converts underworld freight into cash and contacts while proving the Legion can control the harbour.',successText:'The stolen cargo expands both the Legion’s treasury and its harbour reputation.',failureText:'The cargo stayed on the docks and local smugglers now doubt the Legion’s reach.'},
  steal_prototype:{briefing:'A thermal-lattice prototype is being tested tonight. Reach the central lab, secure it and leave before lockdown closes the campus.',whyItMatters:'Supplies a major piece of advanced technology for villain-specific research and equipment.',successText:'The prototype is in your laboratory pipeline and its design data advances the master plan.',failureText:'The laboratory locked the prototype down before it could be extracted.'},
  free_recruit:{briefing:'A rogue metahuman is being held before permanent transfer. Open the containment block and give them a reason to join you.',whyItMatters:'Adds a possible named Villain to the Legion and demonstrates loyalty to the super-criminal community.',successText:'A potential recruit owes their freedom to the Legion.',failureText:'The prisoner remains in custody and the transfer timetable has accelerated.'},
  rescue_captive:{briefing:'One of your own is inside the containment wing. Reach the cell, release them and extract together.',whyItMatters:'Restores a captured ally instead of leaving the Legion permanently weakened.',successText:'The Legion has brought one of its own home.',failureText:'Your captive ally remains behind reinforced doors.'},
  steal_artefact:{briefing:'The museum is exhibiting an artefact whose owners have badly underestimated its criminal value. Remove it from the central gallery.',whyItMatters:'Turns a public treasure into cash, leverage or material for stranger future schemes.',successText:'The artefact joins the Legion’s inventory and its theft raises your criminal standing.',failureText:'The exhibit remains under glass and its security will be upgraded.'},
  steal_case_files:{briefing:'Police intelligence has connected several recent incidents. Steal the active case files before investigators turn suspicion into a raid.',whyItMatters:'Directly reduces Heat and delays law-enforcement pressure on the lair.',successText:'The investigation loses its best evidence and immediate pressure on the Legion falls.',failureText:'The case files remain intact and the police retain their working theory.'},
  corporate_espionage:{briefing:'Two executive offices contain market plans and private access codes. Copy both sets before leaving the tower.',whyItMatters:'Produces saleable corporate intelligence and exposes institutions that can later be controlled.',successText:'The Legion now holds valuable corporate secrets and exploitable access routes.',failureText:'The executives keep their secrets and will harden the tower.'},
  copy_black_files:{briefing:'Enter the restricted stacks and copy the files the government insists do not exist.',whyItMatters:'Reveals hidden programmes, compromised officials and evidence useful to several master plans.',successText:'The black files expose a new layer of Port Mercy’s hidden power structure.',failureText:'The classified archive remains unread and its custodians know someone tried.'},
  erase_legion_records:{briefing:'Locate every mirrored record that identifies your personnel or property, then erase the set before extraction.',whyItMatters:'Reduces the paper trail connecting the Legion to its headquarters and operations.',successText:'Official systems now contain holes where the Legion used to be.',failureText:'Enough records survived to keep investigators on the trail.'},
  hijack_broadcast:{briefing:'Take transmitter control during the live evening bulletin and hold it long enough to deliver your message.',whyItMatters:'Creates a citywide narrative moment and directly advances any plan that depends on spectacle or broadcast control.',successText:'Port Mercy heard the Legion in its own living rooms; the message cannot be quietly buried.',failureText:'The station cut the feed before the Legion could seize the city’s attention.'},
  steal_frequency_map:{briefing:'Copy the emergency-services frequency map from transmitter control without destroying it.',whyItMatters:'Makes later communications, infrastructure and signal operations far easier to coordinate.',successText:'Every official frequency in Port Mercy is now mapped in the Legion’s files.',failureText:'The frequency map remains secure and emergency channels stay opaque.'},
  steal_avionics:{briefing:'Recover the guidance, sensor and control packages from two experimental freight crates.',whyItMatters:'Provides rare components for vehicles, devices and city-scale machinery.',successText:'The Legion extracted a complete avionics package for future engineering.',failureText:'The airfield retained the components and alerted their contractor.'},
  intercept_courier:{briefing:'A government courier is crossing the freight apron with cash and a sealed data case. Intercept the handoff.',whyItMatters:'Combines operating capital with intelligence about government movement through the harbour.',successText:'The courier’s cash and route intelligence now belong to the Legion.',failureText:'The courier escaped and future handoffs will use another route.'},
};

const GENERIC_OBJECTIVE_COPY = {
  influence:{briefing:'Reach the marked records or contact, secure the leverage, and extract.',whyItMatters:'Builds control over the institutions and people that shape Port Mercy.',successText:'The Legion gained durable leverage that will influence later operations.',failureText:'The intended leverage remained out of reach.'},
  research:{briefing:'Reach the technical objective, secure the data or component, and extract it intact.',whyItMatters:'Feeds specialist facilities and technology-driven master plans.',successText:'New technical material is available to the Legion’s specialists.',failureText:'The research target remained in secure hands.'},
  cash:{briefing:'Secure the marked valuables and carry them to extraction.',whyItMatters:'Funds lair construction, vehicles and the Legion’s continuing operations.',successText:'The proceeds are available for immediate investment in the Legion.',failureText:'The target kept its valuables.'},
  heat_reduction:{briefing:'Find every relevant record, compromise it, and extract before the response closes in.',whyItMatters:'Disrupts the investigation and protects the headquarters from immediate pressure.',successText:'Investigators lost critical ground and the Legion’s Heat fell.',failureText:'The evidence survived and official pressure continues.'},
  notoriety:{briefing:'Seize the public platform, complete the statement and make a clean extraction.',whyItMatters:'Turns an operation into a citywide declaration of the Legion’s identity.',successText:'The city is talking about the Legion exactly as intended.',failureText:'The public moment collapsed before the message landed.'},
  materials:{briefing:'Reach each marked stockpile, strip the useful components and carry the salvage to extraction.',whyItMatters:'Supplies the Workshop and Garage with the physical materials needed for gear and vehicle upgrades.',successText:'The recovered materials are now available to the lair’s fabrication facilities.',failureText:'The crew extracted without the components the Workshop needed.'},
  intel:{briefing:'Reach the secured intelligence system, copy its useful records and extract before they can be invalidated.',whyItMatters:'Produces Intel for counter-surveillance and exposes the people currently moving against the Legion.',successText:'The copied intelligence can now be spent through the Intelligence Room.',failureText:'The target network retained its information advantage.'},
  captive:{briefing:'Locate the named target, secure them, and physically extract while they remain under control.',whyItMatters:'Fills a Holding Cell with a source of intelligence, ransom income or longer-term leverage.',successText:'The target is now physically held in the Legion’s lair and available for management.',failureText:'The target escaped; the prepared Holding Cell remains empty.'},
  captive_hero:{briefing:'Trigger the prepared trap, subdue the responding hero and extract before reinforcements overwhelm the crew.',whyItMatters:'Places a genuine hero in the Holding Cells, opening interrogation, ransom, release and exceptional side-switching choices.',successText:'The hero is now a living strategic problem inside the Legion’s headquarters.',failureText:'The hero broke the trap and the city now knows the Legion tried to take them alive.'},
  vehicle:{briefing:'Reach the target vehicle, bypass its security and drive or fly it to the extraction route.',whyItMatters:'Adds a mission-capable vehicle to the Garage without paying its purchase price.',successText:'The stolen vehicle is now stored and manageable in the Vehicle Bay.',failureText:'The vehicle remained secured and its owner has changed the access codes.'},
};

Object.values(MISSION_LOCATIONS).forEach(loc => (loc.objectives || []).forEach(obj => {
  const copy = MISSION_OBJECTIVE_COPY[obj.id] || GENERIC_OBJECTIVE_COPY[obj.rewardType] || GENERIC_OBJECTIVE_COPY.cash;
  Object.assign(obj, copy, { riskText: `Security level ${loc.securityLevel}; ${loc.guardProfile.count[0]}–${loc.guardProfile.count[1]} guards expected; +${obj.heatGain || 0} Heat on resolution.` }, obj);
}));
