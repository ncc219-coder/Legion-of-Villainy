// data/city_strategy.js — Port Mercy as a strategic criminal ecosystem.
//
// The illustrated map is more than a mission menu. Districts have different
// institutions, pressures and criminal uses; every operation says what kind of
// Legion it builds and changes the neighbourhood that was targeted.

const CITY_STRATEGY_AXES = {
  profit:     { id:'profit', label:'PROFIT', icon:'£', color:'#e4ba3f', route:'CRIMINAL TYCOON', desc:'Build fronts, seize revenue and turn one robbery into a criminal economy.' },
  precision:  { id:'precision', label:'PRECISION', icon:'◆', color:'#6cc7c8', route:'PHANTOM THIEF', desc:'Use disguises, forgery, infiltration and perfect exits to become impossible to prosecute.' },
  spectacle:  { id:'spectacle', label:'SPECTACLE', icon:'!', color:'#ef6b52', route:'PUBLIC MENACE', desc:'Make every operation a challenge the city cannot ignore.' },
  innovation: { id:'innovation', label:'INNOVATION', icon:'⚛', color:'#88c95a', route:'MAD SCIENTIST', desc:'Acquire prototypes, laboratories and infrastructure for audacious experiments.' },
  control:    { id:'control', label:'CONTROL', icon:'♜', color:'#a88add', route:'MASTERMIND', desc:'Collect secrets, captives, officials and obligations until the city governs itself for you.' },
  force:      { id:'force', label:'FORCE', icon:'✦', color:'#e65372', route:'CONQUEROR', desc:'Break opposition, hold ground and make territory answer to the Legion.' },
};

const CITY_STRATEGY_LAYERS = {
  opportunities:{ id:'opportunities', label:'OPPORTUNITIES', icon:'★', desc:'Live criminal openings and expiring leads.' },
  security:{ id:'security', label:'SECURITY', icon:'▦', desc:'Police readiness, hardened targets and local countermeasures.' },
  heroes:{ id:'heroes', label:'HERO PATROLS', icon:'H', desc:'Where the Canvas is actively looking for the Legion.' },
  rivals:{ id:'rivals', label:'RIVAL CLAIMS', icon:'R', desc:'Where other syndicates are exploiting unattended ground.' },
  influence:{ id:'influence', label:'LEGION INFLUENCE', icon:'L', desc:'Fear, contacts, fronts and control already established.' },
  masterplan:{ id:'masterplan', label:'MASTER PLAN', icon:'♛', desc:'Operations that directly support the current personal scheme.' },
};

