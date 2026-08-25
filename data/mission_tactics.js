// mission_tactics.js — distinct operation structures and deployable AI orders.

const MISSION_STANDING_ORDERS = {
  advance:{id:'advance',label:'Advance on Objective',icon:'▶',desc:'Move with the main effort and perform any unclaimed mission task.',strength:'Flexible; never leaves a vital task uncovered.'},
  deep_cover:{id:'deep_cover',label:'Maintain Cover',icon:'◐',desc:'Use the borrowed identity, pass checkpoints and avoid behaviour that invites scrutiny.',strength:'Disguise specialists accumulate suspicion more slowly and take priority on social-access stages.'},
  infiltrator:{id:'infiltrator',label:'Scout & Infiltrate',icon:'◉',desc:'Lead reconnaissance, avoid unnecessary fights and approach without being easily detected.',strength:'Smaller detection radius and lower personal alarm contribution.'},
  technician:{id:'technician',label:'Disable Security',icon:'⌁',desc:'Prioritise alarms, locks, access systems and evidence cleanup before the primary objective.',strength:'Substantially faster preparation and system interactions.'},
  enforcer:{id:'enforcer',label:'Neutralise Opposition',icon:'✦',desc:'Hunt guards, protect working specialists and keep resistance away from the objective.',strength:'Actively seeks combat instead of joining the interaction queue.'},
  bodyguard:{id:'bodyguard',label:'Protect the Specialist',icon:'⬟',desc:'Stay with the current task specialist or objective carrier and intercept nearby threats.',strength:'Keeps vulnerable operators and carriers alive.'},
  carrier:{id:'carrier',label:'Secure & Carry Asset',icon:'⬇',desc:'Prioritise physical objectives, then carry loot, vehicles or captives to extraction.',strength:'Faster while carrying and strong priority on transferable assets.'},
  rearguard:{id:'rearguard',label:'Hold the Exit',icon:'◀',desc:'Secure the extraction route, intercept pursuit and leave after the rest of the crew.',strength:'Prevents every character piling onto the same objective.'},
};

// A disguise is a plan, not a flat stealth bonus. The identity chosen during
// deployment changes which risks the player is accepting once the operative
// is inside. Staff cover is quiet, Security can redirect patrols, and an
// Executive reaches social objectives quickly but receives more scrutiny.
const MISSION_COVER_IDENTITIES = {
  service_staff:{id:'service_staff',label:'SERVICE STAFF',icon:'KEYS',openingSuspicion:0,suspicionMult:.52,interactMult:.90,desc:'Low-status and easily ignored. Best for moving through service routes and waiting out patrols.',risk:'Slower at authority-based checkpoints.'},
  security_officer:{id:'security_officer',label:'SECURITY OFFICER',icon:'BADGE',openingSuspicion:6,suspicionMult:.66,interactMult:.82,desc:'Can approach guards and protected systems without immediate challenge.',risk:'Close inspection creates suspicion faster than staff cover.'},
  visiting_executive:{id:'visiting_executive',label:'VISITING EXECUTIVE',icon:'PASS',openingSuspicion:12,suspicionMult:.82,interactMult:.72,desc:'Fastest route through social and records objectives; personnel are expected to obey.',risk:'A memorable identity and a higher starting suspicion level.'},
};

