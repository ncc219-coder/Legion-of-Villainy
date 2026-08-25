// Story: Dr. Permafrost — "The Coldest Equation"

const STORY_PERMAFROST = [
  {
    chapter: 1,
    title: 'The Cold Returns',
    trigger: { type:'operation_complete', count:1 },
    cards: [
      {
        type:'narrative',
        title:'Goldenharbour Feels the Chill',
        text:'Five years. Five years since the Harrington Corporation buried your research, discredited your work, and left you with nothing but a grudge and a very specific power set. The city thought it had seen the last of Dr. Permafrost.\n\nThe city was wrong.',
        image:'financial',
      },
      {
        type:'narrative',
        title:'The Research Journal — Entry 1',
        text:'"Week one of the Goldenharbour operation. Baseline data collection is underway. The city\'s systems are precisely as vulnerable as modelled. The corruption coefficient remains high. My hypothesis: that a sufficiently ordered system achieves stability that benefits all within it. The methodology is unconventional. The results will not be."',
        image:'financial',
      },
      {
        type:'choice',
        title:'How Do You Announce Your Return?',
        options:[
          { text:'Silence. Let them wonder.', flag:'ch1_approach', value:'silent', effect:{ notoriety:5,heat:0 } },
          { text:'Leave a calling card they cannot ignore.', flag:'ch1_approach', value:'loud', effect:{ notoriety:20,heat:15 } },
        ],
      },
    ],
    gazette:{ headline:'FINANCIAL DISTRICT REPORTS UNUSUAL COLD SNAP', story:'Meteorologists are puzzled by a localised temperature drop in the Financial District last Tuesday. Several windows on Harrington Tower reported frost damage. Officials call it a weather anomaly.' },
  },
  {
    chapter: 2,
    title: 'Freezing the Assets',
    trigger: { type:'district_operations', district:'financial', count:3 },
    cards: [
      {
        type:'narrative',
        title:'The Harrington Connection',
        text:'Your intelligence confirms it. First City Bank holds the primary accounts for Harrington Corporation. Three of your operations have moved through their systems. They are starting to notice.\n\nGood.',
        image:'financial',
      },
      {
        type:'narrative',
        title:'Marcus Harrington Speaks',
        text:'The press conference is exactly what you expected. Harrington stands at a podium in an expensive suit and speaks about "criminal elements disrupting the business community." He does not mention you by name.\n\nHe will.',
        image:'financial',
        conditional:{ flag:'ch1_approach', value:'loud', alternate:'Harrington says nothing publicly. He is, according to your intelligence, quietly furious. You can work with furious.' },
      },
      {
        type:'choice',
        title:'Harrington Knows Someone Is Coming. Your Next Move?',
        options:[
          { text:'Accelerate. Hit him before he can prepare.', flag:'ch2_pace', value:'fast', effect:{ notoriety:15,cash:8000,heat:20 } },
          { text:'Let him prepare. Watching him panic is data.', flag:'ch2_pace', value:'methodical', effect:{ notoriety:5,research:20 } },
        ],
      },
    ],
    gazette:{ headline:'HARRINGTON CORP CEO WARNS OF "CRIMINAL DISRUPTION"', story:'Marcus Harrington addressed shareholders today, citing unusual activity affecting company accounts. "We are working closely with law enforcement," he said. No arrests have been made.' },
  },
  {
    chapter: 3,
    title: 'The Sentinel Takes the Case',
    trigger: { type:'hero_encounter', hero:'sentinel' },
    cards: [
      {
        type:'narrative',
        title:'An Unexpected Variable',
        text:'He found the pattern faster than projected. The Sentinel has connected four operations to a single source. His methodology is sound — he is working backwards from effect to cause, the same way you work forwards from hypothesis to proof.\n\nHe does not have your name yet. He has your signature. That is almost more interesting.',
        image:'government',
      },
      {
        type:'narrative',
        title:'Research Journal — Entry 12',
        text:'"A significant variable has entered the system. The Sentinel — methodical, relentless, and operating with an unusually coherent analytical framework for a law enforcement officer. I find myself genuinely curious whether he will reach the correct conclusion before I have finished. I have given him a 34% probability. I may be underestimating him."',
        image:'government',
      },
      {
        type:'choice',
        title:'The Sentinel Is Building His Case. How Do You Respond?',
        options:[
          { text:'Go quiet. Let him lose the trail.', flag:'ch3_sentinel', value:'evade', effect:{ heat:-20,notoriety:-5 } },
          { text:'Let him find you. On your terms.', flag:'ch3_sentinel', value:'confront', effect:{ heat:10,notoriety:15 } },
        ],
      },
    ],
    heroRelationshipEvent:{ hero:'sentinel', score:10, event:'case_opened', text:'The Sentinel has opened a formal case file on Dr. Permafrost. Classification: Priority Threat.' },
    gazette:{ headline:'SENTINEL JOINS HARRINGTON INVESTIGATION', story:'Goldenharbour\'s foremost investigator has been retained by the city council to assist with a series of financial crimes believed to be connected. "We will find the source," he stated.' },
  },
  {
    chapter: 4,
    title: 'The Ethical Review',
    trigger: { type:'week', count:14 },
    cards: [
      {
        type:'narrative',
        title:'An Unwanted Variable',
        text:'The Old Town operation had a complication. A security guard — not a target, not relevant to the equation — was caught in the cold field. He was hospitalised. He will recover. The data indicates this was statistically inevitable given the operational parameters.\n\nKnuckledust has been unusually quiet since then.',
        image:'oldquarter',
        henchmanConditional:{ id:'knuckledust', present:'Knuckledust is standing in the doorway. He has not spoken. He is waiting for you to address it.', absent:'The team knows. The silence in the lair has a particular quality to it.' },
      },
      {
        type:'choice',
        title:'The Guard Was Not Part of the Plan. How Do You Address This?',
        options:[
          { text:'Acknowledge it. The equation must account for all variables, including human cost.', flag:'ch4_ethics', value:'acknowledge', effect:{ notoriety:-5 }, loyaltyEffect:{ all:+8 } },
          { text:'It was within acceptable parameters. Do not let sentiment compromise the work.', flag:'ch4_ethics', value:'dismiss', effect:{ research:15 }, loyaltyEffect:{ knuckledust:-15 } },
        ],
      },
      {
        type:'narrative',
        title:'Research Journal — Entry 21',
        text:'"The team dynamic has shifted. I find myself recording this and noting that I am uncertain how to classify the shift. Unease, perhaps. The work continues."',
        image:'oldquarter',
        conditional:{ flag:'ch4_ethics', value:'acknowledge', alternate:'"The work continues. Sentiment is a variable that cannot be permitted to affect the outcome. I have noted this and moved on."' },
      },
    ],
    gazette:{ headline:'SECURITY GUARD HOSPITALISED IN OLD TOWN INCIDENT', story:'James Whitfield, 34, remains in stable condition following what witnesses describe as "an extreme cold event" during an apparent break-in. Police are investigating.' },
  },
  {
    chapter: 5,
    title: 'Peer Recognition',
    trigger: { type:'notoriety', threshold:50 },
    cards: [
      {
        type:'narrative',
        title:'A Letter',
        text:'The envelope has no return address. The paper is high quality. The handwriting is precise.\n\n"Dr. Voss. I believe that is still your preferred name. I have followed your work from a distance for some time. The methodology is recognisable to anyone who read your 2019 paper on thermal boundary dynamics. I believe we should speak. I am not with Harrington. I am not with the authorities. I am interested in the same questions you are, through different means."\n\nIt is signed: Dr. Helene Park.',
        image:'university',
      },
      {
        type:'choice',
        title:'A Peer Has Made Contact. What Do You Do?',
        options:[
          { text:'Meet her. The possibility of genuine scientific dialogue is not nothing.', flag:'ch5_park', value:'meet', effect:{ research:30,notoriety:5 } },
          { text:'Ignore it. The probability of a trap is too high.', flag:'ch5_park', value:'ignore', effect:{ research:0,heat:-10 } },
        ],
      },
    ],
    gazette:{ headline:'DR. PERMAFROST — PROFILE OF A METHODICAL MENACE', story:'As the investigation intensifies, criminologists are noting the unusual precision of recent operations. "This isn\'t opportunistic crime," says one analyst. "Someone is testing something."' },
  },
  {
    chapter: 6,
    title: 'The Sentinel Closes In',
    trigger: { type:'notoriety', threshold:65 },
    cards: [
      {
        type:'narrative',
        title:'He Has Your Name',
        text:'The Sentinel\'s investigation file now contains your real name. Dr. Emil Voss. Former head of cryogenic research at Goldenharbour University. Dismissed 2019 following a dispute with the Harrington Foundation\'s research endowment. Listed as missing, presumed deceased, 2020.\n\nHe knows you are not deceased.',
        image:'government',
      },
      {
        type:'narrative',
        title:'A Message',
        text:'It arrives through a police frequency your equipment monitors. Not encrypted. Deliberate.\n\n"Dr. Voss. You\'re better than this. You made a mistake on the harbour operation — the thermal signature was inconsistent with the approach. You\'re rushing. Whatever Harrington did to you, this isn\'t the answer. Let\'s talk."\n\nThe Sentinel is trying to reach you. He is also telling you he knows your methodology well enough to identify your errors.',
        image:'government',
        conditional:{ flag:'ch3_sentinel', value:'confront', alternate:'He sends it directly to a frequency only your lair equipment can receive. He has been inside your broadcast range and you did not detect it. This is concerning.' },
      },
      {
        type:'choice',
        title:'The Sentinel Wants to Talk. Your Response?',
        options:[
          { text:'Send a reply. This conversation has scientific value.', flag:'ch6_sentinel', value:'engage', effect:{ notoriety:10,heat:5 }, heroRelationshipEffect:{ hero:'sentinel', score:20 } },
          { text:'Correct the error in your methodology. That is the only relevant response.', flag:'ch6_sentinel', value:'ignore', effect:{ research:20 } },
        ],
      },
    ],
    heroRelationshipEvent:{ hero:'sentinel', score:20, event:'knows_identity', text:'The Sentinel has identified Dr. Permafrost as Emil Voss. The case is no longer theoretical.' },
    gazette:{ headline:'CITY PUTS £500K BOUNTY ON DR. PERMAFROST', story:'In an emergency session, the city council approved a significant reward for information leading to the capture of the villain known as Dr. Permafrost, believed responsible for over thirty incidents.' },
  },
  {
    chapter: 7,
    title: 'The Dark Variable',
    trigger: { type:'notoriety', threshold:75 },
    cards: [
      {
        type:'narrative',
        title:'What Dr. Park Found',
        text:'Dr. Helene Park\'s research — whether or not you met her — has been published. Quietly. In a journal with a small circulation. The title: "On the Thermal Signatures of Directed Cryogenic Events in Urban Environments."\n\nShe has mapped your methodology completely. Not to expose you. To understand you.\n\nShe ends the paper: "The author of these events is, I believe, making a scientific argument. I am not certain the city is in a position to hear it."',
        image:'university',
        conditional:{ flag:'ch5_park', value:'meet', alternate:'The paper is more detailed than it should be. She observed more than you permitted. You find yourself respecting this.' },
      },
      {
        type:'narrative',
        title:'Research Journal — Entry 43',
        text:'"Harrington\'s company is destabilised. Three board members have resigned. The share price is at a seven-year low. The equation is approaching its conclusion.\n\nI find myself reviewing Entry 21 more frequently than is useful. The guard\'s name was James Whitfield. He is working again. I know this because I checked."',
        image:'financial',
        conditional:{ flag:'ch4_ethics', value:'acknowledge', alternate:'"The work is nearly complete. The data is clean. The methodology has been sound throughout. I do not review Entry 21."' },
      },
      {
        type:'choice',
        title:'You Are Close to the End. What Does That Mean to You?',
        options:[
          { text:'The proof will be complete. That is enough.', flag:'ch7_purpose', value:'proof', effect:{ notoriety:10,research:20 } },
          { text:'Harrington specifically. The rest was context.', flag:'ch7_purpose', value:'vengeance', effect:{ notoriety:20,cash:15000 } },
        ],
      },
    ],
    gazette:{ headline:'HARRINGTON CORP IN CRISIS: THREE BOARD RESIGNATIONS', story:'Sources close to Harrington Corporation confirm that three senior board members have stepped down amid what insiders describe as "an atmosphere of institutional panic." The company declined to comment.' },
  },
  {
    chapter: 8,
    title: 'Absolute Zero',
    trigger: { type:'notoriety', threshold:88 },
    isWinCondition: true,
    cards: [
      {
        type:'narrative',
        title:'The Annual Board Meeting',
        text:'Harrington\'s annual board meeting. Every senior figure in one building. The building\'s HVAC system has been compromised for three weeks — it is, at this point, a precision instrument calibrated to your specifications.\n\nThe presentation begins at nine. You will make your point at nine fifteen.\n\nThe Sentinel is somewhere in the building. You know this. He may know you know.',
        image:'financial',
      },
      {
        type:'narrative',
        title:'Research Journal — Final Entry',
        text:'"The hypothesis: that a sufficiently ordered system achieves stability that benefits all within it.\n\nThe methodology: unconventional.\n\nThe result: pending.\n\nI have been thinking about James Whitfield."',
        image:'financial',
        conditional:{ flag:'ch4_ethics', value:'acknowledge', alternate:'"The hypothesis. The methodology. The result. I do not think about James Whitfield."' },
      },
      {
        type:'choice',
        title:'The Proof Is Within Reach. What Is the Conclusion?',
        options:[
          { text:'Destroy the company. Let the proof stand on its own. Leave nothing of Harrington.', flag:'ch8_ending', value:'destroy', effect:{ notoriety:50,cash:-10000 } },
          { text:'Take control. Become the company. Order through ownership.', flag:'ch8_ending', value:'control', effect:{ notoriety:30,cash:50000 } },
          { text:'Expose them. Give the proof to Dr. Park. Let the world see what Harrington buried.', flag:'ch8_ending', value:'expose', effect:{ notoriety:20,research:50,heat:-30 } },
        ],
      },
    ],
    gazette:{ headline:'DR. PERMAFROST STRIKES HARRINGTON ANNUAL MEETING', story:'In what witnesses describe as a terrifying and precise attack, the villain known as Dr. Permafrost disrupted the Harrington Corporation\'s annual general meeting. The full extent of the damage is still being assessed.' },
  },
];
