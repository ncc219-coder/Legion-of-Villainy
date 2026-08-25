// team_management.js — organisation posts, duty assignments and recruit motives.
// Recruitment is a negotiation between dangerous people, not a shop catalogue.

const TEAM_ROLES = {
  none: { id:'none', label:'No Command Post', short:'Independent operator', desc:'No standing authority over the rest of the Legion.', effect:'No organisation-wide bonus.', scope:'STATUS', facility:null },
  field_commander: { id:'field_commander', label:'Field Commander', short:'Leads deployed crews', desc:'A standing command appointment. The holder leads any player mission they personally join.', effect:'+8% movement for the deployed crew; stronger confidence after successful missions.', scope:'DEPLOYED WITH CREW', facility:'command_centre' },
  operations_lead: { id:'operations_lead', label:'Operations Lead', short:'Controls objective work', desc:'A standing command appointment for planning and execution of complicated mission stages.', effect:'Objective and security interactions are 14% faster when the holder is deployed.', scope:'DEPLOYED WITH CREW', facility:'command_centre' },
  security_chief: { id:'security_chief', label:'Security Chief', short:'Owns lair defence', desc:'A standing appointment responsible for the physical defence of headquarters.', effect:'+15% power and +8% speed when personally defending the lair.', scope:'LAIR RAIDS', facility:'security_control' },
  quartermaster: { id:'quartermaster', label:'Quartermaster', short:'Controls field equipment', desc:'A standing appointment controlling workshop issue, transport loads and field logistics.', effect:'Prepared field gear is 8% more effective when the holder joins the mission.', scope:'DEPLOYED WITH CREW', facility:'workshop' },
  intelligence_officer: { id:'intelligence_officer', label:'Intelligence Officer', short:'Runs dossiers and vetting', desc:'A standing appointment overseeing surveillance, candidate files and covert contacts.', effect:'Recruitment vetting costs less; intelligence jobs have a lower capture risk.', scope:'ORGANISATION', facility:'intel_room' },
  training_officer: { id:'training_officer', label:'Training Officer', short:'Builds team readiness', desc:'A standing appointment responsible for drills, recovery discipline and field preparation.', effect:'Deployed Villains gain 25% less fatigue when the holder joins their mission.', scope:'DEPLOYED WITH CREW', facility:'training_room' },
};

