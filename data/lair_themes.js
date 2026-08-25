// Villain-specific headquarters art direction. Each theme combines a real
// generated PNG floor plate with deterministic Canvas colours and motifs so
// every dynamically-built room still belongs to the chosen Supervillain.

const LAIR_THEMES = {
  permafrost: {
    id:'permafrost', name:'Glacial Dominion', sanctumName:'Cryo Chamber', motif:'ice',
    texture:'assets/lair_themes/permafrost-floor.png', textureAlpha:.34,
    floor:'#7198a7', floorAlt:'#8db2bd', corridor:'#597b89', ink:'#102b38',
    wall:'#456b7b', wallTop:'#b9e4e9', accent:'#74e1f2', glow:'#d9fbff',
    roomFloor:'#aecbd0', roomInset:'#d7edf0', door:'#74cfe1',
    identity:'A headquarters treated as a thermal machine: precise, cold and clinically ordered.',
    sanctum:'The refrigeration heart of the lair. Its circulating cold makes every adjoining room feel engineered rather than inhabited.',
  },
  mayhem: {
    id:'mayhem', name:'Beautiful Chaos', sanctumName:'The Stage', motif:'impact',
    texture:'assets/lair_themes/mayhem-floor.png', textureAlpha:.30,
    floor:'#4f414a', floorAlt:'#65505c', corridor:'#382f36', ink:'#1b1017',
    wall:'#57354f', wallTop:'#d64bb4', accent:'#ffd633', glow:'#ff76d2',
    roomFloor:'#7b596d', roomInset:'#a76e91', door:'#ffcc32',
    identity:'Half command post and half performance venue, with every corridor composed for an entrance.',
    sanctum:'A trap-filled private stage from which Mayhem can turn planning, punishment and celebration into the same show.',
  },
  gizmatic: {
    id:'gizmatic', name:'Superior Engineering', sanctumName:'The Workshop', motif:'circuit',
    texture:'assets/lair_themes/gizmatic-floor.png', textureAlpha:.33,
    floor:'#49664f', floorAlt:'#59755b', corridor:'#334c3b', ink:'#17251b',
    wall:'#496044', wallTop:'#c29d51', accent:'#e6be55', glow:'#a7ee85',
    roomFloor:'#6f8767', roomInset:'#9eaa76', door:'#d3a646',
    identity:'A continuously revised prototype where corridors double as cable runs and no mechanism is ever truly finished.',
    sanctum:'The original workroom: drafting table, impossible apparatus and several devices whose purpose changes when questioned.',
  },
  pulsewave: {
    id:'pulsewave', name:'Everything Louder', sanctumName:'The Sound Studio', motif:'sound',
    texture:'assets/lair_themes/pulsewave-floor.png', textureAlpha:.31,
    floor:'#8b4d26', floorAlt:'#a85f2b', corridor:'#61371f', ink:'#2b170e',
    wall:'#6f3a20', wallTop:'#e39a3b', accent:'#ffd16a', glow:'#fff0a8',
    roomFloor:'#b56a30', roomInset:'#d79043', door:'#ffb84f',
    identity:'A criminal headquarters laid out like a recording complex, with cables, acoustic baffling and dangerous resonance everywhere.',
    sanctum:'A soundproofed studio built for maximum volume, citywide broadcasts and frequencies capable of breaking more than glass.',
  },
  silhouette: {
    id:'silhouette', name:'The Code', sanctumName:'Terminal 7', motif:'shadow',
    texture:'assets/lair_themes/silhouette-floor.png', textureAlpha:.38,
    floor:'#252941', floorAlt:'#303553', corridor:'#191d31', ink:'#0b0e19',
    wall:'#30364e', wallTop:'#717aa0', accent:'#8e9be6', glow:'#c8cff9',
    roomFloor:'#343a5b', roomInset:'#4b5279', door:'#7886c9',
    identity:'A headquarters designed to leave incomplete memories: blind angles, concealed seams and rooms that seem quieter than they should.',
    sanctum:'Terminal 7 officially does not exist. The room is equal parts operations centre, dead drop and architectural misdirection.',
  },
};

function currentLairTheme() {
  const id = typeof LegionState !== 'undefined' ? LegionState.personnel?.supervillain?.id : null;
  return LAIR_THEMES[id] || LAIR_THEMES.permafrost;
}