const CITY_DISTRICTS = {
  midtown:{
    id:'midtown', label:'MIDTOWN', icon:'▥', color:'#e8c34b', map:{x:42,y:42},
    identity:'THE CITY ON DISPLAY',
    desc:'Banks, broadcasters and crowds make Midtown the place where profit becomes public reputation.',
    baseline:{ wealth:66, security:28, fear:8, corruption:18, influence:5, heroPressure:12, rivalPressure:14, innovation:34, authority:45 },
    strengths:['Publicity','Liquid cash','Civilian cover'], dangers:['Fast news cycle','Hero visibility'],
    schemes:[
      {id:'midtown_panic',label:'Stage a Midtown Panic',axis:'spectacle',cost:{cash:350},effects:{fear:9,heroPressure:5,influence:3},heat:4,desc:'Anonymous threats and timed disturbances make the Legion the subject of every conversation.',outcome:'Fear +9, Legion Influence +3; Hero Patrol +5 and Heat +4.'},
      {id:'buy_the_column',label:'Buy the Crime Column',axis:'control',cost:{cash:650},effects:{corruption:8,heroPressure:-3,influence:4},desc:'Place a compromised stringer inside the city desk and decide which rumours become headlines.',outcome:'Corruption +8, Influence +4, Hero Patrol −3.'},
    ],
  },
  harbour:{
    id:'harbour', label:'HARBOUR', icon:'⚓', color:'#3da7bb', map:{x:82,y:67},
    identity:'EVERYTHING ENTERS SOMEWHERE',
    desc:'Freight, customs and private aviation make the harbour a logistics empire waiting to be captured.',
    baseline:{ wealth:58, security:38, fear:13, corruption:32, influence:6, heroPressure:9, rivalPressure:28, innovation:46, authority:36 },
    strengths:['Smuggling','Vehicles','Materials'], dangers:['Rival syndicates','Customs scrutiny'],
    schemes:[
      {id:'bribe_dockmaster',label:'Bribe the Night Dockmaster',axis:'profit',cost:{cash:550},effects:{corruption:9,security:-5,influence:5,rivalPressure:2},desc:'A numbered berth and a blind camera become the beginning of a private freight route.',outcome:'Corruption +9, Security −5, Influence +5; Rival Interest +2.'},
      {id:'seize_smuggling_lane',label:'Seize a Smuggling Lane',axis:'force',cost:{cash:450,materials:4},effects:{fear:8,influence:7,rivalPressure:-8,heroPressure:3},heat:3,desc:'Drive a lesser crew off a profitable quay and paint the Legion mark on the warehouse doors.',outcome:'Influence +7, Fear +8, Rival Claim −8; Hero Patrol and Heat rise.'},
    ],
  },
  university:{
    id:'university', label:'UNIVERSITY', icon:'⚗', color:'#77b967', map:{x:79,y:36},
    identity:'IDEAS WITHOUT OVERSIGHT',
    desc:'Private laboratories and medical institutions offer expertise that cannot be bought openly.',
    baseline:{ wealth:52, security:42, fear:5, corruption:12, influence:3, heroPressure:11, rivalPressure:8, innovation:82, authority:29 },
    strengths:['Research','Specialists','Medical assets'], dangers:['Lockdowns','Scientific rivals'],
    schemes:[
      {id:'sponsor_forbidden_work',label:'Sponsor Forbidden Research',axis:'innovation',cost:{cash:700},effects:{innovation:7,corruption:4,influence:5,security:2},resources:{research:5},desc:'Fund the experiment respectable institutions were too frightened to approve.',outcome:'Research +5, Innovation +7, Influence +5; local Security +2.'},
      {id:'turn_postgraduate',label:'Turn a Postgraduate Network',axis:'control',cost:{cash:400},effects:{corruption:6,influence:6,heroPressure:-2},resources:{intel:3},desc:'Debts, recommendations and stolen credentials create a quiet human intelligence network.',outcome:'Intel +3, Corruption +6, Influence +6, Hero Patrol −2.'},
    ],
  },
  old_quarter:{
    id:'old_quarter', label:'OLD QUARTER', icon:'♜', color:'#a67b62', map:{x:19,y:40},
    identity:'HISTORY HAS BACK DOORS',
    desc:'Courts, museums, prisons and private auctions make the old city rich in secrets, leverage and myth.',
    baseline:{ wealth:43, security:48, fear:18, corruption:27, influence:4, heroPressure:15, rivalPressure:19, innovation:38, authority:61 },
    strengths:['Occult assets','Evidence','Recruitment'], dangers:['Metahuman prison','Old loyalties'],
    schemes:[
      {id:'patronise_black_market',label:'Patronise the Black Market',axis:'profit',cost:{cash:500},effects:{corruption:7,influence:5,rivalPressure:-3},resources:{materials:4},desc:'Become the buyer whose custom keeps the forbidden auction rooms alive.',outcome:'Materials +4, Corruption +7, Influence +5, Rival Claim −3.'},
      {id:'corrupt_court_clerk',label:'Compromise a Court Clerk',axis:'precision',cost:{cash:600},effects:{corruption:8,security:-4,heroPressure:-4,influence:3},desc:'Lost warrants and mistyped evidence numbers give the Legion room to disappear.',outcome:'Corruption +8, Security −4, Hero Patrol −4, Influence +3.'},
    ],
  },
  government:{
    id:'government', label:'GOVERNMENT', icon:'◆', color:'#718bbb', map:{x:70,y:51},
    identity:'THE MACHINE OF AUTHORITY',
    desc:'Police files and civic archives let a mastermind change what the city believes to be legal, true or possible.',
    baseline:{ wealth:47, security:72, fear:6, corruption:10, influence:1, heroPressure:24, rivalPressure:5, innovation:41, authority:90 },
    strengths:['Black files','Heat control','Institutional leverage'], dangers:['Taskforces','Dense surveillance'],
    schemes:[
      {id:'plant_civic_source',label:'Plant a Civic Source',axis:'control',cost:{cash:900},requires:{organisationInfluence:6},effects:{corruption:9,influence:7,security:-3},resources:{intel:4},desc:'A carefully promoted official begins forwarding schedules, warrants and procurement records.',outcome:'Intel +4, Corruption +9, Influence +7, Security −3.'},
      {id:'manufacture_scandal',label:'Manufacture a Public Scandal',axis:'precision',cost:{cash:650},effects:{authority:-7,heroPressure:-3,rivalPressure:3,influence:4},heat:-3,desc:'Make the taskforce defend itself while the Legion’s active case loses political oxygen.',outcome:'Authority −7, Hero Patrol −3, Heat −3, Influence +4; rivals test the gap.'},
    ],
  },
  financial:{
    id:'financial', label:'FINANCIAL', icon:'£', color:'#c59b3f', map:{x:53,y:24},
    identity:'MONEY IS A COMMAND LANGUAGE',
    desc:'Corporate floors, casino cages and charitable foundations turn stolen cash into durable leverage.',
    baseline:{ wealth:91, security:58, fear:4, corruption:24, influence:3, heroPressure:17, rivalPressure:17, innovation:55, authority:62 },
    strengths:['Highest returns','Laundering','Corporate leverage'], dangers:['Private security','Forensic accounting'],
    schemes:[
      {id:'open_shell_company',label:'Open a Shell Company',axis:'profit',cost:{cash:800},effects:{corruption:6,influence:7,security:-2},desc:'Invoices, consulting retainers and a respectable brass plaque turn proceeds into operating power.',outcome:'Corruption +6, Influence +7, Security −2; advances the path to a district front.'},
      {id:'buy_board_secret',label:'Buy a Boardroom Secret',axis:'control',cost:{cash:700},effects:{corruption:5,influence:5,rivalPressure:-2},resources:{intel:5},desc:'A director’s private liability is more valuable than the contents of another safe.',outcome:'Intel +5, Corruption +5, Influence +5, Rival Claim −2.'},
    ],
  },
  riverside:{
    id:'riverside', label:'RIVERSIDE', icon:'ϟ', color:'#729fcb', map:{x:27,y:66},
    identity:'THE CITY CANNOT RUN WITHOUT IT',
    desc:'Power, substations and industrial yards offer direct leverage over every other district.',
    baseline:{ wealth:49, security:54, fear:10, corruption:14, influence:2, heroPressure:13, rivalPressure:13, innovation:73, authority:48 },
    strengths:['Infrastructure leverage','Materials','Citywide effects'], dangers:['Environmental risk','Heavy response'],
    schemes:[
      {id:'tap_the_grid',label:'Tap the Municipal Grid',axis:'innovation',cost:{cash:550,materials:3},effects:{innovation:6,influence:6,security:3},resources:{research:4},heat:2,desc:'A concealed feed powers experiments while revealing the network’s weakest junctions.',outcome:'Research +4, Innovation +6, Influence +6; Security +3 and Heat +2.'},
      {id:'blackout_demonstration',label:'Stage a Precision Blackout',axis:'spectacle',cost:{cash:400},effects:{fear:10,influence:4,heroPressure:6,authority:-4},heat:5,desc:'Darken selected landmarks for exactly sixty seconds and leave the Legion symbol glowing.',outcome:'Fear +10, Influence +4, Authority −4; Hero Patrol +6 and Heat +5.'},
    ],
  },
};