const TEAM_ASSIGNMENTS = {
  active_duty: { id:'active_duty', label:'Active Mission Roster', category:'AT HEADQUARTERS', location:'LAIR', desc:'Waiting at headquarters for the player to select them for a Canvas mission.', effect:'Can join player missions and will defend the lair if a raid begins.', deployable:true, defendsLair:true },
  lair_defence: { id:'lair_defence', label:'Permanent Lair Defence', category:'AT HEADQUARTERS', location:'LAIR', desc:'Held back from city operations as a dedicated headquarters defender.', effect:'+18% personal defence power. Cannot join player missions, but is always present for lair raids.', deployable:false, defendsLair:true, facility:'security_control' },
  recovery: { id:'recovery', label:'Medical Recovery', category:'AT HEADQUARTERS', location:'MEDICAL BAY', desc:'Stood down for treatment and recovery inside the headquarters.', effect:'Unavailable for missions and raids; removes 25 Fatigue after each player operation.', deployable:false, defendsLair:false, facility:'medical_bay' },
  training: { id:'training', label:'Training Detail', category:'AT HEADQUARTERS', location:'TRAINING ROOM', desc:'Removed from the mission roster to concentrate on drills inside the lair.', effect:'Cannot join missions, but can defend the lair. Gains Confidence and Morale after each player operation.', deployable:false, defendsLair:true, facility:'training_room' },
  research: { id:'research', label:'Laboratory Detail', category:'AT HEADQUARTERS', location:'RESEARCH LAB', desc:'Assigned to technical work inside the headquarters. A scientist, inventor or systems specialist focuses their personal laboratory capability here.', effect:'Cannot join missions, but can defend the lair. Generates Research after successful player operations and strengthens any named Research Lab cost reduction by 50%.', deployable:false, defendsLair:true, facility:'research_lab' },
  underworld: { id:'underworld', label:'Underworld Contact Work', category:'OFF-SITE JOB', location:'CITY', strategicSkill:'networking', desc:'Works criminal contacts, settles disputes and searches for recruitable talent away from headquarters.', effect:'Returns with Cash and Influence, and may uncover a recruitment lead. Repeats until recalled.', deployable:false, defendsLair:false, offSite:true, facility:'meeting_room', durationMs:[240000,360000], missionCycles:2, captureRisk:.08, rewardLabel:'£250–£550 · 2–4 Influence · possible recruit lead', jobs:['Broker a truce at the Neptune Rooms','Lean on a fence in Mercy Market','Recruit specialists along Gannet Street','Settle a Dockside syndicate dispute'] },
  protection_racket: { id:'protection_racket', label:'Protection Collection', category:'OFF-SITE JOB', location:'CITY', strategicSkill:'intimidation', desc:'Runs a recurring protection circuit through businesses already frightened of the Legion.', effect:'Reliable passive Cash with modest Heat. Repeats until recalled.', deployable:false, defendsLair:false, offSite:true, durationMs:[180000,300000], missionCycles:2, captureRisk:.10, rewardLabel:'£450–£900 · 1 Notoriety · low capture risk', jobs:['Collect from the Lantern Arcade','Enforce the Royal Dock protection list','Visit the Old Quarter bookmakers','Audit the Legion’s Midtown tribute route'] },
  smuggling: { id:'smuggling', label:'Smuggling Run', category:'OFF-SITE JOB', location:'OUT OF TOWN', strategicSkill:'logistics', desc:'Moves illegal machinery and contraband through Port Mercy’s freight routes.', effect:'Higher Cash and Materials, but a serious chance of interception and capture. Repeats until recalled.', deployable:false, defendsLair:false, offSite:true, facility:'vehicle_bay', durationMs:[300000,480000], missionCycles:3, captureRisk:.16, rewardLabel:'£650–£1,200 · 6–12 Materials · high capture risk', jobs:['Move prototype parts through South Quay','Escort a contraband shipment from Mercy Airfield','Run restricted alloys across the county line','Recover a customs-seized freight container'] },
  intelligence_operation: { id:'intelligence_operation', label:'Independent Intelligence Job', category:'OFF-SITE JOB', location:'CITY', strategicSkill:'intelligence', desc:'Conducts surveillance, theft and quiet pressure against police, heroes and corporate targets.', effect:'Generates Intel and reduces Heat. An Intelligence Officer is safer at this work. Repeats until recalled.', deployable:false, defendsLair:false, offSite:true, facility:'intel_room', durationMs:[240000,420000], missionCycles:2, captureRisk:.11, rewardLabel:'5–9 Intel · 2–5 Heat reduction · medium capture risk', jobs:['Copy the Taskforce night rota','Tail a Harrington Foundation courier','Plant a listener near Police HQ','Trace a hero liaison’s secure telephone'] },
};

// Independent jobs are standing orders, but the player decides how much risk
// the operative is allowed to take. The numbers are deliberately visible in
// Legion Command: this is a management trade-off, not a hidden difficulty roll.
const FIELD_DOCTRINES = {
  cautious: {
    id:'cautious', label:'Cautious', short:'KEEP THEM SAFE',
    desc:'Slower, smaller returns with a sharply reduced chance of capture.',
    durationMult:1.25, captureMult:.55, successDelta:-.02, rewardMult:.80, fatigueMult:.70,
  },
  standard: {
    id:'standard', label:'Standard', short:'BALANCED ORDER',
    desc:'The normal balance of time, return and exposure.',
    durationMult:1, captureMult:1, successDelta:0, rewardMult:1, fatigueMult:1,
  },
  aggressive: {
    id:'aggressive', label:'Aggressive', short:'PUSH FOR MORE',
    desc:'Faster, richer jobs with much greater exposure, Heat and fatigue.',
    durationMult:.80, captureMult:1.45, successDelta:.06, rewardMult:1.30, fatigueMult:1.35,
  },
};

// A recruitment meeting now begins with a strategic opening line. Candidate
// dossiers contain enough information to infer which one is likely to land.
const NEGOTIATION_APPROACHES = {
  status: { id:'status', label:'Promise a place in history', desc:'Appeal to recognition, status and the chance to become indispensable.' },
  authority: { id:'authority', label:'Define their authority', desc:'Describe a concrete command responsibility and how it will be respected.' },
  freedom: { id:'freedom', label:'Offer operational freedom', desc:'Make clear that methods, privacy and discretion will remain their own.' },
  money: { id:'money', label:'Put money on the table', desc:'Open with cash, percentages and the practical strength of the contract.' },
};

