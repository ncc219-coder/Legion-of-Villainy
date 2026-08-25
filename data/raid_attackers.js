// data/raid_attackers.js — Raid attacker profiles (bible 10.1)
//
// Milestone C implements 'police' fully — the most common, lowest-stakes
// attacker, matching the Milestone C acceptance criterion. The others are
// listed now (so objective/UI code has real ids to branch on) but come
// online in later milestones once heroes/agencies/rivals have the
// supporting systems (Milestone E/G) their raids depend on.

const RAID_ATTACKER_TYPES = {
  police: {
    id: 'police', label: 'Port Mercy PD', comingSoon: false,
    colorHex: '#3366cc',
    unitCount: [2, 4],
    unitStats: { power: 4, hp: 3, speed: 2.6 },
    objectives: ['seize_vault', 'shutdown_facility', 'arrest_leader'],
    warningSeconds: 3,
  },
  street_hero: {
    id: 'street_hero', label: 'Street-Level Hero', comingSoon: true,
    colorHex: '#dd4444',
    objectives: ['rescue_captive', 'arrest_leader', 'destroy_device'],
  },
  major_hero_team: {
    id: 'major_hero_team', label: 'Hero Team', comingSoon: true,
    colorHex: '#ffaa00',
    objectives: ['neutralise_threat', 'recover_captives', 'dismantle_project'],
  },
  agency: {
    id: 'agency', label: 'Government Agency', comingSoon: true,
    colorHex: '#66cc66',
    objectives: ['seize_research', 'capture_powered_personnel', 'acquire_intelligence'],
  },
  rival_supervillain: {
    id: 'rival_supervillain', label: 'Rival Supervillain', comingSoon: true,
    colorHex: '#cc44cc',
    objectives: ['steal_technology', 'poach_villain', 'destroy_facilities'],
  },
};
