// data/heroes.js

const HEROES = {

  sentinel: {
    id: 'sentinel',
    name: 'The Sentinel',
    portrait: 'The_Sentinel.png',
    colorHex: '#27a7d4',
    activatesAt: { notoriety: 25 },
    stats: { power:8, speed:6, cunning:7, resilience:9 },
    patrolDistricts: ['financial','government','midtown'],
    personality: 'methodical',
    weakness: 'cunning',
    weaknessRevealedAt: 3,
    cardBonus: 'Hero movements visible in Intel screen one week ahead.',

    // Intelligence tiers
    intel: {
      tier1: {
        label: 'Identified',
        text: 'A methodical operative working across the financial district and government quarter. Responds to patterns — the more predictable your operations, the faster he closes in.',
      },
      tier2: {
        label: 'Profiled',
        text: 'Peak physical condition. Exceptional resilience. His cunning rating suggests someone with investigative training rather than raw instinct. He builds cases before acting.',
        personalityNote: 'Methodical. Never acts without evidence. Gives you time if you vary your approach.',
      },
      tier3: {
        label: 'Tracked',
        identity: 'Marcus Chen',
        identityRole: 'Insurance fraud investigator, Goldenharbour Financial Authority',
        text: 'Marcus Chen spends his days identifying financial crime patterns — a skill he applies equally to your operations. He works out of the Financial Authority offices in the business district. He is aware he is being watched.',
      },
      tier4: {
        label: 'Infiltrated',
        base: 'Goldenharbour Financial Authority, Sub-Level 3, Security Division',
        associates: ['Commissioner Walsh (compromised)', 'Agent Torres (financial crimes unit)', 'Dr. Yuen (tech support)'],
        text: 'His operation runs out of a converted evidence room three levels below the Financial Authority building. Two regular associates. One of them — Walsh — has debts that make him interesting.',
        activeInvestigation: 'Tracking cash flow anomalies in the harbour district. He is three weeks from a significant discovery.',
      },
      tier5: {
        label: 'Compromised',
        weakness: 'Cunning operations — his investigative mind makes him predictable. He expects brute force and under-prepares for elegant solutions.',
        schedule: 'Active Tuesday through Saturday. Sunday and Monday spent reviewing case files — no field operations.',
        exploit: 'Commissioner Walsh will delay The Sentinel\'s deployment by 2 weeks if approached correctly. Costs £8,000.',
        text: 'You know where he goes, when he goes there, and what he is afraid of. The Sentinel is a formidable opponent who has just become a manageable problem.',
      },
    },
  },

  righteous: {
    id: 'righteous',
    name: 'Captain Righteous',
    portrait: 'The_Pinnacle.png',
    colorHex: '#ffaa00',
    activatesAt: { notoriety: 35 },
    stats: { power:9, speed:7, cunning:5, resilience:8 },
    patrolDistricts: ['financial','midtown'],
    personality: 'aggressive',
    weakness: 'stealth',
    weaknessRevealedAt: 3,
    cardBonus: 'Federal heat decays 20% faster.',

    intel: {
      tier1: {
        label: 'Identified',
        text: 'High-profile, high-noise. He makes the news deliberately — public confrontations are his preference. Patrols financial district and midtown. Responds to notoriety more than heat.',
      },
      tier2: {
        label: 'Profiled',
        text: 'Exceptional power and resilience. Low cunning — he is not subtle and does not pretend to be. He charges. He confronts. He does not investigate.',
        personalityNote: 'Aggressive. Acts on instinct. Can be led into predictable responses by loud, obvious operations that draw him away from your actual target.',
      },
      tier3: {
        label: 'Tracked',
        identity: 'James Hargreaves',
        identityRole: 'Former military, current civilian consultant to the Metropolitan Police',
        text: 'James Hargreaves was Special Forces until four years ago. He transitioned to civilian life badly and found a new purpose in a costume. He is not complicated. He is not clever. He is very, very hard to stop once he starts moving.',
      },
      tier4: {
        label: 'Infiltrated',
        base: 'A converted warehouse in the midtown docklands — personal training facility and base of operations',
        associates: ['Sergeant Price (police liaison)', 'Danny Hargreaves (brother, uninvolved)', 'The Chronicle reporter Laura Walsh (follows his cases)'],
        text: 'His base is a warehouse he owns outright — purchased with military pension and savings. No government funding, no institutional support. He operates entirely alone, which is both his strength and his vulnerability.',
        activeInvestigation: 'Responding to increased notoriety. No specific target identified yet — he is hunting broadly.',
      },
      tier5: {
        label: 'Compromised',
        weakness: 'Stealth operations leave him frustrated and reactive. He cannot hit what he cannot find. Invisible operations erode his effectiveness.',
        schedule: 'Active every evening, 6pm to 2am. Daytime is civilian life.',
        exploit: 'His brother Danny can be used as leverage — not harmed, but made aware that Captain Righteous\'s activities are endangering the family. Delays activation by 3 weeks. Morally uncomfortable.',
        text: 'A blunt instrument who hits hard and thinks little. Now that you understand the instrument, you can work around it.',
      },
    },
  },

  blur: {
    id: 'blur',
    name: 'Blur',
    portrait: 'Solara.png',
    colorHex: '#cc44ff',
    activatesAt: { notoriety: 45 },
    stats: { power:6, speed:10, cunning:7, resilience:5 },
    patrolDistricts: ['midtown','harbour','oldquarter'],
    personality: 'unpredictable',
    weakness: 'brute',
    weaknessRevealedAt: 3,
    cardBonus: 'Getaway operations always succeed if Blur is defeated.',

    intel: {
      tier1: {
        label: 'Identified',
        text: 'Extremely fast. Midtown, harbour, old quarter. Unpredictable patrol routes — does not follow patterns. Reacts to heat signatures rather than specific operations.',
      },
      tier2: {
        label: 'Profiled',
        text: 'Speed 10 — the fastest documented individual in Goldenharbour. Resilience is low; she takes hits badly. Cunning suggests someone who improvises well but does not plan deeply.',
        personalityNote: 'Unpredictable. Follows instinct and heat signatures. Cannot be reliably predicted, only reacted to.',
      },
      tier3: {
        label: 'Tracked',
        identity: 'Priya Nair',
        identityRole: 'Courier company owner and founder, Nair Swift Logistics',
        text: 'Priya Nair runs a legitimate courier business by day — which explains both her intimate knowledge of city navigation and her speed-related abilities. The accident that gave her powers also destroyed her previous career as a competitive cyclist. She is angry about this in ways she has not fully processed.',
      },
      tier4: {
        label: 'Infiltrated',
        base: 'Above her courier depot in the harbour district — converted apartment, low security',
        associates: ['Ravi Nair (brother, runs the business day-to-day)', 'Detective Osei (police contact)', 'Unknown tech support — identity unconfirmed'],
        text: 'The depot is the base. No elaborate security, no hidden entrance — she relies on her speed to make conventional break-ins irrelevant. Her unknown tech support is a significant gap in your intelligence.',
        activeInvestigation: 'Tracking heat spikes in the harbour. She has connected two of your operations.',
      },
      tier5: {
        label: 'Compromised',
        weakness: 'Brute force operations. Raw power overrides speed at short range — she cannot dodge what is already on her.',
        schedule: 'Random. Entirely dictated by her scanner. Cannot be predicted by time.',
        exploit: 'Her courier business operates on thin margins. A coordinated campaign of legitimate business interference — competing contracts, regulatory delays — will occupy her significantly. Costs £12,000. No physical risk to anyone.',
        text: 'You cannot predict her. But you can slow her down through the business, and you now know that raw power is what she fears.',
      },
    },
  },

  magistrate: {
    id: 'magistrate',
    name: 'The Iron Magistrate',
    portrait: 'The_Iron_Magistrate.png',
    colorHex: '#888888',
    activatesAt: { notoriety: 55 },
    stats: { power:7, speed:5, cunning:9, resilience:8 },
    patrolDistricts: ['government','financial'],
    personality: 'relentless',
    weakness: 'stealth',
    weaknessRevealedAt: 4,
    cardBonus: 'Political operations cost 25% less heat.',

    intel: {
      tier1: {
        label: 'Identified',
        text: 'Armoured, methodical, and extraordinarily persistent. Government and financial districts. Unlike the others, this one does not seem interested in the physical confrontation — she is building a case.',
      },
      tier2: {
        label: 'Profiled',
        text: 'Cunning 9 — the most intellectually formidable hero you have encountered. Power and resilience are high, but what distinguishes her is the patient, systematic approach. She will be months building before she acts decisively.',
        personalityNote: 'Relentless. Does not give up on a lead. Every operation you run gives her another data point.',
      },
      tier3: {
        label: 'Tracked',
        identity: 'Judge Eleanor Voss (retired)',
        identityRole: 'Former High Court judge, currently listed as deceased — records altered',
        text: 'Eleanor Voss was a judge for twenty-two years before a case involving a corrupt politician and an accident that should have killed her. The armour was built during her recovery. She declared herself dead to remove personal liability. She considers herself the law in ways that courts never permitted her to be.',
      },
      tier4: {
        label: 'Infiltrated',
        base: 'Converted legal chambers, Government Quarter — accessible only through a law firm that front-operates on the floors above',
        associates: ['Barrister Theo Park (front — aware)', 'Former police inspector Diana Cole', 'Unknown data analyst (remote)'],
        text: 'She operates out of a converted courtroom below a functioning law firm. Everything is documented, indexed, and filed. If you could access those files, you would know precisely what she knows about you.',
        activeInvestigation: 'Building a comprehensive case. She has connected your last six operations. The case is 70% complete.',
      },
      tier5: {
        label: 'Compromised',
        weakness: 'Stealth. She can only prosecute what she can see. Operations that leave no evidence frustrate her completely — and she is not equipped to improvise.',
        schedule: 'Active continuously — she sleeps four hours. No reliable off-window.',
        exploit: 'Her records. If her files were corrupted or stolen, she would lose months of work and would need to start over. This requires a specific operation: Steal the Case Files. High risk, very high reward.',
        text: 'The most dangerous opponent you face — not because of her power but because of her patience. She knows almost everything. The question is whether she can prove it.',
      },
    },
  },

  apex: {
    id: 'apex',
    name: 'Apex',
    portrait: 'Apex.png',
    colorHex: '#ff4444',
    activatesAt: { notoriety: 70 },
    stats: { power:10, speed:8, cunning:7, resilience:10 },
    patrolDistricts: ['financial','government','midtown','harbour'],
    personality: 'dominant',
    weakness: 'cunning',
    weaknessRevealedAt: 5,
    cardBonus: 'Combat encounter wins give permanent notoriety +5.',

    intel: {
      tier1: {
        label: 'Identified',
        text: 'The most powerful documented individual in the city. Four patrol districts. Activates only at high notoriety — this one is reserved for serious villains. You qualify.',
      },
      tier2: {
        label: 'Profiled',
        text: 'Power 10, Resilience 10. There is no recorded instance of Apex being defeated in direct confrontation. Speed 8 means they cover ground faster than any vehicle. Cunning 7 — not as smart as they think.',
        personalityNote: 'Dominant. Believes they cannot be outmaneuvered — and historically they have been right. Their overconfidence is their only real vulnerability.',
      },
      tier3: {
        label: 'Tracked',
        identity: 'Unknown — identity successfully concealed',
        identityRole: 'All attempts at identification have failed. They are either extraordinarily careful or receiving significant institutional support.',
        text: 'You cannot find them. This is unusual. Every other hero has slipped at some point — public records, property registrations, a photograph. Apex has none of these. Either they are not human in the conventional sense, or someone very powerful is protecting their identity.',
      },
      tier4: {
        label: 'Infiltrated',
        base: 'Unknown — believed to be outside the city boundaries',
        associates: ['Government liaison (identity unknown)', 'Two support operatives (unidentified)'],
        text: 'They come into the city when called. They do not live here. The government liaison is the key — someone in the administration has a direct line to Apex. If you could identify that person, you would understand what deploys them.',
        activeInvestigation: 'Deployed specifically in response to your notoriety level. This is not an investigation — it is a response.',
      },
      tier5: {
        label: 'Compromised',
        weakness: 'Cunning. Apex has never faced an opponent who did not engage directly. Misdirection, false targets, and operations that are not what they appear completely disable their effectiveness.',
        schedule: 'Deployed on command — no fixed schedule. Response time approximately 4 hours from government notification.',
        exploit: 'The government liaison. If you identify and neutralise the liaison — not harm, remove from their position — Apex loses their deployment trigger. Requires a major political operation.',
        text: 'They are not beatable in combat. They were never going to be beaten in combat. The answer was always the same: do not play their game.',
      },
    },
  },
};