const RECRUITMENT_STAGES = {
  rumour: { label:'RUMOUR', order:0, desc:'A name in the underworld. Investigate before making contact.' },
  vetted: { label:'VETTED', order:1, desc:'Motives and risks are known. Invite them to negotiate.' },
  negotiation: { label:'AT THE TABLE', order:2, desc:'Ready to hear a formal offer.' },
  countered: { label:'COUNTEROFFER', order:3, desc:'Interested, but only on revised terms.' },
  cooling: { label:'COOLING OFF', order:4, desc:'A failed approach has closed the door temporarily.' },
};

const RECRUITMENT_PROFILES = {
  knuckledust:{ motive:'He wants worthy opposition and public respect, not charity.', concern:'He will not be treated as disposable muscle.', idealRole:'field_commander', autonomy:'standard', greed:'low', leverage:'Promise meaningful fights and recognise his courage.', risk:'His direct methods raise alarms and can antagonise subtle operators.' },
  static_cling:{ motive:'He wants stable work and proof that a serious organisation takes him seriously.', concern:'He expects to be mocked or abandoned after a failure.', idealRole:'operations_lead', autonomy:'standard', greed:'moderate', leverage:'Security, patient leadership and a concrete responsibility.', risk:'Low confidence can turn one bad operation into a loyalty crisis.' },
  mime:{ motive:'He wants privacy and a stage large enough for invisible work.', concern:'Surveillance, forced disclosure and noisy command structures.', idealRole:'intelligence_officer', autonomy:'independent', greed:'low', leverage:'Offer autonomy and private quarters.', risk:'He communicates obliquely and resents intrusive management.' },
  frostbite:{ motive:'She wants precise objectives, professional support and no melodrama.', concern:'Chaotic leadership and ambiguous extraction plans.', idealRole:'operations_lead', autonomy:'standard', greed:'moderate', leverage:'A command post and a disciplined doctrine.', risk:'Repeated reckless deployments quickly become a grievance.' },
  puppeteer:{ motive:'He wants influence over powerful people and a place near the centre of command.', concern:'Being subordinate to minds he considers inferior.', idealRole:'intelligence_officer', autonomy:'independent', greed:'moderate', leverage:'Authority, access and a personal influence project.', risk:'High ambition and manipulative habits make internal politics dangerous.' },
  circuit_breaker:{ motive:'She wants harder systems, better hardware and freedom to choose the method.', concern:'Being used as technical support without credit.', idealRole:'quartermaster', autonomy:'independent', greed:'low', leverage:'Workshop access and support for a breakthrough project.', risk:'Will bypass rules she considers technically illiterate.' },
  wraith:{ motive:'She wants access without ownership and mystery without questions.', concern:'Publicity, records and compulsory appearances.', idealRole:'intelligence_officer', autonomy:'independent', greed:'low', leverage:'Absolute operational autonomy and no public credit.', risk:'Difficult to supervise; may simply disappear when trust falls.' },
  the_broker:{ motive:'He wants money, privileged information and leverage over every faction.', concern:'A deal that leaves him exposed or underpaid.', idealRole:'intelligence_officer', autonomy:'independent', greed:'high', leverage:'Profit share, status and access to an Intelligence Room.', risk:'His loyalty follows the strength of the contract.' },
  dr_crane:{ motive:'She wants recognition and a laboratory capable of proving her theories.', concern:'Another leader taking credit for her work.', idealRole:'operations_lead', autonomy:'standard', greed:'low', leverage:'Fund a named research project and recognise her expertise.', risk:'Ignored ambition becomes a lasting grievance.' },
  the_fixer:{ motive:'He wants a clean reputation among dirty people and discretion from leadership.', concern:'Unnecessary chaos that destroys useful relationships.', idealRole:'operations_lead', autonomy:'standard', greed:'moderate', leverage:'Influence, disciplined planning and room to solve problems quietly.', risk:'May prioritise the organisation’s survivability over a theatrical order.' },
  ironclad:{ motive:'He wants to be useful without being treated as a weapon.', concern:'Orders that endanger bystanders or make him needless collateral.', idealRole:'security_chief', autonomy:'standard', greed:'low', leverage:'A protective responsibility and sincere respect.', risk:'Cruel leadership creates moral resistance rather than fear.' },
  baroness_blunt:{ motive:'She wants vindication, status and a title nobody can take back.', concern:'Being placed beneath people she considers socially inferior.', idealRole:'field_commander', autonomy:'independent', greed:'moderate', leverage:'A command title and a visible share of the triumph.', risk:'Pride makes rivalry with other commanders nearly inevitable.' },
  counterfeit:{ motive:'Money, anonymity and an organisation that does not ask for apologies.', concern:'Public exposure and deals whose numbers can be changed later.', idealRole:'quartermaster', autonomy:'independent', greed:'high', leverage:'Profit share and strict privacy.', risk:'Will quietly build financial leverage if poorly supervised.' },
  darkzone:{ motive:'He wants to finish unseen and be forgotten immediately afterwards.', concern:'Public spectacle and permanent obligations.', idealRole:'intelligence_officer', autonomy:'independent', greed:'moderate', leverage:'Autonomy, low-profile doctrine and private quarters.', risk:'Publicity and aggressive command steadily erode morale.' },
  doctor_ache:{ motive:'He wants the respect denied by the medical establishment.', concern:'Being treated as an ordinary technician.', idealRole:'training_officer', autonomy:'standard', greed:'low', leverage:'Status, a Medical Room and licence to direct treatment.', risk:'Cruel methods create conflict with reluctant or humane recruits.' },
  the_general:{ motive:'He wants a real command, competent subordinates and disciplined operations.', concern:'A title without authority or a leader who ignores plans.', idealRole:'field_commander', autonomy:'standard', greed:'low', leverage:'Formal command authority and a functioning Barracks.', risk:'He will openly challenge careless leadership after failed operations.' },
};

