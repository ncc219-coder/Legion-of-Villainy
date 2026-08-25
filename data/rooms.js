// data/rooms.js — Lair room definitions
// Add new rooms here. reqRooms in operations.js references these IDs.

const ROOMS = {

  // ── TIER 1 ─────────────────────────────────────────────────
  war_room: {
    id: 'war_room', size: [2, 2],
    name: 'War Room', icon: '🗺',
    category: 'core', color: '#d4171a',
    desc: 'The nerve centre of your operation.',
    reqTier: 1, reqNotoriety: 0,
    levels: [
      { cost:3000, desc:'1 operation per week. Basic planning capability.',
        unlocks:{ war_room_level:1 } },
      { cost:8000, desc:'2 operations per week. Advanced tactical planning.',
        unlocks:{ war_room_level:2, ops_per_week:2 } },
      { cost:20000, desc:'3 operations per week. Full strategic command.',
        unlocks:{ war_room_level:3, ops_per_week:3 } },
    ],
    image: ['war_room_td_1.png','war_room_2.png','war_room_3.png'],
  },

  vault: {
    id: 'vault', size: [1, 1],
    name: 'The Vault', icon: '🔒',
    category: 'core', color: '#f5e642',
    desc: 'Secure storage for your ill-gotten gains.',
    reqTier: 1, reqNotoriety: 0,
    levels: [
      { cost:3000, desc:'Cash cap £50,000. Basic flood-proof construction.',
        unlocks:{ vault_level:1, cash_cap:50000 } },
      { cost:7000, desc:'Cash cap £150,000. Reinforced against hero raids.',
        unlocks:{ vault_level:2, cash_cap:150000 } },
      { cost:18000, desc:'Cash cap £500,000. Impenetrable. Probably.',
        unlocks:{ vault_level:3, cash_cap:500000 } },
    ],
    image: ['vault_td_1.png','vault_2.png','vault_3.png'],
  },

  surveillance_hub: {
    id: 'surveillance_hub', size: [1, 2],
    name: 'Surveillance Hub', icon: '📡',
    category: 'intelligence', color: '#27a7d4',
    desc: 'Eyes across the city.',
    reqTier: 1, reqNotoriety: 0,
    levels: [
      { cost:2500, desc:'Hero portraits revealed in Intel. Basic monitoring.',
        unlocks:{ surveillance_level:1 } },
      { cost:6000, desc:'Hero states visible. Patrol districts shown.',
        unlocks:{ surveillance_level:2 } },
      { cost:14000, desc:'Full hero movements one week ahead. Complete picture.',
        unlocks:{ surveillance_level:3 } },
    ],
    image: ['surveillance_hub_td_1.png','surveillance_hub_2.png','surveillance_hub_3.png'],
  },

  holding_cell: {
    id: 'holding_cell', size: [1, 2],
    name: 'Holding Cell', icon: '🔐',
    category: 'security', color: '#8b0000',
    desc: 'For guests who have not yet agreed to leave.',
    reqTier: 1, reqNotoriety: 15,
    levels: [
      { cost:4000, desc:'Unlocks kidnap operations. Basic containment.',
        unlocks:{ holding_cell_level:1 } },
      { cost:10000, desc:'Improved containment. Interrogation capability.',
        unlocks:{ holding_cell_level:2 } },
      { cost:25000, desc:'Superpower-resistant cells. Maximum security.',
        unlocks:{ holding_cell_level:3 } },
    ],
    image: ['holding_cell_td_1.png','holding_cell_2.png','holding_cell_3.png'],
  },

  research_lab: {
    id: 'research_lab', size: [2, 2],
    name: 'R&D Laboratory', icon: '🔬',
    category: 'research', color: '#2adb2a',
    desc: 'Science in service of villainy.',
    reqTier: 1, reqNotoriety: 10,
    levels: [
      { cost:5000, desc:'Unlocks research operations. Basic lab.',
        unlocks:{ research_lab_level:1 } },
      { cost:12000, desc:'Advanced research. Research gains +50%.',
        unlocks:{ research_lab_level:2, research_bonus:1.5 } },
      { cost:30000, desc:'Cutting edge. Unlocks experimental operations.',
        unlocks:{ research_lab_level:3, research_bonus:2.0 } },
    ],
    image: ['research_lab_td_1.png','lab_2.png','lab_3.png'],
  },

  // ── TIER 2 ─────────────────────────────────────────────────
  forgery_workshop: {
    id: 'forgery_workshop', size: [1, 1],
    name: 'Forgery Workshop', icon: '📄',
    category: 'operations', color: '#cc9900',
    desc: 'Documents, credentials, evidence.',
    reqTier: 1, reqNotoriety: 8,
    levels: [
      { cost:3500, desc:'Unlocks blackmail operations. Basic forgery.',
        unlocks:{ forgery_workshop_level:1 } },
      { cost:9000, desc:'Advanced forgery. Political operations easier.',
        unlocks:{ forgery_workshop_level:2 } },
      { cost:22000, desc:'Master forgery. Identity manipulation unlocked.',
        unlocks:{ forgery_workshop_level:3 } },
    ],
    image: ['forgery_workshop_td_1.png','forgery_workshop_2.png','forgery_workshop_3.png'],
  },

  communications_array: {
    id: 'communications_array', size: [1, 2],
    name: 'Communications Array', icon: '📻',
    category: 'operations', color: '#27a7d4',
    desc: 'City-wide signal control.',
    reqTier: 2, reqNotoriety: 25,
    levels: [
      { cost:8000, desc:'Unlocks broadcast and hacking operations.',
        unlocks:{ communications_array_level:1 } },
      { cost:20000, desc:'Encrypted comms. Harder to trace.',
        unlocks:{ communications_array_level:2 } },
      { cost:45000, desc:'Global reach. International operations unlocked.',
        unlocks:{ communications_array_level:3 } },
    ],
    image: ['communications_array_td_1.png','communications_array_2.png','communications_array_3.png'],
  },

  vehicle_pool: {
    id: 'vehicle_pool', size: [2, 3],
    name: 'Vehicle Pool', icon: '🚗',
    category: 'operations', color: '#885522',
    desc: 'Fast exits require fast vehicles.',
    reqTier: 1, reqNotoriety: 0,
    levels: [
      { cost:4000, desc:'Unlocks vehicle-based operations. 2 vehicles.',
        unlocks:{ vehicle_pool_level:1 } },
      { cost:10000, desc:'4 vehicles including armoured van.',
        unlocks:{ vehicle_pool_level:2 } },
      { cost:25000, desc:'6 vehicles. Helicopter access.',
        unlocks:{ vehicle_pool_level:3 } },
    ],
    image: ['vehicle_pool_td_1.png','vehicle_pool_2.png','vehicle_pool_3.png'],
  },

  armament_depot: {
    id: 'armament_depot', size: [2, 2],
    name: 'Armament Depot', icon: '⚔',
    category: 'security', color: '#664400',
    desc: 'Weapons and equipment for your team.',
    reqTier: 2, reqNotoriety: 20,
    levels: [
      { cost:6000, desc:'Unlocks weapons acquisition operations. Basic armoury.',
        unlocks:{ armament_depot_level:1 } },
      { cost:16000, desc:'Military-grade equipment. Combat bonus +15%.',
        unlocks:{ armament_depot_level:2, combat_bonus:1.15 } },
      { cost:40000, desc:'Experimental weapons. Unlocks specialist ops.',
        unlocks:{ armament_depot_level:3, combat_bonus:1.3 } },
    ],
    image: ['armament_depot_td_1.png','armament_depot_2.png','armament_depot_3.png'],
  },

  docking_bay: {
    id: 'docking_bay', size: [2, 3],
    name: 'Docking Bay', icon: '🚢',
    category: 'operations', color: '#2288aa',
    desc: 'Underground water access.',
    reqTier: 2, reqNotoriety: 15,
    levels: [
      { cost:7000, desc:'Unlocks harbour operations. One berth.',
        unlocks:{ docking_bay_level:1 } },
      { cost:18000, desc:'Two berths. Larger vessels.',
        unlocks:{ docking_bay_level:2 } },
      { cost:40000, desc:'Submarine dock. Undetectable approach.',
        unlocks:{ docking_bay_level:3 } },
    ],
    image: ['docking_bay_td_1.png','docking_bay_2.png','docking_bay_3.png'],
  },

  // ── TIER 3 ─────────────────────────────────────────────────
  propaganda_suite: {
    id: 'propaganda_suite', size: [1, 2],
    name: 'Propaganda Suite', icon: '📺',
    category: 'operations', color: '#cc44cc',
    desc: 'Narrative is a weapon.',
    reqTier: 2, reqNotoriety: 20,
    levels: [
      { cost:9000, desc:'Unlocks broadcast and media operations.',
        unlocks:{ propaganda_suite_level:1 } },
      { cost:22000, desc:'City-wide reach. Notoriety from spectacle +25%.',
        unlocks:{ propaganda_suite_level:2 } },
      { cost:50000, desc:'Total media control. Narrative manipulation.',
        unlocks:{ propaganda_suite_level:3 } },
    ],
    image: ['propaganda_suite_td_1.png','propaganda_suite_2.png','propaganda_suite_3.png'],
  },

  medical_bay: {
    id: 'medical_bay', size: [1, 1],
    name: 'Medical Bay', icon: '🏥',
    category: 'support', color: '#44aa44',
    desc: 'Your team needs to be fighting fit.',
    reqTier: 1, reqNotoriety: 5,
    levels: [
      { cost:3000, desc:'Injured henchmen recover in 2 weeks.',
        unlocks:{ medical_bay_level:1 } },
      { cost:8000, desc:'Recovery in 1 week. Morale bonus +10.',
        unlocks:{ medical_bay_level:2, morale_bonus:10 } },
      { cost:20000, desc:'Same-week recovery. Enhanced performance.',
        unlocks:{ medical_bay_level:3, morale_bonus:20 } },
    ],
    image: ['medical_bay_td_1.png','medical_bay_2.png','medical_bay_3.png'],
  },

  trophy_room: {
    id: 'trophy_room', size: [1, 1],
    name: 'Trophy Room', icon: '🏆',
    category: 'prestige', color: '#f5e642',
    desc: 'Display your victories. Remind yourself why.',
    reqTier: 1, reqNotoriety: 0,
    levels: [
      { cost:2000, desc:'Hero cards displayed. Card bonuses active.',
        unlocks:{ trophy_room_level:1 } },
      { cost:5000, desc:'Enhanced display. Card bonuses +25%.',
        unlocks:{ trophy_room_level:2 } },
      { cost:12000, desc:'Grand gallery. Villain morale boost.',
        unlocks:{ trophy_room_level:3, morale_bonus:15 } },
    ],
    image: ['trophy_room_td_1.png','trophy_2.png','trophy_3.png'],
  },

  // ── TIER 1 — NEW ───────────────────────────────────────────

  barracks: {
    id: 'barracks', size: [2, 2],
    name: 'Barracks', icon: '🛏',
    category: 'support', color: '#8b7355',
    desc: 'Proper rest facilities keep your team sharp.',
    reqTier: 1, reqNotoriety: 0,
    levels: [
      { cost:2500, desc:'Henchman morale decay slowed. Capacity 4.',
        unlocks:{ barracks_level:1 } },
      { cost:6000, desc:'Morale recovery +10 per week. Capacity 6.',
        unlocks:{ barracks_level:2, morale_recovery:10 } },
      { cost:14000, desc:'Elite quarters. Morale recovery +20. Capacity 8.',
        unlocks:{ barracks_level:3, morale_recovery:20 } },
    ],
    image: ['barracks_td_1.png','barracks_2.png','barracks_3.png'],
  },

  guard_post: {
    id: 'guard_post', size: [1, 2],
    name: 'Guard Post', icon: '💂',
    category: 'security', color: '#666655',
    desc: 'Perimeter control. Know who approaches.',
    reqTier: 1, reqNotoriety: 0,
    levels: [
      { cost:2000, desc:'Hero raid warning: 1 week notice.',
        unlocks:{ guard_post_level:1 } },
      { cost:5000, desc:'2 week warning. Intruder deterrence active.',
        unlocks:{ guard_post_level:2 } },
      { cost:12000, desc:'Automated perimeter. Raids dealt 20% damage reduction.',
        unlocks:{ guard_post_level:3, raid_resistance:0.2 } },
    ],
    image: ['guard_post_td_1.png','guard_post_2.png','guard_post_3.png'],
  },

  lounge: {
    id: 'lounge', size: [2, 2],
    name: 'The Lounge', icon: '🛋',
    category: 'support', color: '#aa7744',
    desc: 'A villain who cannot relax cannot plan.',
    reqTier: 1, reqNotoriety: 0,
    levels: [
      { cost:1500, desc:'Henchman hiring cost reduced 10%.',
        unlocks:{ lounge_level:1 } },
      { cost:4000, desc:'Hiring cost reduced 20%. Recruitment pool +2.',
        unlocks:{ lounge_level:2, hire_discount:0.2 } },
      { cost:10000, desc:'Hiring cost reduced 30%. Weekly morale bonus.',
        unlocks:{ lounge_level:3, hire_discount:0.3, morale_bonus:5 } },
    ],
    image: ['lounge_td_1.png','lounge_2.png','lounge_3.png'],
  },

  power_generator: {
    id: 'power_generator', size: [1, 1],
    name: 'Power Generator', icon: '⚡',
    category: 'core', color: '#ffcc00',
    desc: 'Your lair needs power. Proper, unmetered power.',
    reqTier: 1, reqNotoriety: 5,
    levels: [
      { cost:3500, desc:'Lair upkeep costs reduced 10%.',
        unlocks:{ power_generator_level:1 } },
      { cost:9000, desc:'Upkeep reduced 20%. Powers high-draw rooms.',
        unlocks:{ power_generator_level:2, upkeep_discount:0.2 } },
      { cost:22000, desc:'Off-grid. Upkeep reduced 35%. Untraceable.',
        unlocks:{ power_generator_level:3, upkeep_discount:0.35 } },
    ],
    image: ['power_generator_td_1.png','power_generator_2.png','power_generator_3.png'],
  },

  training: {
    id: 'training', name: 'Training Room', icon: '🥊',
    category: 'support', color: '#cc5500',
    desc: 'Competence does not improve itself.',
    reqTier: 1, reqNotoriety: 10,
    levels: [
      { cost:3000, desc:'Henchman approach bonuses +5%.',
        unlocks:{ training_level:1 } },
      { cost:7500, desc:'Approach bonuses +10%. New henchmen start at 80 morale.',
        unlocks:{ training_level:2, henchman_bonus:0.10 } },
      { cost:18000, desc:'Elite training. Approach bonuses +20%. Unlock specialist ops.',
        unlocks:{ training_level:3, henchman_bonus:0.20 } },
    ],
    image: ['training_td_1.png','training_2.png','training_3.png'],
  },

  map_room: {
    id: 'map_room', size: [1, 1],
    name: 'Map Room', icon: '🗺',
    category: 'intelligence', color: '#4488cc',
    desc: 'Know the city. Know your options.',
    reqTier: 1, reqNotoriety: 8,
    levels: [
      { cost:2500, desc:'All district yields visible. Operation briefings detailed.',
        unlocks:{ map_room_level:1 } },
      { cost:6500, desc:'Heat in each district visible. Patrol route hints.',
        unlocks:{ map_room_level:2 } },
      { cost:16000, desc:'Predictive analysis. Best operation per district highlighted.',
        unlocks:{ map_room_level:3 } },
    ],
    image: ['map_room_td_1.png','map_room_2.png','map_room_3.png'],
  },

  escape_tunnel: {
    id: 'escape_tunnel', size: [1, 3],
    name: 'Escape Tunnel', icon: '🚇',
    category: 'security', color: '#557755',
    desc: 'A villain who cannot leave cannot survive.',
    reqTier: 1, reqNotoriety: 5,
    levels: [
      { cost:4000, desc:'Failed operations: 50% chance of no heat.',
        unlocks:{ escape_tunnel_level:1 } },
      { cost:10000, desc:'Failed operations generate no heat. Henchman recovery faster.',
        unlocks:{ escape_tunnel_level:2, fail_heat_immunity:true } },
      { cost:25000, desc:'Multiple exits. Lair raids deal 30% less damage.',
        unlocks:{ escape_tunnel_level:3, fail_heat_immunity:true, raid_resistance:0.3 } },
    ],
    image: ['escape_tunnel_td_1.png','escape_tunnel_2.png','escape_tunnel_3.png'],
  },

  portrait_gallery: {
    id: 'portrait_gallery', size: [1, 2],
    name: 'Portrait Gallery', icon: '🖼',
    category: 'prestige', color: '#cc8800',
    desc: 'Your legacy, rendered in oils.',
    reqTier: 1, reqNotoriety: 20,
    levels: [
      { cost:3000, desc:'Notoriety gains +5%.',
        unlocks:{ portrait_gallery_level:1 } },
      { cost:8000, desc:'Notoriety gains +10%. Intimidation unlocked.',
        unlocks:{ portrait_gallery_level:2, notoriety_bonus:0.10 } },
      { cost:20000, desc:'Notoriety gains +15%. Hero morale reduced on entry.',
        unlocks:{ portrait_gallery_level:3, notoriety_bonus:0.15 } },
    ],
    image: ['portrait_gallery_td_1.png','portrait_gallery_2.png','portrait_gallery_3.png'],
  },

  safe_houses: {
    id: 'safe_houses', size: [1, 2],
    name: 'Safe Houses', icon: '🏠',
    category: 'operations', color: '#446688',
    desc: 'Bolt holes across the city.',
    reqTier: 1, reqNotoriety: 12,
    levels: [
      { cost:4500, desc:'2 safe houses. Heat decays 20% faster.',
        unlocks:{ safe_houses_level:1 } },
      { cost:11000, desc:'4 safe houses. Heat decays 35% faster.',
        unlocks:{ safe_houses_level:2, heat_decay_bonus:0.35 } },
      { cost:28000, desc:'6 safe houses city-wide. Stealth operations +10% success.',
        unlocks:{ safe_houses_level:3, heat_decay_bonus:0.5, stealth_bonus:0.10 } },
    ],
    image: ['safe_houses_td_1.png','safe_houses_2.png','safe_houses_3.png'],
  },

  armoury: {
    id: 'armoury', name: 'Armoury', icon: '🗡',
    category: 'security', color: '#885544',
    desc: 'Equipment beyond the standard catalogue.',
    reqTier: 1, reqNotoriety: 15,
    levels: [
      { cost:5000, desc:'Brute operations +10% success.',
        unlocks:{ armoury_level:1 } },
      { cost:13000, desc:'Brute operations +20% success. Henchman power +1.',
        unlocks:{ armoury_level:2, brute_bonus:0.20 } },
      { cost:32000, desc:'Experimental weapons. Brute operations +30% success.',
        unlocks:{ armoury_level:3, brute_bonus:0.30 } },
    ],
    image: ['armory_td_1.png','armoury_2.png','armoury_3.png'],
  },

  // ── TIER 2 — NEW ───────────────────────────────────────────

  invention_workshop: {
    id: 'invention_workshop', name: 'Invention Workshop', icon: '🔧',
    category: 'research', color: '#44aa88',
    desc: 'Build the things that cannot be bought.',
    reqTier: 2, reqNotoriety: 30,
    levels: [
      { cost:8000, desc:'Research gains +25%. Unlocks gadget operations.',
        unlocks:{ invention_workshop_level:1 } },
      { cost:20000, desc:'Research gains +50%. Prototype equipment for henchmen.',
        unlocks:{ invention_workshop_level:2, research_bonus:1.5 } },
      { cost:48000, desc:'Research gains doubled. Doomsday-class inventions unlocked.',
        unlocks:{ invention_workshop_level:3, research_bonus:2.0 } },
    ],
    image: ['the_workshop_td_1.png','invention_workshop_2.png','invention_workshop_3.png'],
  },

  broadcast_tower: {
    id: 'broadcast_tower', size: [1, 2],
    name: 'Broadcast Tower', icon: '📡',
    category: 'operations', color: '#dd4499',
    desc: 'Your message, city-wide.',
    reqTier: 2, reqNotoriety: 25,
    levels: [
      { cost:7000, desc:'Spectacle operations +15% notoriety.',
        unlocks:{ broadcast_tower_level:1 } },
      { cost:18000, desc:'Spectacle +25% notoriety. City news guaranteed.',
        unlocks:{ broadcast_tower_level:2, spectacle_bonus:0.25 } },
      { cost:42000, desc:'National reach. Spectacle ops always make headlines.',
        unlocks:{ broadcast_tower_level:3, spectacle_bonus:0.40 } },
    ],
    image: ['broadcast_tower_td_1.png','broadcast_tower_2.png','broadcast_tower_3.png'],
  },

  shadow_archive: {
    id: 'shadow_archive', size: [1, 1],
    name: 'Shadow Archive', icon: '📁',
    category: 'intelligence', color: '#7766aa',
    desc: 'Everything the city wants forgotten.',
    reqTier: 2, reqNotoriety: 28,
    levels: [
      { cost:6500, desc:'Blackmail operations unlocked. Intel on 2 heroes.',
        unlocks:{ shadow_archive_level:1 } },
      { cost:17000, desc:'Intel on all heroes. Weaknesses revealed faster.',
        unlocks:{ shadow_archive_level:2 } },
      { cost:40000, desc:'Full dossiers. Cunning operations +15% success.',
        unlocks:{ shadow_archive_level:3, cunning_bonus:0.15 } },
    ],
    image: ['shadow_archive_td_1.png','shadow_archive_2.png','shadow_archive_3.png'],
  },

  laser_grid: {
    id: 'laser_grid', size: [1, 2], name: 'Laser Grid', icon: '🔴',
    image: 'laser_grid_weapon_td_1.png',
    category: 'security', color: '#dd2222',
    desc: 'The classic deterrent. Still works.',
    reqTier: 2, reqNotoriety: 20,
    levels: [
      { cost:6000, desc:'Hero raids delayed by 1 week.',
        unlocks:{ laser_grid_level:1 } },
      { cost:15000, desc:'Raids delayed 2 weeks. Raiding heroes take damage.',
        unlocks:{ laser_grid_level:2 } },
      { cost:38000, desc:'Full perimeter. Raids have 30% chance of failing entirely.',
        unlocks:{ laser_grid_level:3, raid_fail_chance:0.3 } },
    ],
    image: ['laser_grid_td_1.png','laser_grid_2.png','laser_grid_3.png'],
  },

  trapdoor_system: {
    id: 'trapdoor_system', size: [1, 2],
    name: 'Trapdoor System', icon: '⬇',
    category: 'security', color: '#664422',
    desc: 'For the meeting that ends badly.',
    reqTier: 2, reqNotoriety: 25,
    levels: [
      { cost:5500, desc:'Interrogation options unlocked. Captures more likely.',
        unlocks:{ trapdoor_system_level:1 } },
      { cost:14000, desc:'Enhanced containment. Captured heroes stay longer.',
        unlocks:{ trapdoor_system_level:2 } },
      { cost:35000, desc:'Full integration with lair. Captured heroes yield intel.',
        unlocks:{ trapdoor_system_level:3 } },
    ],
    image: ['trapdoor_system_td_1.png','trapdoor_system_2.png','trapdoor_system_3.png'],
  },

  helipad: {
    id: 'helipad', size: [3, 2],
    name: 'Helipad', icon: '🚁',
    category: 'operations', color: '#228866',
    desc: 'Some exits require altitude.',
    reqTier: 2, reqNotoriety: 20,
    levels: [
      { cost:9000, desc:'Aerial getaway. Escape chance on failed ops +20%.',
        unlocks:{ helipad_level:1 } },
      { cost:22000, desc:'Two helicopters. Aerial operations unlocked.',
        unlocks:{ helipad_level:2 } },
      { cost:55000, desc:'Full air wing. Operations across city with no district penalty.',
        unlocks:{ helipad_level:3 } },
    ],
    image: ['helipad_td_1.png','helipad_2.png','helipad_3.png'],
  },

  communications_room: {
    id: 'communications_room', size: [1, 2],
    name: 'Comms Room', icon: '📞',
    category: 'intelligence', color: '#2299aa',
    desc: 'Listen to everything. React to anything.',
    reqTier: 2, reqNotoriety: 18,
    levels: [
      { cost:5500, desc:'Police scanner. 1 week warning of crackdowns.',
        unlocks:{ communications_room_level:1 } },
      { cost:14000, desc:'Hero comms intercepted. Their operations visible.',
        unlocks:{ communications_room_level:2 } },
      { cost:34000, desc:'Full intercept. Weekly events revealed 1 week early.',
        unlocks:{ communications_room_level:3 } },
    ],
    image: ['communications_room_td_1.png','communications_room_2.png','communications_room_3.png'],
  },

  laboratory_complex: {
    id: 'laboratory_complex', size: [2, 2],
    name: 'Lab Complex', icon: '🧪',
    category: 'research', color: '#55cc55',
    desc: 'Scale matters in science. And villainy.',
    reqTier: 2, reqNotoriety: 35,
    levels: [
      { cost:12000, desc:'Unlocks advanced research operations. Research cap raised.',
        unlocks:{ laboratory_complex_level:1 } },
      { cost:30000, desc:'Research gains +75%. Experimental subject options.',
        unlocks:{ laboratory_complex_level:2, research_bonus:1.75 } },
      { cost:70000, desc:'World-class facility. All research operations +20% success.',
        unlocks:{ laboratory_complex_level:3, research_bonus:2.5 } },
    ],
    image: ['laboratory_complex_td_1.png','laboratory_complex_2.png','laboratory_complex_3.png'],
  },

  diplomatic_channels: {
    id: 'diplomatic_channels', size: [1, 2],
    name: 'Diplomatic Channels', icon: '🤝',
    category: 'operations', color: '#aabb44',
    desc: 'Not every problem requires force.',
    reqTier: 2, reqNotoriety: 30,
    levels: [
      { cost:8500, desc:'Political operations +15% success.',
        unlocks:{ diplomatic_channels_level:1 } },
      { cost:22000, desc:'Political ops +25%. Corruption network established.',
        unlocks:{ diplomatic_channels_level:2 } },
      { cost:50000, desc:'Deep state contact. Government ops +35% success.',
        unlocks:{ diplomatic_channels_level:3 } },
    ],
    image: ['diplomatic_channels_td_1.png','diplomatic_channels_2.png','diplomatic_channels_3.png'],
  },

  containment_unit: {
    id: 'containment_unit', size: [1, 2],
    name: 'Containment Unit', icon: '🧲',
    category: 'security', color: '#6644cc',
    desc: 'For guests with special abilities.',
    reqTier: 2, reqNotoriety: 35,
    levels: [
      { cost:10000, desc:'Powered individuals can be contained.',
        unlocks:{ containment_unit_level:1 } },
      { cost:25000, desc:'Improved suppression. Held heroes lose powers.',
        unlocks:{ containment_unit_level:2 } },
      { cost:60000, desc:'Full nullification. Hero captives yield stat data.',
        unlocks:{ containment_unit_level:3 } },
    ],
    image: ['containment_unit_td_1.png','containment_unit_2.png','containment_unit_3.png'],
  },

  // ── TIER 3 — NEW ───────────────────────────────────────────

  throne_room: {
    id: 'throne_room', size: [2, 2],
    name: 'Throne Room', icon: '👑',
    category: 'prestige', color: '#ddaa00',
    desc: 'You have earned the chair. Own it.',
    reqTier: 3, reqNotoriety: 60,
    levels: [
      { cost:15000, desc:'All notoriety gains +10%. Henchman loyalty absolute.',
        unlocks:{ throne_room_level:1, notoriety_bonus:0.10 } },
      { cost:40000, desc:'Notoriety gains +20%. Villain aura discourages heroes.',
        unlocks:{ throne_room_level:2, notoriety_bonus:0.20 } },
      { cost:100000, desc:'Legendary lair status. Win condition notoriety -10.',
        unlocks:{ throne_room_level:3, notoriety_bonus:0.30, win_notoriety_reduction:10 } },
    ],
    image: ['throne_room_td_1.png','throne_room_2.png','throne_room_3.png'],
  },

  doomsday_chamber: {
    id: 'doomsday_chamber', size: [3, 2],
    name: 'Doomsday Chamber', icon: '☢',
    category: 'prestige', color: '#ff2200',
    desc: 'The last room anyone ever sees.',
    reqTier: 3, reqNotoriety: 75,
    levels: [
      { cost:20000, desc:'Existential threat unlocked. Heroes hesitate.',
        unlocks:{ doomsday_chamber_level:1 } },
      { cost:55000, desc:'Functional prototype. Hero activation threshold +15.',
        unlocks:{ doomsday_chamber_level:2 } },
      { cost:130000, desc:'Fully operational. Win game via Doomsday route.',
        unlocks:{ doomsday_chamber_level:3, doomsday_available:true } },
    ],
    image: ['doomsday_chamber_td_1.png','doomsday_chamber_2.png','doomsday_chamber_3.png'],
  },

  chaos_engine: {
    id: 'chaos_engine', size: [1, 1], name: 'Chaos Engine', icon: '🌀',
    category: 'prestige', color: '#cc44cc',
    desc: 'Controlled unpredictability. A contradiction. And yet.',
    reqTier: 3, reqNotoriety: 65,
    levels: [
      { cost:18000, desc:'All operation outcomes more extreme. Higher highs, lower lows.',
        unlocks:{ chaos_engine_level:1 } },
      { cost:45000, desc:'Chaos bonus: 20% chance any op doubles its rewards.',
        unlocks:{ chaos_engine_level:2, chaos_double_chance:0.20 } },
      { cost:110000, desc:'Pure chaos. 30% double chance. Weekly surprise event.',
        unlocks:{ chaos_engine_level:3, chaos_double_chance:0.30 } },
    ],
    image: ['chaos_engine_td_1.png','chaos_engine_2.png','chaos_engine_3.png'],
  },

  mutation_chamber: {
    id: 'mutation_chamber', size: [2, 2],
    name: 'Mutation Chamber', icon: '🧬',
    category: 'research', color: '#44dd88',
    desc: 'Enhancement. Augmentation. Improvement.',
    reqTier: 3, reqNotoriety: 55,
    levels: [
      { cost:16000, desc:'One henchman permanently enhanced. Stats +1.',
        unlocks:{ mutation_chamber_level:1 } },
      { cost:42000, desc:'Three henchmen enhanced. Stats +2.',
        unlocks:{ mutation_chamber_level:2 } },
      { cost:100000, desc:'Full programme. All henchmen enhanced. Unlock powered ops.',
        unlocks:{ mutation_chamber_level:3 } },
    ],
    image: ['mutation_chamber_td_1.png','mutation_chamber_2.png','mutation_chamber_3.png'],
  },

  cloning_lab: {
    id: 'cloning_lab', size: [2, 2],
    name: 'Cloning Lab', icon: '👥',
    category: 'research', color: '#22ccaa',
    desc: 'Why hire one when you can print more?',
    reqTier: 3, reqNotoriety: 70,
    levels: [
      { cost:22000, desc:'Defeated henchmen return after 2 weeks.',
        unlocks:{ cloning_lab_level:1 } },
      { cost:58000, desc:'Defeated henchmen return after 1 week. Clone capacity x2.',
        unlocks:{ cloning_lab_level:2 } },
      { cost:140000, desc:'Infinite regeneration. Henchmen never permanently lost.',
        unlocks:{ cloning_lab_level:3, henchman_immortal:true } },
    ],
    image: ['cloning_lab_td_1.png','cloning_lab_2.png','cloning_lab_3.png'],
  },

  cryogenic_core: {
    id: 'cryogenic_core', size: [1, 1], name: 'Cryogenic Core', icon: '❄',
    category: 'research', color: '#66ccff',
    desc: 'Patience, frozen solid.',
    reqTier: 3, reqNotoriety: 50,
    levels: [
      { cost:14000, desc:'Freeze assets: pause weekly costs for 1 week.',
        unlocks:{ cryogenic_core_level:1 } },
      { cost:36000, desc:'Freeze for 2 weeks per month. Cryo ops unlocked.',
        unlocks:{ cryogenic_core_level:2 } },
      { cost:88000, desc:'Full suspension capability. Store up to £200k tax-free.',
        unlocks:{ cryogenic_core_level:3 } },
    ],
    image: ['cryogenic_core_td_1.png','cryogenic_core_2.png','cryogenic_core_3.png'],
  },

  shark_pool: {
    id: 'shark_pool', size: [2, 2],
    name: 'Shark Pool', icon: '🦈',
    category: 'prestige', color: '#224488',
    desc: 'The classics are classics for a reason.',
    reqTier: 2, reqNotoriety: 40,
    levels: [
      { cost:8000, desc:'Interrogation success +25%. Henchmen morale boosted.',
        unlocks:{ shark_pool_level:1 } },
      { cost:20000, desc:'Heroes entering lair take 15% more damage.',
        unlocks:{ shark_pool_level:2 } },
      { cost:50000, desc:'Notoriety +10 per hero defeated here. Legendary reputation.',
        unlocks:{ shark_pool_level:3 } },
    ],
    image: ['shark_pool_td_1.png','shark_pool_2.png','shark_pool_3.png'],
  },

  piranha_tank: {
    id: 'piranha_tank', size: [2, 2],
    name: 'Piranha Tank', icon: '🐟',
    category: 'prestige', color: '#ff6622',
    desc: 'An acquired taste. Yours.',
    reqTier: 2, reqNotoriety: 35,
    levels: [
      { cost:6000, desc:'Notoriety +5 on hero defeat. Henchmen amused.',
        unlocks:{ piranha_tank_level:1 } },
      { cost:15000, desc:'Hero defeat notoriety +10. Morale boost weekly.',
        unlocks:{ piranha_tank_level:2, morale_bonus:8 } },
      { cost:38000, desc:'Legendary. Heroes take penalty entering lair.',
        unlocks:{ piranha_tank_level:3, morale_bonus:15 } },
    ],
    image: ['piranha_tank_td_1.png','piranha_tank_2.png','piranha_tank_3.png'],
  },

  trophy_vault: {
    id: 'trophy_vault', size: [1, 2], name: 'Trophy Vault', icon: '🔐',
    category: 'prestige', color: '#ccaa00',
    desc: 'Not the cash. The other things you have taken.',
    reqTier: 2, reqNotoriety: 30,
    levels: [
      { cost:7000, desc:'Hero card bonuses +15%. Loot displayed.',
        unlocks:{ trophy_vault_level:1 } },
      { cost:18000, desc:'Hero card bonuses +30%. Rare items unlocked.',
        unlocks:{ trophy_vault_level:2 } },
      { cost:45000, desc:'Master collection. All card bonuses +50%.',
        unlocks:{ trophy_vault_level:3 } },
    ],
    image: ['trophy_vault_td_1.png','trophy_vault_2.png','trophy_vault_3.png'],
  },

  sonic_amplifier: {
    id: 'sonic_amplifier', size: [1, 2],
    name: 'Sonic Amplifier', icon: '🔊',
    category: 'operations', color: '#ff8844',
    desc: 'Sound as a weapon. Or a statement.',
    reqTier: 2, reqNotoriety: 25,
    levels: [
      { cost:7500, desc:'Spectacle operations +10% notoriety. Noise ops unlocked.',
        unlocks:{ sonic_amplifier_level:1 } },
      { cost:19000, desc:'Spectacle +20% notoriety. Enemy communications disrupted.',
        unlocks:{ sonic_amplifier_level:2 } },
      { cost:46000, desc:'City-wide reach. All hero investigation speeds -15%.',
        unlocks:{ sonic_amplifier_level:3 } },
    ],
    image: ['sonic_amplifier_td_1.png','sonic_amplifier_2.png','sonic_amplifier_3.png'],
  },

  detention_block: {
    id: 'detention_block', size: [1, 2], name: 'Detention Block', icon: '⛓',
    category: 'security', color: '#554433',
    desc: 'Long-term storage for persistent problems.',
    reqTier: 2, reqNotoriety: 30,
    levels: [
      { cost:8000, desc:'Hold up to 3 captives. Extended interrogation.',
        unlocks:{ detention_block_level:1 } },
      { cost:20000, desc:'Hold up to 6. Captive intel improves over time.',
        unlocks:{ detention_block_level:2 } },
      { cost:50000, desc:'Hold up to 10. Captives can be traded for resources.',
        unlocks:{ detention_block_level:3 } },
    ],
    image: ['detention_block_td_1.png','detention_block_2.png','detention_block_3.png'],
  },

  the_forge: {
    id: 'the_forge', size: [1, 2],
    name: 'The Forge', icon: '🔨',
    category: 'research', color: '#ff6600',
    desc: 'Custom construction. Nothing off the shelf.',
    reqTier: 2, reqNotoriety: 22,
    levels: [
      { cost:8000, desc:'Vehicle pool upgrades available. Equipment custom-built.',
        unlocks:{ the_forge_level:1 } },
      { cost:20000, desc:'All henchman equipment costs -25%.',
        unlocks:{ the_forge_level:2 } },
      { cost:48000, desc:'Masterwork items. Henchman stats permanently boosted.',
        unlocks:{ the_forge_level:3 } },
    ],
    image: ['the_forge_td_1.png','the_forge_2.png','the_forge_3.png'],
  },
};

