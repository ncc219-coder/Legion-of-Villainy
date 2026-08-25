// tactical_pause.js — player-facing control over which battlefield events
// interrupt the live Canvas. The simulation still reports every event when a
// pause is disabled; the decision card simply stays compact while time runs.

const TACTICAL_PAUSE_TRIGGERS = {
  heroArrival:{id:'heroArrival',label:'Named hero arrives',icon:'★',desc:'A superhero enters the operation area.'},
  abilityOpportunity:{id:'abilityOpportunity',label:'Power opportunity',icon:'⚡',desc:'A ready team power can decisively change the current problem.'},
  objectiveCrisis:{id:'objectiveCrisis',label:'Objective complication',icon:'◆',desc:'The route or current job changes unexpectedly.'},
  alarmEscalation:{id:'alarmEscalation',label:'Security lockdown',icon:'!',desc:'The alarm reaches full lockdown and reinforcements arrive.'},
  woundedVillain:{id:'woundedVillain',label:'Villain badly wounded',icon:'✚',desc:'A named team member falls below critical health.'},
  coverCrisis:{id:'coverCrisis',label:'Cover challenged',icon:'◉',desc:'A disguised operative is close to being identified.'},
  extractionCrisis:{id:'extractionCrisis',label:'Extraction contested',icon:'↗',desc:'The team must withdraw through active opposition.'},
};

const TACTICAL_PAUSE_PRESETS = {
  director:{id:'director',label:'DIRECTOR',desc:'Pause for every meaningful command opportunity.',triggers:{heroArrival:true,abilityOpportunity:true,objectiveCrisis:true,alarmEscalation:true,woundedVillain:true,coverCrisis:true,extractionCrisis:true}},
  major:{id:'major',label:'MAJOR MOMENTS',desc:'Recommended. Pause for heroes, powers, danger and extraction; report lesser escalation live.',triggers:{heroArrival:true,abilityOpportunity:true,objectiveCrisis:false,alarmEscalation:true,woundedVillain:true,coverCrisis:true,extractionCrisis:true}},
  heroes:{id:'heroes',label:'HEROES ONLY',desc:'Only a named superhero entering the operation stops time.',triggers:{heroArrival:true,abilityOpportunity:false,objectiveCrisis:false,alarmEscalation:false,woundedVillain:false,coverCrisis:false,extractionCrisis:false}},
  uninterrupted:{id:'uninterrupted',label:'UNINTERRUPTED',desc:'Never stop the Canvas automatically; decisions appear while time continues.',triggers:{heroArrival:false,abilityOpportunity:false,objectiveCrisis:false,alarmEscalation:false,woundedVillain:false,coverCrisis:false,extractionCrisis:false}},
};