// Recruitment is driven by the organisation the player has actually built.
// Mission tags become a criminal record; ratings open doors, while values and
// red lines determine whether a candidate wants to walk through them.
const CRIMINAL_IDENTITY_AXES = {
  profit:{id:'profit',label:'PROFIT',desc:'Robberies, financial leverage and underworld returns.'},
  precision:{id:'precision',label:'PRECISION',desc:'Infiltration, intelligence, evidence work and restrained Heat.'},
  spectacle:{id:'spectacle',label:'SPECTACLE',desc:'Public challenges, broadcasts and headline operations.'},
  innovation:{id:'innovation',label:'INNOVATION',desc:'Technology, medicine, occult research and unusual methods.'},
  control:{id:'control',label:'CONTROL',desc:'Institutional leverage, abductions and influence over the city.'},
  force:{id:'force',label:'FORCE',desc:'Threat, ruthless action and direct confrontation.'},
};

const CRIME_TAG_LABELS = {
  financial:'financial crime',crime:'general crime',underworld:'underworld business',infrastructure:'infrastructure attacks',
  tech:'technology theft',vehicle:'vehicle theft',corporate:'corporate attacks',government:'attacks on government',
  occult:'occult operations',infiltration:'infiltration',data:'data theft',evidence:'evidence tampering',
  broadcast:'broadcast hijacking',spectacle:'public spectacle',headline:'headline crimes',medical:'medical crime',
  recruitment:'extractions',hero:'hero confrontations',abduction:'abductions',environmental_harm:'environmental damage',
  civilian_harm:'civilian endangerment',protection:'protection rackets',precision:'precision operations',
  disguise:'identity operations',covert_success:'undetected successes',
};

