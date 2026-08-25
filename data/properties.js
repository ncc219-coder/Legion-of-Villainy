// data/properties.js — Lair property catalogue (bible 5.2)
//
// The free "stay at home" option is always available and is a legitimate
// high-risk choice (preserves cash, weak on space/secrecy/defence), not a
// joke option. Bounds are the buildable interior grid, in tiles.

const PROPERTIES = {
  home: {
    id: 'home',
    name: 'Home',
    cost: 0,
    bounds: { cols: 10, rows: 8 },
    secrecy: 2, defense: 1, expansion: 1,
    strength: 'Preserves all starting capital; no purchase cost.',
    weakness: 'Tiny, vulnerable, identity exposure risk, little expansion.',
  },

  lockup_garage: {
    id: 'lockup_garage',
    name: 'Lock-up Garage',
    cost: 1200,
    bounds: { cols: 12, rows: 9 },
    secrecy: 6, defense: 2, expansion: 2,
    strength: 'Cheap, discreet, good vehicle access.',
    weakness: 'Very limited room and poor internal defence.',
  },

  abandoned_workshop: {
    id: 'abandoned_workshop',
    name: 'Abandoned Workshop',
    cost: 2600,
    bounds: { cols: 15, rows: 11 },
    secrecy: 4, defense: 3, expansion: 4,
    strength: 'Flexible floor area, workbench potential.',
    weakness: 'Weak perimeter, visible industrial activity.',
  },

  docklands_warehouse: {
    id: 'docklands_warehouse',
    name: 'Docklands Warehouse',
    cost: 4800,
    bounds: { cols: 20, rows: 14 },
    secrecy: 3, defense: 5, expansion: 7,
    strength: 'Large, expandable, excellent vehicle access.',
    weakness: 'Higher police/criminal activity and easier surveillance.',
  },

  underground_station: {
    id: 'underground_station',
    name: 'Disused Underground Station',
    cost: 8500,
    bounds: { cols: 24, rows: 17 },
    secrecy: 9, defense: 7, expansion: 5,
    strength: 'Hidden, naturally defensible, strong containment potential.',
    weakness: 'Expensive expansion and awkward vehicle/logistics access.',
  },
};
