// data/vehicles.js — Vehicle catalogue (bible 24.3, Milestone H)
//
// Kept intentionally light: capacity/speed/escape/durability as bible 24.3
// describes, purchased from the Living Lair once a Vehicle Bay is built.
// A vehicle affects mission planning and physical extraction — the best
// owned, undamaged vehicle boosts team extraction speed and straggler
// escape chance (MissionEngine). Deeper vehicle-specific mission behaviour
// (a helicopter opening a rooftop extraction point, a stolen vehicle
// mission objective) is real future content, not implemented here.

const VEHICLES = {
  sedan: {
    id: 'sedan', label: 'Unmarked Sedan', cost: 1500,
    capacity: 2, speedBonus: 0.10, escapeBonus: 0.05, durability: 3,
    role: 'Low-profile insertion', desc: 'Cheap, forgettable, gets the job done. Best for quiet two-person operations.',
  },
  van: {
    id: 'van', label: 'Armoured Van', cost: 3000,
    capacity: 5, speedBonus: 0.0, escapeBonus: 0.15, durability: 6,
    role: 'Full-crew extraction', desc: 'Slow but can carry a full crew, injuries and all, out of danger.',
  },
  motorcycle: {
    id: 'motorcycle', label: 'Tuned Motorcycle', cost: 2000,
    capacity: 1, speedBonus: 0.30, escapeBonus: 0.10, durability: 2,
    role: 'Solo escape', desc: 'Fast and fragile — excellent solo extraction, useless for a crew.',
  },
  helicopter: {
    id: 'helicopter', label: 'Helicopter', cost: 6000,
    capacity: 4, speedBonus: 0.25, escapeBonus: 0.30, durability: 4,
    role: 'Rapid aerial extraction', desc: 'Excellent until a flying hero shows up.',
  },
};
