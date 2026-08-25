// Henchman story moments — triggered personal narrative events

const HENCHMAN_STORY_MOMENTS = {

  knuckledust: [
    {
      id: 'knuckledust_debt',
      trigger: { type:'week_range', min:6, max:10 },
      condition: s => (s.loyalty||50) >= 40,
      cards: [
        {
          type:'narrative',
          title:'Knuckledust Has a Problem',
          text:'He comes to you after the weekly briefing. Everyone else has left. He stands in the doorway for a moment before speaking.\n\n"There\'s a bloke. From before. I owe him something and he\'s found me. It\'s not money." He pauses. "He needs someone to sort a situation. I told him I\'d ask."',
          image:'harbour',
        },
        {
          type:'choice',
          title:'Knuckledust Is Asking for Help With Something Personal.',
          options:[
            { text:'"Tell me what he needs. We\'ll handle it."', flag:'knuckledust_debt', value:'help', effect:{ cash:-1500 }, loyaltyEffect:{ knuckledust:+20 } },
            { text:'"You\'re part of this operation now. Stay focused."', flag:'knuckledust_debt', value:'refuse', loyaltyEffect:{ knuckledust:-10 } },
          ],
        },
      ],
      followup:{ flag:'knuckledust_debt', value:'help', week:3, text:'The situation was resolved. Knuckledust says nothing about it. But the next time you need him for something difficult, he is there before you finish asking.' },
    },
    {
      id: 'knuckledust_hit',
      trigger: { type:'after_combat', condition: 'player_took_damage' },
      condition: s => (s.loyalty||50) >= 55,
      cards: [
        {
          type:'narrative',
          title:'He Got Between You and It',
          text:'The hit was meant for you. You both know this. He took it instead — not on instinct, with intention. He is sitting against the wall afterwards with a bloody mouth and the expression of someone who has made their peace with the decision.\n\n"Don\'t," he says, before you can speak.',
          image:'combat_midtown',
        },
        {
          type:'choice',
          title:'He Took a Hit for You. How Do You Respond?',
          options:[
            { text:'"Thank you." Just that.', flag:'knuckledust_hit', value:'grateful', loyaltyEffect:{ knuckledust:+15 } },
            { text:'"Don\'t do that again. I need you operational."', flag:'knuckledust_hit', value:'professional', loyaltyEffect:{ knuckledust:-5 } },
          ],
        },
      ],
    },
    {
      id: 'knuckledust_offer',
      trigger: { type:'week_range', min:22, max:28 },
      condition: s => (s.loyalty||50) >= 60,
      cards: [
        {
          type:'narrative',
          title:'A Legitimate Offer',
          text:'He tells you over a mug of terrible lair coffee. A security firm in Riverside. Good money. Benefits. Regular hours.\n\n"I\'m not asking permission," he says carefully. "I\'m telling you. Because you deserve to know before I decide."',
          image:'riverside',
        },
        {
          type:'choice',
          title:'Knuckledust Has a Way Out. What Do You Say?',
          options:[
            { text:'"You\'ve earned the right to make that call. Whatever you decide."', flag:'knuckledust_offer', value:'free', loyaltyEffect:{ knuckledust:+25 } },
            { text:'"We\'re not done yet. I need you."', flag:'knuckledust_offer', value:'stay', loyaltyEffect:{ knuckledust:+10 } },
          ],
        },
      ],
    },
  ],

  mime: [
    {
      id: 'mime_child',
      trigger: { type:'week_range', min:5, max:9 },
      condition: () => true,
      cards: [
        {
          type:'narrative',
          title:'Something Unexpected',
          text:'He leaves a drawing on your desk.\n\nA child\'s drawing — crayon, carefully copied. A figure in white face paint performing something. Underneath, in someone else\'s handwriting: "For the funny man."\n\nThe Mime stands in the doorway. He points at the drawing. He points at himself. He does something with his hands that might mean: I visited.',
          image:'parkside',
        },
        {
          type:'choice',
          title:'The Mime Has Been Visiting a Child in Parkside.',
          options:[
            { text:'Ask nothing. Leave the drawing where it is.', flag:'mime_child', value:'accept', moraleEffect:{ mime:+12 } },
            { text:'Ask him about it.', flag:'mime_child', value:'ask', moraleEffect:{ mime:+8 } },
          ],
        },
      ],
      followup:{ flag:'mime_child', value:'accept', week:8, text:'There is a new drawing on your desk every three weeks. You have started putting them up.' },
    },
    {
      id: 'mime_past',
      trigger: { type:'week_range', min:15, max:20 },
      condition: s => (s.morale||100) >= 50,
      cards: [
        {
          type:'narrative',
          title:'Someone From Before',
          text:'A man comes to the lair entrance and asks for him by a name you have never heard. The Mime emerges from wherever he was. They look at each other for a long time. The man speaks. The Mime does not. Eventually the man leaves.\n\nLater, on your desk: a notecard. "Thank you for not asking."',
          image:'oldquarter',
        },
      ],
    },
    {
      id: 'mime_performance',
      trigger: { type:'week_range', min:24, max:30 },
      condition: s => (s.morale||100) >= 65,
      cards: [
        {
          type:'narrative',
          title:'He Performed',
          text:'You find out secondhand. Someone on your intelligence network — monitoring Midtown for routine activity — catches something on a security feed.\n\nThe Mime, in full white face, performing in the Old Town square. Twelve minutes. A small crowd. No one knew what it meant but everyone stayed to the end.\n\nHe was not there when you checked the lair. He was back by morning.',
          image:'oldquarter',
        },
      ],
    },
  ],

  frostbite: [
    {
      id: 'frostbite_review',
      trigger: { type:'week_range', min:7, max:12 },
      condition: s => (s.loyalty||50) >= 40,
      cards: [
        {
          type:'narrative',
          title:'The Performance Review',
          text:'The document is forty-seven pages. She has rated every operation in which she participated on a twelve-point scale including Execution Fidelity, Resource Efficiency, and Outcome Variance.\n\nYou are rated 6.8 out of 10 as an operational director. The comments are detailed.',
          image:'lair',
        },
        {
          type:'choice',
          title:'Frostbite Has Given You a Performance Review.',
          options:[
            { text:'Read the whole thing. Respond to each point.', flag:'frostbite_review', value:'engage', loyaltyEffect:{ frostbite:+18 } },
            { text:'Thank her. File it. Return to work.', flag:'frostbite_review', value:'file', loyaltyEffect:{ frostbite:+5 } },
          ],
        },
      ],
    },
    {
      id: 'frostbite_warmth',
      trigger: { type:'week_range', min:18, max:25 },
      condition: s => (s.loyalty||50) >= 65,
      cards: [
        {
          type:'narrative',
          title:'An Anomaly',
          text:'She tells you something personal. Briefly, without apparent awareness that it is personal.\n\nShe mentions a sister. A name — Mara. Something about the way she said it: Mara used to complain about the cold.\n\nFrostbite stops. She appears to realise what she has said. She returns to the briefing without comment.',
          image:'lair',
        },
        {
          type:'choice',
          title:'She Mentioned Something Personal.',
          options:[
            { text:'Note it. Say nothing. Let it stand.', flag:'frostbite_warmth', value:'quiet', loyaltyEffect:{ frostbite:+15 } },
            { text:'Ask about Mara.', flag:'frostbite_warmth', value:'ask', loyaltyEffect:{ frostbite:+8 }, moraleEffect:{ frostbite:+10 } },
          ],
        },
      ],
    },
  ],

  puppeteer: [
    {
      id: 'puppeteer_permission',
      trigger: { type:'week_range', min:9, max:14 },
      condition: s => (s.loyalty||50) >= 40,
      cards: [
        {
          type:'narrative',
          title:'A Request',
          text:'"I want to make a proposal," he says.\n\nHe could have done it already. Whatever he is about to propose. He is telling you this so you understand: he is asking.\n\n"The harbour security chief. If I spend forty-five minutes with him, we will have zero friction on harbour operations for the next eight weeks. He will be cooperative and he will not remember why."',
          image:'harbour',
        },
        {
          type:'choice',
          title:'The Puppeteer Is Asking Permission. What Do You Say?',
          options:[
            { text:'"Yes. But only him. No one else without asking first."', flag:'puppeteer_permission', value:'yes_limited', effect:{ heat:-20 }, loyaltyEffect:{ puppeteer:+15 } },
            { text:'"No. If we need the harbour, we earn it the other way."', flag:'puppeteer_permission', value:'no', loyaltyEffect:{ puppeteer:-8 } },
          ],
        },
      ],
    },
    {
      id: 'puppeteer_influence',
      trigger: { type:'week_range', min:16, max:22 },
      condition: s => (s.loyalty||50) >= 50,
      cards: [
        {
          type:'narrative',
          title:'What He Did',
          text:'You notice it gradually. Knuckledust has become slightly more measured in his opinions. Static Cling is slightly less anxious. The team functions slightly more smoothly than it did.\n\nYou ask the Puppeteer directly.\n\nHe does not deny it. "Small adjustments," he says. "Nothing structural. Nothing they would not have wanted if asked. I have not changed anyone\'s loyalty." He pauses. "To you."',
          image:'lair',
        },
        {
          type:'choice',
          title:'He Has Been Adjusting Your Team Without Permission.',
          options:[
            { text:'"Undo it. All of it. Then come and talk to me before you do anything like this again."', flag:'puppeteer_influence', value:'undo', loyaltyEffect:{ puppeteer:-5, all:+5 } },
            { text:'"The results have been good. But ask first. Always."', flag:'puppeteer_influence', value:'accept', loyaltyEffect:{ puppeteer:+10 } },
          ],
        },
      ],
    },
    {
      id: 'puppeteer_knowledge',
      trigger: { type:'week_range', min:24, max:32 },
      condition: s => (s.loyalty||50) >= 60,
      cards: [
        {
          type:'narrative',
          title:'What He Knows',
          text:'"I know something about you," he says. Not a threat. The way he says it is careful — almost gentle.\n\n"I have never gone into your head without permission. I want you to know that. What I know, I know from watching, not from accessing. You can choose to believe that or not."\n\nHe tells you what he knows. He is correct.\n\n"I am still here," he says. "That is what I wanted you to understand."',
          image:'lair',
        },
        {
          type:'choice',
          title:'He Knows Something Private. And He Chose to Tell You Directly.',
          options:[
            { text:'"Why are you telling me this?"', flag:'puppeteer_knowledge', value:'ask', loyaltyEffect:{ puppeteer:+20 } },
            { text:'"Thank you for telling me." Just that.', flag:'puppeteer_knowledge', value:'accept', loyaltyEffect:{ puppeteer:+15 } },
          ],
        },
      ],
    },
  ],

  wraith: [
    {
      id: 'wraith_still_here',
      trigger: { type:'week_range', min:10, max:16 },
      condition: s => (s.loyalty||50) >= 35,
      cards: [
        {
          type:'narrative',
          title:'She Is Still Here',
          text:'You expected her to be gone by now. People like Wraith do not stay. They take what they need and move on.\n\nShe is still here.\n\nYou are aware of this the way you are aware of weather. You do not mention it. She does not mention it.',
          image:'lair',
        },
      ],
    },
    {
      id: 'wraith_trusts',
      trigger: { type:'week_range', min:20, max:28 },
      condition: s => (s.loyalty||50) >= 65,
      cards: [
        {
          type:'narrative',
          title:'She Tells You Something',
          text:'She says a name. Not yours. Someone from before. She does not explain who. She does not explain why she is telling you.\n\nShe looks at you for a moment after.\n\nThen she leaves the room.\n\nYou think: this is what trust looks like from her. A name. Nothing explained. Just the name.',
          image:'lair',
        },
        {
          type:'choice',
          title:'She Told You Something She Did Not Have To.',
          options:[
            { text:'Say nothing. Let it be what it is.', flag:'wraith_trusts', value:'quiet', loyaltyEffect:{ wraith:+20 } },
            { text:'Ask about it.', flag:'wraith_trusts', value:'ask', loyaltyEffect:{ wraith:+8 } },
          ],
        },
      ],
    },
  ],
};