const MISSION_OPERATION_PROFILES = {
  heist:{id:'heist',label:'BREACH · TAKE · WITHDRAW',carryMode:'loot',stages:[
    {id:'case_route',label:'CASE THE APPROACH',short:'RECON',type:'reach',source:'recon',preferredOrders:['infiltrator','advance']},
    {id:'take_asset',label:'SECURE THE VALUABLES',short:'TAKE',type:'primary',source:'primary',preferredOrders:['carrier','advance','technician']},
  ]},
  salvage:{id:'salvage',label:'OPEN ROUTE · SPLIT CREW · HAUL',carryMode:'loot',parallelPrimary:true,stages:[
    {id:'open_route',label:'SECURE A HAULAGE ROUTE',short:'ROUTE',type:'interact',source:'security',interactionMs:1800,effect:'open_route',preferredOrders:['technician','infiltrator']},
    {id:'strip_caches',label:'DIVIDE AND SECURE THE CACHES',short:'SALVAGE',type:'primary',source:'primary',preferredOrders:['carrier','advance','technician']},
  ]},
  infiltration:{id:'infiltration',label:'OBSERVE · BYPASS · SUBSTITUTE · CLEAN',carryMode:null,stages:[
    {id:'recon',label:'OBSERVE THE SECURITY PATTERN',short:'OBSERVE',type:'reach',source:'recon',preferredOrders:['infiltrator']},
    {id:'bypass',label:'BYPASS LOCAL SECURITY',short:'BYPASS',type:'interact',source:'security',interactionMs:2400,effect:'disable_security',preferredOrders:['technician','infiltrator']},
    {id:'substitute',label:'COMPLETE THE COVERT OBJECTIVE',short:'SUBSTITUTE',type:'primary',source:'primary',preferredOrders:['infiltrator','technician','advance']},
    {id:'clean',label:'REMOVE THE ACCESS TRAIL',short:'CLEAN',type:'interact',source:'cleanup',interactionMs:1700,effect:'wipe_traces',preferredOrders:['technician','infiltrator']},
  ]},
  data_theft:{id:'data_theft',label:'ACCESS · COPY · ERASE',carryMode:null,stages:[
    {id:'network_access',label:'OPEN A SECURE NETWORK ROUTE',short:'ACCESS',type:'interact',source:'security',interactionMs:2300,effect:'disable_security',preferredOrders:['technician','infiltrator']},
    {id:'copy_data',label:'COPY THE TARGET RECORDS',short:'COPY',type:'primary',source:'primary',preferredOrders:['technician','infiltrator','advance']},
    {id:'erase_logs',label:'ERASE THE INTRUSION LOGS',short:'ERASE',type:'interact',source:'cleanup',interactionMs:1800,effect:'wipe_traces',preferredOrders:['technician']},
  ]},
  abduction:{id:'abduction',label:'IDENTIFY · ISOLATE · EXTRACT TARGET',carryMode:'captive',stages:[
    {id:'locate',label:'LOCATE AND CONFIRM THE TARGET',short:'LOCATE',type:'reach',source:'recon',preferredOrders:['infiltrator','advance']},
    {id:'isolate',label:'CUT CAMERAS AND LOCK THE ROUTE',short:'ISOLATE',type:'interact',source:'security',interactionMs:2200,effect:'disable_security',preferredOrders:['technician','infiltrator']},
    {id:'secure_target',label:'SUBDUE AND SECURE THE TARGET',short:'SECURE',type:'primary',source:'primary',preferredOrders:['carrier','enforcer','advance']},
  ]},
  vehicle_theft:{id:'vehicle_theft',label:'KEYS · IMMOBILISER · DRIVE OUT',carryMode:'vehicle',stages:[
    {id:'obtain_keys',label:'OBTAIN ACCESS CREDENTIALS',short:'KEYS',type:'interact',source:'recon',interactionMs:1800,preferredOrders:['infiltrator','technician']},
    {id:'immobiliser',label:'DEFEAT THE IMMOBILISER',short:'BYPASS',type:'primary',source:'primary',preferredOrders:['technician','carrier','advance']},
  ]},
  diversion:{id:'diversion',label:'SEIZE · BROADCAST · HOLD',carryMode:null,stages:[
    {id:'seize_control',label:'SEIZE THE CONTROL POINT',short:'SEIZE',type:'primary',source:'primary',preferredOrders:['advance','enforcer','technician']},
    {id:'hold_signal',label:'HOLD WHILE THE MESSAGE PROPAGATES',short:'HOLD',type:'hold',source:'primary',holdMs:8500,preferredOrders:['enforcer','bodyguard','advance']},
  ]},
  hero_trap:{id:'hero_trap',label:'PREPARE · BAIT · SUBDUE · RESTRAIN',carryMode:'captive',stages:[
    {id:'rig_trap',label:'PREPARE THE CONTAINMENT TRAP',short:'RIG TRAP',type:'interact',source:'security',interactionMs:2600,effect:'disable_security',preferredOrders:['technician']},
    {id:'bait',label:'HOLD POSITION AND DRAW THE HERO IN',short:'BAIT',type:'hold',source:'primary',holdMs:4200,spawnHeroTarget:true,preferredOrders:['enforcer','bodyguard','advance']},
    {id:'subdue',label:'SUBDUE THE HERO',short:'SUBDUE',type:'defeat',source:'primary',preferredOrders:['enforcer','bodyguard','advance']},
    {id:'restrain',label:'FIT THE CONTAINMENT RESTRAINTS',short:'RESTRAIN',type:'primary',source:'primary',interactionMs:2800,preferredOrders:['carrier','technician','advance']},
  ]},
  prison_break:{id:'prison_break',label:'BLACKOUT · OPEN CELL · ESCORT',carryMode:'captive',stages:[
    {id:'blackout',label:'DISABLE THE CELL-BLOCK CONTROL',short:'BLACKOUT',type:'interact',source:'security',interactionMs:2400,effect:'disable_security',preferredOrders:['technician','infiltrator']},
    {id:'open_cell',label:'OPEN THE TARGET CELL',short:'FREE TARGET',type:'primary',source:'primary',preferredOrders:['technician','carrier','advance']},
  ]},
  tactical_raid:{id:'tactical_raid',label:'RALLY · STRIKE · WITHDRAW',carryMode:null,stages:[
    {id:'rally',label:'ASSEMBLE AT THE ASSAULT POINT',short:'RALLY',type:'reach',source:'recon',preferredOrders:['advance','infiltrator']},
    {id:'strike',label:'COMPLETE THE PRIMARY OBJECTIVE',short:'STRIKE',type:'primary',source:'primary',preferredOrders:['advance','technician','carrier']},
  ]},
  headline_heist:{id:'headline_heist',label:'CASE · DIVERT · OPEN · SPLIT · HAUL · CLEAN',carryMode:'loot',parallelPrimary:true,stages:[
    {id:'survey_service',label:'SURVEY THE SERVICE CORRIDOR',short:'SURVEY',type:'reach',source:'secondary',nodeIndex:0,preferredOrders:['infiltrator','advance']},
    {id:'loop_cameras',label:'LOOP THE SECURITY EXCHANGE',short:'CAMERAS',type:'interact',source:'secondary',nodeIndex:1,interactionMs:2600,effect:'disable_security',preferredOrders:['technician','infiltrator']},
    {id:'create_diversion',label:'CREATE A DIVERSION IN THE PUBLIC WING',short:'DIVERSION',type:'hold',source:'secondary',nodeIndex:2,holdMs:5200,preferredOrders:['enforcer','bodyguard','advance']},
    {id:'open_inner_route',label:'OPEN THE INNER SECURITY ROUTE',short:'INNER ROUTE',type:'interact',source:'secondary',nodeIndex:3,interactionMs:3100,effect:'open_route',preferredOrders:['technician','infiltrator']},
    {id:'empty_vaults',label:'SPLIT THE CREW AND EMPTY THE VAULTS',short:'VAULTS',type:'primary',source:'primary',preferredOrders:['carrier','technician','advance']},
    {id:'burn_manifest',label:'DESTROY THE ASSET MANIFEST',short:'CLEAN EXIT',type:'interact',source:'secondary',nodeIndex:4,interactionMs:2400,effect:'wipe_traces',preferredOrders:['technician','infiltrator']},
  ]},
  headline_infiltration:{id:'headline_infiltration',label:'OBSERVE · ENTER · SEPARATE · COPY · PLANT · ERASE',carryMode:null,stages:[
    {id:'observe_shift',label:'OBSERVE THE STAFF CHANGEOVER',short:'OBSERVE',type:'reach',source:'secondary',nodeIndex:0,preferredOrders:['infiltrator']},
    {id:'borrow_identity',label:'ACQUIRE AN INSIDER IDENTITY',short:'IDENTITY',type:'interact',source:'secondary',nodeIndex:1,interactionMs:2500,effect:'reinforce_cover',preferredOrders:['deep_cover','infiltrator','technician']},
    {id:'cut_internal_comms',label:'SEVER INTERNAL COMMUNICATIONS',short:'COMMS',type:'interact',source:'secondary',nodeIndex:2,interactionMs:2900,effect:'disable_security',preferredOrders:['technician']},
    {id:'isolate_principals',label:'ISOLATE THE PRINCIPALS',short:'ISOLATE',type:'hold',source:'secondary',nodeIndex:3,holdMs:4400,preferredOrders:['bodyguard','enforcer','infiltrator']},
    {id:'take_black_files',label:'SECURE THE BLACK FILES',short:'BLACK FILES',type:'primary',source:'primary',preferredOrders:['technician','infiltrator','advance']},
    {id:'plant_counterstory',label:'PLANT THE COUNTER-STORY',short:'PLANT',type:'interact',source:'secondary',nodeIndex:4,interactionMs:2200,preferredOrders:['technician','infiltrator']},
    {id:'erase_presence',label:'ERASE THE LEGION’S PRESENCE',short:'ERASE',type:'interact',source:'secondary',nodeIndex:5,interactionMs:2500,effect:'wipe_traces',preferredOrders:['technician']},
  ]},
  headline_spectacle:{id:'headline_spectacle',label:'INFILTRATE · SEIZE · REROUTE · BROADCAST · HOLD · ESCAPE',carryMode:null,stages:[
    {id:'reach_sublevel',label:'REACH THE RESTRICTED SUBLEVEL',short:'INFILTRATE',type:'reach',source:'secondary',nodeIndex:0,preferredOrders:['infiltrator','advance']},
    {id:'seize_switchboard',label:'SEIZE THE SECURITY SWITCHBOARD',short:'SWITCHBOARD',type:'interact',source:'secondary',nodeIndex:1,interactionMs:2800,effect:'disable_security',preferredOrders:['technician','enforcer']},
    {id:'reroute_response',label:'REROUTE THE RESPONSE TEAMS',short:'REROUTE',type:'interact',source:'secondary',nodeIndex:2,interactionMs:2600,preferredOrders:['technician','infiltrator']},
    {id:'take_platform',label:'TAKE THE CENTRAL PLATFORM',short:'PLATFORM',type:'primary',source:'primary',preferredOrders:['advance','enforcer','bodyguard']},
    {id:'hold_city_feed',label:'HOLD THE CITYWIDE FEED',short:'HOLD FEED',type:'hold',source:'primary',holdMs:9800,preferredOrders:['enforcer','bodyguard','advance']},
    {id:'trigger_escape',label:'TRIGGER THE PREPARED ESCAPE ROUTE',short:'ESCAPE ROUTE',type:'interact',source:'secondary',nodeIndex:3,interactionMs:2300,effect:'open_route',preferredOrders:['technician','carrier']},
  ]},
  headline_abduction:{id:'headline_abduction',label:'IDENTIFY · LOCK DOWN · MISDIRECT · SECURE · MOVE · ERASE',carryMode:'captive',stages:[
    {id:'confirm_witness',label:'IDENTIFY THE REAL TARGET',short:'IDENTIFY',type:'reach',source:'secondary',nodeIndex:0,preferredOrders:['infiltrator','advance']},
    {id:'lock_vehicle_bay',label:'LOCK DOWN THE RESPONSE BAY',short:'LOCKDOWN',type:'interact',source:'secondary',nodeIndex:1,interactionMs:2800,effect:'disable_security',preferredOrders:['technician']},
    {id:'misdirect_escort',label:'MISDIRECT THE ARMOURED ESCORT',short:'MISDIRECT',type:'hold',source:'secondary',nodeIndex:2,holdMs:4700,preferredOrders:['infiltrator','enforcer','bodyguard']},
    {id:'secure_witness',label:'SUBDUE AND SECURE THE WITNESS',short:'SECURE',type:'primary',source:'primary',preferredOrders:['carrier','enforcer','advance']},
    {id:'open_transfer_gate',label:'OPEN THE TRANSFER GATE',short:'GATE',type:'interact',source:'secondary',nodeIndex:3,interactionMs:2600,effect:'open_route',preferredOrders:['technician','carrier']},
    {id:'erase_transfer_log',label:'ERASE THE TRANSFER LOG',short:'ERASE',type:'interact',source:'secondary',nodeIndex:4,interactionMs:2400,effect:'wipe_traces',preferredOrders:['technician','infiltrator']},
  ]},
};

