// Strict overhead raster sprites for the five playable Legion founders.
// Simulation, direction, powers and status effects remain live Canvas layers.

const SUPERVILLAIN_CANVAS_SPECS = {
  permafrost:{ asset:'assets/canvas_supervillains/permafrost.png', scale:1.07 },
  mayhem:    { asset:'assets/canvas_supervillains/mayhem.png',     scale:1.08 },
  gizmatic:  { asset:'assets/canvas_supervillains/gizmatic.png',   scale:1.02 },
  pulsewave: { asset:'assets/canvas_supervillains/pulsewave.png',  scale:1.05 },
  silhouette:{ asset:'assets/canvas_supervillains/silhouette.png', scale:1.02 },
};

function supervillainCanvasSpec(id) {
  return SUPERVILLAIN_CANVAS_SPECS[id] || null;
}