// ── VILLAIN SANCTUMS ──────────────────────────────────────
// One per villain — starter rooms with combat environmental effects

const VILLAIN_SANCTUMS = {
  permafrost: {
    id: 'cryo_chamber', size: [2, 2],
    name: 'Cryo Chamber',
    icon: '❄', color: '#27a7d4',
    desc: 'The heart of the operation. Temperatures approach absolute zero at will.',
    combatEnvironment: {
      name: 'Sub-Zero Chamber',
      desc: 'All attackers start with -2 speed. Frozen surfaces reduce initiative.',
      effects: { attackerSpeedPenalty: 2, environmentId: 'cryo_chamber' },
    },
    image: ['cryo_chamber_td_1.png','cryogenic_core_2.png','cryogenic_core_3.png'],
    levels: [
      { cost:0,     desc:'Your sanctum. The coldest room in Goldenharbour.' },
      { cost:15000, desc:'Enhanced cryo systems. Attackers start at -4 speed.' },
      { cost:35000, desc:'Absolute zero field. Attackers start frozen for 1 turn.' },
    ],
  },
  mayhem: {
    id: 'the_stage', size: [3, 2],
    name: 'The Stage',
    icon: '🎭', color: '#cc44cc',
    desc: 'Every great villain needs a stage. This one has trapdoors.',
    combatEnvironment: {
      name: 'The Grand Stage',
      desc: 'All attackers confused on arrival — they expected something different.',
      effects: { attackerStartConfused: true, environmentId: 'the_stage' },
    },
    image: ['the_stage_td_1.png','chaos_engine_2.png','chaos_engine_3.png'],
    levels: [
      { cost:0,     desc:'Your stage. The audience never leaves happy.' },
      { cost:15000, desc:'Trapdoors installed. 20% chance any attacker falls through on entry.' },
      { cost:35000, desc:'Full theatrical chaos system. All attackers confused for 2 turns.' },
    ],
  },
  gizmatic: {
    id: 'the_workshop', size: [2, 2],
    name: 'The Workshop',
    icon: '⚙', color: '#44aa44',
    desc: 'Where everything is built. Where everything can be weaponised.',
    combatEnvironment: {
      name: 'The Workshop',
      desc: 'Gizmatic starts with +2 Focus. Equipment everywhere provides tactical advantages.',
      effects: { villainStartFocusBonus: 2, environmentId: 'the_workshop' },
    },
    image: ['the_workshop_td_1.png','invention_workshop_2.png','invention_workshop_3.png'],
    levels: [
      { cost:0,     desc:'Your workshop. Every surface is a weapon.' },
      { cost:15000, desc:'Automated defense systems. One free overload at start of combat.' },
      { cost:35000, desc:'Probability field active. 25% chance any attacker action fails.' },
    ],
  },
  pulsewave: {
    id: 'sound_studio', size: [2, 2],
    name: 'The Sound Studio',
    icon: '🎵', color: '#dd6600',
    desc: 'Soundproofed walls. Maximum volume. No witnesses.',
    combatEnvironment: {
      name: 'Maximum Volume',
      desc: 'All attackers permanently deafened — 40% miss chance throughout combat.',
      effects: { attackerDeafened: true, environmentId: 'sound_studio' },
    },
    image: ['sound_studio_td_1.png','broadcast_tower_2.png','broadcast_tower_3.png'],
    levels: [
      { cost:0,     desc:'Your studio. The acoustics are lethal.' },
      { cost:15000, desc:'Resonance array active. Deafening stacks with other status effects.' },
      { cost:35000, desc:'Structural resonance tuned to attackers\' frequencies. -4 to all attacker stats.' },
    ],
  },
  silhouette: {
    id: 'terminal_7', size: [2, 2],
    name: 'Terminal 7',
    icon: '💻', color: '#6677cc',
    desc: 'A room that officially does not exist. You made sure of that.',
    combatEnvironment: {
      name: 'Terminal 7',
      desc: 'First attacker to enter is immediately stunned — the room was not where they expected.',
      effects: { firstAttackerStunned: true, environmentId: 'terminal_7' },
    },
    image: ['terminal_7_td_1.png','communications_room_2.png','communications_room_3.png'],
    levels: [
      { cost:0,     desc:'Your sanctum. No record of this room exists.' },
      { cost:15000, desc:'Ghost architecture. All attackers stunned 1 turn on entry.' },
      { cost:35000, desc:'Phantom layout. Attackers take 20 damage on entry.' },
    ],
  },
};