// ── GAZETTE TEMPLATES ─────────────────────────────────────
const GAZETTE_TEMPLATES = {
  heist_success: [
    { headline:'£{cash}K MISSING FROM {district} — NO ARRESTS', story:'Police are investigating a sophisticated theft from the {district} district. "This was carefully planned," said a spokesperson. "We are following several leads." Several leads means no leads.' },
    { headline:'{district} INSTITUTION TARGETED — FULL AUDIT UNDERWAY', story:'Following an incident at a {district} address, authorities are conducting a full review of security protocols. The perpetrator is described only as "extremely professional."' },
  ],
  heist_fail: [
    { headline:'FOILED ROBBERY IN {district} — SUSPECTS FLED', story:'A break-in attempt at a {district} location was disrupted by security. The suspect or suspects escaped. Police are investigating.' },
  ],
  notoriety_25: [
    { headline:'CITY COUNCIL ADDRESSES RISE IN \'SUPERVILLAIN ACTIVITY\'', story:'An emergency session of the city council has been called to address what the mayor is describing as "a pattern of coordinated criminal activity unlike anything we have seen." No specific perpetrator was named.' },
  ],
  notoriety_50: [
    { headline:'{villain} — THE CITY TAKES STOCK', story:'Three months in, and Goldenharbour is beginning to understand that its newest criminal presence is not going away. Criminologists are studying the pattern. Police are coordinating. Citizens are watching.' },
  ],
  notoriety_75: [
    { headline:'STATE OF EMERGENCY CONSIDERED AS {villain} OPERATIONS CONTINUE', story:'Senior officials have met to discuss whether emergency powers are appropriate in response to ongoing disruption attributed to {villain}. A decision is expected by the end of the week.' },
  ],
  hero_activated: [
    { headline:'{hero} JOINS INVESTIGATION INTO {villain}', story:'City officials have confirmed that {hero} is now actively involved in efforts to address the threat posed by {villain}. "We take this seriously," said a spokesperson.' },
  ],
  hero_defeated: [
    { headline:'{villain} DEFEATS {hero} — CITY IN SHOCK', story:'In a development that has shaken public confidence, {villain} has defeated {hero} in a direct confrontation. The hero is described as "shaken but uninjured." Officials are reassessing their approach.' },
  ],
  henchman_join: [
    { headline:'NEW FIGURE SPOTTED ALONGSIDE {villain}', story:'Intelligence sources report that a new associate has joined the operation attributed to {villain}. This individual\'s identity is unknown. Officials describe this development as "concerning."' },
  ],
  combat_loss: [
    { headline:'{villain} OPERATION FOILED — TEAM RETREATS', story:'A planned operation attributed to {villain} was disrupted by hero intervention last week. Sources describe the operation as "incomplete." No arrests were made.' },
  ],
  research_complete: [
    { headline:'UNUSUAL TECHNICAL INCIDENT BAFFLES EXPERTS', story:'Officials are investigating an incident in the {district} area that experts describe as "consistent with advanced experimental technology." No injuries were reported.' },
  ],
  low_heat_week: [
    { headline:'QUIET WEEK IN GOLDENHARBOUR — CITY WARY', story:'After weeks of disruption, the city has had an unusually quiet period. Officials are not reassured. "This is the calm before something," said one analyst.' },
  ],
};
