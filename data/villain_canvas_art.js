// Strict plan-view raster sprites for named recruited villains.
const VILLAIN_CANVAS_SPECS = {
  knuckledust: { asset:'assets/canvas_villains/knuckledust.png', scale:1.12 },
  static_cling:{ asset:'assets/canvas_villains/static_cling.png',scale:.98 },
  mime:        { asset:'assets/canvas_villains/mime.png',        scale:.96 },
  frostbite:   { asset:'assets/canvas_villains/frostbite.png',   scale:1.04 },
  puppeteer:   { asset:'assets/canvas_villains/puppeteer.png',   scale:1.00 },
  circuit_breaker:{ asset:'assets/canvas_villains/circuit_breaker.png',scale:.98 },
  wraith:      { asset:'assets/canvas_villains/wraith.png',      scale:.96 },
  the_broker:  { asset:'assets/canvas_villains/the_broker.png',  scale:.96 },
  ironclad:    { asset:'assets/canvas_villains/ironclad.png',    scale:1.14 },
  baroness_blunt:{ asset:'assets/canvas_villains/baroness_blunt.png',scale:.98 },
  counterfeit: { asset:'assets/canvas_villains/counterfeit.png', scale:.94 },
  darkzone:    { asset:'assets/canvas_villains/darkzone.png',    scale:1.02 },
  dr_crane:    { asset:'assets/canvas_villains/dr_crane.png',    scale:.96 },
  the_fixer:   { asset:'assets/canvas_villains/the_fixer.png',   scale:.98 },
  doctor_ache: { asset:'assets/canvas_villains/doctor_ache.png', scale:1.00 },
  the_general: { asset:'assets/canvas_villains/the_general.png', scale:1.04 },
};
function villainCanvasSpec(id) { return VILLAIN_CANVAS_SPECS[id] || null; }