// ── TRAP DEFINITIONS ──────────────────────────────────────
const TRAP_DEFS = {

  electric_grid: {
    id: 'electric_grid', name: 'Electric Grid',
    icon: '⚡',
    image: 'electric_grid_td_1.png', color: '#f5e642', cost: 1500,
    desc: 'High-voltage floor panels. Damages all attackers who pass.',
    villainsOnly: null,
    levels: [
      { damage: 20, desc: '20 damage to all attackers.' },
      { damage: 35, desc: '35 damage to all attackers. Chance to stun.' },
    ],
    effect(attackers) {
      return attackers.map(a => ({ ...a, hp: Math.max(0, a.hp - 20), damageLog: (a.damageLog||[]).concat('⚡ Electric Grid — 20 damage') }));
    },
  },

  pressure_plate: {
    id: 'pressure_plate', name: 'Pressure Plate',
    icon: '💀',
    image: 'pressure_plate_td_1.png', color: '#ff8c00', cost: 1200,
    desc: 'First attacker triggers it — stunned for 2 combat turns.',
    villainsOnly: null,
    effect(attackers) {
      const first = attackers[0];
      if (!first) return attackers;
      return attackers.map((a,i) => i===0 ? { ...a, statuses: [...(a.statuses||[]), {type:'stunned',turnsLeft:2}], damageLog: (a.damageLog||[]).concat('💀 Pressure Plate — STUNNED 2 turns') } : a);
    },
  },

  smoke_system: {
    id: 'smoke_system', name: 'Smoke System',
    icon: '💨',
    image: 'smoke_system_td_1.png', color: '#888', cost: 1000,
    desc: 'Reduces all attacker accuracy by 25% for the rest of the raid.',
    villainsOnly: null,
    effect(attackers) {
      return attackers.map(a => ({ ...a, missChance: Math.min(0.75, ((a.missChance||0) + 0.25)), damageLog: (a.damageLog||[]).concat('💨 Smoke System — +25% miss chance') }));
    },
  },

  locked_bulkhead: {
    id: 'locked_bulkhead', name: 'Locked Bulkhead',
    icon: '🚪',
    image: 'locked_bulkhead_td_1.png', color: '#888', cost: 800,
    desc: 'Adds 2 rounds of delay. Attackers must break through.',
    villainsOnly: null,
    effect(attackers) {
      return attackers.map(a => ({ ...a, delayRounds: (a.delayRounds||0)+2, damageLog: (a.damageLog||[]).concat('🚪 Bulkhead — 2 round delay') }));
    },
  },

  spike_pit: {
    id: 'spike_pit', name: 'Spike Pit',
    icon: '🕳',
    image: 'spike_pit_td_1.png', color: '#d4171a', cost: 3000,
    desc: '30% chance each attacker is eliminated before reaching the sanctum. Resets after 2 weeks.',
    villainsOnly: null,
    resetsAfterWeeks: 2,
    effect(attackers) {
      return attackers.map(a => {
        if (Math.random() < 0.30) return { ...a, hp: 0, eliminated: true, damageLog: (a.damageLog||[]).concat('🕳 Spike Pit — ELIMINATED') };
        return { ...a, hp: Math.max(0, a.hp-15), damageLog: (a.damageLog||[]).concat('🕳 Spike Pit — 15 damage (survived)') };
      });
    },
  },

  // Villain-specific traps
  cryo_vent: {
    id: 'cryo_vent', name: 'Cryo Vent',
    icon: '❄',
    image: 'cryo_vent_td_1.png', color: '#27a7d4', cost: 2000,
    desc: 'Permafrost only. Freezes first attacker for 2 rounds. All others -1 speed permanently.',
    villainsOnly: ['permafrost'],
    effect(attackers) {
      return attackers.map((a,i) => {
        if (i===0) return { ...a, statuses:[...(a.statuses||[]),{type:'frozen',turnsLeft:2}], damageLog:(a.damageLog||[]).concat('❄ Cryo Vent — FROZEN 2 turns') };
        return { ...a, speed: Math.max(1,(a.speed||5)-1), damageLog:(a.damageLog||[]).concat('❄ Cryo Vent — Speed -1') };
      });
    },
  },

  sonic_disruptor: {
    id: 'sonic_disruptor', name: 'Sonic Disruptor',
    icon: '📢',
    image: 'sonic_disruptor_td_1.png', color: '#dd6600', cost: 2000,
    desc: 'Pulsewave only. Deafens all attackers — 40% miss chance throughout combat.',
    villainsOnly: ['pulsewave'],
    effect(attackers) {
      return attackers.map(a => ({ ...a, statuses:[...(a.statuses||[]),{type:'deafened',turnsLeft:99,missChance:0.4}], damageLog:(a.damageLog||[]).concat('📢 Sonic Disruptor — DEAFENED') }));
    },
  },

  mirror_array: {
    id: 'mirror_array', name: 'Mirror Array',
    icon: '🪞',
    image: 'mirror_array_td_1.png', color: '#cc44cc', cost: 1800,
    desc: 'Mime only. 40% chance each attacker takes damage from themselves for 1 round.',
    villainsOnly: ['mayhem'], // Mime is Mayhem's henchman
    effect(attackers) {
      return attackers.map(a => {
        if (Math.random()<0.4) {
          const selfDmg = Math.round((a.power||5)*1.2);
          return { ...a, hp: Math.max(0, a.hp-selfDmg), damageLog:(a.damageLog||[]).concat(`🪞 Mirror Array — ${selfDmg} self-damage`) };
        }
        return a;
      });
    },
  },

  probability_field: {
    id: 'probability_field', name: 'Probability Field',
    icon: '🎯',
    image: 'probability_field_td_1.png', color: '#44aa44', cost: 2200,
    desc: 'Gizmatic only. 15% chance each attacker\'s first action in combat fails completely.',
    villainsOnly: ['gizmatic'],
    effect(attackers) {
      return attackers.map(a => Math.random()<0.15
        ? { ...a, statuses:[...(a.statuses||[]),{type:'confused',turnsLeft:1,cannotAct:true}], damageLog:(a.damageLog||[]).concat('🎯 Probability Field — first action fails') }
        : a);
    },
  },

  shadow_web: {
    id: 'shadow_web', name: 'Shadow Web',
    icon: '🕸',
    image: 'shadow_web_td_1.png', color: '#6677cc', cost: 1600,
    desc: 'Silhouette only. Attackers take double damage from the next trap they hit.',
    villainsOnly: ['silhouette'],
    effect(attackers) {
      return attackers.map(a => ({ ...a, nextTrapDouble: true, damageLog:(a.damageLog||[]).concat('🕸 Shadow Web — next trap deals double') }));
    },
  },
};

