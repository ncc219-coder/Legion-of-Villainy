// data/rival_factions.js — Rival Supervillain factions (bible 23, Milestone G)
//
// Rival Supervillains are peers, not recruits (bible 23.2) — they're
// negotiated with, not hired. War/Joint Operation/Conquest are real bible
// 23.1 interaction types that need their own mission/combat support; they
// are listed as comingSoon rather than silently absent, consistent with
// how mission locations and raid attacker types were scoped in earlier
// milestones. Information Deal, Non-Aggression Pact, Temporary Alliance
// and Sabotage are implemented now.

const RIVAL_FACTIONS = {
  crimson_hand: {
    id: 'crimson_hand', name: 'The Crimson Hand', leaderName: 'Doctor Malice',
    archetype: 'Occult crime syndicate', colorHex: '#aa2244',
    description: 'A secretive network built on blackmail, old money and older rituals.',
  },
  iron_combine: {
    id: 'iron_combine', name: 'The Iron Combine', leaderName: 'Foreman Cross',
    archetype: 'Industrial arms and smuggling operation', colorHex: '#889944',
    description: 'Runs the docks from the shadows — weapons, vehicles, muscle for hire.',
  },
};
