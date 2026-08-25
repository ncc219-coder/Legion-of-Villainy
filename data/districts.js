// data/districts.js

const DISTRICTS = {

  harbour: {
    id: 'harbour', name: 'Harbour & Port District',
    backdrop: 'combat_harbour.png',
    desc: 'Container ships, freight yards, and organised crime. Money moves through here without asking questions.',
    wealth: 60, security: 50,
    mapX: 35, mapY: 80,
    color: '#2299cc',
    deployYield: { cash:150, notoriety:3, heat:6, research:0 },
  },

  financial: {
    id: 'financial', name: 'Financial District',
    backdrop: 'combat_financial.png',
    desc: 'The money never sleeps. Neither does the security.',
    wealth: 90, security: 80,
    mapX: 52, mapY: 26,
    color: '#f5e642',
    deployYield: { cash:120, notoriety:4, heat:10, research:0 },
  },

  midtown: {
    id: 'midtown', name: 'Midtown',
    backdrop: 'combat_midtown.png',
    desc: 'The beating heart of Goldenharbour. Everyone passes through here.',
    wealth: 70, security: 65,
    mapX: 40, mapY: 38,
    color: '#ff8c00',
    deployYield: { cash:110, notoriety:8, heat:9, research:0 },
  },

  uptown: {
    id: 'uptown', name: 'Uptown Residential',
    backdrop: 'combat_midtown.png',
    desc: 'Old money, new security systems. The kind of neighbourhood that votes for more police.',
    wealth: 80, security: 55,
    mapX: 30, mapY: 18,
    color: '#88cc44',
    deployYield: { cash:90, notoriety:5, heat:7, research:2 },
  },

  riverside: {
    id: 'riverside', name: 'Riverside',
    backdrop: 'combat_oldquarter.png',
    desc: 'Waterfront bars, artists, and people who ask no questions. Low security, high opportunity.',
    wealth: 40, security: 30,
    mapX: 16, mapY: 42,
    color: '#44aacc',
    deployYield: { cash:80, notoriety:4, heat:4, research:0 },
  },

  industrial: {
    id: 'industrial', name: 'Industrial Zone',
    backdrop: 'combat_industrial.png',
    desc: 'Factories, depots, and infrastructure. What it lacks in glamour it makes up for in useful materials.',
    wealth: 50, security: 45,
    mapX: 76, mapY: 18,
    color: '#cc6622',
    deployYield: { cash:130, notoriety:4, heat:7, research:3 },
  },

  university: {
    id: 'university', name: 'University Heights',
    backdrop: 'combat_university.png',
    desc: 'Brilliant minds. Inadequate security. Excellent research.',
    wealth: 55, security: 40,
    mapX: 80, mapY: 38,
    color: '#9944cc',
    deployYield: { cash:80, notoriety:3, heat:4, research:12 },
  },

  government: {
    id: 'government', name: 'Government Quarter',
    backdrop: 'combat_government.png',
    desc: 'Power, bureaucracy, and people who believe the law protects them.',
    wealth: 75, security: 85,
    mapX: 70, mapY: 46,
    color: '#cc2244',
    deployYield: { cash:100, notoriety:6, heat:8, research:5 },
  },

  broadcast: {
    id: 'broadcast', name: 'Broadcast Hill',
    backdrop: 'combat_midtown.png',
    desc: 'Media towers, television studios, and the people who shape public opinion.',
    wealth: 65, security: 50,
    mapX: 54, mapY: 50,
    color: '#dd44aa',
    deployYield: { cash:90, notoriety:12, heat:8, research:0 },
  },

  southshore: {
    id: 'southshore', name: 'Southshore',
    backdrop: 'combat_oldquarter.png',
    desc: 'Residential sprawl along the bay. High density, low oversight.',
    wealth: 45, security: 35,
    mapX: 76, mapY: 55,
    color: '#cc8844',
    deployYield: { cash:70, notoriety:3, heat:3, research:0 },
  },

  oldquarter: {
    id: 'oldquarter', name: 'Old Town',
    backdrop: 'combat_oldquarter.png',
    desc: 'Historic streets, underground connections. People remember when this city was run differently.',
    wealth: 45, security: 35,
    mapX: 38, mapY: 52,
    color: '#aa8844',
    deployYield: { cash:95, notoriety:5, heat:4, research:0 },
  },

  parkside: {
    id: 'parkside', name: 'Parkside',
    backdrop: 'combat_oldquarter.png',
    desc: 'Green spaces, community groups, and neighbourhood watch volunteers.',
    wealth: 35, security: 25,
    mapX: 16, mapY: 55,
    color: '#44aa44',
    deployYield: { cash:60, notoriety:4, heat:3, research:2 },
  },
};