// ── DEFENSE GUARD STATS ───────────────────────────────────
const GUARD_STATS = {
  basic:    { name:'Security Guard', hp:30, power:4, count:2, icon:'💂' },
  armed:    { name:'Armed Guard',    hp:50, power:7, count:2, icon:'🔫' },
  elite:    { name:'Elite Unit',     hp:80, power:10,count:3, icon:'🪖' },
};

// Defense rooms — added to ROOMS object
ROOMS.guard_post = {
  id:'guard_post', name:'Guard Post', icon:'💂', category:'defense', color:'#d4171a',
  desc:'Stationed guards intercept attackers before they reach the sanctum.',
  reqTier:1, reqNotoriety:20,
  levels:[
    { cost:4000,  maintenance:200, desc:'2 basic guards (30 HP each). Provides 1 week raid warning.' },
    { cost:10000, maintenance:400, desc:'2 armed guards (50 HP). Guards deal more damage.' },
    { cost:24000, maintenance:700, desc:'3 elite guards (80 HP). Heavily armed. Warning system active.' },
  ],
  image:['guard_post_1.png','guard_post_2.png','guard_post_3.png'],
};

ROOMS.security_hub = {
  id:'security_hub', name:'Security Hub', icon:'🖥', category:'defense', color:'#ff8c00',
  desc:'Advanced monitoring. Extends raid warning by 1 additional week.',
  reqTier:1, reqNotoriety:30,
  levels:[
    { cost:5000,  maintenance:250, desc:'+1 week warning on all lair breaches. Camera coverage.' },
    { cost:12000, maintenance:500, desc:'Full perimeter monitoring. Reveals attacker count in warning card.' },
    { cost:28000, maintenance:800, desc:'Predictive analysis. Warning card shows attacker stats.' },
  ],
  image:['surveillance_hub_1.png','surveillance_hub_2.png','surveillance_hub_3.png'],
};