const VILLAIN_RECRUITMENT_DNA = {
  knuckledust:{baseInterest:43,values:['COURAGE','RESPECT','DIRECT ACTION'],likes:{spectacle:4,hero:6,crime:2},dislikes:{infiltration:2,data:1},appeal:'Bold fights and visible victories convince him the Legion respects strength.',redLine:'He will not join an organisation that treats its fighters as disposable.'},
  static_cling:{baseInterest:45,values:['SECURITY','TECHNOLOGY','LOYALTY'],likes:{tech:5,data:3,recruitment:2},dislikes:{spectacle:2,environmental_harm:5},appeal:'Technical crimes and a stable, well-run headquarters make this feel like a real career.',redLine:'Repeated reckless disasters convince him that nobody here will protect him.'},
  mime:{baseInterest:44,values:['SECRECY','AUTONOMY','PRECISION'],likes:{infiltration:6,data:3,evidence:3},dislikes:{spectacle:6,broadcast:5,headline:4},appeal:'Quiet operations and evidence that the Legion can win without being seen attract him.',redLine:'A noisy, publicity-driven campaign makes the organisation fundamentally unsuitable.'},
  frostbite:{baseInterest:42,values:['PROFESSIONALISM','PRECISION','RESTRAINT'],likes:{government:3,tech:3,infiltration:4},dislikes:{spectacle:3,environmental_harm:10,civilian_harm:8},taboos:{environmental_harm:1},appeal:'Clean objectives, technical targets and disciplined extractions earn her attention.',redLine:'One proven act of reckless environmental destruction closes the door until the Legion changes course.'},
  puppeteer:{baseInterest:36,thresholds:{influence:8},values:['CONTROL','AMBITION','INFLUENCE'],likes:{government:4,corporate:4,abduction:5,data:2},dislikes:{environmental_harm:2},appeal:'Captives, institutional leverage and a growing sphere of influence offer minds worth controlling.',redLine:'He has no interest in a leader who can frighten a city but cannot influence it.'},
  circuit_breaker:{baseInterest:39,requiredAnyTags:['tech','data'],values:['TECHNOLOGY','AUTONOMY','INGENUITY'],likes:{tech:6,data:5,infrastructure:2},dislikes:{environmental_harm:6,civilian_harm:3},appeal:'Successful systems theft and investment in advanced facilities prove there are worthy problems here.',redLine:'Crude destruction of valuable systems—or the environment around them—wastes the challenge.'},
  wraith:{baseInterest:35,thresholds:{notoriety:25},requiredAnyTags:['infiltration','data','evidence'],values:['MYSTERY','SECRECY','FREEDOM'],likes:{infiltration:7,evidence:5,data:4},dislikes:{headline:7,broadcast:6,spectacle:5},appeal:'A record of impossible entries and clean disappearances causes her to find the Legion.',redLine:'Publicity, compulsory appearances and a paper trail are reasons to vanish.'},
  the_broker:{baseInterest:35,thresholds:{influence:12},values:['PROFIT','LEVERAGE','NETWORKS'],likes:{financial:5,underworld:6,data:4,corporate:3},dislikes:{environmental_harm:1},appeal:'Money is useful; a growing web of obligations and privileged information is irresistible.',redLine:'He will not risk his network for an organisation with fame but no influence.'},
  dr_crane:{baseInterest:46,values:['SCIENCE','RECOGNITION','PROOF'],likes:{tech:6,infrastructure:3,medical:3,data:2},dislikes:{environmental_harm:8,spectacle:2},taboos:{environmental_harm:2},appeal:'Research theft, advanced rooms and technically ambitious crimes promise the laboratory she was denied.',redLine:'Destruction that wastes knowledge or causes repeated contamination is scientific vandalism.'},
  the_fixer:{baseInterest:42,values:['STABILITY','DISCRETION','INFLUENCE'],likes:{infiltration:5,government:4,evidence:5,corporate:3},dislikes:{spectacle:5,headline:4,civilian_harm:5},appeal:'A disciplined operation with political leverage gives him problems worth solving.',redLine:'Repeated chaos that destroys usable contacts makes the Legion impossible to protect.'},
  ironclad:{baseInterest:47,values:['PROTECTION','LOYALTY','RESTRAINT'],likes:{hero:3,government:2,recruitment:3},dislikes:{civilian_harm:12,environmental_harm:4,spectacle:2},taboos:{civilian_harm:1},appeal:'Rescues, protective operations and respect for the people doing the work make him feel useful.',redLine:'Deliberately endangering civilians proves he would be employed as a weapon, not treated as a person.'},
  baroness_blunt:{baseInterest:39,values:['STATUS','SPECTACLE','VICTORY'],likes:{spectacle:6,headline:5,hero:4,financial:2},dislikes:{infiltration:2},appeal:'Public victories and humiliations of powerful institutions offer the vindication she wants.',redLine:'An entirely anonymous campaign cannot give her a title the city recognises.'},
  counterfeit:{baseInterest:38,requiredAnyTags:['financial','data','infiltration','disguise'],values:['ANONYMITY','DECEPTION','PRECISION'],likes:{disguise:8,covert_success:8,infiltration:6,data:4,financial:4,corporate:3},dislikes:{spectacle:6,broadcast:5,headline:3},appeal:'Operations built around false identities, clean access and profitable secrets prove the Legion understands deception as a weapon.',redLine:'Public spectacle exposes faces, routes and identities that should never be connected.'},
  darkzone:{baseInterest:42,requiredAnyTags:['infiltration','data','evidence'],values:['SECRECY','EFFICIENCY','DISTANCE'],likes:{infiltration:7,evidence:4,data:3},dislikes:{spectacle:8,broadcast:6,headline:6},taboos:{headline:3},appeal:'Operations that end before witnesses understand what happened make him curious.',redLine:'A sustained headline campaign turns the Legion into precisely the obligation he avoids.'},
  doctor_ache:{baseInterest:38,thresholds:{evilness:12},values:['FEAR','STATUS','EXPERIMENTATION'],likes:{medical:7,abduction:5,hero:3},dislikes:{infiltration:1},appeal:'Captives, medical facilities and a ruthless reputation give him authority denied by the establishment.',redLine:'A squeamish organisation will never permit the methods for which it hired him.'},
  the_general:{baseInterest:36,thresholds:{threat:22},values:['COMMAND','DISCIPLINE','CAPABILITY'],likes:{government:4,hero:4,infrastructure:3,recruitment:2},dislikes:{spectacle:2,civilian_harm:4},appeal:'High-threat operations, competent staffing and a defended headquarters resemble a command worth holding.',redLine:'Undisciplined cruelty and victories without planning are not an army.'},
};

