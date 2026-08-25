// Story: The Silhouette — "The Code"

const STORY_SILHOUETTE = [
  {
    chapter: 1,
    title: 'No Introduction',
    trigger: { type:'operation_complete', count:1 },
    cards: [
      {
        type:'narrative',
        title:'Already Operating',
        text:'You were the best operative in a programme that officially does not exist. You have walked out of buildings that were locked from the inside. You have acquired intelligence from rooms with no doors. You have left situations with no trace of having been there.\n\nThe programme used you for seventeen years.\n\nThen they decided you were a liability.\n\nThey were right.',
        image:'oldquarter',
      },
      {
        type:'narrative',
        title:'The List',
        text:'Six names. Six people who signed the order.\n\nYou are going to take something from each of them. Not their lives. You are not what they made you, not entirely. But something they will not get back.\n\nAnd when you are finished, there will be nothing to connect it to anyone named anything.',
        image:'oldquarter',
      },
      {
        type:'choice',
        title:'How Do You Begin?',
        options:[
          { text:'Quietly. The first target will not know you were there until it is over.', flag:'ch1_approach', value:'silent', effect:{ notoriety:3,heat:0 } },
          { text:'Let them know someone is coming. Fear is a useful advance operation.', flag:'ch1_approach', value:'known', effect:{ notoriety:15,heat:5 } },
        ],
      },
    ],
    gazette:{ headline:'GOVERNMENT QUARTER SECURITY BREACH — NOTHING TAKEN, EVERYTHING COPIED', story:'Officials are baffled by a sophisticated intrusion into the Government Quarter records facility. No evidence of entry. No evidence of exit. "Several files were accessed," said an official. "We cannot determine how."' },
  },
  {
    chapter: 2,
    title: 'The Files',
    trigger: { type:'district_operations', district:'government', count:2 },
    cards: [
      {
        type:'narrative',
        title:'What You Found',
        text:'The Government Quarter files were exactly where you expected them. The access protocols were exactly as out-of-date as you estimated. The names on the internal memos are the names on your list.\n\nYou had hoped you were wrong. You were not.',
        image:'government',
      },
      {
        type:'narrative',
        title:'Director Calloway',
        text:'Third name on the list. Reginald Calloway, Deputy Director of Domestic Operations, now serving as senior advisor to the Home Office. He has a driver. He changes his route on Tuesdays.\n\nHe does not change it enough.',
        image:'government',
      },
      {
        type:'choice',
        title:'Calloway Is Within Reach. What Do You Want From Him?',
        options:[
          { text:'Information only. The names above him on the chain.', flag:'ch2_calloway', value:'intel', effect:{ notoriety:5,research:20 } },
          { text:'His files, his resignation, and evidence of what the programme did.', flag:'ch2_calloway', value:'expose', effect:{ notoriety:22,cash:0 } },
        ],
      },
    ],
    gazette:{ headline:'SENIOR HOME OFFICE ADVISOR RESIGNS AMID INVESTIGATION', story:'Reginald Calloway, formerly a senior figure in domestic intelligence, has resigned from his advisory role. A spokesperson cited "personal reasons." Sources suggest the resignation was not entirely voluntary.' },
  },
  {
    chapter: 3,
    title: 'The Shape in the Dark',
    trigger: { type:'hero_encounter', hero:'magistrate' },
    cards: [
      {
        type:'narrative',
        title:'The Iron Magistrate',
        text:'You have been careful. You have been invisible. And yet the Iron Magistrate has assembled a partial picture.\n\nNot your identity. Not your target. The shape of your methodology. The way you move between systems without leaving marks. The calibration of absence.\n\nThey are very good. Almost as good as you.',
        image:'government',
      },
      {
        type:'narrative',
        title:'The Source',
        text:'The Magistrate is not working from Goldenharbour police data. They have a separate file. A separate source.\n\nYou recognise the classification stamp. This is information from the programme.\n\nSomeone inside your old organisation knows you are back. And they have told the Magistrate something.',
        image:'government',
      },
      {
        type:'choice',
        title:'Someone From the Programme Is Feeding the Magistrate. How Do You React?',
        options:[
          { text:'Go dark. Change everything. You cannot be tracked if you cannot be modelled.', flag:'ch3_response', value:'dark', effect:{ heat:-25,notoriety:-5 } },
          { text:'Use it. Let them think they are watching while you identify the source.', flag:'ch3_response', value:'counter', effect:{ research:25,heat:5 } },
        ],
      },
    ],
    heroRelationshipEvent:{ hero:'magistrate', score:15, event:'case_opened', text:'The Iron Magistrate has a file. It is almost entirely blank. They find this more troubling than a full file would be.' },
    gazette:{ headline:'MAGISTRATE OPENS CLASSIFIED INVESTIGATION INTO "GHOST OPERATIVE"', story:'The Iron Magistrate has been granted exceptional resources to investigate what officials describe as "a highly sophisticated actor operating outside known criminal networks." The investigation file is reportedly unlike anything in their experience.' },
  },
  {
    chapter: 4,
    title: 'Elena',
    trigger: { type:'week', count:14 },
    cards: [
      {
        type:'narrative',
        title:'Three Names Down',
        text:'Three of the six have been addressed. Neutralised, not destroyed — you are not what they made you, not entirely. One is under investigation by an agency that does not know you pointed them at him. The machinery is moving.\n\nThe Magistrate\'s file on you has grown from two pages to eleven. Eleven pages, almost all of them question marks.',
        image:'oldquarter',
      },
      {
        type:'narrative',
        title:'A Message in the Dead Drop',
        text:'Handwritten. Four words.\n\n"We should have talked."\n\nSigned with a symbol you have not seen in five years. A drawing of a sparrow.\n\nElena Vasquez. Your partner in the programme. The colleague they told you was dead. Whom you believed was dead for four years.\n\nShe is not dead.',
        image:'oldquarter',
        heroRelationshipEvent:{ hero:'magistrate', score:10, event:'vasquez_appears', text:'The Magistrate\'s source appears to have been in contact with someone from Silhouette\'s past. The file grows.' },
      },
      {
        type:'choice',
        title:'Elena Is Alive. What Do You Do?',
        options:[
          { text:'Find her. Whatever she wants to say, you need to hear it.', flag:'ch4_elena', value:'find', effect:{ research:20,notoriety:5 } },
          { text:'Wait. She found you once. She will come to you when she is ready.', flag:'ch4_elena', value:'wait', effect:{ heat:-10 } },
        ],
      },
    ],
    gazette:{ headline:'HOME OFFICE SCANDAL DEEPENS — THIRD RESIGNATION THIS MONTH', story:'What began as isolated personnel changes has become a pattern. Three senior figures connected to what insiders describe as "a classified domestic programme" have resigned in as many weeks. No official explanation has been provided.' },
  },
  {
    chapter: 5,
    title: 'The Magistrate Moves',
    trigger: { type:'notoriety', threshold:50 },
    cards: [
      {
        type:'narrative',
        title:'She Has One Real Piece',
        text:'The Magistrate has one real piece of information. Not your name. Not your face. But a fingerprint — not biometric, methodological. A way you do something that no one else does the same way.\n\nIt is from the programme. Only someone inside the programme could have given it to her.\n\nYou know who it is.',
        image:'government',
      },
      {
        type:'narrative',
        title:'A Message to the Magistrate',
        text:'You leave something in her evidence file. Not incriminating — she would not use it if it were. A document. Heavily redacted, but the structure is visible: the programme existed. It did what you know it did.\n\nYou are not asking for help. You are showing her what the case is really about.',
        image:'government',
        heroRelationshipEvent:{ hero:'magistrate', score:30, event:'silhouette_shares', text:'The Silhouette gave the Magistrate something. Not an answer — a question. The file is now 47 pages.' },
      },
      {
        type:'choice',
        title:'You Have Shown the Magistrate Something Real. Why?',
        options:[
          { text:'Because the programme should be dismantled. Even if it costs you.', flag:'ch5_magistrate', value:'justice', effect:{ notoriety:-5,heat:-15 } },
          { text:'Because having her looking at them keeps her eyes off you.', flag:'ch5_magistrate', value:'tactical', effect:{ research:20,heat:-5 } },
        ],
      },
    ],
    gazette:{ headline:'MAGISTRATE INVESTIGATION EXPANDS TO CLASSIFIED GOVERNMENT PROGRAMME', story:'Sources confirm that the Iron Magistrate\'s investigation has expanded significantly, now encompassing what officials describe as "a sensitive historical matter." Downing Street has declined to comment.' },
  },
  {
    chapter: 6,
    title: 'Elena\'s Question',
    trigger: { type:'notoriety', threshold:63 },
    cards: [
      {
        type:'narrative',
        title:'She Finds You',
        text:'Of course she does. She was trained by the same people.\n\nShe sits across from you and for a long time neither of you speaks. She looks the same. She looks completely different. You imagine you look the same to her.\n\n"Did you know I was alive?" she asks.\n\n"No," you say. This is the most honest thing you have said to anyone in four years.',
        image:'oldquarter',
      },
      {
        type:'narrative',
        title:'What Elena Wants',
        text:'"The last two names," she says. "Sir Geoffrey Marsh and the Director. I want them too." She pauses. "I have been working on this for three years. From the outside. I have most of what we need to end this properly — in court, not in the dark."\n\nShe looks at you. "But I need you to stop what you\'re doing long enough for me to explain the rest of the plan."',
        image:'oldquarter',
      },
      {
        type:'choice',
        title:'Elena Has Been Working This for Three Years Her Own Way. What Do You Do?',
        options:[
          { text:'Listen to her plan. All of it.', flag:'ch6_elena', value:'listen', effect:{ heat:-10 }, loyaltyEffect:{ all:+8 } },
          { text:'Tell her what you\'ve already done. Let her adjust to your progress, not the other way around.', flag:'ch6_elena', value:'confront', effect:{ notoriety:10 } },
        ],
      },
    ],
    gazette:{ headline:'INTELLIGENCE COMMUNITY IN TURMOIL AS FOURTH OFFICIAL STEPS DOWN', story:'A fourth senior figure connected to what journalists are now calling "the programme" has resigned. No charges have been filed. Sources describe an atmosphere of "institutional panic" in certain corridors of Whitehall.' },
  },
  {
    chapter: 7,
    title: 'The Magistrate\'s Move',
    trigger: { type:'notoriety', threshold:76 },
    cards: [
      {
        type:'narrative',
        title:'She Knows',
        text:'The Magistrate knows your real name.\n\nNot from the programme files. From Elena — though not betrayal, you think. The Magistrate found something Elena left deliberately. A breadcrumb.\n\nYou are not certain whether to be angry or impressed.',
        image:'government',
        heroRelationshipEvent:{ hero:'magistrate', score:25, event:'identity_known', text:'The Iron Magistrate knows who the Silhouette is. She has not acted on this. The file is 94 pages. Almost none of it is question marks anymore.' },
      },
      {
        type:'narrative',
        title:'An Unusual Development',
        text:'The Magistrate sends you a message. Not through law enforcement channels.\n\nThrough the dead drop network. The one only programme operatives know.\n\n"I know what they did. I know what you\'re doing. I want to discuss terms."',
        image:'government',
      },
      {
        type:'choice',
        title:'The Magistrate Wants to Discuss Terms. Do You Meet Her?',
        options:[
          { text:'Yes. This conversation has been coming since chapter 3.', flag:'ch7_magistrate', value:'meet', effect:{ heat:-20 }, heroRelationshipEffect:{ hero:'magistrate', score:35 } },
          { text:'No. You have two names left and you do not need permission.', flag:'ch7_magistrate', value:'refuse', effect:{ notoriety:15 } },
        ],
      },
    ],
    gazette:{ headline:'GOLDENHARBOUR\'S GHOST — AN INVESTIGATION', story:'A six-part investigative series begins today. We know very little. What we know: someone has been systematically dismantling a covert government network from the inside. The identity of who is doing this remains unknown. For now.' },
  },
  {
    chapter: 8,
    title: 'The Last Name',
    trigger: { type:'notoriety', threshold:87 },
    isWinCondition: true,
    cards: [
      {
        type:'narrative',
        title:'Sir Geoffrey Marsh',
        text:'Parliamentary Under-Secretary. Knighted for services to national security. Personally signed the order.\n\nHe will be attending the Goldenharbour Security Summit next week. The venue has exactly the vulnerabilities you would have flagged if they had asked you. They did not ask you.',
        image:'government',
      },
      {
        type:'narrative',
        title:'Elena, The Magistrate, and You',
        text:'Three people who know the full truth, standing at different points of the same triangle.\n\nElena\'s plan would put Marsh in court. The Magistrate\'s version would make it institutional — a full public reckoning. Your version was always simpler: disappear from his life the same way he tried to disappear you from yours.\n\nThere is enough evidence for any of the three. The question is what you want this to mean.',
        image:'government',
        conditional:{ flag:'ch7_magistrate', value:'meet', alternate:'You and Elena. Two options. The third is still available if you want it.' },
      },
      {
        type:'choice',
        title:'The Last Operation. What Is the Goal?',
        options:[
          { text:'Elena\'s way. Expose him. Let the courts finish it. Leave evidence — of him, not of you.', flag:'ch8_ending', value:'courts', effect:{ notoriety:20,cash:0,heat:-25 } },
          { text:'The Magistrate\'s way. A full public reckoning. Your name will come out too.', flag:'ch8_ending', value:'public', effect:{ notoriety:35,cash:0,heat:0 }, conditional:{ flag:'ch7_magistrate', value:'meet' } },
          { text:'Your way. No evidence. No trace. No doubt about what happened to him.', flag:'ch8_ending', value:'silence', effect:{ notoriety:45,cash:10000,heat:10 } },
        ],
      },
    ],
    gazette:{ headline:'SECURITY SUMMIT INCIDENT: MULTIPLE SENIOR OFFICIALS IMPLICATED', story:'What began as a security conference became something else entirely. The full account is being assembled. What is certain: Sir Geoffrey Marsh will not be returning to his position. The identity of whoever is responsible remains, for now, unknown.' },
  },
];