// What each physical target means to the city. These authored notes are used
// in the map dossier so two objectives with identical cash rewards never read
// as interchangeable.
const CITY_TARGET_PROFILES = {
  neighbourhood_bank:{district:'midtown',stake:'LOCAL LIQUIDITY',custodian:'Midtown Banking Association',hook:'A soft target today; a hardened transfer network tomorrow.',ignore:'The branch quietly improves its shutters and keeps trading.'},
  docklands_terminal:{district:'harbour',stake:'FREIGHT CONTROL',custodian:'Port Mercy Freight Consortium',hook:'Cargo, machinery and vehicles share one exposed logistics spine.',ignore:'Rival crews skim the next unguarded shipment.'},
  research_campus:{district:'university',stake:'PRIVATE SCIENCE',custodian:'Harrington Applied Sciences',hook:'A prototype is useful; control of the people who understand it is transformative.',ignore:'The programme moves behind a fresh layer of corporate security.'},
  metahuman_prison:{district:'old_quarter',stake:'METAHUMAN CUSTODY',custodian:'Civic Containment Directorate',hook:'Every prisoner is a potential ally, witness or public symbol.',ignore:'Prison transfers continue and rescue windows narrow.'},
  museum:{district:'old_quarter',stake:'CULTURAL LEVERAGE',custodian:'Port Mercy Museum Trust',hook:'Steal the treasure for cash—or replace it and own the secret.',ignore:'The trustees send valuable lots back to private vaults.'},
  police_hq:{district:'government',stake:'ACTIVE CASEWORK',custodian:'Port Mercy Police',hook:'Attack the investigation itself instead of merely outrunning it.',ignore:'The taskforce joins more incidents into one Legion file.'},
  corporate_tower:{district:'financial',stake:'CORPORATE COMMAND',custodian:'Harrington Foundation',hook:'Executives, shell companies and research budgets meet on one floor.',ignore:'The board consolidates security and destroys vulnerable paper trails.'},
  government_archive:{district:'government',stake:'OFFICIAL TRUTH',custodian:'Civic Registry Office',hook:'Records decide who exists, who is wanted and what the city remembers.',ignore:'The archive digitises another cache and closes the analogue route.'},
  broadcast_station:{district:'midtown',stake:'PUBLIC NARRATIVE',custodian:'Port Mercy Broadcasting',hook:'The same transmitter can steal frequencies, spread panic or announce a reign.',ignore:'The city hears somebody else’s version of events.'},
  airport:{district:'harbour',stake:'RAPID MOBILITY',custodian:'Mercy Air Freight Authority',hook:'Government couriers and experimental hardware move before dawn.',ignore:'The most valuable cargo leaves the city.'},
  crown_anchor_casino:{district:'financial',stake:'UNDERWORLD DEBT',custodian:'Crown & Anchor Holdings',hook:'The cage contains cash; the marker ledger contains people.',ignore:'The house sells delinquent debts to a rival collector.'},
  municipal_power_station:{district:'riverside',stake:'CITY POWER',custodian:'Port Mercy Utilities',hook:'Take a component, install a back door or hold three districts at risk.',ignore:'Grid engineers isolate vulnerable controls.'},
  harbour_customs_house:{district:'harbour',stake:'BORDER AUTHORITY',custodian:'Customs Enforcement Office',hook:'Contraband is temporary. Rewritten manifests create a permanent route.',ignore:'Impounded goods are auctioned and the manifest trail is sealed.'},
  st_mercy_annex:{district:'university',stake:'METAHUMAN MEDICINE',custodian:'St Mercy Clinical Trust',hook:'Data, supplies and coerced expertise each build a different kind of organisation.',ignore:'The annex signs an exclusive protection contract.'},
  bellweather_auction:{district:'old_quarter',stake:'PRIVATE SECRETS',custodian:'Bellweather & Crown',hook:'Every bidder arrives with a fortune and something to conceal.',ignore:'The forbidden lots disappear into private collections.'},
  old_quarter_courthouse:{district:'old_quarter',stake:'EVIDENCE & JUDGMENT',custodian:'Port Mercy Crown Court',hook:'Destroy a case quietly or turn the courthouse into a challenge to a hero.',ignore:'A sealed hearing advances the prosecution.'},
  sentinel_foundation:{district:'financial',stake:'HERO PATRONAGE',custodian:'Sentinel Civic Foundation',hook:'Donor networks reveal who funds the Canvas—and who can be isolated.',ignore:'The Foundation distributes its records and hardens hero liaison routes.'},
};

const CITY_OPPORTUNITY_COPY = {
  profit:{why:'Money is moving before its owners can protect it.',gain:'Cash flow, criminal infrastructure and the Profit identity.',response:'Forensic accountants, private security and hungry rival fences.'},
  precision:{why:'A trusted route contains one exploitable assumption.',gain:'Intel, leverage and proof that the Legion can win unseen.',response:'Credential checks, detectives and more suspicious patrols.'},
  spectacle:{why:'The city is paying attention to exactly the wrong thing.',gain:'Notoriety, fear and a public criminal legend.',response:'A named hero is more likely to take personal ownership.'},
  innovation:{why:'Restricted knowledge is briefly outside its laboratory.',gain:'Research, unusual assets and a more technically capable Legion.',response:'Scientific countermeasures and specialist security.'},
  control:{why:'A person, record or institution can be made to answer to the Legion.',gain:'Influence, secrets and durable authority over future operations.',response:'Taskforces, political scrutiny and rescue attempts.'},
  force:{why:'Opposition is exposed enough to be displaced by direct action.',gain:'Fear, territory and a reputation for decisive power.',response:'Heavy guards, hero intervention and rival retaliation.'},
};
