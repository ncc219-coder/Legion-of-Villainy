// data/operations.js
// Add new operations here. No other changes needed.
// reqRooms: lair room IDs required. reqNotoriety: minimum notoriety.

const OPERATIONS = [

  // ── FINANCIAL DISTRICT ─────────────────────────────────────
  {
    id: 'bank_heist',
    name: 'First City Bank',
    district: 'financial',
    category: 'heist',
    scale: 'CITY',
    difficulty: 3,
    briefing: 'The main vault holds £400,000 in cash and negotiable bonds. Security is sophisticated but predictable. Three shifts, two blind spots, one very bribable guard on the east entrance.',
    approaches: ['brute','stealth','cunning'],
    baseChance: 0.72,
    rewards: { cash:8000, notoriety:12, research:0 },
    heat: { local:18, city:10 },
    reqRooms: [],
    reqNotoriety: 0,
    events: [
      { id:'dye_pack', chance:0.3, title:'Dye Pack Triggered', desc:'The cash is marked. Fence will only pay 60%.', effect:{ cashMod:0.6 } },
      { id:'silent_alarm', chance:0.25, title:'Silent Alarm', desc:'Police response time halved. Heat increases.', effect:{ heatMod:1.5 } },
    ],
    successCards: [
      { title:'The Vault Opens', text:'Your approach works perfectly. The vault door swings open on schedule.' },
      { title:'Clean Exit', text:'Four minutes in, four minutes out. The security footage shows nothing useful.' },
      { title:'Payday', text:'The bags are heavier than expected. A good problem to have.' },
    ],
    failCards: [
      { title:'Something Goes Wrong', text:'It starts well. Then it stops going well.' },
      { title:'Forced Retreat', text:'Your team pulls back. No arrests, but empty hands.' },
    ],
  },

  {
    id: 'stock_exchange',
    name: 'Exchange Sabotage',
    district: 'financial',
    category: 'political',
    scale: 'CITY',
    difficulty: 4,
    briefing: 'Trigger a market crash at the precisely right moment. Your short positions will pay handsomely. Requires access to the exchange\'s systems.',
    approaches: ['cunning','stealth'],
    baseChance: 0.65,
    rewards: { cash:15000, notoriety:18, research:5 },
    heat: { local:12, city:20 },
    reqRooms: ['communications_array'],
    reqNotoriety: 30,
    events: [
      { id:'sec_trace', chance:0.35, title:'SEC Investigation', desc:'Federal agencies take notice. Federal heat spikes.', effect:{ federalHeat:15 } },
    ],
    successCards: [
      { title:'Market Reacts', text:'The numbers fall exactly as projected. Seventeen variables. All correct.' },
      { title:'The Profit', text:'Your broker is confused. Your accountant is frightened. You are satisfied.' },
    ],
    failCards: [
      { title:'System Lockout', text:'Someone changed the access codes. The window closes.' },
    ],
  },

  {
    id: 'armoured_van',
    name: 'Armoured Van Interception',
    district: 'financial',
    category: 'heist',
    scale: 'STREET',
    difficulty: 2,
    briefing: 'A cash transfer between bank branches. Tuesday morning, Merchant Street. Two guards, one driver. Quick and relatively clean if executed correctly.',
    approaches: ['brute','cunning'],
    baseChance: 0.80,
    rewards: { cash:4500, notoriety:8, research:0 },
    heat: { local:15, city:5 },
    reqRooms: ['vehicle_pool'],
    reqNotoriety: 0,
    events: [
      { id:'bystander', chance:0.2, title:'Witnesses', desc:'Several people saw too much. Heat increases.', effect:{ heatMod:1.3 } },
    ],
    successCards: [
      { title:'Clean Intercept', text:'The van stops where you planned. The guards make the sensible decision.' },
      { title:'Fast Exit', text:'Thirty seconds. Less than the drill.' },
    ],
    failCards: [
      { title:'Route Changed', text:'Different driver today. Different route. Different outcome.' },
    ],
  },

  // ── GOVERNMENT QUARTER ────────────────────────────────────
  {
    id: 'blackmail_official',
    name: 'Councillor Blackmail',
    district: 'government',
    category: 'political',
    scale: 'STREET',
    difficulty: 2,
    briefing: 'Councillor Pemberton has secrets. Three of them, specifically. A modest ongoing arrangement seems reasonable to all parties. Mostly.',
    approaches: ['cunning','stealth'],
    baseChance: 0.82,
    rewards: { cash:3000, notoriety:6, research:0 },
    heat: { local:6, city:8 },
    reqRooms: ['forgery_workshop'],
    reqNotoriety: 0,
    events: [
      { id:'goes_to_police', chance:0.15, title:'Councillor Talks', desc:'He went to the police. Brave. Foolish.', effect:{ heatMod:2.0 } },
    ],
    successCards: [
      { title:'Leverage Applied', text:'The councillor understands the situation perfectly. Monthly transfers begin.' },
    ],
    failCards: [
      { title:'Evidence Insufficient', text:'He calls your bluff. You did not expect that.' },
    ],
  },

  {
    id: 'document_theft',
    name: 'Classified Files',
    district: 'government',
    category: 'heist',
    scale: 'CITY',
    difficulty: 3,
    briefing: 'The planning department has files that several parties would pay significantly for. The building closes at six. The files are on the third floor.',
    approaches: ['stealth','cunning'],
    baseChance: 0.70,
    rewards: { cash:6000, notoriety:10, research:8 },
    heat: { local:10, city:15 },
    reqRooms: [],
    reqNotoriety: 15,
    events: [
      { id:'working_late', chance:0.3, title:'Late Worker', desc:'Someone stayed late. Complicates the extraction.', effect:{ chanceMod:-0.15 } },
    ],
    successCards: [
      { title:'Files Secured', text:'Everything you came for, plus some things you did not expect.' },
      { title:'No Trace', text:'The logs show nothing. The guard saw nothing. You were never there.' },
    ],
    failCards: [
      { title:'Security Upgrade', text:'New system installed this week. Your information was out of date.' },
    ],
  },

  {
    id: 'kidnap_councillor',
    name: 'Councillor Abduction',
    district: 'government',
    category: 'kidnap',
    scale: 'CITY',
    difficulty: 3,
    briefing: 'Deputy Mayor Chen. Significant leverage. The ransom alone covers three weeks of operations. Requires somewhere to keep them.',
    approaches: ['brute','stealth'],
    baseChance: 0.68,
    rewards: { cash:20000, notoriety:20, research:0 },
    heat: { local:20, city:25 },
    reqRooms: ['holding_cell'],
    reqNotoriety: 25,
    events: [
      { id:'hero_response', chance:0.4, title:'Hero Responds', desc:'This one attracted attention.', effect:{ heroIntercept: true } },
    ],
    successCards: [
      { title:'Secured', text:'Deputy Mayor Chen is comfortable, under the circumstances. The mayor\'s office has been contacted.' },
    ],
    failCards: [
      { title:'Security Detail', text:'Two bodyguards you did not know about. Next time, better intelligence.' },
    ],
  },

  // ── HARBOUR ────────────────────────────────────────────────
  {
    id: 'smuggling_run',
    name: 'Smuggling Operation',
    district: 'harbour',
    category: 'heist',
    scale: 'STREET',
    difficulty: 2,
    briefing: 'A shipment arrives that does not appear on the manifest. Your cut is 30%. The harbour master is already arranged.',
    approaches: ['stealth','cunning'],
    baseChance: 0.85,
    rewards: { cash:5000, notoriety:5, research:0 },
    heat: { local:8, city:4 },
    reqRooms: ['docking_bay'],
    reqNotoriety: 0,
    events: [
      { id:'customs', chance:0.2, title:'Customs Search', desc:'Unexpected inspection. Narrow escape.', effect:{ heatMod:1.4 } },
    ],
    successCards: [
      { title:'Clean Delivery', text:'The cargo transfers without incident. The harbour master looks the other way, as arranged.' },
    ],
    failCards: [
      { title:'Ship Delayed', text:'The vessel diverted. Nothing to collect.' },
    ],
  },

  {
    id: 'protection_racket',
    name: 'Harbour Protection',
    district: 'harbour',
    category: 'political',
    scale: 'STREET',
    difficulty: 1,
    briefing: 'The dock workers pay a modest fee for peace of mind. A sustainable arrangement. Knuckledust is persuasive.',
    approaches: ['brute'],
    baseChance: 0.90,
    rewards: { cash:2000, notoriety:4, research:0 },
    heat: { local:6, city:2 },
    reqRooms: [],
    reqNotoriety: 0,
    events: [],
    successCards: [
      { title:'Arrangement Made', text:'The foreman shakes your hand. Everyone understands the new arrangement.' },
    ],
    failCards: [
      { title:'Union Interference', text:'The dock workers have a union. Who knew.' },
    ],
  },

  // ── INDUSTRIAL ZONE ────────────────────────────────────────
  {
    id: 'weapons_theft',
    name: 'Military Hardware Theft',
    district: 'industrial',
    category: 'heist',
    scale: 'CITY',
    difficulty: 4,
    briefing: 'A military contractor stores prototypes in Warehouse 7. Lightly guarded at night. The technology alone is worth more than the resale.',
    approaches: ['brute','stealth'],
    baseChance: 0.62,
    rewards: { cash:8000, notoriety:15, research:8 },
    heat: { local:20, city:15 },
    reqRooms: ['armament_depot'],
    reqNotoriety: 30,
    events: [
      { id:'military_guard', chance:0.35, title:'Military Guard Detail', desc:'More security than reported.', effect:{ chanceMod:-0.15 } },
    ],
    successCards: [
      { title:'Hardware Acquired', text:'The prototypes are loaded. Whatever they were building, you have it now.' },
    ],
    failCards: [
      { title:'Too Hot', text:'The security was tripled after last week\'s incident. You did not know about last week\'s incident.' },
    ],
  },

  {
    id: 'power_grid',
    name: 'Power Grid Sabotage',
    district: 'industrial',
    category: 'spectacle',
    scale: 'CITY',
    difficulty: 3,
    briefing: 'Cut power to the financial district for two hours. The chaos is the point. What happens in those two hours is entirely up to you.',
    approaches: ['brute','cunning'],
    baseChance: 0.75,
    rewards: { cash:2000, notoriety:25, research:0 },
    heat: { local:15, city:20 },
    reqRooms: [],
    reqNotoriety: 20,
    events: [
      { id:'hospital_backup', chance:0.2, title:'Hospital Affected', desc:'Public outrage doubles heat.', effect:{ heatMod:2.0 } },
    ],
    successCards: [
      { title:'Lights Out', text:'The financial district goes dark. The Chronicle will have questions. You will not answer them.' },
    ],
    failCards: [
      { title:'Backup Systems', text:'Modern infrastructure has redundancies. Lesson learned.' },
    ],
  },

  // ── MIDTOWN ────────────────────────────────────────────────
  {
    id: 'museum_heist',
    name: 'Museum Heist',
    district: 'midtown',
    category: 'heist',
    scale: 'CITY',
    difficulty: 3,
    briefing: 'The Goldenharbour Modern has three works worth taking. The Rothko, the Hepworth, and something in the back room the public never sees. Security is sophisticated. The reward justifies the effort.',
    approaches: ['stealth','cunning'],
    baseChance: 0.70,
    rewards: { cash:18000, notoriety:12, research:0 },
    heat: { local:14, city:12 },
    reqRooms: [],
    reqNotoriety: 20,
    events: [
      { id:'gala_night', chance:0.25, title:'Private Gala', desc:'The museum is full of very wealthy, very visible people.', effect:{ chanceMod:-0.10, notorietyMod:1.5 } },
    ],
    successCards: [
      { title:'The Collection Grows', text:'The Rothko is wrapped. The Hepworth is in the van. The thing in the back room is more interesting than expected.' },
    ],
    failCards: [
      { title:'Laser System', text:'New security system, not on the blueprints. The alarm is very loud.' },
    ],
  },

  {
    id: 'media_hijack',
    name: 'Emergency Broadcast Hijack',
    district: 'midtown',
    category: 'spectacle',
    scale: 'CITY',
    difficulty: 3,
    briefing: 'Override every broadcast in the city for three minutes. What you say is entirely your choice. The city will be watching.',
    approaches: ['cunning'],
    baseChance: 0.72,
    rewards: { cash:1000, notoriety:35, research:0 },
    heat: { local:10, city:22 },
    reqRooms: ['propaganda_suite'],
    reqNotoriety: 20,
    events: [],
    successCards: [
      { title:'On Air', text:'Every screen in Goldenharbour shows your face for three minutes. You choose your words carefully. The city will not forget.' },
    ],
    failCards: [
      { title:'Signal Blocked', text:'The broadcaster had contingencies. Your message reaches no one.' },
    ],
  },

  // ── OLD QUARTER ────────────────────────────────────────────
  {
    id: 'gallery_theft',
    name: 'Gallery Robbery',
    district: 'oldquarter',
    category: 'heist',
    scale: 'STREET',
    difficulty: 2,
    briefing: 'A private gallery on Merchant Lane. Six works, modest security, an owner who is away this week. The kind of job you do between bigger plans.',
    approaches: ['stealth','cunning'],
    baseChance: 0.85,
    rewards: { cash:5000, notoriety:6, research:0 },
    heat: { local:8, city:4 },
    reqRooms: [],
    reqNotoriety: 0,
    events: [],
    successCards: [
      { title:'Clean Job', text:'Six works. No alarms. The owner will notice Monday morning.' },
    ],
    failCards: [
      { title:'Owner Returns Early', text:'The Maldives apparently had storms. You did not check the weather.' },
    ],
  },

  {
    id: 'informant_network',
    name: 'Informant Network',
    district: 'oldquarter',
    category: 'political',
    scale: 'STREET',
    difficulty: 2,
    briefing: 'Eighteen potential informants across the quarter. Build the network quietly. You will know when a hero sneezes.',
    approaches: ['cunning','stealth'],
    baseChance: 0.80,
    rewards: { cash:400, notoriety:5, research:0 },
    heat: { local:4, city:3 },
    reqRooms: [],
    reqNotoriety: 0,
    events: [],
    successCards: [
      { title:'Network Active', text:'Eighteen informants across the quarter. Colin coordinates them without knowing that is what he is doing. You will know when a hero sneezes.' },
    ],
    failCards: [
      { title:'Blown Cover', text:'Someone talked to someone who talked to someone else. Start again.' },
    ],
    unlocks: 'district_intel_oldquarter',
  },

  // ── UNIVERSITY ────────────────────────────────────────────
  // ── UNIVERSITY ────────────────────────────────────────────
  {
    id: 'tech_acquisition',
    name: 'Research Theft',
    district: 'university',
    category: 'heist',
    scale: 'STREET',
    difficulty: 2,
    briefing: 'The materials science department has been working on something with no civilian application. Professor Adeyemi keeps terrible hours and worse password hygiene.',
    approaches: ['stealth','cunning'],
    baseChance: 0.82,
    rewards: { cash:3000, notoriety:8, research:20 },
    heat: { local:8, city:6 },
    reqRooms: ['research_lab'],
    reqNotoriety: 0,
    events: [
      { id:'working_late', chance:0.3, title:'Professor Still In', desc:'The light is on. Approach carefully.', effect:{ chanceMod:-0.10 } },
    ],
    successCards: [
      { title:'Data Secured', text:'Three years of research. Copied in eleven minutes. Professor Adeyemi will be devastated.' },
    ],
    failCards: [
      { title:'Encrypted', text:'New security protocols this semester. The data is inaccessible.' },
    ],
  },

  {
    id: 'scientist_recruitment',
    name: 'Recruit Rogue Scientist',
    district: 'university',
    category: 'political',
    scale: 'STREET',
    difficulty: 2,
    briefing: 'Dr. Crane has been passed over for promotion three times. She is very, very ready to be approached. Carefully.',
    approaches: ['cunning'],
    baseChance: 0.78,
    rewards: { cash:0, notoriety:5, research:30 },
    heat: { local:5, city:5 },
    reqRooms: ['research_lab'],
    reqNotoriety: 10,
    events: [],
    successCards: [
      { title:'New Recruit', text:'Dr. Crane hands in her notice on Friday. By Monday she is in your lab. The university will struggle to replace her.' },
    ],
    failCards: [
      { title:'She Declines', text:'Dr. Crane considers your offer. Then she reports it to the dean. Unfortunate.' },
    ],
  },

  // ── NEW OPERATIONS ─────────────────────────────────────────

  {
    id: 'shadow_archive_raid',
    name: 'Acquire Government Blackmail Files',
    district: 'government',
    category: 'political',
    scale: 'CITY',
    difficulty: 3,
    briefing: 'The Home Office keeps records that certain people would pay dearly to suppress. Your Shadow Archive needs feeding. The filing room on sub-level two is a good start.',
    approaches: ['stealth','cunning'],
    baseChance: 0.68,
    rewards: { cash:8000, notoriety:12, research:15 },
    heat: { local:12, city:18 },
    reqRooms: ['shadow_archive'],
    reqNotoriety: 25,
    events: [
      { id:'night_shift', chance:0.25, title:'Security Rotation', desc:'Guards changed shift early. Narrow window.', effect:{ chanceMod:-0.12 } },
    ],
    successCards: [
      { title:'Archive Enriched', text:'Forty-three files. Eleven of them extraordinary. Your leverage has just expanded considerably.' },
      { title:'Clean Exit', text:'No alarms. No witnesses. The gap in the filing system will not be noticed for weeks.' },
    ],
    failCards: [
      { title:'Biometric Lock', text:'The sub-level has been upgraded since your last reconnaissance. New approach required.' },
    ],
  },

  {
    id: 'barracks_recruitment_drive',
    name: 'Underground Recruitment Drive',
    district: 'oldquarter',
    category: 'political',
    scale: 'STREET',
    difficulty: 1,
    briefing: 'Word has spread in certain circles. You have a comfortable operation and a reputation. Discreet outreach through the Old Quarter will find you three strong candidates this week.',
    approaches: ['cunning'],
    baseChance: 0.88,
    rewards: { cash:0, notoriety:4, research:0 },
    heat: { local:3, city:2 },
    reqRooms: ['barracks'],
    reqNotoriety: 10,
    events: [],
    successCards: [
      { title:'New Faces', text:'Three candidates. All motivated. All with useful skills. The barracks fills up. Good.' },
    ],
    failCards: [
      { title:'Wrong Crowd', text:'The contacts led to the wrong people. Try a different pub next time.' },
    ],
  },

  {
    id: 'invention_workshop_prototype',
    name: 'Build Experimental Device',
    district: 'industrial',
    category: 'heist',
    scale: 'CITY',
    difficulty: 3,
    briefing: 'Your workshop needs raw materials not available through conventional supply chains. The industrial zone has what you need in Warehouse 12. The owner thinks it is a routine stock check.',
    approaches: ['stealth','cunning'],
    baseChance: 0.74,
    rewards: { cash:2000, notoriety:8, research:35 },
    heat: { local:10, city:8 },
    reqRooms: ['invention_workshop'],
    reqNotoriety: 30,
    events: [
      { id:'night_watchman', chance:0.3, title:'Watchman', desc:'One persistent security guard making unscheduled rounds.', effect:{ chanceMod:-0.10 } },
    ],
    successCards: [
      { title:'Materials Acquired', text:'Everything you need for the prototype, loaded and away before dawn. The invention workshop will be busy this week.' },
    ],
    failCards: [
      { title:'Wrong Warehouse', text:'The manifest was wrong. The materials were moved last Tuesday.' },
    ],
  },

  {
    id: 'broadcast_tower_hijack',
    name: 'City-Wide Signal Takeover',
    district: 'midtown',
    category: 'spectacle',
    scale: 'GLOBAL',
    difficulty: 4,
    briefing: 'Your broadcast tower gives you the reach. Every screen, every speaker, every announcement board in Goldenharbour — yours for four minutes. Use them.',
    approaches: ['cunning'],
    baseChance: 0.70,
    rewards: { cash:1000, notoriety:45, research:0 },
    heat: { local:15, city:30 },
    reqRooms: ['broadcast_tower'],
    reqNotoriety: 35,
    events: [
      { id:'signal_jam', chance:0.2, title:'Counter-Signal', desc:'Someone is trying to jam you. Message cuts out early.', effect:{ notorietyMod:0.6 } },
    ],
    successCards: [
      { title:'On Every Screen', text:'For four minutes, Goldenharbour belongs to you. Every face in the city turns toward a screen. Whatever you say, they will remember it.' },
    ],
    failCards: [
      { title:'Firewall', text:'The broadcast authority has hardened their systems since last time. Signal blocked.' },
    ],
  },

  {
    id: 'forge_weapon_cache',
    name: 'Manufacture Weapon Cache',
    district: 'industrial',
    category: 'heist',
    scale: 'CITY',
    difficulty: 3,
    briefing: 'The Forge produces items conventional suppliers will not. A client wants a specific order. Acquiring the raw materials quietly from the industrial zone is the only challenge.',
    approaches: ['brute','cunning'],
    baseChance: 0.75,
    rewards: { cash:12000, notoriety:10, research:5 },
    heat: { local:12, city:10 },
    reqRooms: ['the_forge'],
    reqNotoriety: 20,
    events: [
      { id:'rival_buyer', chance:0.2, title:'Rival Bidder', desc:'Someone else wants the same materials. Price war.', effect:{ cashMod:0.7 } },
    ],
    successCards: [
      { title:'Order Filled', text:'The Forge runs through the night. By morning the order is complete and the client is very satisfied.' },
    ],
    failCards: [
      { title:'Material Shortage', text:'The industrial zone is out of stock. Someone got there first.' },
    ],
  },

  {
    id: 'helipad_extraction',
    name: 'Aerial Asset Extraction',
    district: 'harbour',
    category: 'heist',
    scale: 'CITY',
    difficulty: 4,
    briefing: 'A cargo ship in international waters is carrying something valuable. Conventional approaches are impossible. Yours are not conventional.',
    approaches: ['brute','stealth'],
    baseChance: 0.65,
    rewards: { cash:22000, notoriety:18, research:0 },
    heat: { local:8, city:20 },
    reqRooms: ['helipad'],
    reqNotoriety: 35,
    events: [
      { id:'coast_guard', chance:0.3, title:'Coast Guard Patrol', desc:'Earlier than scheduled. Tight window.', effect:{ chanceMod:-0.15 } },
    ],
    successCards: [
      { title:'Airborne', text:"The cargo lifts away before the ship's crew understands what happened. International waters. No jurisdiction." },
    ],
    failCards: [
      { title:'Weather Window Closed', text:'Conditions deteriorated. The extraction was aborted.' },
    ],
  },

  {
    id: 'safe_house_op',
    name: 'Safe House Network Expansion',
    district: 'oldquarter',
    category: 'political',
    scale: 'STREET',
    difficulty: 2,
    briefing: 'Three properties in the Old Quarter have become available simultaneously. A coordinated acquisition will give you four new operational staging points across the district.',
    approaches: ['cunning','stealth'],
    baseChance: 0.83,
    rewards: { cash:0, notoriety:6, research:0 },
    heat: { local:4, city:6 },
    reqRooms: ['safe_houses'],
    reqNotoriety: 12,
    events: [],
    successCards: [
      { title:'Secured', text:'Four safe houses. Nobody connects them. Heat will decay faster now — your people have somewhere to go.' },
    ],
    failCards: [
      { title:'Owner Changed Mind', text:'The contact fell through. The properties sold to someone else.' },
    ],
  },

  {
    id: 'comms_intercept',
    name: 'Hero Comms Intercept',
    district: 'government',
    category: 'political',
    scale: 'CITY',
    difficulty: 3,
    briefing: 'The heroes coordinate through encrypted channels. Your communications room can crack the encryption — but you need physical access to a relay node in the Government Quarter first.',
    approaches: ['stealth','cunning'],
    baseChance: 0.69,
    rewards: { cash:3000, notoriety:8, research:20 },
    heat: { local:10, city:15 },
    reqRooms: ['communications_room'],
    reqNotoriety: 28,
    events: [
      { id:'hero_sweep', chance:0.3, title:'Hero Sweep', desc:'One of them was doing a routine sweep nearby.', effect:{ heroIntercept:true } },
    ],
    successCards: [
      { title:'Frequency Acquired', text:'Their communications are now transparent to you. You will know where they are going before they arrive.' },
    ],
    failCards: [
      { title:'Rotating Encryption', text:'They changed their protocols this week. The intercept fails.' },
    ],
  },

  {
    id: 'diplomatic_bribe',
    name: 'Corrupt a Senior Official',
    district: 'government',
    category: 'political',
    scale: 'CITY',
    difficulty: 3,
    briefing: 'The Police Commissioner has expensive tastes and a modest salary. A private arrangement — routed through your diplomatic channels — will significantly reduce the pace of investigations against you.',
    approaches: ['cunning'],
    baseChance: 0.71,
    rewards: { cash:0, notoriety:5, research:0 },
    heat: { local:-15, city:-10 },
    reqRooms: ['diplomatic_channels'],
    reqNotoriety: 30,
    events: [
      { id:'cold_feet', chance:0.2, title:'Second Thoughts', desc:'The Commissioner is nervous. Extra payment required.', effect:{ cashMod:-0.3 } },
    ],
    successCards: [
      { title:'Agreement Reached', text:'The Commissioner and you understand each other perfectly. Investigations in your primary districts will slow considerably.' },
    ],
    failCards: [
      { title:'Recorded', text:'Internal affairs was watching. The Commissioner panicked. The arrangement is off.' },
    ],
  },

  {
    id: 'map_room_district_survey',
    name: 'Comprehensive District Survey',
    district: 'university',
    category: 'political',
    scale: 'STREET',
    difficulty: 1,
    briefing: 'Your map room identifies three untapped angles in the University District. A week of careful surveillance will open up significantly better operation options.',
    approaches: ['stealth','cunning'],
    baseChance: 0.91,
    rewards: { cash:1000, notoriety:3, research:12 },
    heat: { local:3, city:2 },
    reqRooms: ['map_room'],
    reqNotoriety: 8,
    events: [],
    successCards: [
      { title:'Survey Complete', text:'The map is updated. Two new angles identified. One of them is quite elegant.' },
    ],
    failCards: [
      { title:'Spotted', text:'Someone noticed the surveillance. Too obvious this time.' },
    ],
  },

  {
    id: 'laser_grid_test',
    name: 'Security System Field Test',
    district: 'industrial',
    category: 'spectacle',
    scale: 'STREET',
    difficulty: 2,
    briefing: 'Your laser grid needs calibration data from a live environment. Running a field exercise through the industrial zone will yield what you need — and keep your team sharp.',
    approaches: ['brute','stealth'],
    baseChance: 0.85,
    rewards: { cash:1500, notoriety:7, research:10 },
    heat: { local:8, city:5 },
    reqRooms: ['laser_grid'],
    reqNotoriety: 20,
    events: [],
    successCards: [
      { title:'System Calibrated', text:'The exercise goes well. Your lair defences are now considerably more precise.' },
    ],
    failCards: [
      { title:'False Alarm', text:'The test triggered an external alarm. Abort and recalibrate.' },
    ],
  },

  {
    id: 'portrait_gallery_commission',
    name: 'Commission a Masterwork',
    district: 'midtown',
    category: 'political',
    scale: 'STREET',
    difficulty: 2,
    briefing: 'There is an artist in Midtown whose work belongs in your gallery. They have declined the commission twice. Third time, you will be more persuasive.',
    approaches: ['cunning','brute'],
    baseChance: 0.80,
    rewards: { cash:0, notoriety:15, research:0 },
    heat: { local:6, city:4 },
    reqRooms: ['portrait_gallery'],
    reqNotoriety: 20,
    events: [
      { id:'art_critic', chance:0.2, title:'Art Critic Present', desc:'A critic is visiting. Your commission becomes front page news.', effect:{ notorietyMod:1.6 } },
    ],
    successCards: [
      { title:'Commissioned', text:'The artist accepts on the third offer. The work will be extraordinary. It always is, under these circumstances.' },
    ],
    failCards: [
      { title:'Artist Flees', text:'They left the city entirely. Some people have no appreciation for patronage.' },
    ],
  },

  {
    id: 'training_op',
    name: 'Live Training Exercise',
    district: 'harbour',
    category: 'heist',
    scale: 'STREET',
    difficulty: 1,
    briefing: 'Your training room runs drills. Now you want to validate them in a real environment. The harbour offers a low-stakes target: a shipping container storage facility with minimal security.',
    approaches: ['brute','stealth','cunning'],
    baseChance: 0.92,
    rewards: { cash:2000, notoriety:4, research:8 },
    heat: { local:5, city:3 },
    reqRooms: ['training'],
    reqNotoriety: 10,
    events: [],
    successCards: [
      { title:'Exercise Complete', text:'Clean run. Your team moved through it in record time. The training is paying off.' },
    ],
    failCards: [
      { title:'Overconfident', text:'They got sloppy. Too much training, not enough caution.' },
    ],
  },

  {
    id: 'power_generator_heist',
    name: 'Acquire Reactor Components',
    district: 'industrial',
    category: 'heist',
    scale: 'CITY',
    difficulty: 4,
    briefing: 'Your power generator upgrade requires components that are not commercially available. The nuclear research facility in the industrial zone has them. This requires precision.',
    approaches: ['stealth','cunning'],
    baseChance: 0.60,
    rewards: { cash:5000, notoriety:20, research:30 },
    heat: { local:20, city:25 },
    reqRooms: ['power_generator'],
    reqNotoriety: 40,
    events: [
      { id:'radiation_alarm', chance:0.3, title:'Radiation Alarm', desc:'A sensor triggered. Federal response incoming.', effect:{ federalHeat:20 } },
    ],
    successCards: [
      { title:'Components Secured', text:'The reactor components are contained and loaded. Your power generator will run indefinitely on this fuel.' },
    ],
    failCards: [
      { title:'Containment Protocol', text:'The facility locked down before you could extract. Leave before the federal response arrives.' },
    ],
  },
  // ── UPTOWN RESIDENTIAL ─────────────────────────────────────

  {
    id: 'uptown_gala', name: 'Charity Gala Heist',
    district: 'uptown', category: 'heist', difficulty: 3,
    baseChance: 0.55,
    briefing: 'The Whitmore Foundation gala is tonight. Diamonds, jewellery, and the city\'s wealthiest residents in one room.',
    approaches: ['cunning', 'stealth'],
    rewards: { cash: 6000, notoriety: 8, research: 0 },
    heat: { local: 10, city: 5 },
    successCards: [
      { title: 'Clean Exit', text: 'Three pieces of Whitmore jewellery secured before anyone raised the alarm. The champagne was mediocre.' },
    ],
    failCards: [
      { title: 'Scene Made', text: 'Someone recognised the forgery. The guests scattered and security responded faster than expected.' },
    ],
  },

  {
    id: 'uptown_blackmail', name: 'Councillor Blackmail',
    district: 'uptown', category: 'intimidation', difficulty: 2,
    baseChance: 0.65,
    briefing: 'Councillor Marsh has been accepting bribes for years. You have documentation. He has a choice.',
    approaches: ['cunning'],
    rewards: { cash: 3000, notoriety: 6, research: 0 },
    heat: { local: 10, city: 5 },
    successCards: [
      { title: 'Leverage Secured', text: 'The councillor was pale and cooperative. Monthly payments agreed. He won\'t be calling police.' },
    ],
    failCards: [
      { title: 'He Called the Bluff', text: 'He went to the press himself before you could. Now he\'s a martyr and you have nothing.' },
    ],
  },

  // ── RIVERSIDE ─────────────────────────────────────────────

  {
    id: 'riverside_shipment', name: 'Intercept Contraband',
    district: 'riverside', category: 'heist', difficulty: 2,
    baseChance: 0.70,
    briefing: 'A rival outfit is running cargo up the river tonight. Intercept it before it reaches the warehouse.',
    approaches: ['brute', 'stealth'],
    rewards: { cash: 4500, notoriety: 5, research: 0 },
    heat: { local: 10, city: 5 },
    successCards: [
      { title: 'Cargo Secured', text: 'The handoff went sideways for them and perfectly for you. Two crates of uncut goods now in your possession.' },
    ],
    failCards: [
      { title: 'Early Warning', text: 'They had a spotter. By the time your team arrived, the cargo was already in the warehouse.' },
    ],
  },

  {
    id: 'riverside_safehouses', name: 'Establish Safe Houses',
    district: 'riverside', category: 'intelligence', difficulty: 1,
    baseChance: 0.80,
    briefing: 'The Riverside district is low security, full of empty buildings, and nobody asks questions here.',
    approaches: ['cunning', 'stealth'],
    rewards: { cash: 1000, notoriety: 2, research: 5 },
    heat: { local: 10, city: 5 },
    successCards: [
      { title: 'Network Expanded', text: 'Three properties now under shell company ownership. Heat decay across the city +15% for the next four weeks.' },
    ],
    failCards: [
      { title: 'Surveyed', text: 'A suspicious neighbour called it in. One of the properties is now being watched.' },
    ],
  },

  // ── BROADCAST HILL ────────────────────────────────────────

  {
    id: 'broadcast_narrative', name: 'Control the Narrative',
    district: 'broadcast', category: 'political', difficulty: 3,
    baseChance: 0.55,
    briefing: 'GHN\'s lead anchor is about to run a story that paints you as a menace. Tonight\'s broadcast needs to go differently.',
    approaches: ['cunning', 'stealth'],
    rewards: { cash: 2000, notoriety: 15, research: 0 },
    heat: { local: 10, city: 5 },
    successCards: [
      { title: 'Live on Air', text: 'The broadcast ran your version of events. The city is talking. Notoriety surge across all districts.' },
    ],
    failCards: [
      { title: 'Feed Cut', text: 'Security isolated the studio before your team could reach the broadcast desk. The story ran unchanged.' },
    ],
  },

  {
    id: 'broadcast_transmitter', name: 'Hijack City Broadcasts',
    district: 'broadcast', category: 'spectacle', difficulty: 4,
    baseChance: 0.45,
    reqNotoriety: 40,
    briefing: 'The GHN transmission tower. Override it and every television in Goldenharbour shows what you want.',
    approaches: ['brute', 'cunning'],
    rewards: { cash: 0, notoriety: 25, research: 0 },
    heat: { local: 10, city: 5 },
    successCards: [
      { title: 'City-Wide Broadcast', text: 'For eleven minutes, you owned every screen in the city. The message was heard. The fear is real.' },
    ],
    failCards: [
      { title: 'Signal Blocked', text: 'They killed the tower power before you could transmit. The attempt itself still generated noise.' },
    ],
  },

  // ── SOUTHSHORE ────────────────────────────────────────────

  {
    id: 'southshore_protection', name: 'Protection Racket',
    district: 'southshore', category: 'intimidation', difficulty: 2,
    baseChance: 0.72,
    briefing: 'Southshore businesses are scattered, independently owned, and have no relationship with the police worth mentioning.',
    approaches: ['brute', 'cunning'],
    rewards: { cash: 2500, notoriety: 4, research: 0 },
    heat: { local: 10, city: 5 },
    successCards: [
      { title: 'Route Established', text: 'Weekly income from the Southshore route established. £300/week passive income added.' },
    ],
    failCards: [
      { title: 'Organised Resistance', text: 'The business owners banded together and called it in collectively. District heat raised.' },
    ],
  },

  {
    id: 'southshore_recruitment', name: 'Local Recruitment Drive',
    district: 'southshore', category: 'recruitment', difficulty: 1,
    baseChance: 0.82,
    briefing: 'Southshore has a surplus of people who need work and don\'t ask uncomfortable questions. Good recruitment ground.',
    approaches: ['cunning'],
    rewards: { cash: 500, notoriety: 2, research: 8 },
    heat: { local: 10, city: 5 },
    successCards: [
      { title: 'Talent Sourced', text: 'Several promising contacts made. Research points gained from accessing their specialist knowledge.' },
    ],
    failCards: [
      { title: 'Police Tip', text: 'Someone tipped off the local constable. Your recruiter had to leave quickly.' },
    ],
  },

  // ── PARKSIDE ──────────────────────────────────────────────

  {
    id: 'parkside_cache', name: 'Recover Hidden Cache',
    district: 'parkside', category: 'heist', difficulty: 1,
    baseChance: 0.82,
    briefing: 'A former associate left materials buried in Parkside before their arrest. Time to collect.',
    approaches: ['stealth', 'cunning'],
    rewards: { cash: 3000, notoriety: 2, research: 10 },
    heat: { local: 10, city: 5 },
    successCards: [
      { title: 'Cache Recovered', text: 'The package was exactly where the intel said. Undisturbed for three years. Good instincts.' },
    ],
    failCards: [
      { title: 'Someone Got There First', text: 'The hole was already dug out. The cache is gone. The question is who knew about it.' },
    ],
  },

  {
    id: 'parkside_witness', name: 'Silence a Witness',
    district: 'parkside', category: 'intimidation', difficulty: 2,
    baseChance: 0.68,
    briefing: 'A resident is scheduled to testify about what they saw near the Financial District last month. That cannot happen.',
    approaches: ['cunning', 'stealth'],
    rewards: { cash: 2000, notoriety: 5, research: 0 },
    heat: { local: 10, city: 5 },
    successCards: [
      { title: 'Testimony Withdrawn', text: 'The witness called the DA\'s office this morning. They\'re no longer cooperating. Case weakened.' },
    ],
    failCards: [
      { title: 'Police Escort', text: 'They\'d already been moved to a safehouse. Your approach was noted. Heat raised.' },
    ],
  },
];
