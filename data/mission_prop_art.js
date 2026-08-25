// Strict 90-degree overhead raster furniture for each mission environment.
// These images replace presentation only; arena.grid remains authoritative
// for collision, cover, pathfinding, wall breach and tactical orders.

const MISSION_PROP_ART = {
  bank:      {src:'assets/mission_props/bank_counter.webp'},
  docks:     {src:'assets/mission_props/docks_container.webp'},
  lab:       {src:'assets/mission_props/lab_station.webp'},
  prison:    {src:'assets/mission_props/prison_barrier.webp'},
  museum:    {src:'assets/mission_props/museum_case.webp'},
  police_hq: {src:'assets/mission_props/police_desk.webp'},
  corporate: {src:'assets/mission_props/corporate_cubicle.webp'},
};

// Illustrated architectural layers are kept separate from furniture so the
// mission grid can still open walls, move objectives and change routes.
const MISSION_ENVIRONMENT_ART = {
  bank: {
    floor:'assets/mission_environments/bank/floor.webp',
    wall:'assets/mission_environments/bank/wall.webp',
    objective:'assets/mission_environments/bank/safe.png',
  },
};
