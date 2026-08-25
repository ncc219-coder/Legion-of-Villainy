// hero_canvas_art.js — the named heroes' in-world visual language.
//
// Portraits sell character in dossiers. These specs make the same people
// readable at Canvas scale: silhouette, costume palette and a unique power
// signature survive even when the unit is only a tile tall.

const HERO_CANVAS_SPECS = {
  sentinel:  { asset:'assets/canvas_heroes/sentinel.png',  primary:'#111b31', secondary:'#d7aa2d', accent:'#ffe278', powerArt:'scan',    scale:1.02, stature:'athletic' },
  righteous: { asset:'assets/canvas_heroes/righteous.png', primary:'#155bbb', secondary:'#f1c72e', accent:'#fff29a', powerArt:'solar',   scale:1.08, stature:'classic' },
  blur:      { asset:'assets/canvas_heroes/blur.png',      primary:'#10191c', secondary:'#31d66b', accent:'#b5ff86', powerArt:'speed',   scale:.94, stature:'runner' },
  magistrate:{ asset:'assets/canvas_heroes/magistrate.png',primary:'#4a4d54', secondary:'#b99439', accent:'#efe2a5', powerArt:'justice', scale:1.13, stature:'armoured' },
  apex:      { asset:'assets/canvas_heroes/apex.png',      primary:'#c72e32', secondary:'#151a20', accent:'#e7ece9', powerArt:'impact',  scale:1.14, stature:'powerhouse' },
  bulwark:   { asset:'assets/canvas_heroes/bulwark.png',   primary:'#748087', secondary:'#303a3e', accent:'#d9e4e2', powerArt:'armour',  scale:1.18, stature:'tank' },
  nightshade:{ asset:'assets/canvas_heroes/nightshade.png',primary:'#171426', secondary:'#4b2c69', accent:'#936bc2', powerArt:'shadow',  scale:.94, stature:'slim' },
  psybolt:   { asset:'assets/canvas_heroes/psybolt.png',   primary:'#562473', secondary:'#bca5d2', accent:'#e579fa', powerArt:'psychic', scale:.98, stature:'athletic' },
  solara:    { asset:'assets/canvas_heroes/solara.png',    primary:'#f3eee0', secondary:'#dbaa19', accent:'#fff06b', powerArt:'solar',   scale:1.00, stature:'radiant' },
  mediator:  { asset:'assets/canvas_heroes/mediator.png',  primary:'#2d7776', secondary:'#d6e4dd', accent:'#9ee4d0', powerArt:'shield',  scale:1.02, stature:'formal' },
};

function heroCanvasSpec(heroId) {
  return HERO_CANVAS_SPECS[heroId] || null;
}