ROOMS.armory = {
  id:'armory', name:'Armory', icon:'⚔', category:'defense', color:'#888',
  desc:'Boosts guard HP by 30% in all adjacent rooms. Reduces henchman equipment costs.',
  reqTier:1, reqNotoriety:25,
  levels:[
    { cost:3500,  maintenance:150, desc:'Guards +30% HP. Basic weapon stockpile.' },
    { cost:8000,  maintenance:300, desc:'Guards +50% HP. Henchman equipment costs -15%.' },
    { cost:18000, maintenance:600, desc:'Guards +75% HP. Full military grade equipment.' },
  ],
  image:['armoury_1.png','armoury_2.png','armoury_3.png'],
};

ROOMS.panic_room = {
  id:'panic_room', name:'Panic Room', icon:'🚨', category:'defense', color:'#cc8844',
  desc:'Emergency retreat option. Avoid combat at reduced penalty.',
  reqTier:2, reqNotoriety:40,
  levels:[
    { cost:8000,  maintenance:200, desc:'Retreat from lair combat with -20 notoriety instead of full defeat.' },
    { cost:20000, maintenance:400, desc:'Reduced penalty. -10 notoriety. Escape tunnel connection.' },
  ],
  image:['vault_1.png','vault_2.png'],
};

// ── WEAPON DEFINITIONS ────────────────────────────────────
const WEAPON_DEFS = {

  sentry_gun: {
    id:'sentry_gun', name:'Sentry Gun', icon:'🔫',
    image: 'sentry_gun_td_1.png', color:'#ff8c00', cost:800,
    desc:'Auto-fires at the nearest attacker in range every round.',
    range:2, damage:15, aoe:false, fireRate:1, villainsOnly:null,
    effect(attackers, range) {
      const target = attackers.find(a=>a.distFromWeapon<=range&&a.hp>0);
      if (!target) return { attackers, hits:[] };
      const hit = { name:target.name, damage:15 };
      return { attackers:attackers.map(a=>a===target?{...a,hp:Math.max(0,a.hp-15)}:a), hits:[hit] };
    },
  },

  tesla_coil: {
    id:'tesla_coil', name:'Tesla Coil', icon:'⚡',
    image: 'tesla_coil_td_1.png', color:'#f5e642', cost:1800,
    desc:'Fires chain lightning hitting ALL attackers in range. Best at chokepoints.',
    range:2, damage:10, aoe:true, fireRate:2, villainsOnly:null,
    effect(attackers, range) {
      const inRange = attackers.filter(a=>a.distFromWeapon<=range&&a.hp>0);
      if (!inRange.length) return { attackers, hits:[] };
      const hits = inRange.map(a=>({ name:a.name, damage:10 }));
      return { attackers:attackers.map(a=>inRange.includes(a)?{...a,hp:Math.max(0,a.hp-10)}:a), hits };
    },
  },

  freeze_cannon: {
    id:'freeze_cannon', name:'Freeze Cannon', icon:'❄',
    image: 'freeze_cannon_td_1.png', color:'#27a7d4', cost:1500,
    desc:'Slows all attackers in range permanently. Makes every other weapon more effective.',
    range:3, damage:8, aoe:true, fireRate:1, villainsOnly:null,
    effect(attackers, range) {
      const inRange = attackers.filter(a=>a.distFromWeapon<=range&&a.hp>0);
      if (!inRange.length) return { attackers, hits:[] };
      const hits = inRange.map(a=>({ name:a.name, damage:8, status:'slowed' }));
      return {
        attackers:attackers.map(a=>inRange.includes(a)?{...a,
          hp:Math.max(0,a.hp-8),
          speed:Math.max(1,(a.speed||5)-2),
          statuses:[...(a.statuses||[]),{type:'slowed',turnsLeft:99}],
        }:a),
        hits,
      };
    },
  },

  laser_grid: {
    id:'laser_grid', name:'Laser Grid', icon:'🔴', color:'#d4171a', cost:2500,
    desc:'Long range, high damage. Fires in a straight line — place at end of corridors.',
    range:4, damage:30, aoe:false, fireRate:2, lineOfSightOnly:true, villainsOnly:null,
    effect(attackers, range) {
      const target = attackers.find(a=>a.distFromWeapon<=range&&a.hp>0);
      if (!target) return { attackers, hits:[] };
      const hit = { name:target.name, damage:30 };
      return { attackers:attackers.map(a=>a===target?{...a,hp:Math.max(0,a.hp-30)}:a), hits:[hit] };
    },
  },

  shock_mine: {
    id:'shock_mine', name:'Shock Mine', icon:'💣',
    image: 'shock_mine_td_1.png', color:'#ff4400', cost:1200,
    desc:'Single-use. Detonates when an attacker steps on it — heavy area damage. Resets after 3 weeks.',
    range:2, damage:40, aoe:true, fireRate:0, singleUse:true, villainsOnly:null,
    effect(attackers, range) {
      const inRange = attackers.filter(a=>a.distFromWeapon<=range&&a.hp>0);
      if (!inRange.length) return { attackers, hits:[] };
      const hits = inRange.map(a=>({ name:a.name, damage:40 }));
      return { attackers:attackers.map(a=>inRange.includes(a)?{...a,hp:Math.max(0,a.hp-40)}:a), hits, consumed:true };
    },
  },

  // Villain-specific weapons
  cryo_cannon: {
    id:'cryo_cannon', name:'Cryo Cannon', icon:'🧊',
    image: 'cryo_cannon_td_1.png', color:'#27a7d4', cost:2200,
    desc:'Permafrost only. Freezes one attacker completely for 2 rounds — stops their movement.',
    range:3, damage:5, aoe:false, fireRate:2, villainsOnly:['permafrost'],
    effect(attackers, range) {
      const target = attackers.find(a=>a.distFromWeapon<=range&&a.hp>0&&!a.statuses?.some(s=>s.type==='frozen'));
      if (!target) return { attackers, hits:[] };
      const hit = { name:target.name, damage:5, status:'frozen 2 rounds' };
      return {
        attackers:attackers.map(a=>a===target?{...a,hp:Math.max(0,a.hp-5),frozen:2,
          statuses:[...(a.statuses||[]),{type:'frozen',turnsLeft:2}]}:a),
        hits:[hit],
      };
    },
  },

  chaos_projector: {
    id:'chaos_projector', name:'Chaos Projector', icon:'🌀',
    image: 'chaos_projector_td_1.png', color:'#cc44cc', cost:1800,
    desc:'Mayhem only. Fires randomly — equal chance to hit any attacker, sometimes multiple times.',
    range:3, damage:20, aoe:false, fireRate:1, villainsOnly:['mayhem'],
    effect(attackers, range) {
      const inRange = attackers.filter(a=>a.distFromWeapon<=range&&a.hp>0);
      if (!inRange.length) return { attackers, hits:[] };
      const target = inRange[Math.floor(Math.random()*inRange.length)];
      const dmg = 10 + Math.floor(Math.random()*20);
      const hit = { name:target.name, damage:dmg };
      return { attackers:attackers.map(a=>a===target?{...a,hp:Math.max(0,a.hp-dmg)}:a), hits:[hit] };
    },
  },

  probability_disruptor: {
    id:'probability_disruptor', name:'Probability Disruptor', icon:'🎲',
    image: 'probability_disruptor_td_1.png', color:'#44aa44', cost:2000,
    desc:'Gizmatic only. Halves one attacker\'s stats for the rest of the raid.',
    range:3, damage:0, aoe:false, fireRate:3, villainsOnly:['gizmatic'],
    effect(attackers, range) {
      const target = attackers.find(a=>a.distFromWeapon<=range&&a.hp>0&&!a.disrupted);
      if (!target) return { attackers, hits:[] };
      const hit = { name:target.name, damage:0, status:'stats halved' };
      return {
        attackers:attackers.map(a=>a===target?{...a,
          disrupted:true, power:Math.max(1,Math.floor((a.power||4)/2)),
          speed:Math.max(1,Math.floor((a.speed||5)/2)),
          statuses:[...(a.statuses||[]),{type:'confused',turnsLeft:99}],
        }:a),
        hits:[hit],
      };
    },
  },

  resonance_array: {
    id:'resonance_array', name:'Resonance Array', icon:'📢',
    image: 'resonance_array_td_1.png', color:'#dd6600', cost:2000,
    desc:'Pulsewave only. Deafens all in range — 40% miss chance for rest of raid.',
    range:3, damage:12, aoe:true, fireRate:2, villainsOnly:['pulsewave'],
    effect(attackers, range) {
      const inRange = attackers.filter(a=>a.distFromWeapon<=range&&a.hp>0);
      if (!inRange.length) return { attackers, hits:[] };
      const hits = inRange.map(a=>({ name:a.name, damage:12, status:'deafened' }));
      return {
        attackers:attackers.map(a=>inRange.includes(a)?{...a,
          hp:Math.max(0,a.hp-12),
          missChance:Math.min(0.75,(a.missChance||0)+0.40),
          statuses:[...(a.statuses||[]),{type:'deafened',turnsLeft:99}],
        }:a),
        hits,
      };
    },
  },

  emp_drone: {
    id:'emp_drone', name:'EMP Drone', icon:'🤖',
    image: 'emp_drone_td_1.png', color:'#6677cc', cost:2200,
    desc:'Silhouette only. Autonomous drone follows one attacker and fires every round for 3 rounds.',
    range:4, damage:18, aoe:false, fireRate:1, villainsOnly:['silhouette'],
    effect(attackers, range) {
      const target = attackers.find(a=>a.distFromWeapon<=range&&a.hp>0&&!a.droneTracked);
      if (!target) return { attackers, hits:[] };
      // Mark target for drone — fires for 3 rounds
      const hit = { name:target.name, damage:18 };
      return {
        attackers:attackers.map(a=>a===target?{...a,hp:Math.max(0,a.hp-18),droneTracked:3}:a),
        hits:[hit],
      };
    },
  },
};
