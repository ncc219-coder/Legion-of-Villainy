// Story: Pulsewave — "Everything Louder Than Everything Else"

const STORY_PULSEWAVE = [
  {
    chapter: 1,
    title: 'Turn It Up',
    trigger: { type:'operation_complete', count:1 },
    cards: [
      {
        type:'narrative',
        title:'The Sound and the City',
        text:'You were the best sound engineer in Goldenharbour. You understood frequencies the way other people understand weather — instinctively, totally, in your whole body. Then the accident. The resonance chamber. And now you understand them differently.\n\nNow you are the frequency.',
        image:'midtown',
      },
      {
        type:'narrative',
        title:'What Was Taken',
        text:'You do not say his name yet. You have not said it out loud since the inquest.\n\nBut the city knows what Harmon Records did. The city knows what their lawyers did. The city chose not to care.\n\nThe city is about to start caring.',
        image:'midtown',
      },
      {
        type:'choice',
        title:'What Is Your First Statement to Goldenharbour?',
        options:[
          { text:'A targeted strike on Harmon Records. Precise, symbolic, loud.', flag:'ch1_intent', value:'targeted', effect:{ notoriety:20,heat:15 } },
          { text:'A demonstration of raw power. Let them know the scale of what is coming.', flag:'ch1_intent', value:'overwhelming', effect:{ notoriety:35,heat:25 } },
        ],
      },
    ],
    gazette:{ headline:'MYSTERIOUS SONIC EVENT DISRUPTS MIDTOWN', story:'Multiple witnesses report a powerful auditory phenomenon in Midtown yesterday. Windows shattered on a 200m stretch of Harbour Road. Structural engineers have been called in. No explanation has been offered.' },
  },
  {
    chapter: 2,
    title: 'The Reverb',
    trigger: { type:'district_operations', district:'midtown', count:2 },
    cards: [
      {
        type:'narrative',
        title:'The City Is Listening',
        text:'The city is talking about you. Not in the nervous, hoping-it-goes-away tone they use for most criminal activity — genuinely talking. Arguments on the street. Letters to papers. Someone started a fan account called @pulsewavewatch.\n\nYou are, somehow, a phenomenon. Good. That was the point.',
        image:'midtown',
      },
      {
        type:'narrative',
        title:'Marcus Webb',
        text:'DJ Tremor. Former collaborator, the only person who believed your sound theories before the accident, currently running a club night in Riverside.\n\nHe leaves a message at a dead drop you thought you had closed. "I know it\'s you. I always know your frequencies. We should talk. I\'m not scared of you. I have been sad about you, which is different."\n\nYou hold the note for a while.',
        image:'riverside',
      },
      {
        type:'choice',
        title:'Marcus Is Reaching Out. Do You Meet Him?',
        options:[
          { text:'Meet him. You miss the conversation. He misses you.', flag:'ch2_marcus', value:'meet', effect:{ notoriety:5,cash:3000 } },
          { text:'Ignore it. Personal connections are a weakness you cannot afford.', flag:'ch2_marcus', value:'ignore', effect:{ heat:-10 } },
        ],
      },
    ],
    gazette:{ headline:'HARMON RECORDS BOARD CALLS EMERGENCY SECURITY MEETING', story:'Sources inside Harmon Records confirm the company has hired additional private security following what executives describe as "targeted disruptions" to their operations. No connection to recent sonic incidents has been officially confirmed.' },
  },
  {
    chapter: 3,
    title: 'On Your Frequency',
    trigger: { type:'hero_encounter', hero:'blur' },
    cards: [
      {
        type:'narrative',
        title:'Blur',
        text:'Fast. Annoyingly fast. The sonic burst that would stop anyone else in the district barely slowed them down — their nervous system processes speed differently. You file this away.\n\nEvery hero has a resonant frequency. You just need to find Blur\'s.\n\nAfterwards, in the silence, you find yourself thinking: they knew what the sound meant. They knew it wasn\'t random.',
        image:'harbour',
      },
      {
        type:'narrative',
        title:'Something Familiar',
        text:'Blur circles back when the rest of your crew has gone. Just the two of them and the empty dock.\n\n"I know about Lena," they say. Just that. Your sister\'s name.\n\nYou say nothing. The water is very loud when you are listening for sound.',
        image:'harbour',
        heroRelationshipEvent:{ hero:'blur', score:20, event:'knows_the_truth', text:'Blur knows why Pulsewave is doing this. The name was Lena. They said it once and Pulsewave said nothing.' },
      },
      {
        type:'choice',
        title:'Blur Knows the Real Reason. Your Response?',
        options:[
          { text:'Find Blur\'s frequency. This cannot be allowed to continue.', flag:'ch3_blur', value:'pursue', effect:{ research:20,heat:10 } },
          { text:'Let them go. They know. That does not mean they get to stop you.', flag:'ch3_blur', value:'let_go', effect:{ notoriety:10 } },
        ],
      },
    ],
    gazette:{ headline:'BLUR IN HARBOUR DISTRICT CONFRONTATION — INCIDENT ENDS WITHOUT ARREST', story:'The hero known as Blur was involved in an incident at the Harbour and Port District late Tuesday. No arrests were made. The hero declined to provide a statement, describing the situation only as "complicated."' },
  },
  {
    chapter: 4,
    title: 'What Marcus Found',
    trigger: { type:'week', count:14 },
    cards: [
      {
        type:'narrative',
        title:'The Recording',
        text:'Marcus found it. You do not know how. A recording — a demo, three years old, from before the accident. Your voice. His name in the liner notes.',
        image:'broadcast',
        conditional:{ flag:'ch2_marcus', value:'meet', alternate:'He found it without your help. He has been looking for three years.' },
      },
      {
        type:'narrative',
        title:'Lena',
        text:'The recording plays.\n\nIt is four minutes and seventeen seconds. It is the best thing you have ever made.\n\nLena is in the recording — you can hear her laughing in the background during the bridge, a sound you had forgotten, a sound that should not exist in a world where she does not.\n\nHarmon Records buried this. They said it wasn\'t commercial. They said it wasn\'t viable. They said a lot of things that covered the fact that they had stolen the underlying technology and did not need her anymore.',
        image:'broadcast',
      },
      {
        type:'choice',
        title:'The Recording Exists. What Do You Do With It?',
        options:[
          { text:'Release it. Let the city hear what Harmon Records buried.', flag:'ch4_recording', value:'release', effect:{ notoriety:30,cash:0,heat:-10 } },
          { text:'Keep it. Some things are not for the city. This is yours.', flag:'ch4_recording', value:'keep', effect:{ notoriety:5 } },
        ],
      },
    ],
    gazette:{ headline:'MYSTERIOUS RECORDING SURFACES ONLINE — LINKED TO PULSEWAVE?', story:'An anonymous upload of what appears to be an unreleased recording has gone viral, with commentators noting thematic connections to the ongoing Pulsewave situation. Harmon Records has issued a cease-and-desist but the file continues to spread.',
      conditional:{ flag:'ch4_recording', value:'release', alternate:{ headline:'PULSEWAVE — A THEORY ABOUT THE MOTIVE', story:'A music journalist has published a lengthy investigation suggesting the Pulsewave situation may be connected to a three-year-old corporate dispute involving the estate of a musician named Lena Vance. Harmon Records has not commented.' } } },
  },
  {
    chapter: 5,
    title: 'The City Takes Sides',
    trigger: { type:'notoriety', threshold:52 },
    cards: [
      {
        type:'narrative',
        title:'Public Opinion Shifts',
        text:'Three months ago they were afraid of you. Now it is more complicated.\n\nThe Harmon Records building has been covered in graffiti. Support groups have formed. A protest outside the label\'s offices featured people playing your sonic signature on homemade instruments.\n\nThe city has decided you are doing something they cannot quite condemn. You are not sure whether this helps or not.',
        image:'broadcast',
      },
      {
        type:'choice',
        title:'The Public Is Sympathetic. Do You Use This?',
        options:[
          { text:'Yes. Their support is a resource. Use it.', flag:'ch5_public', value:'use', effect:{ notoriety:20,heat:-10 } },
          { text:'No. This was never for the public. Keep them out of it.', flag:'ch5_public', value:'private', effect:{ notoriety:5 } },
        ],
      },
    ],
    gazette:{ headline:'GOLDENHARBOUR DIVIDES OVER PULSEWAVE: VILLAIN OR VICTIM?', story:'A new poll shows the city is split on its feelings about the ongoing Pulsewave situation. 48% say "threat." 39% say "complicated." 13% say they have been listening to the unreleased recording on repeat.' },
  },
  {
    chapter: 6,
    title: 'Blur\'s Offer',
    trigger: { type:'notoriety', threshold:64 },
    cards: [
      {
        type:'narrative',
        title:'A Different Kind of Deal',
        text:'Blur finds you at the acoustic lab. They have gotten better at this.\n\n"Harmon Records," they say. "I\'ve been looking into it. What they did to the technology. What they did to Lena\'s work. Legally it\'s complicated but it\'s not nothing. There are people in the justice system who would look at it if someone handed them the right evidence."\n\nThey pause.\n\n"Stop. Give me ninety days and the evidence you have. Do it the right way."',
        image:'university',
        heroRelationshipEvent:{ hero:'blur', score:30, event:'the_offer', text:'Blur offered Pulsewave a way out. The right way. They are still waiting for an answer.' },
      },
      {
        type:'choice',
        title:'Blur Is Offering Justice Through the System. Do You Take It?',
        options:[
          { text:'Consider it. Ninety days. If it doesn\'t work, the concert happens anyway.', flag:'ch6_blur', value:'consider', effect:{ heat:-15 }, heroRelationshipEffect:{ hero:'blur', score:25 } },
          { text:'No. The system is what Harmon Records hid behind. It will not be what ends them.', flag:'ch6_blur', value:'refuse', effect:{ notoriety:15,heat:10 } },
        ],
      },
    ],
    gazette:{ headline:'BLUR REPORTED IN EXTENDED MEETING WITH PULSEWAVE', story:'Multiple sources confirm that the hero Blur and the villain Pulsewave have been in contact, possibly multiple times. The nature of these conversations is unknown. Officials describe it as "a highly unusual situation."' },
  },
  {
    chapter: 7,
    title: 'Maximum Volume Approaches',
    trigger: { type:'notoriety', threshold:77 },
    cards: [
      {
        type:'narrative',
        title:'The Arena Is Ready',
        text:'The Goldenharbour Arena. You have been running sonic charges through the structural supports for three weeks. The entire venue is now a speaker cabinet the size of a city block.\n\nThe scheduled performer has been persuaded to cancel.\n\nMarcus is handling the technical setup. He has not asked any more questions. He understood, when you explained it, that this was always where it was going.',
        image:'broadcast',
        conditional:{ flag:'ch2_marcus', value:'ignore', alternate:'You built everything yourself. It took longer. The result is technically cleaner. You do not know if that is better or worse.' },
      },
      {
        type:'choice',
        title:'One Week Until the Concert. Is There Anything You Want to Resolve First?',
        options:[
          { text:'Reach out to Blur. One last conversation.', flag:'ch7_before', value:'blur', effect:{ notoriety:5 }, heroRelationshipEffect:{ hero:'blur', score:15 } },
          { text:'Reach out to Marcus. Make sure he knows what he means to you.', flag:'ch7_before', value:'marcus', effect:{ notoriety:5 } },
          { text:'Nothing. The work speaks for itself.', flag:'ch7_before', value:'nothing', effect:{ notoriety:10 } },
        ],
      },
    ],
    gazette:{ headline:'GOLDENHARBOUR ARENA EVACUATED AMID SAFETY CONCERNS', story:'City officials have evacuated the Goldenharbour Arena following reports of unusual structural readings. Engineers cannot explain the source. The venue has been closed pending investigation.' },
  },
  {
    chapter: 8,
    title: 'Maximum Volume',
    trigger: { type:'notoriety', threshold:88 },
    isWinCondition: true,
    cards: [
      {
        type:'narrative',
        title:'The Concert',
        text:'Forty thousand seats.\n\nAt the right frequency, directed at the right targets, you can shatter the glass in the Financial District from here. You can disrupt communications across the city. You can make yourself heard — truly heard — by every person in Goldenharbour simultaneously.\n\nThe question is what you want to say.',
        image:'midtown',
      },
      {
        type:'narrative',
        title:'Lena',
        text:'The recording is queued. Four minutes and seventeen seconds. Her laugh in the bridge.\n\nYou could play it to forty thousand people. You could play it to the whole city. You could make Harmon Records hear, in full surround sound, what they tried to make disappear.\n\nOr you could do something else entirely.',
        image:'midtown',
      },
      {
        type:'choice',
        title:'The City Is Listening. What Do You Play?',
        options:[
          { text:'The recording. Let them hear what was buried. Let the city decide.', flag:'ch8_ending', value:'recording', effect:{ notoriety:35,cash:0,heat:-15 } },
          { text:'The evidence. Broadcast Harmon Records\' internal files. Everything.', flag:'ch8_ending', value:'evidence', effect:{ notoriety:45,cash:0,heat:0 } },
          { text:'Something new. What she would have made next. Your version.', flag:'ch8_ending', value:'new', effect:{ notoriety:55,cash:20000,heat:10 } },
        ],
      },
    ],
    gazette:{ headline:'THE CONCERT NO ONE WILL FORGET', story:'Last night, Goldenharbour heard something. Depending on who you ask, it was a crime, a tribute, a revelation, or all three. Pulsewave has not been seen since. The sound is still ringing.' },
  },
];
