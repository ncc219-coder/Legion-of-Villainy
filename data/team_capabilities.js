// team_capabilities.js — the shared capability identity for every playable
// Supervillain and recruitable Villain.
//
// A character is not only a combat kit. Each entry explains and drives four
// connected uses: the active Canvas power (CHARACTER_POWER_KITS), a selectable
// pre-mission specialist plan, a real headquarters contribution and a lair-
// defence advantage. CapabilityEngine consumes the numerical effects; screens
// consume the same labels, so the promise in a dossier matches the simulation.

const TEAM_CAPABILITIES = {
  // ── Supervillain leaders ───────────────────────────────────
  permafrost:{
    identity:'CRYOKINETIC STRATEGIST',summary:'Controls temperature, movement and evidence by taking heat out of a problem—literally.',
    mission:{id:'permafrost_quiet_freeze',label:'QUIET FREEZE',icon:'❄',method:'Suppress the target’s exterior systems with a precisely controlled cold front before entry.',desc:'Opening Alarm −6; guards move 18% slower; technical stages are 10% faster.',tradeoff:'Low destructive impact; does not remove guards.',tags:['infiltration','tech','government'],effects:{openingAlarm:-6,guardSpeedMult:.82,teamInteractMult:.90}},
    lair:[{facilityId:'research_lab',label:'CRYOGENIC METHODOLOGY',desc:'Controlled temperatures make experiments repeatable and reduce wasted Research.',effects:{researchCostMult:.94}}],
    defence:{label:'FROZEN APPROACHES',desc:'Cold corridors slow attackers while Permafrost fights from prepared ground.',effects:{hpBonus:2,speedMult:1.05}},
  },
  mayhem:{
    identity:'KINETIC DISRUPTOR',summary:'Converts movement and impact into spectacular violence, opening routes that should not exist.',
    mission:{id:'mayhem_kinetic_entry',label:'KINETIC ENTRY',icon:'✹',method:'Build the entire assault around one overwhelming impact led by Madam Mayhem.',desc:'Wall-breach Alarm −6; deployed power +12%; Mayhem moves 15% faster.',tradeoff:'Adds 6 Alarm unless a wall breach is used.',tags:['spectacle','infrastructure','hero'],effects:{openingAlarm:6,breachAlarmDelta:-12,teamPowerMult:1.12,actorSpeedMult:1.15}},
    lair:[{facilityId:'training_room',label:'CONTROLLED MAYHEM DRILLS',desc:'Impact training raises morale because the crew can see—and hear—its progress.',effects:{trainingMoraleBonus:2}}],
    defence:{label:'HOME-GROUND RAMPAGE',desc:'Tight corridors give her kinetic charges nowhere to dissipate.',effects:{powerMult:1.14,speedMult:1.08}},
  },
  gizmatic:{
    identity:'IMPROVISATIONAL INVENTOR',summary:'Builds the missing tool while everyone else is still describing the problem.',
    mission:{id:'gizmatic_field_prototype',label:'FIELD PROTOTYPE',icon:'⚙',method:'Fabricate a one-use device tailored to the selected target and operation pattern.',desc:'All objective work 20% faster; Research rewards +25%.',tradeoff:'The prototype is specialised and provides no direct combat bonus.',tags:['tech','data','research'],effects:{teamInteractMult:.80,researchRewardMult:1.25}},
    lair:[{facilityId:'research_lab',label:'RAPID PROTOTYPING',desc:'Research projects cost 18% less while the Gizmatic can work in an operational laboratory.',effects:{researchCostMult:.82}},{facilityId:'workshop',label:'IMPROVISED TOOLING',desc:'Field Gear and Medical Kits require 12% fewer workshop resources.',effects:{craftCostMult:.88}}],
    defence:{label:'PRE-WIRED COUNTERMEASURES',desc:'The lair is full of devices designed for exactly this emergency.',effects:{powerMult:1.08,hpBonus:2}},
  },
  pulsewave:{
    identity:'RESONANCE CONTROLLER',summary:'Reads structures through vibration and weaponises every room’s natural frequency.',
    mission:{id:'pulsewave_resonance_survey',label:'RESONANCE SURVEY',icon:'◉',method:'Map walls, patrol movement and machinery through reflected sound before committing the crew.',desc:'Crew movement +10%; hold stages 25% shorter; one fewer opening guard.',tradeoff:'Sonic activity adds 4 Opening Alarm.',tags:['infrastructure','spectacle','vehicle'],effects:{openingAlarm:4,teamSpeedMult:1.10,holdMult:.75,guardDelta:-1}},
    lair:[{facilityId:'security_control',label:'ACOUSTIC PERIMETER',desc:'Resonant sensors make physical security sweeps 12% more effective.',effects:{securitySweepMult:1.12}}],
    defence:{label:'CORRIDOR RESONANCE',desc:'Her attacks strike harder inside the lair’s enclosed architecture.',effects:{powerMult:1.12,speedMult:1.06}},
  },
  silhouette:{
    identity:'UMBRA OPERATIVE',summary:'Uses darkness as terrain: an entrance, a hiding place and an exit.',
    mission:{id:'silhouette_shadow_route',label:'SHADOW ROUTE',icon:'◐',method:'Move the team between prepared pools of darkness instead of following the obvious approach.',desc:'Crew concealed for 12 seconds; escape chance +8%; mission Heat −10%.',tradeoff:'Provides no benefit once the plan becomes a prolonged firefight.',tags:['infiltration','evidence','data'],effects:{concealMs:12000,escapeBonus:.08,heatMult:.90}},
    lair:[{facilityId:'intel_room',label:'UNSEEN SURVEILLANCE',desc:'Counter-surveillance removes 18% more Heat while the Silhouette is available.',effects:{counterHeatMult:1.18}}],
    defence:{label:'LIGHTLESS HOME GROUND',desc:'Intruders struggle to track a defender who knows every shadow in the base.',effects:{speedMult:1.12,hpBonus:1}},
  },

  // ── Recruitable Villains ───────────────────────────────────
  knuckledust:{
    identity:'SUPER-STRONG ENFORCER',summary:'Treats walls, locks and defensive lines as variations of the same argument.',
    mission:{id:'knuckledust_direct_route',label:'DIRECT ROUTE',icon:'拳',method:'Put Knuckledust at the front and remove the architecture between entry and objective.',desc:'Wall-breach Alarm −4; carrying speed +22%; Knuckledust power +8%.',tradeoff:'Stealth becomes difficult once the first wall comes down.',tags:['brute','financial','infrastructure'],effects:{breachAlarmDelta:-4,carrySpeedBonus:.22,actorPowerMult:1.08}},
    lair:[{facilityId:'training_room',label:'HARD-KNOCK CONDITIONING',desc:'Practical sparring adds 2 extra Morale to every organised training session.',effects:{trainingMoraleBonus:2}}],
    defence:{label:'HALLWAY BRAWLER',desc:'Close quarters let him intercept attackers before they reach a room.',effects:{powerMult:1.12,hpBonus:2}},
  },
  static_cling:{
    identity:'ELECTRIC BURST-SPEEDSTER',summary:'Overclocks his nervous system with his own charge, moving in short, dangerous bursts.',
    mission:{id:'static_live_wire_run',label:'LIVE-WIRE RUN',icon:'ϟ',method:'Static Cling races the first route, tags security junctions and returns before the crew advances.',desc:'Static Cling speed +65%; his reach and security stages are 28% faster.',tradeoff:'The power surge adds 4 Opening Alarm.',tags:['infiltration','tech','data'],stageTypes:['reach','interact'],effects:{openingAlarm:4,actorSpeedMult:1.65,actorInteractMult:.72}},
    lair:[{facilityId:'cyber_suite',label:'LIVE-CIRCUIT TESTING',desc:'Municipal data scrapes produce 12% more Intel.',effects:{intelYieldMult:1.12}},{facilityId:'research_lab',label:'ELECTROPHYSIOLOGY SUBJECT',desc:'His unusual nervous system reduces biological and power-tech Research waste by 3%.',effects:{researchCostMult:.97}}],
    defence:{label:'RAPID INTERCEPT',desc:'Burst speed lets him answer a breach anywhere in the headquarters.',effects:{speedMult:1.28,powerMult:1.04}},
  },
  mime:{
    identity:'SOLID-ILLUSION INFILTRATOR',summary:'Creates invisible structures and convincing obstacles without producing a sound.',
    mission:{id:'mime_invisible_scenery',label:'INVISIBLE SCENERY',icon:'□',method:'Build unseen cover, false walls and a decoy route around the crew’s approach.',desc:'Crew concealed for 10 seconds; Alarm grows 18% slower.',tradeoff:'Illusions do not move assets or defeat physical locks.',tags:['infiltration','evidence','corporate'],effects:{concealMs:10000,alarmMult:.82}},
    lair:[{facilityId:'intel_room',label:'SILENT OBSERVATION',desc:'False trails make counter-surveillance 12% more effective.',effects:{counterHeatMult:1.12}}],
    defence:{label:'INVISIBLE BARRICADES',desc:'Attackers waste time and momentum on structures they cannot see.',effects:{hpBonus:3,speedMult:1.06}},
  },
  frostbite:{
    identity:'CRYOKINETIC CONTROLLER',summary:'Freezes routes, machinery and people with disciplined, localised force.',
    mission:{id:'frostbite_ice_corridor',label:'ICE CORRIDOR',icon:'◇',method:'Freeze response routes and mechanical joints while leaving the crew’s path clear.',desc:'Guards move 25% slower; interactions 8% faster; Opening Alarm −3.',tradeoff:'Strongest in enclosed or technical locations.',tags:['government','tech','infiltration'],effects:{openingAlarm:-3,guardSpeedMult:.75,teamInteractMult:.92}},
    lair:[{facilityId:'security_control',label:'FROZEN ACCESS PROTOCOL',desc:'Security sweeps remove 15% more Exposure by locking compromised routes.',effects:{securitySweepMult:1.15}}],
    defence:{label:'ICE-LOCKED CORRIDORS',desc:'She controls attacker movement before committing to a fight.',effects:{hpBonus:2,powerMult:1.08}},
  },
  puppeteer:{
    identity:'COERCIVE TELEPATH',summary:'Turns a target’s own personnel into access, misinformation and opposition.',
    mission:{id:'puppeteer_controlled_insider',label:'CONTROLLED INSIDER',icon:'⌘',method:'Compel one member of the target organisation to misdirect colleagues and open routine access.',desc:'One fewer opening guard; reach and hold work 22% faster; Opening Alarm −2.',tradeoff:'A visibly impossible order can still expose the operation.',tags:['government','corporate','abduction'],stageTypes:['reach','hold'],effects:{openingAlarm:-2,guardDelta:-1,teamInteractMult:.78,holdMult:.78}},
    lair:[{facilityId:'meeting_room',label:'COMPELLED CONSENSUS',desc:'Underworld receptions produce 25% more Influence.',effects:{influenceYieldMult:1.25}}],
    defence:{label:'TURN THE FIRST RAIDER',desc:'Mental pressure makes every attacking formation less reliable.',effects:{powerMult:1.08,hpBonus:2}},
  },
  circuit_breaker:{
    identity:'SYSTEMS OVERRIDE SPECIALIST',summary:'Finds the assumption a security system was built around and invalidates it.',
    mission:{id:'circuit_breaker_system_kill',label:'SYSTEM KILL',icon:'⌁',method:'Enter through the target’s maintenance layer and crash connected alarms as the crew moves.',desc:'Technical stages 40% faster; Alarm growth −15%; Opening Alarm −4.',tradeoff:'Offers little against entirely mechanical or human security.',tags:['tech','data','infrastructure'],stageTypes:['interact'],effects:{openingAlarm:-4,actorInteractMult:.60,alarmMult:.85}},
    lair:[{facilityId:'cyber_suite',label:'BACKDOOR LIBRARY',desc:'Municipal data scrapes produce 20% more Intel.',effects:{intelYieldMult:1.20}},{facilityId:'research_lab',label:'SECURITY SYSTEM ANALYSIS',desc:'Technology Research costs 7% less.',effects:{researchCostMult:.93}}],
    defence:{label:'HOSTILE-SYSTEM LOCKOUT',desc:'She hardens local systems and fights through the lair network.',effects:{speedMult:1.10,hpBonus:2}},
  },
  wraith:{
    identity:'INTANGIBLE INFILTRATOR',summary:'Passes through physical security, scouts sealed spaces and attacks from impossible angles.',
    mission:{id:'wraith_phase_scout',label:'PHASE SCOUT',icon:'◌',method:'Wraith phases ahead alone, confirms the route and marks threats from inside sealed areas.',desc:'Wraith speed +45%; her mission work is 25% faster; Opening Alarm −5.',tradeoff:'The advantage belongs to Wraith; the rest of the crew must still follow.',tags:['infiltration','data','evidence'],effects:{openingAlarm:-5,actorSpeedMult:1.45,actorInteractMult:.75}},
    lair:[{facilityId:'intel_room',label:'IMPOSSIBLE SURVEILLANCE',desc:'Counter-surveillance removes 22% more Heat.',effects:{counterHeatMult:1.22}}],
    defence:{label:'PHASE AMBUSH',desc:'She ignores conventional corridors and attacks raiders from secured rooms.',effects:{speedMult:1.22,powerMult:1.06}},
  },
  the_broker:{
    identity:'INFORMATION ARCHITECT',summary:'Buys schedules, loyalties and contingencies before the target knows it has a problem.',
    mission:{id:'broker_bought_schedule',label:'BOUGHT SCHEDULE',icon:'§',method:'Use purchased rotas and compromised contractors to choose the quietest operational window.',desc:'One fewer guard; Opening Alarm −5; mission Heat −12%.',tradeoff:'Information cannot compensate for a crew that ignores the plan.',tags:['underworld','corporate','data'],effects:{openingAlarm:-5,guardDelta:-1,heatMult:.88}},
    lair:[{facilityId:'meeting_room',label:'PRIVILEGED GUEST LIST',desc:'Underworld receptions produce 35% more Influence.',effects:{influenceYieldMult:1.35}}],
    defence:{label:'ATTACKER DOSSIERS',desc:'Advance files let him avoid the first serious mistake in a raid.',effects:{hpBonus:3,speedMult:1.05}},
  },
  dr_crane:{
    identity:'APPLIED PHYSICIST',summary:'Turns stolen science and structural analysis into practical operational answers.',
    mission:{id:'crane_applied_calculus',label:'APPLIED CALCULUS',icon:'Σ',method:'Calculate loads, field interactions and security tolerances for this exact target.',desc:'Technical and primary work 26% faster; Research rewards +35%.',tradeoff:'Dr. Crane must personally perform the specialist work.',tags:['tech','research','infrastructure'],stageTypes:['interact','primary'],effects:{actorInteractMult:.74,researchRewardMult:1.35}},
    lair:[{facilityId:'research_lab',label:'EXPERIMENTAL METHOD',desc:'Research projects cost 16% less; Laboratory Detail strengthens the saving.',effects:{researchCostMult:.84}}],
    defence:{label:'STRUCTURAL COUNTERFORCE',desc:'She uses the building itself to disrupt attackers.',effects:{powerMult:1.08,hpBonus:1}},
  },
  the_fixer:{
    identity:'POLITICAL DAMAGE CONTROLLER',summary:'Makes evidence, witnesses and official attention point somewhere more convenient.',
    mission:{id:'fixer_clean_narrative',label:'CLEAN NARRATIVE',icon:'✓',method:'Prepare alibis, alternate suspects and the calls that will be made after the crew leaves.',desc:'Alarm grows 28% slower; mission Heat −22%; escape chance +4%.',tradeoff:'No direct benefit to combat or carrying the objective.',tags:['government','evidence','corporate'],effects:{alarmMult:.72,heatMult:.78,escapeBonus:.04}},
    lair:[{facilityId:'intel_room',label:'DAMAGE CONTROL DESK',desc:'Counter-surveillance removes 25% more Heat.',effects:{counterHeatMult:1.25}}],
    defence:{label:'COMPROMISED RESPONSE',desc:'He delays official support and keeps the defence from becoming a clean arrest.',effects:{hpBonus:2,speedMult:1.08}},
  },
  ironclad:{
    identity:'LIVING SIEGE ENGINE',summary:'Absorbs force, carries impossible loads and turns reinforced walls into doors.',
    mission:{id:'ironclad_siege_route',label:'SIEGE ROUTE',icon:'⬢',method:'Use Ironclad as a moving shield and make the shortest physical line to the objective.',desc:'Wall-breach Alarm −8; carrying speed +28%; Ironclad gains 4 Health.',tradeoff:'A subtle operation becomes impossible after the breach.',tags:['brute','infrastructure','rescue'],effects:{breachAlarmDelta:-8,carrySpeedBonus:.28,actorHpBonus:4}},
    lair:[{facilityId:'workshop',label:'HEAVY FABRICATION',desc:'Repairs and workshop fabrication cost 10% less.',effects:{repairCostMult:.90,craftCostMult:.90}}],
    defence:{label:'IMMOVABLE CHOKEPOINT',desc:'He can hold a doorway against an entire raid team.',effects:{hpBonus:5,powerMult:1.08}},
  },
  baroness_blunt:{
    identity:'WEAPONS & LOGISTICS SPECIALIST',summary:'Brings the correct gun, ammunition and transport arrangement for an indecently direct plan.',
    mission:{id:'baroness_prepared_barrage',label:'PREPARED BARRAGE',icon:'✦',method:'Pre-position specialised weapons and assign overlapping lanes of fire.',desc:'Crew power +12%; carrying speed +10%.',tradeoff:'Weapons preparation adds 6 Opening Alarm.',tags:['spectacle','hero','financial'],effects:{openingAlarm:6,teamPowerMult:1.12,carrySpeedBonus:.10}},
    lair:[{facilityId:'workshop',label:'ORDNANCE LEDGER',desc:'Field Gear and Medical Kit fabrication costs 10% less.',effects:{craftCostMult:.90}}],
    defence:{label:'PRE-SIGHTED FIRE LANES',desc:'Every approach to the lair has already been ranged.',effects:{powerMult:1.12,speedMult:1.04}},
  },
  counterfeit:{
    identity:'BIOLOGICAL MIMIC & FORGER',summary:'Becomes the person security expects and weaponises the authority attached to that face.',
    mission:{id:'counterfeit_perfect_impersonation',label:'PERFECT IMPERSONATION',icon:'◑',method:'Build the entire operation around Counterfeit’s selected cover identity.',desc:'Suspicion grows 25% slower; covert objective work 18% faster.',tradeoff:'Requires Enter Under Cover. The crew waits outside until the identity fails.',tags:['disguise','infiltration','corporate'],entryModes:['cover'],effects:{suspicionMult:.75,actorInteractMult:.82}},
    lair:[{facilityId:'cyber_suite',label:'FALSE CREDENTIAL FACTORY',desc:'Municipal data scrapes produce 15% more Intel.',effects:{intelYieldMult:1.15}}],
    defence:{label:'FRIENDLY FACE',desc:'Raiders lose precious seconds identifying which person does not belong.',effects:{speedMult:1.12,hpBonus:1}},
  },
  darkzone:{
    identity:'PHOTOKINETIC SABOTEUR',summary:'Removes light, depth and confidence from a space before anyone fires.',
    mission:{id:'darkzone_total_blackout',label:'TOTAL BLACKOUT',icon:'●',method:'Extinguish the target’s visual environment as the crew crosses the threshold.',desc:'Crew concealed for 14 seconds; Opening Alarm −4; Alarm grows 15% slower.',tradeoff:'Long objective interactions give security time to adapt.',tags:['infiltration','data','evidence'],effects:{openingAlarm:-4,concealMs:14000,alarmMult:.85}},
    lair:[{facilityId:'security_control',label:'DARK ADAPTATION',desc:'Blackout-ready security lowers passive raid risk while Darkzone is at headquarters.',effects:{raidRiskDelta:-.02}}],
    defence:{label:'DEFENSIVE BLACKOUT',desc:'Attackers enter a headquarters whose defenders have trained without light.',effects:{speedMult:1.16,powerMult:1.06}},
  },
  doctor_ache:{
    identity:'PAIN & ANATOMY SPECIALIST',summary:'Knows exactly how a body fails, how long it will keep moving and what makes it cooperate.',
    mission:{id:'ache_anatomical_plan',label:'ANATOMICAL LEVERAGE',icon:'†',method:'Identify guard vulnerabilities and prepare restraint points for a controlled takedown.',desc:'Doctor Ache power +14%; secure, restrain and primary work 24% faster.',tradeoff:'His methods create no protection against systems or alarms.',tags:['medical','abduction','hero'],stageTypes:['primary','interact'],effects:{actorPowerMult:1.14,actorInteractMult:.76}},
    lair:[{facilityId:'medical_bay',label:'UNLICENSED MEDICINE',desc:'Treatment also removes 18 Fatigue from every patient; Medical Kit fabrication costs 15% less.',effects:{medicalFatigueRecovery:18,medicalCraftMult:.85}}],
    defence:{label:'PAIN COMPLIANCE',desc:'He disables raiders quickly in the lair’s controlled environment.',effects:{powerMult:1.14,hpBonus:1}},
  },
  the_general:{
    identity:'TACTICAL COMMANDER',summary:'Turns individually dangerous people into a timed, mutually supporting operation.',
    mission:{id:'general_battle_plan',label:'BATTLE PLAN',icon:'★',method:'Issue timed routes, reserves and cross-support orders before anyone enters the target.',desc:'Crew speed +10%, power +8%, objective work +10%; hold stages 18% shorter.',tradeoff:'A broad benefit, but weaker than a dedicated specialist at one task.',tags:['government','hero','infrastructure'],effects:{teamSpeedMult:1.10,teamPowerMult:1.08,teamInteractMult:.90,holdMult:.82}},
    lair:[{facilityId:'training_room',label:'UNIT DOCTRINE',desc:'Training sessions add 3 extra Morale to the active roster.',effects:{trainingMoraleBonus:3}}],
    defence:{label:'PREPARED DEFENCE PLAN',desc:'Every defender has a sector, fallback route and rally point.',effects:{powerMult:1.08,speedMult:1.12,hpBonus:2}},
  },
};

function teamCapabilityFor(characterOrId){
  const id=typeof characterOrId==='string'?characterOrId:(characterOrId?.characterId||characterOrId?.id);
  return TEAM_CAPABILITIES[id]||null;
}

