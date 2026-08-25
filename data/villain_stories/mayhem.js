// Story: Madam Mayhem — "Everything Is Performance"

const STORY_MAYHEM = [
  {
    chapter: 1,
    title: 'The Show Begins',
    trigger: { type:'operation_complete', count:1 },
    cards: [
      {
        type:'narrative',
        title:'Goldenharbour, Your Stage',
        text:'You have been called many things. Unstable. Unpredictable. A liability. You prefer: ahead of your time.\n\nThe city is a stage and every soul in it is your audience whether they want to be or not. The show has been running the same boring production for thirty years. You are going to do a complete reimagining.\n\nAct One begins today.',
        image:'midtown',
      },
      {
        type:'narrative',
        title:'Viktor\'s Notes',
        text:'Your creative director — Viktor, former advertising executive, current believer in chaos as aesthetic — slides a mood board across the table. It contains photographs of disasters, artworks, riots, and one photograph of a very confused pigeon.\n\n"The theme," he says, "is anticipation."',
        image:'midtown',
      },
      {
        type:'choice',
        title:'How Do You Open the Show?',
        options:[
          { text:'Quietly. Build suspense. Let them wonder what is coming.', flag:'ch1_style', value:'subtle', effect:{ notoriety:8,heat:0 } },
          { text:'Loudly. Explosively. Make them feel it immediately.', flag:'ch1_style', value:'explosive', effect:{ notoriety:30,heat:25 } },
        ],
      },
    ],
    gazette:{ headline:'CITY CENTRE INCIDENT BAFFLES POLICE', story:'Officers are investigating what witnesses describe as "an inexplicable sequence of events" in Midtown yesterday afternoon. No injuries reported. "It was like performance art," said one bystander, "but with property damage."' },
  },
  {
    chapter: 2,
    title: 'Critical Reception',
    trigger: { type:'district_operations', district:'midtown', count:2 },
    cards: [
      {
        type:'narrative',
        title:'The Reviews Are In',
        text:'The Goldenharbour Gazette: "Mystery Villain Terrorises Midtown." They used a photograph of the aftermath. Quite artistic, honestly. You are considering framing it.\n\nA culture critic in the weekend supplement wrote: "There is an almost theatrical quality to these events that I find both disturbing and, I am ashamed to admit, compelling."\n\nA two-star review from someone who clearly does not understand the work. But two stars is two stars.',
        image:'midtown',
      },
      {
        type:'narrative',
        title:'Viktor Has Concerns',
        text:'"Madame," Viktor says. He only calls you Madame when he is about to say something you will not want to hear. "The public response is enthusiastic but unfocused. The narrative is unclear. People are frightened but they don\'t know what they\'re frightened of. They need a character. They need to feel they know you."\n\nYou look at him for a long time. "Viktor," you say, "they are terrified and intrigued. That is precisely the correct relationship with the audience."',
        image:'midtown',
      },
      {
        type:'choice',
        title:'Viktor Wants a Clearer Narrative. Do You Give the Audience One?',
        options:[
          { text:'Yes. Give them a persona. Something they can tell their friends about.', flag:'ch2_persona', value:'clear', effect:{ notoriety:20,heat:10 } },
          { text:'No. The ambiguity is the point. Mystery is more interesting than clarity.', flag:'ch2_persona', value:'ambiguous', effect:{ notoriety:10,heat:-5 } },
        ],
      },
    ],
    gazette:{ headline:'\'MADAM MAYHEM\': CITY GIVES NAME TO MYSTERY VILLAIN', story:'Social media has begun referring to Goldenharbour\'s most enigmatic new presence as "Madam Mayhem" — a name that appears to have stuck. Police have declined to confirm if this matches their investigation target.' },
  },
  {
    chapter: 3,
    title: 'Enter the Hero',
    trigger: { type:'hero_encounter', hero:'righteous' },
    cards: [
      {
        type:'narrative',
        title:'Captain Righteous',
        text:'Oh. Him.\n\nYou had hoped for someone more interesting. Captain Righteous is every cliché assembled into one very earnest package: strong jaw, strong convictions, strong opinions about property rights, and absolutely zero sense of humour.\n\nHe gives a speech about responsibility. About the innocent people caught in your operations. About what this city means to the people who live in it. He is, you grudgingly note, not a bad orator.',
        image:'midtown',
      },
      {
        type:'narrative',
        title:'After the Speech',
        text:'You applaud. Genuinely. Three claps, measured and sincere.\n\nHe does not seem to appreciate this.\n\n"You think this is funny," he says.\n\n"No," you say. "I think it\'s theatre. There\'s a difference."\n\nHe is going to keep coming back. You can tell. People like him always do.',
        image:'midtown',
      },
      {
        type:'choice',
        title:'Captain Righteous Has Found You. What Is Your Response to the Casting?',
        options:[
          { text:'Engage him directly. This dynamic has potential.', flag:'ch3_righteous', value:'engage', effect:{ notoriety:25,heat:30 }, heroRelationshipEffect:{ hero:'righteous', score:15 } },
          { text:'Vanish. Leave him in an empty room. Anticipation is everything.', flag:'ch3_righteous', value:'vanish', effect:{ notoriety:10,heat:-10 } },
        ],
      },
    ],
    heroRelationshipEvent:{ hero:'righteous', score:10, event:'first_meeting', text:'Captain Righteous has encountered Madam Mayhem. He found her baffling. She found him predictable. Both are correct.' },
    gazette:{ headline:'CAPTAIN RIGHTEOUS CONFRONTS MADAM MAYHEM — WALKS AWAY CONFUSED', story:'The hero known as Captain Righteous has reportedly had a direct encounter with the villain styling herself Madam Mayhem. Officials describe the encounter as "inconclusive." The hero declined to comment.' },
  },
  {
    chapter: 4,
    title: 'Viktor\'s Crisis',
    trigger: { type:'week', count:14 },
    cards: [
      {
        type:'narrative',
        title:'An Internal Disagreement',
        text:'Viktor has prepared a seventeen-page document. This is unusual. Viktor normally communicates in single sentences and pointing.\n\nThe document is titled: "Ethical Considerations in Creative Direction for Villainous Operations."\n\nHe has, you realise, been thinking about the family whose car was crushed in the Riverside operation. Their name was Chen. They have a daughter. Viktor found this out.',
        image:'midtown',
      },
      {
        type:'choice',
        title:'Viktor Is Having a Moment. How Do You Handle Your Creative Director?',
        options:[
          { text:'Take it seriously. Have the conversation he is asking for.', flag:'ch4_viktor', value:'engage', effect:{ notoriety:-5 }, loyaltyEffect:{ all:+6 } },
          { text:'Redirect. Viktor is not paid to have feelings. He is paid to have ideas.', flag:'ch4_viktor', value:'dismiss', effect:{ notoriety:10 } },
          { text:'Send something to the Chen family. Anonymously. Do not tell Viktor.', flag:'ch4_viktor', value:'quiet', effect:{ cash:-500 }, loyaltyEffect:{ all:+10 } },
        ],
      },
    ],
    gazette:{ headline:'MADAM MAYHEM — VILLAIN OR PERFORMANCE ARTIST?', story:'A new piece by cultural commentator Joel Adeyemi asks uncomfortable questions about Goldenharbour\'s response to the ongoing mayhem in Midtown. "We are fascinated," he writes. "That fascination is worth examining."' },
  },
  {
    chapter: 5,
    title: 'The Fan',
    trigger: { type:'notoriety', threshold:50 },
    cards: [
      {
        type:'narrative',
        title:'You Have an Admirer',
        text:'The letter is handwritten, twelve pages, and genuinely insightful.\n\nThe author — who signs only "A" — has correctly interpreted the symbolic intent of four of your operations, identified the theatrical structure of your arc, and suggested, in conclusion, that you are "the most interesting thing that has happened to this city in thirty years."\n\nThey have also enclosed a very good sketch of you that is somehow both accurate and flattering.',
        image:'oldquarter',
      },
      {
        type:'choice',
        title:'Someone Truly Understands the Work. What Do You Do?',
        options:[
          { text:'Write back. Acknowledge the interpretation. This is rare.', flag:'ch5_fan', value:'engage', effect:{ notoriety:12,heat:5 } },
          { text:'Keep them at a distance. Admirers become complications.', flag:'ch5_fan', value:'distance', effect:{ notoriety:5 } },
        ],
      },
    ],
    gazette:{ headline:'GOLDENHARBOUR CHAOS LEVELS REACH YEAR HIGH', story:'City officials report that insurance claims, emergency service calls, and public disorder incidents have all risen significantly since the emergence of Madam Mayhem. They are having trouble explaining why their approval ratings have also risen.' },
  },
  {
    chapter: 6,
    title: 'Captain Righteous Gets It',
    trigger: { type:'notoriety', threshold:65 },
    cards: [
      {
        type:'narrative',
        title:'A Different Kind of Confrontation',
        text:'He finds you at the Broadcast Hill transmitter. No speech this time. He sits down on a section of ducting, which is new.\n\n"I\'ve been reading about you," he says. "Before all this. You were a theatre director. Goldenharbour Rep. You won awards."\n\nYou don\'t answer.\n\n"Something happened," he says. "What happened?"\n\nYou look at him for a long time. Captain Righteous, asking the right question for the first time. You had not expected this.',
        image:'broadcast',
        heroRelationshipEvent:{ hero:'righteous', score:25, event:'genuine_question', text:'Captain Righteous asked the right question. Madam Mayhem did not answer it. But she did not leave.' },
      },
      {
        type:'choice',
        title:'He Asked the Right Question. Do You Answer It?',
        options:[
          { text:'Tell him something true. Not everything. Something.', flag:'ch6_righteous', value:'truth', effect:{ notoriety:-5 }, heroRelationshipEffect:{ hero:'righteous', score:30 } },
          { text:'Give him a performance instead. That is safer for both of you.', flag:'ch6_righteous', value:'deflect', effect:{ notoriety:15,heat:10 } },
        ],
      },
    ],
    gazette:{ headline:'HERO AND VILLAIN IN BROADCAST HILL STANDOFF — BOTH WALK AWAY', story:'In a puzzling development, Captain Righteous and Madam Mayhem were observed in what witnesses describe as "a conversation" near the GHN transmission tower. No arrests. No property damage. Sources close to the investigation are at a loss.' },
  },
  {
    chapter: 7,
    title: 'The TV Offer',
    trigger: { type:'notoriety', threshold:78 },
    cards: [
      {
        type:'narrative',
        title:'GHN Wants a Meeting',
        text:'It comes through three layers of intermediary, which is the correct way to do these things.\n\nGoldenharbour News Network is offering you a television deal. A documentary series. They want to follow the operations, with appropriate editorial agreements about what they can and cannot show. They are calling it "immersive reality content."\n\nViktor brings you the offer. His expression is unreadable, which means he has very strong feelings.',
        image:'broadcast',
      },
      {
        type:'choice',
        title:'A Television Deal. Legitimacy and Exposure at Once.',
        options:[
          { text:'Take it. This is the ultimate stage.', flag:'ch7_tv', value:'accept', effect:{ notoriety:40,cash:20000,heat:30 } },
          { text:'Decline. The art should not be commodified. Viktor will be relieved.', flag:'ch7_tv', value:'decline', effect:{ notoriety:15 }, loyaltyEffect:{ all:+8 } },
          { text:'Use them. Let them film. Control what they see.', flag:'ch7_tv', value:'use', effect:{ notoriety:25,cash:10000 } },
        ],
      },
    ],
    gazette:{ headline:'SOURCES: TV NETWORK APPROACHES MADAM MAYHEM', story:'In what commentators are calling "the most surreal story of the year," multiple sources have confirmed that a major television network has made contact with the city\'s most prominent villain regarding a potential content partnership.' },
  },
  {
    chapter: 8,
    title: 'The Grand Finale',
    trigger: { type:'notoriety', threshold:88 },
    isWinCondition: true,
    cards: [
      {
        type:'narrative',
        title:'City Hall Gala',
        text:'The mayor is throwing a charity gala at City Hall. Every important figure in Goldenharbour will be in attendance. Black tie. Champagne. A string quartet playing something tasteful and terrible.\n\nYou have received an invitation under a false name. Of course you have. You sent it to yourself.\n\nViktor has prepared everything. The question is only what kind of ending this story has.',
        image:'government',
      },
      {
        type:'narrative',
        title:'A Note From Viktor',
        text:'"Whatever you do tonight, I want you to know that working with you has been the most terrifying and interesting experience of my professional life. I have learned things I cannot unlearn. I am not sure if that is a compliment or a warning. Probably both.\n\nThe Chens send their regards, by the way."\n\nYou read the note twice.',
        image:'government',
        conditional:{ flag:'ch4_viktor', value:'quiet', alternate:'"Whatever you do tonight — make it worth watching. That is all I ask."' },
      },
      {
        type:'choice',
        title:'How Does the Show End?',
        options:[
          { text:'Make them laugh. Confused but unharmed. Talking about it for years.', flag:'ch8_ending', value:'comedy', effect:{ notoriety:40,cash:5000 } },
          { text:'Make them afraid. Bring down the curtain on everything they thought was stable.', flag:'ch8_ending', value:'tragedy', effect:{ notoriety:65,cash:-5000 } },
          { text:'Make them feel something they cannot name. That is the real masterpiece.', flag:'ch8_ending', value:'masterpiece', effect:{ notoriety:50,cash:10000,heat:-10 } },
        ],
      },
    ],
    gazette:{ headline:'THE NIGHT MADAM MAYHEM CAME TO CITY HALL', story:'What was meant to be a quiet charity gala became the most talked-about event in Goldenharbour history. We are still assembling the full account. What is certain: nobody who was there will forget it.' },
  },
];
