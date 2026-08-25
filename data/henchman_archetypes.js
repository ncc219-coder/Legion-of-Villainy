// data/henchman_archetypes.js — Henchman archetype templates (Appendix A.3)
//
// A Henchman is a persistent follower who belongs to a specific Villain and
// matches that Villain's theme (Section 4.2). Henchmen are not a shared
// pool — each Villain's `henchmanTheme` (data/villains_roster.js) points at
// one of these archetype families. Actual Henchman records (id,
// assignedVillainId, generatedOrAuthoredName, loyaltyToVillain, experience,
// injury, status, operations, notableMoments, ...) are generated from these
// templates at recruitment time, up to the owning Villain's henchmanCap.
// This is new content — the legacy prototype had no equivalent concept.

const HENCHMAN_ARCHETYPES = {

  street_muscle: {
    label: 'Street Muscle',
    flavor: 'Loyal, physical, unsubtle. Protects their Villain first and asks questions never.',
    role: 'bodyguard',
    namePool: ['Rook', 'Bruiser', 'Tank', 'Anvil', 'Crusher', 'Bull'],
    baseStats: { bravery: 7, competence: 4 },
    specialistSkills: ['intercept', 'drag downed ally', 'break through barriers'],
  },

  tech_crew: {
    label: 'Tech Crew',
    flavor: 'Nervy, clever, more useful with a console than in a fistfight.',
    role: 'support',
    namePool: ['Patch', 'Byte', 'Static', 'Wire', 'Relay', 'Cipher'],
    baseStats: { bravery: 3, competence: 8 },
    specialistSkills: ['hack terminal', 'disable alarm', 'operate specialist equipment'],
  },

  stagehands: {
    label: 'Stagehands',
    flavor: 'Theatrical, unnervingly quiet, good at appearing exactly where needed.',
    role: 'infiltrator',
    namePool: ['Cue', 'Mask', 'Understudy', 'Curtain', 'Prompt', 'Encore'],
    baseStats: { bravery: 5, competence: 6 },
    specialistSkills: ['create distraction', 'silent movement', 'costume/disguise work'],
  },

  tactical: {
    label: 'Tactical Squad',
    flavor: 'Disciplined, professional, drilled to operate as a unit.',
    role: 'combat_support',
    namePool: ['Vector', 'Echo', 'Flank', 'Line', 'Compass', 'Bearing'],
    baseStats: { bravery: 6, competence: 7 },
    specialistSkills: ['coordinated assault', 'covering fire', 'secure perimeter'],
  },

  cult_of_personality: {
    label: 'Devoted Followers',
    flavor: 'Drawn in by charisma rather than payroll. Fiercely loyal, occasionally unstable.',
    role: 'entourage',
    namePool: ['Acolyte', 'Disciple', 'Voice', 'Shade', 'Herald', 'Whisper'],
    baseStats: { bravery: 5, competence: 5 },
    specialistSkills: ['gather intelligence', 'spread influence', 'absorb risk for their Villain'],
  },
};

// Generates a new Henchman record for a Villain from their henchmanTheme.
// Kept intentionally small — richer generation (traits, injuries, campaign
// history) lands with the full Recruitment/Team milestone.
function generateHenchman(villainId, archetypeKey) {
  const archetype = HENCHMAN_ARCHETYPES[archetypeKey];
  if (!archetype) return null;
  const name = archetype.namePool[Math.floor(Math.random() * archetype.namePool.length)];
  return {
    id: `${villainId}_${archetypeKey}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    assignedVillainId: villainId,
    name,
    role: archetype.role,
    themeVariant: archetypeKey,
    experience: 0,
    loyaltyToVillain: 50,
    competence: archetype.baseStats.competence,
    bravery: archetype.baseStats.bravery,
    specialistSkill: archetype.specialistSkills[Math.floor(Math.random() * archetype.specialistSkills.length)],
    injury: null,
    status: 'available',
    operations: 0,
    rescues: 0,
    captures: 0,
    notableMoments: [],
  };
}