const STRATEGIC_SKILLS = {
  breaching:{id:'breaching',label:'BREACHING'},intimidation:{id:'intimidation',label:'INTIMIDATION'},
  intelligence:{id:'intelligence',label:'INTELLIGENCE'},infiltration:{id:'infiltration',label:'INFILTRATION'},
  logistics:{id:'logistics',label:'LOGISTICS'},networking:{id:'networking',label:'NETWORKING'},
  research:{id:'research',label:'RESEARCH'},medicine:{id:'medicine',label:'MEDICINE'},
  command:{id:'command',label:'COMMAND'},sabotage:{id:'sabotage',label:'SABOTAGE'},
  finance:{id:'finance',label:'FINANCE'},security:{id:'security',label:'SECURITY'},
};

// Skills decide job fit; the named perk is a persistent organisational asset
// while its owner remains active and uncaptured.
const VILLAIN_STRATEGIC_PROFILES = {
  knuckledust:{skills:{breaching:94,intimidation:88,security:62},perk:'hard_collections'},
  static_cling:{skills:{sabotage:78,logistics:62,research:58},perk:'improvised_grid'},
  mime:{skills:{infiltration:94,intelligence:82,sabotage:64},perk:'silent_routes'},
  frostbite:{skills:{security:82,logistics:76,command:66},perk:'cold_chain'},
  puppeteer:{skills:{networking:88,intelligence:84,intimidation:86},perk:'human_leverage'},
  circuit_breaker:{skills:{sabotage:94,intelligence:84,research:82},perk:'system_override'},
  wraith:{skills:{infiltration:98,intelligence:90,security:68},perk:'unseen_network'},
  the_broker:{skills:{networking:98,finance:92,intelligence:84},perk:'contract_architecture'},
  dr_crane:{skills:{research:98,sabotage:70,logistics:58},perk:'experimental_method'},
  the_fixer:{skills:{networking:88,logistics:86,intelligence:82},perk:'damage_control'},
  ironclad:{skills:{security:96,breaching:90,intimidation:72},perk:'shield_the_staff'},
  baroness_blunt:{skills:{command:84,intimidation:78,logistics:66},perk:'command_presence'},
  counterfeit:{skills:{infiltration:98,intelligence:92,finance:86},perk:'false_accounts'},
  darkzone:{skills:{infiltration:92,intelligence:80,security:72},perk:'blackout_protocol'},
  doctor_ache:{skills:{medicine:96,intimidation:84,research:70},perk:'unlicensed_medicine'},
  the_general:{skills:{command:98,logistics:88,security:86},perk:'drill_doctrine'},
};

