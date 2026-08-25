// data/master_plans.js — villain-specific campaign ambitions and chapter goals.
//
// The selected Supervillain is not a cosmetic class choice. Each leader has a
// concrete reason for building a Legion, a preferred kind of operation, and a
// four-act plan that turns ordinary jobs into steps toward a personal endgame.

const MASTER_PLANS = {
  permafrost: {
    id: 'permafrost', title: 'THE COLDEST EQUATION',
    background: 'Five years ago the Harrington Foundation buried Dr. Emil Voss’s thermal-boundary research, destroyed his reputation, and called the resulting laboratory disaster an accident. Voss survived. Dr. Permafrost returned.',
    motive: 'He does not want random destruction. He wants proof that Port Mercy’s corrupt, wasteful systems can be forced into perfect order — and Harrington made to watch the proof succeed.',
    ambition: 'Build a citywide thermal-control network, freeze the infrastructure of Port Mercy on command, and make the city accept his “rational stewardship” as the price of thawing out.',
    preferredTags: ['tech', 'infrastructure', 'government', 'financial'], focusFacility: 'research_lab',
    chapters: [
      { title: 'Establish the Variables', directive: 'Build a command post and obtain a serious piece of research technology.', payoff: 'A working model of the city’s vulnerable systems.', requirements: [{type:'facility',id:'command_centre',label:'Build a Command Centre'},{type:'missionTag',tag:'tech',target:1,label:'Complete a technology operation'}] },
      { title: 'Construct the Winter Network', directive: 'Turn stolen science into a controlled grid. A Research Laboratory is essential.', payoff: 'Prototype thermal relays can now be hidden throughout Port Mercy.', requirements: [{type:'facility',id:'research_lab',label:'Build a Research Laboratory'},{type:'missionTag',tag:'infrastructure',target:2,label:'Complete 2 infrastructure operations'}] },
      { title: 'Freeze Their Options', directive: 'Compromise government and financial systems so the city cannot organise a response.', payoff: 'The authorities discover that every contingency depends on a system you already control.', requirements: [{type:'missionTag',tag:'government',target:2,label:'Complete 2 government operations'},{type:'stat',stat:'infamy',target:18,label:'Reach 18 Infamy'}] },
      { title: 'The Permanent Forecast', directive: 'Become dangerous enough that Port Mercy must negotiate before you activate the completed network.', payoff: 'One signal will place the whole city beneath the coldest equation.', requirements: [{type:'successes',target:8,label:'Complete 8 successful operations'},{type:'stat',stat:'threat',target:28,label:'Reach 28 Threat'}] },
    ],
  },
  mayhem: {
    id: 'mayhem', title: 'THE CITY AS A STAGE',
    background: 'Once Port Mercy’s most daring theatre director, Mara Vale watched patrons, boards and sponsors turn every dangerous idea into safe, forgettable entertainment. Madam Mayhem is her answer to a city terrified of feeling anything real.',
    motive: 'She wants to expose order as a performance everyone has agreed to believe. Every operation is an act, every hero a scene partner, and every frightened headline a review.',
    ambition: 'Stage a citywide cascade of impossible spectacles until Port Mercy abandons its old script and recognises Madam Mayhem as author, director and star.',
    preferredTags: ['spectacle', 'broadcast', 'infrastructure', 'crime'], focusFacility: 'workshop',
    chapters: [
      { title: 'Raise the Curtain', directive: 'Create a headquarters capable of planning the show, then make the city notice your first act.', payoff: 'Port Mercy learns that the performance has begun.', requirements: [{type:'facility',id:'command_centre',label:'Build a Command Centre'},{type:'stat',stat:'notoriety',target:6,label:'Reach 6 Notoriety'}] },
      { title: 'Practical Effects', directive: 'Build the Workshop and acquire the material for a larger production.', payoff: 'The Legion can turn industrial hardware into spectacular disasters.', requirements: [{type:'facility',id:'workshop',label:'Build a Workshop'},{type:'missionTag',tag:'infrastructure',target:1,label:'Complete an infrastructure operation'}] },
      { title: 'Own the Airwaves', directive: 'Make the performance unavoidable: seize a broadcast platform and build a public legend.', payoff: 'Every screen in Port Mercy becomes part of your stage.', requirements: [{type:'missionTag',tag:'broadcast',target:1,label:'Complete a broadcast operation'},{type:'stat',stat:'notoriety',target:24,label:'Reach 24 Notoriety'}] },
      { title: 'The Citywide Encore', directive: 'Prove your Legion can strike everywhere and survive the applause.', payoff: 'The old civic script collapses. Whatever follows bears your name.', requirements: [{type:'successes',target:8,label:'Complete 8 successful operations'},{type:'stat',stat:'infamy',target:20,label:'Reach 20 Infamy'}] },
    ],
  },
  gizmatic: {
    id: 'gizmatic', title: 'THE IMPOSSIBLE ENGINE',
    background: 'Every institution in Port Mercy rejected Gideon Matic’s inventions for being too ambitious, too dangerous or simply impossible to understand. The Gizmatic took that as peer review from people unqualified to review him.',
    motive: 'He needs no throne and very little applause. He wants the city to admit that its experts were wrong — preferably while depending on the machine they refused to fund.',
    ambition: 'Assemble the Impossible Engine from stolen prototypes, grid components and civic data: a machine able to predict and redirect every system in Port Mercy.',
    preferredTags: ['tech', 'infrastructure', 'data', 'financial'], focusFacility: 'research_lab',
    chapters: [
      { title: 'Proof of Concept', directive: 'Establish command capacity and steal something the experts said could not be built.', payoff: 'The first subsystem works. Naturally.', requirements: [{type:'facility',id:'command_centre',label:'Build a Command Centre'},{type:'missionTag',tag:'tech',target:1,label:'Complete a technology operation'}] },
      { title: 'Machine Shop', directive: 'Build a proper Research Laboratory and raid the city’s infrastructure for components.', payoff: 'The Engine gains a physical skeleton.', requirements: [{type:'facility',id:'research_lab',label:'Build a Research Laboratory'},{type:'missionTag',tag:'infrastructure',target:2,label:'Complete 2 infrastructure operations'}] },
      { title: 'Feed It the City', directive: 'Acquire the data needed to model Port Mercy as one connected mechanism.', payoff: 'Traffic, finance, power and policing become predictable inputs.', requirements: [{type:'missionTag',tag:'data',target:2,label:'Complete 2 data operations'},{type:'stat',stat:'infamy',target:18,label:'Reach 18 Infamy'}] },
      { title: 'Demonstration Day', directive: 'Finish the field trials and become too consequential to dismiss.', payoff: 'Port Mercy becomes the world’s largest working proof of your genius.', requirements: [{type:'successes',target:8,label:'Complete 8 successful operations'},{type:'stat',stat:'threat',target:28,label:'Reach 28 Threat'}] },
    ],
  },
  pulsewave: {
    id: 'pulsewave', title: 'THE LAST BROADCAST',
    background: 'Lena Vance created a resonant technology that could carry emotion as cleanly as sound. Harmon Records stole the patents, buried her name and sold a harmless imitation. Pulsewave survived the contract. Her anger learned to sing.',
    motive: 'She wants the stolen work back, the truth made public and the executives who silenced her forced to hear it at a frequency they cannot ignore.',
    ambition: 'Control Port Mercy’s broadcast and power networks, then transmit the original resonant signal to every speaker, screen and steel beam in the city at once.',
    preferredTags: ['broadcast', 'infrastructure', 'corporate', 'tech'], focusFacility: 'cyber_suite',
    chapters: [
      { title: 'Find the Frequency', directive: 'Set up command and recover technical evidence connected to resonant research.', payoff: 'A fragment of Lena’s original signal is restored.', requirements: [{type:'facility',id:'command_centre',label:'Build a Command Centre'},{type:'missionTag',tag:'tech',target:1,label:'Complete a technology operation'}] },
      { title: 'Break the Contract', directive: 'Build a Cyber Suite and steal the corporate records that prove who owns what.', payoff: 'Harmon’s legal story begins to disintegrate.', requirements: [{type:'facility',id:'cyber_suite',label:'Build a Cyber Suite'},{type:'missionTag',tag:'corporate',target:2,label:'Complete 2 corporate operations'}] },
      { title: 'Take the Air', directive: 'Seize a broadcast route and enough infrastructure to carry the signal.', payoff: 'The city can no longer mute you.', requirements: [{type:'missionTag',tag:'broadcast',target:1,label:'Complete a broadcast operation'},{type:'missionTag',tag:'infrastructure',target:2,label:'Complete 2 infrastructure operations'}] },
      { title: 'Everyone Hears It', directive: 'Build a legend large enough to make the final transmission matter.', payoff: 'For one impossible minute, all of Port Mercy resonates with the stolen song.', requirements: [{type:'successes',target:8,label:'Complete 8 successful operations'},{type:'stat',stat:'notoriety',target:30,label:'Reach 30 Notoriety'}] },
    ],
  },
  silhouette: {
    id: 'silhouette', title: 'THE SIX NAMES',
    background: 'For seventeen years the operative now called The Silhouette served a domestic programme that officially did not exist. When its directors ordered her erased, she disappeared first. Six signatures authorised the order.',
    motive: 'She will dismantle the programme without becoming the weapon it trained her to be. Each name will lose its secrets, protection and power — not necessarily its life.',
    ambition: 'Erase every official route back to her Legion, expose the six architects of the programme, and replace their hidden network with one only she controls.',
    preferredTags: ['government', 'data', 'infiltration', 'evidence'], focusFacility: 'intel_room',
    chapters: [
      { title: 'Leave No File', directive: 'Build a command post and acquire the first official records connected to the programme.', payoff: 'The first name on the list becomes vulnerable.', requirements: [{type:'facility',id:'command_centre',label:'Build a Command Centre'},{type:'missionTag',tag:'government',target:1,label:'Complete a government operation'}] },
      { title: 'Map the Programme', directive: 'Build an Intelligence Room and collect data from institutions that still serve the six.', payoff: 'The invisible organisation finally has an outline.', requirements: [{type:'facility',id:'intel_room',label:'Build an Intelligence Room'},{type:'missionTag',tag:'data',target:2,label:'Complete 2 data operations'}] },
      { title: 'Turn the Locks', directive: 'Remove evidence against the Legion while taking leverage from the people hunting it.', payoff: 'The programme’s own safeguards now protect you.', requirements: [{type:'missionTag',tag:'evidence',target:2,label:'Complete 2 evidence operations'},{type:'stat',stat:'infamy',target:18,label:'Reach 18 Infamy'}] },
      { title: 'Six Names, No Masters', directive: 'Complete enough precise operations to make the network yours without becoming a public target.', payoff: 'The last name is crossed out. The Silhouette answers to no one.', requirements: [{type:'successes',target:8,label:'Complete 8 successful operations'},{type:'stat',stat:'influence',target:12,label:'Reach 12 Influence'}] },
    ],
  },
};
