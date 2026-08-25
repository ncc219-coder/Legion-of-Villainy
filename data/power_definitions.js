// data/power_definitions.js — Reusable power behaviours (Canvas Build Spec §9)
//
// "Powers are verbs" — each power must change how a character moves,
// fights or interacts with the world, not just apply a different-coloured
// damage number. Every Supervillain/Villain composes ONE of these via a
// `powerId` field (see data/supervillains.js / data/villains_roster.js)
// rather than getting bespoke code. PowerSystem.js is what actually reads
// these and touches MissionEngine/RaidEngine state.

const POWER_DEFINITIONS = {
  strength_smash: {
    id: 'strength_smash', label: 'Super Strength',
    targetMode: 'structure',
    effects: ['breakWall', 'carryFaster'],
    desc: 'Can smash through a weak wall to open a shortcut, and carries a downed ally faster than anyone else.',
  },
  speed_dash: {
    id: 'speed_dash', label: 'Super Speed',
    targetMode: 'self',
    effects: ['moveSpeedBonus', 'fastInteract'],
    desc: 'Moves and completes objective interactions faster than anyone else on the team.',
  },
  teleport: {
    id: 'teleport', label: 'Teleportation',
    targetMode: 'point',
    effects: ['bypassWalls', 'emergencyExtract'],
    desc: 'Paths straight through walls other characters have to go around, and can blink to extraction when downed allies cannot.',
  },
  telekinesis: {
    id: 'telekinesis', label: 'Telekinesis',
    targetMode: 'area',
    effects: ['rangedEngage'],
    desc: 'Can strike or restrain enemies at range instead of needing to close to melee distance.',
  },
  ice_control: {
    id: 'ice_control', label: 'Cryokinesis',
    targetMode: 'area',
    effects: ['slowZone'],
    desc: 'Periodically chills the area around itself, slowing nearby enemies.',
  },
  energy_blast: {
    id: 'energy_blast', label: 'Energy Projection',
    targetMode: 'line',
    effects: ['rangedEngage'],
    desc: 'Fights at range with a directed energy attack instead of needing to close to melee distance.',
  },
  stealth: {
    id: 'stealth', label: 'Stealth / Illusion',
    targetMode: 'self',
    effects: ['reducedDetection'],
    desc: 'Guards need to be much closer to notice this character at all.',
  },
  mind_control: {
    id: 'mind_control', label: 'Mind Influence',
    targetMode: 'character',
    effects: ['disableEnemy'],
    desc: 'Can temporarily take a guard out of the fight by seizing their attention.',
  },
};
