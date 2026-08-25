// Story: The Gizmatic — "Superior Engineering"

const STORY_GIZMATIC = [
  {
    chapter: 1,
    title: 'The Proof of Concept',
    trigger: { type:'operation_complete', count:1 },
    cards: [
      {
        type:'narrative',
        title:'A Hypothesis',
        text:'The question was never whether you could do it. The question was whether it was worth your time. You ran the model seventeen times. The confidence interval on "yes, clearly worth it" came back at 94.3%.\n\nYou rounded up.',
        image:'university',
      },
      {
        type:'narrative',
        title:'The Probability Drive — Initial Readings',
        text:'The device calibrated correctly on the first attempt. This is satisfying but not surprising. The satisfying part is that everyone who told you it was theoretically impossible is now, technically, wrong.\n\nYou will not be contacting them to discuss this.',
        image:'university',
      },
      {
        type:'choice',
        title:'How Do You Begin the Operation?',
        options:[
          { text:'Run a small test. Validate the model with real data before committing.', flag:'ch1_method', value:'careful', effect:{ notoriety:5,research:15 } },
          { text:'Go straight to the significant target. Validation is for people who are uncertain.', flag:'ch1_method', value:'direct', effect:{ notoriety:18,cash:8000 } },
        ],
      },
    ],
    gazette:{ headline:'UNIVERSITY RESEARCH LAB BREAK-IN: NOTHING APPEARS MISSING', story:'Goldenharbour University reported an intrusion to the physics faculty last Thursday. Campus security is baffled — no equipment was taken, but several devices were "improved" in ways the faculty cannot fully explain.' },
  },
  {
    chapter: 2,
    title: 'The Professor Problem',
    trigger: { type:'district_operations', district:'university', count:2 },
    cards: [
      {
        type:'narrative',
        title:'Professor Alara Chen',
        text:'The research you recovered contains three significant findings. First: Professor Alara Chen has been conducting classified government research in laboratory seven. Second: that research involves applied resonance technology. Third: the university\'s security system has not been updated since 2019.\n\nYou read her published papers. They are quite good. Not as good as yours. But notably good for someone working with institutional funding and standard equipment.',
        image:'university',
      },
      {
        type:'narrative',
        title:'An Interesting Variable',
        text:'You find yourself reading her papers twice. The second time you are annotating them. You have fourteen comments. Three of them are corrections. Eleven are extensions of her work that she has not yet considered.\n\nThis is, you note, the first time you have read another person\'s research with genuine interest in some years.',
        image:'university',
      },
      {
        type:'choice',
        title:'Professor Chen Represents a Variable. How Do You Handle Her?',
        options:[
          { text:'Recruit her. The data clearly suggests she would be an asset.', flag:'ch2_chen', value:'recruit', effect:{ research:30,notoriety:0 } },
          { text:'Acquire her research and leave her out of it.', flag:'ch2_chen', value:'extract', effect:{ research:15,cash:0 } },
          { text:'Leave her a message with your eleven extensions. Anonymously.', flag:'ch2_chen', value:'contact', effect:{ research:20,notoriety:5 } },
        ],
      },
    ],
    gazette:{ headline:'SECOND BREAK-IN AT GOLDENHARBOUR UNIVERSITY', story:'Researchers arriving Monday morning found their laboratory in disarray, though again no equipment was taken. One professor described finding detailed handwritten notes on her whiteboard — corrections to her current work. "Whoever did this," she said, "is extremely good."' },
  },
  {
    chapter: 3,
    title: 'The Sentinel\'s Case File',
    trigger: { type:'hero_encounter', hero:'sentinel' },
    cards: [
      {
        type:'narrative',
        title:'Unwanted Attention',
        text:'The Sentinel\'s approach is methodical. He is working backwards from effect to cause, which is the correct scientific method, and he has so far reached three accurate conclusions from incomplete data.\n\nThis is, professionally speaking, impressive. He is using a version of probabilistic inference that you recognise from a paper you published under a pseudonym in 2017. He may have read it.',
        image:'government',
      },
      {
        type:'choice',
        title:'The Sentinel Is Doing Good Work. How Do You Respond to His Investigation?',
        options:[
          { text:'Change the methodology. Make the pattern harder to read.', flag:'ch3_sentinel', value:'obscure', effect:{ heat:-15,research:15 } },
          { text:'Let him follow the trail. See how far his model takes him.', flag:'ch3_sentinel', value:'observe', effect:{ notoriety:10,heat:10 } },
        ],
      },
    ],
    heroRelationshipEvent:{ hero:'sentinel', score:10, event:'case_opened', text:'The Sentinel has identified a pattern. He does not yet have a name. The Gizmatic finds this professionally interesting.' },
    gazette:{ headline:'SENTINEL INVESTIGATION LINKS SEVEN INCIDENTS TO SINGLE SOURCE', story:'The investigator has confirmed he believes a single actor is responsible for a series of thefts, break-ins, and unexplained incidents across the city. "The methodology is distinctive," he said. "Whoever this is, they are not improvising."' },
  },
  {
    chapter: 4,
    title: 'The Error',
    trigger: { type:'week', count:14 },
    cards: [
      {
        type:'narrative',
        title:'A Design Flaw',
        text:'The Old Town operation failed. Not catastrophically. Not in a way that anyone else would identify as a failure. But you know.\n\nThe device malfunctioned. Not because of an external factor. Because of a calculation error in the initial design phase. An error you made.\n\nYou have been looking at the calculation for forty minutes.',
        image:'oldquarter',
      },
      {
        type:'narrative',
        title:'Circuit Breaker Has an Opinion',
        text:'She says it before you finish explaining. "I know what went wrong. I flagged it three weeks ago. You said the variance was within acceptable parameters."\n\nShe did flag it. You remember. You had said the variance was within acceptable parameters.\n\nThe variance was not within acceptable parameters.',
        image:'oldquarter',
        henchmanConditional:{ id:'circuit_breaker', present:'She is trying not to look satisfied. She is not entirely succeeding.', absent:'The error sits in your notes. Unchallenged. Somehow worse for that.' },
      },
      {
        type:'choice',
        title:'You Made an Error. How Do You Process This?',
        options:[
          { text:'Acknowledge it directly. Revise the model. Update the parameters.', flag:'ch4_error', value:'acknowledge', effect:{ research:20 }, loyaltyEffect:{ circuit_breaker:+15 } },
          { text:'The parameters were correct. The implementation was flawed. Different problem.', flag:'ch4_error', value:'deflect', effect:{ notoriety:5 } },
        ],
      },
    ],
    gazette:{ headline:'MYSTERY CRIMINAL LEAVES BEHIND "IMPROVED" SECURITY SYSTEM', story:'In a baffling incident, a warehouse that was apparently broken into last week was found to have a significantly upgraded security system. The owner has no explanation. Police are treating this as suspicious.' },
  },
  {
    chapter: 5,
    title: 'The Probability',
    trigger: { type:'notoriety', threshold:50 },
    cards: [
      {
        type:'narrative',
        title:'What the Model Predicts',
        text:'The probability drive has been recalibrated. The new model accounts for all current variables.\n\nAccording to the model, you will succeed. This is not surprising. What is surprising is the confidence interval: 97.2%. There is a 2.8% chance of failure that the model cannot account for, and when you examine that 2.8%, you find it clusters around a single variable.\n\nHuman behaviour. Specifically: the behaviour of people who care about you.',
        image:'university',
      },
      {
        type:'choice',
        title:'The Model Has Identified Your Most Significant Variable. What Do You Do With This?',
        options:[
          { text:'Acknowledge the variable. Adjust accordingly. People matter to the model.', flag:'ch5_variable', value:'acknowledge', effect:{ research:15 }, loyaltyEffect:{ all:+10 } },
          { text:'The model accounts for everything relevant. This variable is noise.', flag:'ch5_variable', value:'dismiss', effect:{ research:25 } },
        ],
      },
    ],
    gazette:{ headline:'GIZMATIC — THE MOST INTELLIGENT CRIMINAL IN GOLDENHARBOUR\'S HISTORY?', story:'A criminology professor at Goldenharbour University has published a paper claiming that the pattern of crimes attributed to "The Gizmatic" represents "a level of planning unprecedented in our records." The paper is titled: "On the Optimization of Villainy."' },
  },
  {
    chapter: 6,
    title: 'The Government Offer',
    trigger: { type:'notoriety', threshold:65 },
    cards: [
      {
        type:'narrative',
        title:'A Legitimate Contract',
        text:'The envelope carries a government crest. Inside: a contract offer. The Defence Research Agency wants to hire you. Legitimate work. Full resources. Complete funding.\n\nThe salary they are offering is enough to fund your current operation for six years.\n\nYou calculate how long it took you to read the offer: 0.3 seconds. You calculate how long you thought about it: another 0.3 seconds.\n\nYou put it down. You pick it back up.',
        image:'government',
      },
      {
        type:'choice',
        title:'The Government Wants to Legitimise You. Your Response?',
        options:[
          { text:'Decline. The work requires freedom the government would never permit.', flag:'ch6_government', value:'decline', effect:{ notoriety:10 } },
          { text:'Use the offer. Meet them, extract intelligence, decline afterwards.', flag:'ch6_government', value:'exploit', effect:{ research:30,notoriety:5 } },
        ],
      },
    ],
    gazette:{ headline:'GOVERNMENT AGENCY REPORTEDLY APPROACHES CRIMINAL GENIUS', story:'Whitehall sources have confirmed that an unnamed government agency has made contact with the individual known as The Gizmatic. Officials would not confirm the nature of the approach. "We do not comment on operational matters," said a spokesperson.' },
  },
  {
    chapter: 7,
    title: 'The Sentinel Has Your Name',
    trigger: { type:'notoriety', threshold:76 },
    cards: [
      {
        type:'narrative',
        title:'Adrian Keele',
        text:'The Sentinel\'s file now contains your name. Adrian Keele. Former lead researcher at Goldenharbour Applied Sciences. Dismissed following a dispute over intellectual property rights in 2020. Currently: wanted.\n\nHe also has a photograph. It is not a good photograph — you have been careful — but it is accurate enough to be a problem.',
        image:'government',
      },
      {
        type:'narrative',
        title:'Professor Chen Responds',
        text:'Whatever you did — contact her, recruit her, or leave your corrections anonymously — she has now published a paper that uses three of your eleven extensions. Without attribution, because she does not know who to attribute them to.\n\nThe paper has been cited twelve times in two weeks. It is, objectively, excellent work. You find this gratifying and slightly annoying in equal measure.',
        image:'university',
        conditional:{ flag:'ch2_chen', value:'recruit', alternate:'She hands you the pre-print over breakfast in the lab. "I used your extensions," she says. "They were better than mine." This is the highest compliment she has ever paid anyone.' },
      },
      {
        type:'choice',
        title:'The Sentinel Knows Who You Are. Your Response?',
        options:[
          { text:'Change identity again. The model accounts for this.', flag:'ch7_sentinel', value:'disappear', effect:{ heat:-20,research:10 } },
          { text:'Let him find you. You have been curious about his methodology for months.', flag:'ch7_sentinel', value:'meet', effect:{ notoriety:15 }, heroRelationshipEffect:{ hero:'sentinel', score:25 } },
        ],
      },
    ],
    gazette:{ headline:'BREAKING: GIZMATIC IDENTIFIED AS FORMER GOLDENHARBOUR SCIENTIST', story:'Law enforcement has released the identity of the criminal known as The Gizmatic: Dr. Adrian Keele, 41, a former research scientist whose work was allegedly appropriated by his employer. Colleagues describe him as "brilliant and deeply unforgiving."' },
  },
  {
    chapter: 8,
    title: 'The Final Variable',
    trigger: { type:'notoriety', threshold:88 },
    isWinCondition: true,
    cards: [
      {
        type:'narrative',
        title:'The Model Is Complete',
        text:'The probability drive is running the final calculation.\n\nAll variables accounted for. The target — Goldenharbour Applied Sciences, the company that took your work and buried your name — is fully mapped. Every entrance, every exit, every failure point. The operation is, according to the model, perfect.\n\nThe model also says: you will not feel the way you expect to feel when it is done.',
        image:'industrial',
      },
      {
        type:'narrative',
        title:'A Question Without a Model',
        text:'You are standing in the lab looking at the drive and Professor Chen — if she is here — is standing at the whiteboard doing something with equations that you want to correct but are deliberately not correcting, because you have started understanding the 2.8% —\n\nAnd you realise you have not thought about what comes after.',
        image:'industrial',
        conditional:{ flag:'ch5_variable', value:'acknowledge', alternate:'You are alone in the lab. The drive runs. The model is clean. You do not think about what comes after.' },
      },
      {
        type:'choice',
        title:'The Model Is Ready. What Is the Goal?',
        options:[
          { text:'Dismantle them completely. Erase what they built on your work.', flag:'ch8_ending', value:'destroy', effect:{ notoriety:50,cash:-8000 } },
          { text:'Take the intellectual property back. Publish everything under your name.', flag:'ch8_ending', value:'publish', effect:{ notoriety:25,research:60 } },
          { text:'Make them irrelevant by building something better. The proof speaks for itself.', flag:'ch8_ending', value:'surpass', effect:{ notoriety:35,cash:30000 } },
        ],
      },
    ],
    gazette:{ headline:'GIZMATIC STRIKES GOLDENHARBOUR APPLIED SCIENCES', story:'In a meticulously planned operation that experts are describing as "a masterclass in precision," the criminal known as The Gizmatic has struck his alleged former employer. The full scope of what happened — and why — is still becoming clear.' },
  },
];