const VILLAIN_ORGANISATION_PERKS = {
  hard_collections:{id:'hard_collections',label:'HARD COLLECTIONS',scope:'PROTECTION OPERATIONS',effect:'Protection Collection returns +18% and succeeds more often.',modifiers:{assignmentRewardMult:{protection_racket:1.18},assignmentSuccessDelta:{protection_racket:.05}}},
  improvised_grid:{id:'improvised_grid',label:'IMPROVISED GRID',scope:'STAFFED TECH ROOMS',effect:'Cyber, Research and Workshop shifts produce 10% more.',modifiers:{techOutputMult:1.10}},
  silent_routes:{id:'silent_routes',label:'SILENT ROUTES',scope:'INTELLIGENCE OPERATIONS',effect:'Independent Intelligence Jobs have 30% less capture risk.',modifiers:{assignmentCaptureMult:{intelligence_operation:.70}}},
  cold_chain:{id:'cold_chain',label:'COLD-CHAIN LOGISTICS',scope:'HEADQUARTERS LEDGER',effect:'Facility and vehicle operating costs are reduced by 6%.',modifiers:{upkeepMult:.94}},
  human_leverage:{id:'human_leverage',label:'HUMAN LEVERAGE',scope:'RECRUITMENT & CONTACTS',effect:'Candidates begin negotiations 5 points more receptive; Underworld work succeeds more often.',modifiers:{recruitmentScoreBonus:5,assignmentSuccessDelta:{underworld:.05}}},
  system_override:{id:'system_override',label:'SYSTEM OVERRIDE',scope:'INTELLIGENCE & RESEARCH',effect:'Staffed Cyber, Intelligence and Research rooms produce 12% more.',modifiers:{intelOutputMult:1.12,researchOutputMult:1.12}},
  unseen_network:{id:'unseen_network',label:'UNSEEN NETWORK',scope:'LAIR SECURITY',effect:'The Legion’s raid probability is reduced by 3 percentage points.',modifiers:{raidRiskDelta:-.03}},
  contract_architecture:{id:'contract_architecture',label:'CONTRACT ARCHITECTURE',scope:'RECRUITMENT & FIELD RETURNS',effect:'Vetting costs 20% less and all independent-job returns rise 8%.',modifiers:{vettingCostMult:.80,offsiteRewardMult:1.08}},
  experimental_method:{id:'experimental_method',label:'EXPERIMENTAL METHOD',scope:'RESEARCH ROOMS',effect:'Staffed Research rooms produce 22% more Research.',modifiers:{researchOutputMult:1.22}},
  damage_control:{id:'damage_control',label:'DAMAGE CONTROL',scope:'HEADQUARTERS OPERATIONS',effect:'Operating costs fall 8% and repairs cost 15% less cash.',modifiers:{upkeepMult:.92,repairCostMult:.85}},
  shield_the_staff:{id:'shield_the_staff',label:'SHIELD THE STAFF',scope:'LAIR DEFENCE',effect:'Every headquarters defender gains 12% power during a raid.',modifiers:{raidDefenceMult:1.12}},
  command_presence:{id:'command_presence',label:'COMMAND PRESENCE',scope:'INDEPENDENT OPERATIONS',effect:'All independent jobs gain +3% success chance.',modifiers:{offsiteSuccessDelta:.03}},
  false_accounts:{id:'false_accounts',label:'PERFECT CREDENTIALS',scope:'MISSIONS & HEADQUARTERS LEDGER',effect:'Total operating costs fall 7%; every mission begins with 15% slower suspicion gain.',modifiers:{upkeepMult:.93,missionSuspicionMult:.85}},
  blackout_protocol:{id:'blackout_protocol',label:'BLACKOUT PROTOCOL',scope:'MISSIONS & LAIR SECURITY',effect:'Mission Heat is reduced by 7% and raid probability by 2 points.',modifiers:{missionHeatMult:.93,raidRiskDelta:-.02}},
  unlicensed_medicine:{id:'unlicensed_medicine',label:'UNLICENSED MEDICINE',scope:'RECOVERY & MEDICAL ROOMS',effect:'Medical-room shifts remove 2 additional Fatigue from every active Villain.',modifiers:{medicalRecoveryBonus:2}},
  drill_doctrine:{id:'drill_doctrine',label:'DRILL DOCTRINE',scope:'MINIONS & LAIR DEFENCE',effect:'Staffed room output rises 8% and headquarters defenders gain 8% power.',modifiers:{roomOutputMult:1.08,raidDefenceMult:1.08}},
};