function missionOperationProfileFor(objective){
  const type=objective?.operationType;
  if(type&&MISSION_OPERATION_PROFILES[type])return MISSION_OPERATION_PROFILES[type];
  if(objective?.rewardType==='recruit'||objective?.rewardType==='rescue')return MISSION_OPERATION_PROFILES.prison_break;
  if(objective?.rewardType==='captive')return MISSION_OPERATION_PROFILES.abduction;
  if(objective?.rewardType==='captive_hero')return MISSION_OPERATION_PROFILES.hero_trap;
  if(objective?.rewardType==='vehicle')return MISSION_OPERATION_PROFILES.vehicle_theft;
  if(objective?.rewardType==='notoriety')return MISSION_OPERATION_PROFILES.diversion;
  if(objective?.rewardType==='intel'||objective?.rewardType==='heat_reduction')return MISSION_OPERATION_PROFILES.data_theft;
  if(objective?.rewardType==='influence'&&objective?.activityTags?.includes('infiltration'))return MISSION_OPERATION_PROFILES.infiltration;
  if(objective?.rewardType==='materials'||objective?.multiNode&&objective?.rewardType==='cash')return MISSION_OPERATION_PROFILES.salvage;
  if(objective?.rewardType==='cash')return MISSION_OPERATION_PROFILES.heist;
  return MISSION_OPERATION_PROFILES.tactical_raid;
}

function recommendedMissionOrder(person){
  const s=person?.stats||{},role=person?.battlefieldRole;
  if(characterPowerKit(person)?.passive?.type==='disguise')return'deep_cover';
  if(role==='stealth'||s.speed>=8&&s.cunning>=7)return'infiltrator';
  if(role==='cunning'||s.cunning>=8)return'technician';
  if(role==='brute'||s.power>=8)return'enforcer';
  if(s.resilience>=8)return'bodyguard';
  return'advance';
}
