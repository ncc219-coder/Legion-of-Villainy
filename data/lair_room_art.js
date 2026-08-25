// Exact-size raster room plates. The tile footprints mirror
// LAIR_ROOM_BLUEPRINTS; LairGeometry remains authoritative for collisions,
// doors, pathfinding and interaction points.

const LAIR_ROOM_ART = {
  signature_chamber:{src:'assets/lair_rooms/signature_chamber.webp',w:4,h:3},
  command_centre:{src:'assets/lair_rooms/command_centre.webp',w:4,h:3},
  intel_room:{src:'assets/lair_rooms/intel_room.webp',w:3,h:3},
  cyber_suite:{src:'assets/lair_rooms/cyber_suite.webp',w:3,h:3},
  research_lab:{src:'assets/lair_rooms/research_lab.webp',w:4,h:3},
  workshop:{src:'assets/lair_rooms/workshop.webp',w:4,h:3},
  vehicle_bay:{src:'assets/lair_rooms/vehicle_bay.webp',w:5,h:4},
  barracks:{src:'assets/lair_rooms/barracks.webp',w:4,h:3},
  villain_quarters:{src:'assets/lair_rooms/villain_quarters.webp',w:3,h:3},
  medical_bay:{src:'assets/lair_rooms/medical_bay.webp',w:3,h:3},
  vault:{src:'assets/lair_rooms/vault.webp',w:3,h:3},
  holding_cells:{src:'assets/lair_rooms/holding_cells.webp',w:4,h:3},
  security_control:{src:'assets/lair_rooms/security_control.webp',w:3,h:3},
  training_room:{src:'assets/lair_rooms/training_room.webp',w:4,h:3},
  meeting_room:{src:'assets/lair_rooms/meeting_room.webp',w:4,h:3},
  escape_tunnel:{src:'assets/lair_rooms/escape_tunnel.webp',w:3,h:3},
  containment_wing:{src:'assets/lair_rooms/containment_wing.webp',w:5,h:4},
};

// The Personal Sanctum is the visual heart of a campaign. Each leader owns a
// different plate with the same authoritative 4×3 geometry, so changing the
// Supervillain changes the room without changing doors, pathing or save data.
const LAIR_SIGNATURE_ART = {
  permafrost:{src:'assets/lair_rooms/signature_chamber_permafrost.webp',w:4,h:3},
  mayhem:{src:'assets/lair_rooms/signature_chamber_mayhem.webp',w:4,h:3},
  gizmatic:{src:'assets/lair_rooms/signature_chamber_gizmatic.webp',w:4,h:3},
  pulsewave:{src:'assets/lair_rooms/signature_chamber_pulsewave.webp',w:4,h:3},
  silhouette:{src:'assets/lair_rooms/signature_chamber_silhouette.webp',w:4,h:3},
};

function lairRoomArtSpec(facilityId,themeId=null) {
  if(facilityId==='signature_chamber'&&themeId&&LAIR_SIGNATURE_ART[themeId])return LAIR_SIGNATURE_ART[themeId];
  return LAIR_ROOM_ART[facilityId];
}
