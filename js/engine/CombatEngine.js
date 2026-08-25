// CombatEngine.js — Full turn-based combat system v2

const CombatEngine = {

  // ── APPROACH MATCHUPS ─────────────────────────────────────
  APPROACH_MATCHUPS: {
    brute:   { methodical:1.2, aggressive:1.0, unpredictable:0.9, relentless:0.8, dominant:0.7 },
    cunning: { methodical:1.4, aggressive:1.1, unpredictable:0.8, relentless:1.2, dominant:1.3 },
    stealth: { methodical:1.1, aggressive:1.3, unpredictable:1.0, relentless:0.9, dominant:1.2 },
  },

  // ── ENVIRONMENTS ──────────────────────────────────────────
  ENVIRONMENTS: {
    financial:  { name:'Marble Halls',      desc:'Knockback effects deal double damage.',        effects:{ knockbackMod:2.0 } },
    harbour:    { name:'Rain and Fog',       desc:'Speed -2 all. Cunning abilities +15%.',        effects:{ speedPenalty:2, cunningBonus:0.15 } },
    industrial: { name:'Live Machinery',     desc:'+4 environment damage per turn to everyone.',  effects:{ environmentDamage:4, bruteExplosionChance:0.10 } },
    oldquarter: { name:'Narrow Streets',     desc:'Only one enemy attacks per turn.',             effects:{ singleEnemyAttack:true, firstStealthAutoHit:true } },
    government: { name:'Police Backup',      desc:'Police fights get reinforcements on turn 5.',  effects:{ reinforcementsOnTurn:5 } },
    midtown:    { name:'Civilian Witnesses', desc:'Brute abilities cost +5 heat each.',           effects:{ bruteHeatCost:5 } },
    university: { name:'Research Labs',      desc:'Cunning characters get one free equipment use.',effects:{ labEquipmentUse:true } },
  },

  // ── FULL MOVE SETS ────────────────────────────────────────
  // Each character has: basic, signature, tactical, desperation (unlock hp<25%), passive
  // Training unlocks additional moves and upgrades existing ones

  MOVES: {

    // ── VILLAINS ─────────────────────────────────────────────

    // Dr. Permafrost
    frost_strike: {
      id:'frost_strike', name:'Frost Strike', icon:'❄', category:'basic',
      owner:'permafrost', focusCost:0, type:'attack',
      desc:'Basic ice attack. 15% chance to slow target.',
      effect(a,t,s){ const d=Math.round(a.power*1.1); t.hp=Math.max(0,t.hp-d); if(Math.random()<0.15) t.statuses.push({type:'slowed',turnsLeft:1,speedMod:-2}); return {log:`${a.name} strikes with ice — ${d} damage.${Math.random()<0.15?' Target slowed.':''}`,damage:d}; },
    },
    glacial_grip: {
      id:'glacial_grip', name:'Glacial Grip', icon:'🧊', category:'signature',
      owner:'permafrost', focusCost:2, type:'status',
      desc:'Target frozen — skips next turn.',
      effect(a,t,s){ t.statuses.push({type:'frozen',turnsLeft:1}); return {log:`Permafrost encases ${t.name} in ice. They cannot move.`,damage:0}; },
    },
    arctic_aura: {
      id:'arctic_aura', name:'Arctic Aura', icon:'🌨', category:'tactical',
      owner:'permafrost', focusCost:1, type:'aoe',
      desc:'Reduce all enemy speeds by 3 for 1 round.',
      effect(a,t,s){ s.enemySide.forEach(e=>{e.statuses.push({type:'slowed',turnsLeft:1,speedMod:-3})}); return {log:`A wave of cold radiates out. All enemies slowed.`,damage:0}; },
    },
    absolute_zero: {
      id:'absolute_zero', name:'Absolute Zero', icon:'💠', category:'desperation',
      owner:'permafrost', focusCost:0, type:'aoe',
      desc:'Freeze ALL enemies and deal massive damage. Once per combat.',
      effect(a,t,s){ let total=0; s.enemySide.forEach(e=>{const d=Math.round(a.power*2.5); e.hp=Math.max(0,e.hp-d); e.statuses.push({type:'frozen',turnsLeft:1}); total+=d;}); return {log:`ABSOLUTE ZERO. ${total} total damage. All enemies frozen.`,damage:total}; },
    },

    // Madam Mayhem
    chaos_slap: {
      id:'chaos_slap', name:'Chaos Slap', icon:'🎭', category:'basic',
      owner:'mayhem', focusCost:0, type:'attack',
      desc:'Always hits. Slightly lower base damage.',
      effect(a,t,s){ const d=Math.round(a.power*1.0); t.hp=Math.max(0,t.hp-d); return {log:`Mayhem slaps ${t.name} — ${d} damage. It always hits. She planned it that way.`,damage:d,guaranteedHit:true}; },
    },
    beautiful_chaos: {
      id:'beautiful_chaos', name:'Beautiful Chaos', icon:'🌀', category:'signature',
      owner:'mayhem', focusCost:2, type:'buff',
      desc:'All damage ×1.8 this turn. Self takes 8 damage.',
      effect(a,t,s){ a.statuses.push({type:'chaos',turnsLeft:1,damageMod:1.8}); a.hp=Math.max(1,a.hp-8); return {log:`Mayhem embraces the chaos. Everything escalates. +8 damage to herself.`,damage:0}; },
    },
    distraction: {
      id:'distraction', name:'Distraction', icon:'✨', category:'tactical',
      owner:'mayhem', focusCost:1, type:'status',
      desc:'Target loses their next action and is confused.',
      effect(a,t,s){ t.statuses.push({type:'confused',turnsLeft:1,cannotAct:true}); return {log:`${t.name} is utterly distracted. They lose their next action.`,damage:0}; },
    },
    grand_finale: {
      id:'grand_finale', name:'Grand Finale', icon:'💥', category:'desperation',
      owner:'mayhem', focusCost:0, type:'aoe',
      desc:'Hits all enemies ignoring defence. Once per combat.',
      effect(a,t,s){ let total=0; s.enemySide.forEach(e=>{const d=Math.round(a.power*2.0); e.hp=Math.max(0,e.hp-d); total+=d;}); return {log:`THE GRAND FINALE! ${total} total damage, ignoring everything.`,damage:total}; },
    },

    // The Gizmatic
    tactical_strike: {
      id:'tactical_strike', name:'Tactical Strike', icon:'⚙', category:'basic',
      owner:'gizmatic', focusCost:0, type:'attack',
      desc:'Cunning-based attack. Lower damage but higher accuracy.',
      effect(a,t,s){ const d=Math.round((a.power*0.7+a.cunning*0.5)); t.hp=Math.max(0,t.hp-d); return {log:`The Gizmatic's strike lands precisely — ${d} damage. Calculated.`,damage:d}; },
    },
    overload_device: {
      id:'overload_device', name:'Overload Device', icon:'⚡', category:'signature',
      owner:'gizmatic', focusCost:3, type:'attack',
      desc:'85% chance: massive damage. 15%: friendly fire.',
      effect(a,t,s){ if(Math.random()<0.85){const d=Math.round(a.power*3.5); t.hp=Math.max(0,t.hp-d); return {log:`Device overloads — ${d} damage to ${t.name}. Probability confirmed.`,damage:d};} else{const d=Math.round(a.power*2); s.playerSide.forEach(c=>c.hp=Math.max(0,c.hp-Math.round(d/2))); return {log:`Device overloads INCORRECTLY. Friendly fire — ${d} total damage.`,damage:0};} },
    },
    system_hack: {
      id:'system_hack', name:'System Hack', icon:'💻', category:'tactical',
      owner:'gizmatic', focusCost:1, type:'status',
      desc:'Target ability damage -30% for 2 rounds.',
      effect(a,t,s){ t.statuses.push({type:'hacked',turnsLeft:2,abilityMod:0.7}); return {log:`${t.name}'s systems hacked. Ability effectiveness reduced by 30%.`,damage:0}; },
    },
    probability_engine: {
      id:'probability_engine', name:'Probability Engine', icon:'🎯', category:'desperation',
      owner:'gizmatic', focusCost:0, type:'buff',
      desc:'Auto-succeed next 2 actions. Once per combat.',
      effect(a,t,s){ a.statuses.push({type:'guaranteed',turnsLeft:2}); return {log:`Probability Engine activated. Next 2 actions auto-succeed.`,damage:0}; },
    },

    // Pulsewave
    sonic_punch: {
      id:'sonic_punch', name:'Sonic Punch', icon:'🔊', category:'basic',
      owner:'pulsewave', focusCost:0, type:'attack',
      desc:'Single target. Crits on weakened enemies.',
      effect(a,t,s){ const weakened=t.hp/t.maxHp<0.4; const d=Math.round(a.power*(weakened?1.5:1.1)); t.hp=Math.max(0,t.hp-d); return {log:`Pulsewave hits ${t.name} with a sonic punch — ${d} damage.${weakened?' CRITICAL on weakened target!':''}`,damage:d}; },
    },
    sonic_burst: {
      id:'sonic_burst', name:'Sonic Burst', icon:'📢', category:'signature',
      owner:'pulsewave', focusCost:2, type:'aoe',
      desc:'Hits all enemies. 30% stun chance.',
      effect(a,t,s){ let total=0; s.enemySide.forEach(e=>{const d=Math.round(a.power*1.4); e.hp=Math.max(0,e.hp-d); total+=d; if(Math.random()<0.3) e.statuses.push({type:'stunned',turnsLeft:1});}); return {log:`Sonic Burst! ${total} total damage across all enemies.`,damage:total}; },
    },
    frequency_lock: {
      id:'frequency_lock', name:'Frequency Lock', icon:'🎵', category:'tactical',
      owner:'pulsewave', focusCost:1, type:'status',
      desc:'Target takes +20% damage from all sources this round.',
      effect(a,t,s){ t.statuses.push({type:'locked_freq',turnsLeft:1,damageVulnerability:1.2}); return {log:`${t.name} frequency-locked. They take +20% damage this round.`,damage:0}; },
    },
    maximum_volume: {
      id:'maximum_volume', name:'Maximum Volume', icon:'📣', category:'desperation',
      owner:'pulsewave', focusCost:0, type:'aoe',
      desc:'All enemies deafened — 40% miss chance for 2 rounds.',
      effect(a,t,s){ s.enemySide.forEach(e=>e.statuses.push({type:'deafened',turnsLeft:2,missChance:0.4})); return {log:`MAXIMUM VOLUME. All enemies deafened — 40% miss chance for 2 rounds.`,damage:0}; },
    },

    // The Silhouette
    shadow_strike: {
      id:'shadow_strike', name:'Shadow Strike', icon:'🗡', category:'basic',
      owner:'silhouette', focusCost:0, type:'attack',
      desc:'Higher crit chance than normal attack.',
      effect(a,t,s){ const crit=Math.random()<0.3; const d=Math.round(a.power*(crit?1.6:1.0)); t.hp=Math.max(0,t.hp-d); return {log:`${crit?'CRITICAL — ':''}Shadow Strike — ${d} damage.`,damage:d}; },
    },
    vanish: {
      id:'vanish', name:'Vanish', icon:'👻', category:'signature',
      owner:'silhouette', focusCost:2, type:'buff',
      desc:'Next attack guaranteed hit. Dodge next incoming.',
      effect(a,t,s){ a.statuses.push({type:'vanished',turnsLeft:2,guaranteedHit:true,dodgeNext:true}); return {log:`The Silhouette disappears. There is no trace.`,damage:0}; },
    },
    evidence_removal: {
      id:'evidence_removal', name:'Evidence Removal', icon:'🧹', category:'tactical',
      owner:'silhouette', focusCost:1, type:'support',
      desc:'Clears all negative statuses from one ally.',
      effect(a,t,s){ const ally=s.playerSide.find(c=>c.id===t?.id&&c.statuses.length>0)||s.playerSide.find(c=>c.statuses.some(st=>['frozen','stunned','hacked','locked','confused'].includes(st.type))); if(ally){ally.statuses=ally.statuses.filter(st=>!['frozen','stunned','hacked','locked','confused','slowed'].includes(st.type)); return {log:`The Silhouette erases all evidence of ${ally.name}'s vulnerabilities.`,damage:0};} return {log:`No statuses to clear.`,damage:0}; },
    },
    ghost_protocol: {
      id:'ghost_protocol', name:'Ghost Protocol', icon:'🌫', category:'desperation',
      owner:'silhouette', focusCost:0, type:'buff',
      desc:'Entire team untargetable for 1 round. Once per combat.',
      effect(a,t,s){ s.playerSide.forEach(c=>c.statuses.push({type:'phased',turnsLeft:1,untargetable:true})); return {log:`GHOST PROTOCOL. Entire team phases out. Enemies cannot target anyone this round.`,damage:0}; },
    },

    // ── HENCHMEN ──────────────────────────────────────────────

    // Knuckledust
    haymaker: {
      id:'haymaker', name:'Haymaker', icon:'👊', category:'basic',
      owner:'knuckledust', focusCost:0, type:'attack',
      desc:'Double power. Cannot use next turn.',
      effect(a,t,s){ const d=Math.round(a.power*2.2); t.hp=Math.max(0,t.hp-d); a.statuses.push({type:'tired',turnsLeft:1,cannotAct:true}); return {log:`HAYMAKER — ${d} damage. Knuckledust is winded.`,damage:d}; },
    },
    taunt: {
      id:'taunt', name:'Taunt', icon:'😤', category:'tactical',
      owner:'knuckledust', focusCost:1, type:'status',
      desc:'All enemies must target Knuckledust for 1 round.',
      effect(a,t,s){ s.enemySide.forEach(e=>e.statuses.push({type:'taunted',turnsLeft:1,forcedTarget:a.id})); return {log:`Knuckledust roars. All enemies turn on him.`,damage:0}; },
    },
    rally: {
      id:'rally', name:'Rally', icon:'✊', category:'support',
      owner:'knuckledust', focusCost:1, type:'support',
      desc:'Give +2 Focus to all allies.',
      effect(a,t,s){ s.playerSide.forEach(c=>{if(c.id!==a.id) c.focus=Math.min(c.maxFocus,c.focus+2);}); return {log:`"LET'S GO!" Knuckledust rallies the team. All allies gain +2 Focus.`,damage:0}; },
    },
    seismic_slam: {
      id:'seismic_slam', name:'Seismic Slam', icon:'💥', category:'unlockable',
      owner:'knuckledust', focusCost:2, type:'aoe',
      desc:'UNLOCKED via training. AoE damage + knockback.',
      trainingRequired:{path:'strength',level:3},
      effect(a,t,s){ let total=0; s.enemySide.forEach(e=>{const d=Math.round(a.power*1.6); e.hp=Math.max(0,e.hp-d); e.statuses.push({type:'knocked_back',turnsLeft:1}); total+=d;}); return {log:`SEISMIC SLAM! ${total} total damage. All enemies knocked back.`,damage:total}; },
    },

    // The Mime
    illusory_strike: {
      id:'illusory_strike', name:'Illusory Strike', icon:'🎭', category:'basic',
      owner:'mime', focusCost:0, type:'attack',
      desc:'40% chance to attack twice.',
      effect(a,t,s){ const d=Math.round(a.power*1.0); t.hp=Math.max(0,t.hp-d); if(Math.random()<0.4){t.hp=Math.max(0,t.hp-d); return {log:` [The Mime strikes twice — ${d*2} total damage]`,damage:d*2};} return {log:` [The Mime strikes — ${d} damage]`,damage:d}; },
    },
    illusory_double: {
      id:'illusory_double', name:'Illusory Double', icon:'👥', category:'tactical',
      owner:'mime', focusCost:1, type:'status',
      desc:'All enemies miss their next attack.',
      effect(a,t,s){ s.enemySide.forEach(e=>e.statuses.push({type:'confused',turnsLeft:1})); return {log:` `,damage:0}; },
    },
    mirror: {
      id:'mirror', name:'Mirror', icon:'🪞', category:'signature',
      owner:'mime', focusCost:2, type:'special',
      desc:'Copy the last ability used by any combatant.',
      effect(a,t,s){ const last=s.lastAbilityUsed; if(last&&CombatEngine.MOVES[last]){const move=CombatEngine.MOVES[last]; const r=move.effect(a,t,s); return {log:`[The Mime mirrors: ${move.name}] ${r.log}`,damage:r.damage};} return {log:` [The Mime mirrors — nothing to copy]`,damage:0}; },
    },

    // Frostbite
    freeze_ray: {
      id:'freeze_ray', name:'Freeze Ray', icon:'❄', category:'basic',
      owner:'frostbite', focusCost:0, type:'attack',
      desc:'Single target. 20% slow chance.',
      effect(a,t,s){ const d=Math.round(a.power*1.1); t.hp=Math.max(0,t.hp-d); if(Math.random()<0.2) t.statuses.push({type:'slowed',turnsLeft:1,speedMod:-2}); return {log:`Frostbite fires — ${d} damage to ${t.name}.`,damage:d}; },
    },
    ice_wall: {
      id:'ice_wall', name:'Ice Wall', icon:'🧊', category:'tactical',
      owner:'frostbite', focusCost:1, type:'buff',
      desc:'All allies take 40% less damage this round.',
      effect(a,t,s){ s.playerSide.forEach(c=>c.statuses.push({type:'shielded',turnsLeft:1,damageMod:0.6})); return {log:`Ice Wall raised. Incoming damage reduced by 40%.`,damage:0}; },
    },
    cryo_field: {
      id:'cryo_field', name:'Cryo Field', icon:'🌨', category:'signature',
      owner:'frostbite', focusCost:2, type:'aoe',
      desc:'Slow entire enemy team — speed -2 this round.',
      effect(a,t,s){ s.enemySide.forEach(e=>e.statuses.push({type:'slowed',turnsLeft:1,speedMod:-2})); return {log:`Cryo Field — all enemies slowed.`,damage:0}; },
    },

    // Wraith
    phase_strike: {
      id:'phase_strike', name:'Phase Strike', icon:'👻', category:'basic',
      owner:'wraith', focusCost:0, type:'attack',
      desc:'Ignores 50% of target defence and shields.',
      effect(a,t,s){ const shield=t.statuses.find(st=>st.type==='shielded'); const d=shield?Math.round(a.power*1.0):Math.round(a.power*1.0); t.hp=Math.max(0,t.hp-d); return {log:`Phase Strike passes through defences — ${d} damage.`,damage:d}; },
    },
    phase_shift: {
      id:'phase_shift', name:'Phase Shift', icon:'🌫', category:'tactical',
      owner:'wraith', focusCost:1, type:'buff',
      desc:'Untargetable for 1 turn.',
      effect(a,t,s){ a.statuses.push({type:'phased',turnsLeft:1,untargetable:true}); return {log:`Wraith phases out of reality.`,damage:0}; },
    },
    lifedrain: {
      id:'lifedrain', name:'Lifedrain', icon:'🩸', category:'signature',
      owner:'wraith', focusCost:2, type:'attack',
      desc:'Steal 8HP from target, add to own.',
      effect(a,t,s){ const d=Math.min(t.hp,8+Math.round(a.cunning*0.8)); t.hp=Math.max(0,t.hp-d); a.hp=Math.min(a.maxHp,a.hp+d); return {log:`Wraith drains ${d}HP from ${t.name}.`,damage:d}; },
    },

    // Static Cling
    static_discharge: {
      id:'static_discharge', name:'Static Discharge', icon:'⚡', category:'basic',
      owner:'static_cling', focusCost:0, type:'attack',
      desc:'15 damage + 30% stun chance.',
      effect(a,t,s){ const d=15+Math.round(a.cunning*1.5); t.hp=Math.max(0,t.hp-d); const stunned=Math.random()<0.3; if(stunned) t.statuses.push({type:'stunned',turnsLeft:1}); return {log:`Static discharge — ${d} damage.${stunned?' STUNNED!':''}`,damage:d}; },
    },
    chain_lightning: {
      id:'chain_lightning', name:'Chain Lightning', icon:'🌩', category:'tactical',
      owner:'static_cling', focusCost:1, type:'attack',
      desc:'Hits target + chains to another enemy for 60% damage.',
      effect(a,t,s){ const d=Math.round(a.power*1.2); t.hp=Math.max(0,t.hp-d); let chain=0; const other=s.enemySide.find(e=>e.id!==t.id&&e.hp>0); if(other){chain=Math.round(d*0.6); other.hp=Math.max(0,other.hp-chain);} return {log:`Chain Lightning — ${d} to ${t.name}${other?`, ${chain} chains to ${other.name}`:''}!`,damage:d+chain}; },
    },
    discharge_field: {
      id:'discharge_field', name:'Discharge Field', icon:'💫', category:'signature',
      owner:'static_cling', focusCost:2, type:'aoe',
      desc:'All enemies take 8 chip damage.',
      effect(a,t,s){ let tot=0; s.enemySide.forEach(e=>{e.hp=Math.max(0,e.hp-8); tot+=8;}); return {log:`Discharge Field — ${tot} total chip damage.`,damage:tot}; },
    },

    // The Puppeteer
    psychic_bolt: {
      id:'psychic_bolt', name:'Psychic Bolt', icon:'🧠', category:'basic',
      owner:'puppeteer', focusCost:0, type:'attack',
      desc:'Cunning-based. Highest basic damage.',
      effect(a,t,s){ const d=Math.round(a.cunning*1.6); t.hp=Math.max(0,t.hp-d); return {log:`Psychic Bolt — ${d} damage. ${t.name} reels.`,damage:d}; },
    },
    mind_grip: {
      id:'mind_grip', name:'Mind Grip', icon:'🫳', category:'signature',
      owner:'puppeteer', focusCost:3, type:'status',
      desc:'Control target — they attack their own side.',
      effect(a,t,s){ t.statuses.push({type:'controlled',turnsLeft:1}); return {log:`The Puppeteer reaches into ${t.name}'s mind. They will fight for you.`,damage:0}; },
    },
    puppet_strings: {
      id:'puppet_strings', name:'Puppet Strings', icon:'🎪', category:'tactical',
      owner:'puppeteer', focusCost:1, type:'special',
      desc:'Redirect an enemy attack to another enemy.',
      effect(a,t,s){ t.statuses.push({type:'redirected',turnsLeft:1}); return {log:`${t.name}'s attack will be redirected to a random ally.`,damage:0}; },
    },

    // Circuit Breaker
    system_crash: {
      id:'system_crash', name:'System Crash', icon:'💻', category:'basic',
      owner:'circuit_breaker', focusCost:0, type:'attack',
      desc:'Cunning attack. Reduces target Focus by 1.',
      effect(a,t,s){ const d=Math.round(a.cunning*1.2); t.hp=Math.max(0,t.hp-d); t.focus=Math.max(0,t.focus-1); return {log:`System Crash — ${d} damage. ${t.name} loses 1 Focus.`,damage:d}; },
    },
    firewall: {
      id:'firewall', name:'Firewall', icon:'🔥', category:'tactical',
      owner:'circuit_breaker', focusCost:1, type:'buff',
      desc:'One ally gains immunity to status effects for 1 round.',
      effect(a,t,s){ const ally=s.playerSide.find(c=>c.id===t?.id)||a; ally.statuses.push({type:'firewall',turnsLeft:1,statusImmune:true}); return {log:`Firewall active on ${ally.name}. Status immune for 1 round.`,damage:0}; },
    },
    overcharge: {
      id:'overcharge', name:'Overcharge', icon:'⚡', category:'signature',
      owner:'circuit_breaker', focusCost:2, type:'attack',
      desc:'Massive damage. Drains own Focus to 0.',
      effect(a,t,s){ const d=Math.round((a.power+a.cunning)*2); t.hp=Math.max(0,t.hp-d); a.focus=0; return {log:`Overcharge! ${d} damage — all Focus spent.`,damage:d}; },
    },

    // ── HEROES ────────────────────────────────────────────────

    // The Sentinel
    tactical_strike_s: {
      id:'tactical_strike_s', name:'Tactical Strike', icon:'⚖', category:'basic',
      owner:'sentinel', focusCost:0, type:'attack',
      desc:'Builds evidence — 3 hits = stun.',
      effect(a,t,s){ const d=Math.round(a.power*1.1); t.hp=Math.max(0,t.hp-d); t._sentinelHits=(t._sentinelHits||0)+1; const stun=t._sentinelHits>=3; if(stun){t.statuses.push({type:'stunned',turnsLeft:2}); t._sentinelHits=0;} return {log:`Tactical Strike — ${d} damage. Evidence: ${Math.min(t._sentinelHits||0,3)}/3.${stun?' ARREST! Stunned 2 turns.':''}`,damage:d}; },
    },
    evidence_gather: {
      id:'evidence_gather', name:'Evidence Gather', icon:'📋', category:'tactical',
      owner:'sentinel', focusCost:1, type:'status',
      desc:'Mark target — next hit deals +40% damage.',
      effect(a,t,s){ t.statuses.push({type:'marked',turnsLeft:2,damageVulnerability:1.4}); return {log:`${t.name} marked. Next hit +40% damage.`,damage:0}; },
    },
    case_built: {
      id:'case_built', name:'Case Built', icon:'📁', category:'signature',
      owner:'sentinel', focusCost:2, type:'status',
      desc:'If target below 20% HP: instant arrest (remove from combat).',
      effect(a,t,s){ if(t.hp/t.maxHp<=0.2){t.hp=0; t.arrested=true; return {log:`ARREST! The case is complete. ${t.name} is taken into custody.`,damage:t.hp};} t.statuses.push({type:'stunned',turnsLeft:1}); return {log:`The Sentinel builds the case. ${t.name} stunned.`,damage:0}; },
    },
    shield_protocol: {
      id:'shield_protocol', name:'Shield Protocol', icon:'🛡', category:'desperation',
      owner:'sentinel', focusCost:0, type:'buff',
      desc:'Immune to damage for 1 round. Once per combat.',
      effect(a,t,s){ a.statuses.push({type:'shielded',turnsLeft:1,damageMod:0}); return {log:`Sentinel activates shield protocol. Immune to damage this round.`,damage:0}; },
    },

    // Captain Righteous
    righteous_strike: {
      id:'righteous_strike', name:'Righteous Strike', icon:'⚡', category:'basic',
      owner:'righteous', focusCost:0, type:'attack',
      desc:'Solid damage. Bonus if villain is below 50% HP.',
      effect(a,t,s){ const lowPlayer=s.playerSide.some(c=>c.hp/c.maxHp<0.5); const d=Math.round(a.power*(lowPlayer?1.3:1.1)); t.hp=Math.max(0,t.hp-d); return {log:`Righteous Strike — ${d} damage.${lowPlayer?' BONUS damage!':''}`,damage:d}; },
    },
    righteous_fury: {
      id:'righteous_fury', name:'Righteous Fury', icon:'🔥', category:'signature',
      owner:'righteous', focusCost:2, type:'attack',
      desc:'+60% damage when any ally below 30% HP.',
      effect(a,t,s){ const alliesLow=s.enemySide.some(e=>e.hp/e.maxHp<0.3); const d=Math.round(a.power*(alliesLow?2.2:1.5)); t.hp=Math.max(0,t.hp-d); return {log:`"${alliesLow?'FOR MY ALLIES!':'JUSTICE!'}" ${d} damage.`,damage:d}; },
    },
    shield_bash: {
      id:'shield_bash', name:'Shield Bash', icon:'🛡', category:'tactical',
      owner:'righteous', focusCost:1, type:'attack',
      desc:'Damage + stagger — target can\'t use abilities next turn.',
      effect(a,t,s){ const d=Math.round(a.power*0.9); t.hp=Math.max(0,t.hp-d); t.statuses.push({type:'staggered',turnsLeft:1,noAbilities:true}); return {log:`Shield Bash — ${d} damage. ${t.name} staggered.`,damage:d}; },
    },
    last_stand: {
      id:'last_stand', name:'Last Stand', icon:'💪', category:'desperation',
      owner:'righteous', focusCost:0, type:'buff',
      desc:'When below 20%: 30% damage reduction + 50% attack. Once.',
      effect(a,t,s){ a.statuses.push({type:'last_stand',turnsLeft:3,damageMod:0.7,attackMod:1.5}); return {log:`LAST STAND! Captain Righteous refuses to fall.`,damage:0}; },
    },

    // Blur
    speed_hit: {
      id:'speed_hit', name:'Speed Hit', icon:'💨', category:'basic',
      owner:'blur', focusCost:0, type:'attack',
      desc:'Hits twice at reduced power.',
      effect(a,t,s){ const d1=Math.round(a.power*0.7), d2=Math.round(a.power*0.6); t.hp=Math.max(0,t.hp-d1-d2); return {log:`Two hits — ${d1} and ${d2} damage.`,damage:d1+d2}; },
    },
    blitz: {
      id:'blitz', name:'Blitz', icon:'⚡', category:'signature',
      owner:'blur', focusCost:2, type:'attack',
      desc:'Attacks three times at reduced power.',
      effect(a,t,s){ const hits=[0.6,0.5,0.5].map(m=>Math.round(a.power*m)); hits.forEach(d=>t.hp=Math.max(0,t.hp-d)); const total=hits.reduce((a,b)=>a+b,0); return {log:`BLITZ — three hits: ${hits.join('/')}. ${total} total.`,damage:total}; },
    },
    afterimage: {
      id:'afterimage', name:'Afterimage', icon:'🌫', category:'tactical',
      owner:'blur', focusCost:1, type:'buff',
      desc:'Guaranteed dodge next attack.',
      effect(a,t,s){ a.statuses.push({type:'vanished',turnsLeft:1,dodgeNext:true}); return {log:`Blur creates an afterimage. Next attack will miss.`,damage:0}; },
    },
    time_stop: {
      id:'time_stop', name:'Time Stop', icon:'⏱', category:'desperation',
      owner:'blur', focusCost:0, type:'aoe',
      desc:'All enemies skip their next turn. Once.',
      effect(a,t,s){ s.enemySide.forEach(e=>e.statuses.push({type:'stunned',turnsLeft:1})); return {log:`TIME STOP. All enemies frozen in place.`,damage:0}; },
    },

    // Iron Magistrate
    gavel_strike: {
      id:'gavel_strike', name:'Gavel Strike', icon:'⚖', category:'basic',
      owner:'magistrate', focusCost:0, type:'attack',
      desc:'Solid attack. Builds case evidence.',
      effect(a,t,s){ const d=Math.round(a.power*1.1); t.hp=Math.max(0,t.hp-d); t._sentinelHits=(t._sentinelHits||0)+1; return {log:`Gavel Strike — ${d} damage. Evidence: ${t._sentinelHits}/3.`,damage:d}; },
    },
    evidence_lock: {
      id:'evidence_lock', name:'Evidence Lock', icon:'🔒', category:'signature',
      owner:'magistrate', focusCost:2, type:'status',
      desc:'Target cannot use abilities for 2 turns.',
      effect(a,t,s){ t.statuses.push({type:'locked',turnsLeft:2,noAbilities:true}); return {log:`${t.name}'s abilities are legally constrained for 2 turns.`,damage:0}; },
    },
    contempt: {
      id:'contempt', name:'Contempt of Court', icon:'😤', category:'tactical',
      owner:'magistrate', focusCost:1, type:'status',
      desc:'Reduce target Focus to 0.',
      effect(a,t,s){ t.focus=0; return {log:`CONTEMPT OF COURT. ${t.name}'s Focus reduced to zero.`,damage:0}; },
    },
    judgement: {
      id:'judgement', name:'Judgement', icon:'⚖', category:'desperation',
      owner:'magistrate', focusCost:0, type:'aoe',
      desc:'25 damage to all players + random status each. Once.',
      effect(a,t,s){ const statuses=['stunned','confused','slowed','hacked']; let tot=0; s.playerSide.forEach(c=>{c.hp=Math.max(0,c.hp-25); tot+=25; c.statuses.push({type:statuses[Math.floor(Math.random()*statuses.length)],turnsLeft:1});}); return {log:`JUDGEMENT! ${tot} total damage + random statuses.`,damage:tot}; },
    },

    // Apex
    dominate: {
      id:'dominate', name:'Dominate', icon:'👑', category:'basic',
      owner:'apex', focusCost:0, type:'attack',
      desc:'Ignores all dodge and shields.',
      effect(a,t,s){ t.statuses=t.statuses.filter(st=>st.type!=='shielded'&&st.type!=='phased'); const d=Math.round(a.power*1.4); t.hp=Math.max(0,t.hp-d); return {log:`Dominate — ${d} damage. Nothing stops this.`,damage:d}; },
    },
    power_overwhelming: {
      id:'power_overwhelming', name:'Power Overwhelming', icon:'💥', category:'signature',
      owner:'apex', focusCost:2, type:'attack',
      desc:'Massive single target damage.',
      effect(a,t,s){ const d=Math.round(a.power*3.5); t.hp=Math.max(0,t.hp-d); return {log:`POWER OVERWHELMING — ${d} damage.`,damage:d}; },
    },
    intimidate: {
      id:'intimidate', name:'Intimidate', icon:'😱', category:'tactical',
      owner:'apex', focusCost:1, type:'status',
      desc:'All player stats -2 for 2 rounds.',
      effect(a,t,s){ s.playerSide.forEach(c=>c.statuses.push({type:'intimidated',turnsLeft:2,statPenalty:2})); return {log:`Apex INTIMIDATES. All player stats reduced.`,damage:0}; },
    },
    apex_predator: {
      id:'apex_predator', name:'Apex Predator', icon:'🦁', category:'desperation',
      owner:'apex', focusCost:0, type:'special',
      desc:'Heals 20HP and attacks twice.',
      effect(a,t,s){ a.hp=Math.min(a.maxHp,a.hp+20); const d1=Math.round(a.power*1.5), d2=Math.round(a.power*1.2); t.hp=Math.max(0,t.hp-d1-d2); return {log:`APEX PREDATOR — heals 20HP, then ${d1}+${d2}=${d1+d2} damage.`,damage:d1+d2}; },
    },
  },

  // ── CHARACTER MOVE SETS ───────────────────────────────────
  // Returns available moves for a character based on training level
  getMoveSet(charId, role, trainingData={}) {
    const moveMap = {
      // Villains
      permafrost:     ['frost_strike','glacial_grip','arctic_aura','absolute_zero'],
      mayhem:         ['chaos_slap','beautiful_chaos','distraction','grand_finale'],
      gizmatic:       ['tactical_strike','overload_device','system_hack','probability_engine'],
      pulsewave:      ['sonic_punch','sonic_burst','frequency_lock','maximum_volume'],
      silhouette:     ['shadow_strike','vanish','evidence_removal','ghost_protocol'],
      // Henchmen
      knuckledust:    ['haymaker','taunt','rally'],
      mime:           ['illusory_strike','illusory_double','mirror'],
      frostbite:      ['freeze_ray','ice_wall','cryo_field'],
      wraith:         ['phase_strike','phase_shift','lifedrain'],
      static_cling:   ['static_discharge','chain_lightning','discharge_field'],
      puppeteer:      ['psychic_bolt','mind_grip','puppet_strings'],
      circuit_breaker:['system_crash','firewall','overcharge'],
      // Heroes
      sentinel:       ['tactical_strike_s','evidence_gather','case_built','shield_protocol'],
      righteous:      ['righteous_strike','righteous_fury','shield_bash','last_stand'],
      blur:           ['speed_hit','blitz','afterimage','time_stop'],
      magistrate:     ['gavel_strike','evidence_lock','contempt','judgement'],
      apex:           ['dominate','power_overwhelming','intimidate','apex_predator'],
      // Enemy units
      beat_officer:   ['haymaker'],
      armed_response: ['righteous_strike','shield_bash'],
      swat:           ['righteous_strike','evidence_lock'],
      federal_agent:  ['tactical_strike_s','evidence_lock'],
      guard:          ['haymaker'],
      attack_dog:     ['speed_hit'],
      turret:         ['sonic_burst'],
    };

    let moves = (moveMap[charId] || ['haymaker']).slice();

    // Training unlocks
    if (trainingData.strength >= 3 && charId === 'knuckledust') moves.push('seismic_slam');

    return moves.map(id => this.MOVES[id]).filter(Boolean);
  },

  // ── ENVIRONMENTS ──────────────────────────────────────────
  ENEMY_UNITS: {
    beat_officer:   { id:'beat_officer',   name:'Beat Officer',   type:'police',   icon:'👮', stats:{power:4,speed:4,cunning:3,resilience:4}, personality:'aggressive' },
    armed_response: { id:'armed_response', name:'Armed Response', type:'police',   icon:'🔫', stats:{power:7,speed:5,cunning:4,resilience:5}, personality:'methodical' },
    swat:           { id:'swat',           name:'SWAT Officer',   type:'police',   icon:'🪖', stats:{power:8,speed:6,cunning:6,resilience:7}, personality:'methodical' },
    federal_agent:  { id:'federal_agent',  name:'Federal Agent',  type:'police',   icon:'🕶', stats:{power:7,speed:7,cunning:8,resilience:6}, personality:'relentless' },
    guard:          { id:'guard',          name:'Security Guard', type:'security', icon:'💂', stats:{power:4,speed:3,cunning:2,resilience:4}, personality:'aggressive' },
    attack_dog:     { id:'attack_dog',     name:'Attack Dog',     type:'security', icon:'🐕', stats:{power:5,speed:8,cunning:1,resilience:3}, personality:'aggressive' },
    turret:         { id:'turret',         name:'Auto-Turret',    type:'security', icon:'🔫', stats:{power:9,speed:1,cunning:0,resilience:10}, personality:'methodical' },
  },

  // ── COMBAT INIT ───────────────────────────────────────────
  initCombat(trigger, enemyId, districtId, opId, plan) {
    const villain    = GameState.villain;
    const henchmenIn = (plan?.henchmen || []).slice(0,2).map(id=>HENCHMEN[id]).filter(Boolean);

    // For lair raids, add any henchmen assigned as lair defenders
    const lairDefender = (GameState.henchmen||[]).find(id => GameState.henchmanState[id]?.order === 'stay_back');
    if ((trigger==='lair_hero'||trigger==='lair_police') && lairDefender && !henchmenIn.find(h=>h.id===lairDefender)) {
      const h = HENCHMEN[lairDefender];
      if (h) henchmenIn.push(h);
    }

    const playerSide = [this._buildCombatant(villain,'villain')];
    henchmenIn.forEach(h => playerSide.push(this._buildCombatant(h,'henchman')));

    let enemySide;
    if ((trigger==='lair_hero'||trigger==='lair_police') && GameState.pendingRaidSurvivors?.length) {
      // Build enemy side from raid survivors with their actual HP
      enemySide = GameState.pendingRaidSurvivors.map(a => {
        const hero = a.isHero ? HEROES[a.id] : null;
        const base = hero ? this._buildCombatant(hero, 'hero') : {
          id:a.id, name:a.name, role:'henchman',
          portrait:`assets/portraits/heroes/Apex.png`,
          hp:Math.max(10,Math.round(a.hp)), maxHp:Math.max(10,Math.round(a.maxHp||a.hp*1.5)),
          power:a.power||5, speed:a.speed||5, cunning:4, resilience:5,
          focus:2, maxFocus:2, statuses:[],
          colorHex:'#d4171a', isEnemy:true,
          // Give police units actual moves so enemy turns work
          moves: this.getMoveSet('beat_officer','enemy',{}),
          personality:'aggressive',
        };
        if (hero) {
          // Apply actual trap-reduced HP
          base.hp    = Math.max(10, Math.round(a.hp));
          base.maxHp = Math.max(10, Math.round(a.maxHp || a.hp * 1.5));
        }
        // Apply statuses from traps
        if (a.statuses?.length) base.statuses = [...(base.statuses||[]), ...a.statuses.filter(s=>s.turnsLeft>0)];
        return base;
      });
      GameState.pendingRaidSurvivors = null;
    } else {
      enemySide = this._buildEnemySide(trigger, enemyId, districtId);
    }

    // Apply lair sanctum environment
    let env = this.ENVIRONMENTS[districtId] || this.ENVIRONMENTS.midtown;
    if (trigger==='lair_hero'||trigger==='lair_police') {
      const villainStory = GameState.villain?.story;
      const sanctum = typeof VILLAIN_SANCTUMS!=='undefined' ? VILLAIN_SANCTUMS[villainStory] : null;
      if (sanctum?.combatEnvironment) {
        const se = sanctum.combatEnvironment;
        env = { name: se.name, desc: se.desc, effects: se.effects || {} };
        // Apply sanctum effects
        if (se.effects.attackerSpeedPenalty) enemySide.forEach(e=>e.speed=Math.max(1,e.speed-(se.effects.attackerSpeedPenalty||0)));
        if (se.effects.attackerStartConfused) enemySide.forEach(e=>e.statuses.push({type:'confused',turnsLeft:1}));
        if (se.effects.attackerDeafened)      enemySide.forEach(e=>e.statuses.push({type:'deafened',turnsLeft:99,missChance:0.4}));
        if (se.effects.firstAttackerStunned && enemySide[0]) enemySide[0].statuses.push({type:'stunned',turnsLeft:2});
        if (se.effects.villainStartFocusBonus) { const v=playerSide[0]; if(v) v.focus=Math.min(v.maxFocus,(v.focus||0)+(se.effects.villainStartFocusBonus||0)); }
      }
    }

    if (env.effects?.speedPenalty) {
      [...playerSide,...enemySide].forEach(c=>c.speed=Math.max(1,c.speed-env.effects.speedPenalty));
    }

    const locationName = districtId ? (DISTRICTS[districtId]?.name||districtId)
                       : (trigger==='lair_hero'||trigger==='lair_police') ? 'Your Sanctum' : 'Unknown';

    GameState.activeCombat = {
      trigger, enemyId, districtId, opId, plan:plan||{henchmen:[]},
      round: 1, phase: 'prep',
      turnOrder: [], currentTurnIdx: 0,
      environment: env,
      playerSide, enemySide,
      log: [
        `⚡ ${enemySide.map(e=>e.name).join(' & ')} ${trigger==='lair_hero'||trigger==='lair_police'?'breaches your sanctum':'intercepts'} in ${locationName}!`,
        `Environment: ${env.name} — ${env.desc}`,
      ],
      outcome: null,
      desperationUsed: new Set(),
      lastAbilityUsed: null,
      firstStealthUsed: false,
    };

    this._rollInitiative();
    return GameState.activeCombat;
  },

  _buildCombatant(data, role) {
    const stats   = data.stats || {};
    const training = GameState.henchmanState[data.id]?.training || {};
    const scars    = GameState.henchmanState[data.id]?.scar;
    const scarMod  = scars === 'battle_hardened' ? 2 : 0;

    const maxHp = role==='villain' ? 10+(stats.resilience||5)*4
                : role==='henchman'? 8+(stats.resilience||4)*3+scarMod*2
                : 12+(stats.resilience||5)*5;

    const moves = this.getMoveSet(data.id, role, training);

    return {
      id: data.id, name: data.name||data.id, role,
      portrait: role==='villain'   ? `assets/portraits/villains/${data.portrait}`
              : role==='henchman'  ? `assets/portraits/villains/${data.portrait}`
              : `assets/portraits/heroes/${data.portrait||'Apex.png'}`,
      colorHex: data.colorHex||'#aaa',
      icon: data.icon||'?',
      power:      (stats.power||5)      + (training.strength||0),
      speed:      (stats.speed||5)      + (training.agility||0),
      cunning:    (stats.cunning||5)    + (training.cunning||0),
      resilience: (stats.resilience||5) + scarMod,
      hp: maxHp, maxHp,
      focus: 3, maxFocus: 3,
      statuses: [], moves,
      personality: data.personality||'aggressive',
      _sentinelHits: 0,
    };
  },

  _buildEnemySide(trigger, enemyId, districtId) {
    // Lair raid triggers — use survivor HP from trap damage
    if (trigger === 'lair_hero' || trigger === 'lair_police') {
      const survivors = GameState.pendingRaidSurvivors || [];
      GameState.pendingRaidSurvivors = null;

      if (trigger === 'lair_hero') {
        const hero = HEROES[enemyId];
        if (!hero) return [];
        const survivor = survivors.find(s => s.id === hero.id);
        const combatant = this._buildCombatant({...hero}, 'hero');
        // Apply trap damage to combat HP
        if (survivor) {
          const hpRatio = survivor.hp / survivor.maxHp;
          combatant.hp    = Math.max(1, Math.round(combatant.maxHp * hpRatio));
          combatant.maxHp = combatant.maxHp; // keep max for reference
          // Apply any carried statuses from traps
          (survivor.statuses||[]).forEach(s => { if (!combatant.statuses) combatant.statuses=[]; combatant.statuses.push(s); });
        }
        // Add police escort survivors
        const escortSurvivors = survivors.filter(s => s.id !== hero.id && s.hp > 0);
        const escorts = escortSurvivors.map(() => this._buildEnemyUnit('beat_officer')).filter(Boolean);
        return [combatant, ...escorts];
      }

      if (trigger === 'lair_police') {
        // Build police from survivors
        return survivors.filter(s=>s.hp>0).map((s,i) => {
          const unit = this._buildEnemyUnit(i===0?'armed_response':'beat_officer');
          if (unit) {
            const hpRatio = s.hp / s.maxHp;
            unit.hp = Math.max(1, Math.round(unit.maxHp * hpRatio));
            (s.statuses||[]).forEach(st => { if (!unit.statuses) unit.statuses=[]; unit.statuses.push(st); });
          }
          return unit;
        }).filter(Boolean);
      }
    }

    if (trigger==='hero') {
      const hero = HEROES[enemyId];
      if (!hero) return [];
      return [this._buildCombatant({...hero},  'hero')];
    }
    if (trigger==='police') {
      const heat = GameState.heat.local+GameState.heat.city;
      if (heat>=80) return [this._buildEnemyUnit('swat'), this._buildEnemyUnit('armed_response')];
      if (heat>=50) return [this._buildEnemyUnit('armed_response'), this._buildEnemyUnit('beat_officer')];
      return [this._buildEnemyUnit('beat_officer'), this._buildEnemyUnit('beat_officer')];
    }
    if (trigger==='security') {
      const sec = GameEngine.getDistrictSecurityMod(districtId);
      const units = [this._buildEnemyUnit('guard')];
      if (sec>=20) units.push(this._buildEnemyUnit('attack_dog'));
      if (sec>=40) units.unshift(this._buildEnemyUnit('turret'));
      return units;
    }
    return [];
  },

  _buildEnemyUnit(unitId) {
    const u=this.ENEMY_UNITS[unitId]; if(!u) return null;
    const maxHp=8+(u.stats.resilience||4)*3;
    const moves=this.getMoveSet(unitId,'enemy');
    return { id:unitId, name:u.name, role:'enemy', portrait:null, colorHex:'#d4171a',
      icon:u.icon, power:u.stats.power, speed:u.stats.speed, cunning:u.stats.cunning,
      resilience:u.stats.resilience, hp:maxHp, maxHp, focus:3, maxFocus:3,
      statuses:[], moves, personality:u.personality };
  },

  // ── INITIATIVE ────────────────────────────────────────────
  _rollInitiative() {
    const combat = GameState.activeCombat;
    const all    = [...combat.playerSide,...combat.enemySide].filter(c=>c.hp>0);
    combat.turnOrder = all
      .map(c=>({ id:c.id, init:c.speed+Math.random()*3 }))
      .sort((a,b)=>b.init-a.init)
      .map(c=>c.id);
    combat.currentTurnIdx = 0;
  },

  // ── ACTION EXECUTION ──────────────────────────────────────
  executeAction(actorId, moveId, targetId) {
    const combat = GameState.activeCombat;
    const actor  = this._find(actorId);
    const target = targetId ? this._find(targetId) : null;
    const move   = moveId ? this.MOVES[moveId] : null;
    if (!actor) return {logs:[],damage:0,combatOver:false};

    const logs=[], result={logs,damage:0,combatOver:false};

    // Status blocks
    if (actor.statuses.some(s=>s.cannotAct||s.type==='stunned'||s.type==='frozen'||s.type==='tired')) {
      logs.push(`${actor.name} cannot act.`);
      this._advanceTurn(combat);
      return result;
    }

    // Deafened miss chance
    if (actor.statuses.some(s=>s.type==='deafened'&&Math.random()<s.missChance)) {
      logs.push(`${actor.name} misses! (deafened)`);
      this._advanceTurn(combat);
      return result;
    }

    if (!move) { this._advanceTurn(combat); return result; }

    // Desperation check
    if (move.category==='desperation') {
      if (combat.desperationUsed.has(actorId+move.id)) {
        logs.push(`${move.name} already used this combat.`);
        return result;
      }
      if (actor.hp/actor.maxHp>0.25) {
        logs.push(`${move.name} only available below 25% HP.`);
        return result;
      }
      combat.desperationUsed.add(actorId+move.id);
    }

    // Focus check
    if ((move.focusCost||0)>actor.focus) {
      logs.push(`${actor.name} needs ${move.focusCost} Focus (has ${actor.focus}).`);
      return result;
    }

    // Locked ability check
    if (move.category!=='basic'&&actor.statuses.some(s=>s.noAbilities||s.type==='locked'||s.type==='staggered')) {
      logs.push(`${actor.name}'s abilities are locked!`);
      return result;
    }

    actor.focus -= (move.focusCost||0);

    // Dodge check for attack moves
    let effectiveTarget = target || combat.enemySide.find(e=>e.hp>0);
    if (move.type==='attack'&&effectiveTarget) {
      const vanished  = actor.statuses.find(s=>s.type==='vanished');
      const guaranteed = vanished?.guaranteedHit || actor.statuses.some(s=>s.type==='guaranteed');
      if (!guaranteed) {
        const speedDiff  = effectiveTarget.speed-actor.speed;
        const dodge      = Math.max(0,Math.min(0.35,speedDiff*0.07));
        const phased     = effectiveTarget.statuses.some(s=>s.untargetable);
        if (phased) { logs.push(`${actor.name}'s attack passes through ${effectiveTarget.name}!`); this._advanceTurn(combat); return result; }
        if (Math.random()<dodge) { logs.push(`${actor.name} attacks — ${effectiveTarget.name} dodges!`); actor.statuses=actor.statuses.filter(s=>s.type!=='vanished'); this._advanceTurn(combat); return result; }
      }
      actor.statuses=actor.statuses.filter(s=>s.type!=='vanished');
    }

    // Apply matchup multiplier
    let matchupMod = 1.0;
    if (move.type==='attack'&&effectiveTarget&&combat.plan?.approach&&effectiveTarget.personality) {
      matchupMod = this.APPROACH_MATCHUPS[combat.plan.approach]?.[effectiveTarget.personality]||1.0;
    }

    // Apply vulnerability
    if (effectiveTarget) {
      const vuln = effectiveTarget.statuses.find(s=>s.damageVulnerability);
      if (vuln) matchupMod *= vuln.damageVulnerability;
    }

    // Apply shield mod (for attacks)
    let shieldMod = 1.0;
    if (move.type==='attack'&&effectiveTarget&&move.id!=='phase_strike'&&move.id!=='dominate') {
      const shield = effectiveTarget.statuses.find(s=>s.type==='shielded');
      if (shield) shieldMod = shield.damageMod||0.6;
    }

    // Chaos/buff damage mod
    const chaos = actor.statuses.find(s=>s.type==='chaos');
    const chaosMod = chaos?.damageMod||1.0;

    // Execute move
    const moveResult = move.effect(actor, effectiveTarget, combat);
    let finalDmg = Math.round((moveResult.damage||0)*matchupMod*shieldMod*chaosMod);
    if (moveResult.damage && effectiveTarget && finalDmg !== moveResult.damage) {
      effectiveTarget.hp = Math.max(0, effectiveTarget.hp + moveResult.damage - finalDmg);
    }

    logs.push(moveResult.log);
    result.damage = finalDmg;
    result.targetId = effectiveTarget?.id;

    // Track last ability
    if (move.category!=='basic') combat.lastAbilityUsed=move.id;

    // Environment effects
    if (combat.environment.effects.environmentDamage) {
      const envDmg=combat.environment.effects.environmentDamage;
      [...combat.playerSide,...combat.enemySide].forEach(c=>{if(c.hp>0)c.hp=Math.max(0,c.hp-envDmg);});
      logs.push(`⚠ Machinery: ${envDmg} env damage to everyone.`);
    }
    if (combat.environment.effects.bruteHeatCost&&combat.plan?.approach==='brute'&&move.type==='attack') {
      GameState.heat.local+=combat.environment.effects.bruteHeatCost;
    }

    // Focus regen
    actor.focus=Math.min(actor.maxFocus,actor.focus+1);

    // Tick statuses
    this._tickStatuses(combat);

    // Check round end and re-roll initiative
    this._advanceTurn(combat);
    if (combat.currentTurnIdx===0) {
      combat.round++;
      // Restore 1 focus to all living player characters at round start
      combat.playerSide.forEach(c => { if (c.hp > 0) c.focus = Math.min(c.maxFocus, c.focus + 1); });
      this._rollInitiative();
      logs.push(`── Round ${combat.round} ──`);
    }

    const over=this._checkCombatEnd(combat);
    if (over) result.combatOver=true;

    return result;
  },

  executeRetreat() {
    const combat=GameState.activeCombat;
    const enemiesHurt=combat.enemySide.every(e=>e.hp/e.maxHp<0.5);
    const heat=enemiesHurt?25:10;
    GameState.heat.local+=heat;
    combat.outcome='retreat';
    return {logs:[`Retreat ordered. +${heat} heat.`],damage:0,combatOver:true};
  },

  executeCapture(targetId) {
    const combat=GameState.activeCombat;
    const target=this._find(targetId);
    if (!target||target.hp/target.maxHp>0.15) return {logs:['Target must be below 15% HP.'],damage:0};
    if (!GameState.hasRoom('holding_cell')) return {logs:['No Holding Cell built.'],damage:0};
    combat.outcome='capture'; combat.capturedHeroId=targetId;
    return {logs:[`${target.name} captured and sent to the Holding Cell.`],damage:0,combatOver:true};
  },

  // ── ENEMY AI ──────────────────────────────────────────────
  executeEnemyTurn(enemyId) {
    const combat=GameState.activeCombat;
    const enemy=this._find(enemyId);
    if (!enemy) return {logs:[],damage:0};
    const targets=combat.playerSide.filter(c=>c.hp>0);
    if (!targets.length) return {logs:[],damage:0};

    // Choose move and target
    const {moveId,targetId}=this._aiChooseAction(enemy,combat,targets);
    return this.executeAction(enemyId,moveId,targetId);
  },

  _aiChooseAction(enemy,combat,targets) {
    const phase3=enemy.hp/enemy.maxHp<0.2;
    const phase2=enemy.hp/enemy.maxHp<0.5;
    const moves=enemy.moves||[];
    const canAfford=m=>(m.focusCost||0)<=enemy.focus;
    const nonBasic=moves.filter(m=>m.category!=='basic'&&m.category!=='desperation'&&canAfford(m));
    const desp=moves.filter(m=>m.category==='desperation'&&canAfford(m)&&!combat.desperationUsed.has(enemy.id+m.id)&&phase3);
    const basic=moves.find(m=>m.category==='basic')||moves[0];

    let chosenMove=basic;
    let chosenTarget=targets[0];

    // Taunted: must attack forced target
    const taunted=enemy.statuses.find(s=>s.type==='taunted');
    if (taunted) { const ft=this._find(taunted.forcedTarget); if(ft&&ft.hp>0) chosenTarget=ft; }

    switch(enemy.personality){
      case 'methodical':
        if(desp.length) chosenMove=desp[0];
        else if(nonBasic.length&&combat.round%2===0) chosenMove=nonBasic[0];
        chosenTarget=targets[0]; break;
      case 'aggressive':
        if(phase3&&desp.length) chosenMove=desp[0];
        chosenTarget=targets.reduce((a,b)=>a.hp<b.hp?a:b); break;
      case 'unpredictable':
        const pool=[basic,...nonBasic.slice(0,2),...desp];
        chosenMove=pool[Math.floor(Math.random()*pool.length)];
        chosenTarget=targets[Math.floor(Math.random()*targets.length)]; break;
      case 'relentless':
        if(phase2&&nonBasic.length) chosenMove=nonBasic[0];
        chosenTarget=targets.find(t=>t.hp/t.maxHp>0.3)||targets[0]; break;
      case 'dominant':
        if(combat.round===1&&nonBasic.length) chosenMove=nonBasic[0];
        else if(phase3&&desp.length) chosenMove=desp[0];
        break;
    }

    return { moveId:chosenMove?.id, targetId:chosenTarget?.id };
  },

  getTelegraph(enemyId,combat) {
    const enemy=this._find(enemyId);
    if (!enemy) return null;
    const targets=combat.playerSide.filter(c=>c.hp>0);
    if (!targets.length) return null;
    const {moveId}=this._aiChooseAction(enemy,combat,targets);
    const move=this.MOVES[moveId];
    return move ? { label:`${move.icon} ${move.name}`, desc:move.desc, dangerous:move.category!=='basic' } : null;
  },

  // ── UTILITIES ─────────────────────────────────────────────
  _find(id) {
    const c=GameState.activeCombat; if(!c) return null;
    return [...c.playerSide,...c.enemySide].find(x=>x.id===id);
  },

  _advanceTurn(combat) {
    combat.currentTurnIdx=(combat.currentTurnIdx+1)%combat.turnOrder.length;
    let safety=0;
    while(safety++<20) {
      const cur=this._find(combat.turnOrder[combat.currentTurnIdx]);
      if (cur&&cur.hp>0) break;
      combat.currentTurnIdx=(combat.currentTurnIdx+1)%combat.turnOrder.length;
    }
  },

  _tickStatuses(combat) {
    [...combat.playerSide,...combat.enemySide].forEach(c=>{
      c.statuses=c.statuses.map(s=>({...s,turnsLeft:s.turnsLeft-1})).filter(s=>s.turnsLeft>0);
      // Apply intimidation stat penalty
      const intim=c.statuses.find(s=>s.type==='intimidated');
      if(intim) { c.power=Math.max(1,c.power-1); c.speed=Math.max(1,c.speed-1); }
    });
  },

  _checkCombatEnd(combat) {
    if (combat.outcome) return true;
    const pAlive=combat.playerSide.some(c=>c.hp>0);
    const eAlive=combat.enemySide.some(c=>c.hp>0);
    if (!pAlive&&!eAlive){ combat.outcome='mutual_ko'; return true; }
    if (!pAlive){ combat.outcome='defeat'; return true; }
    if (!eAlive){ combat.outcome='victory'; return true; }
    return false;
  },

  currentCombatant() {
    const c=GameState.activeCombat; if(!c) return null;
    return this._find(c.turnOrder[c.currentTurnIdx]);
  },

  isPlayerTurn() {
    const c=this.currentCombatant();
    return c&&(c.role==='villain'||c.role==='henchman');
  },

  // ── RESOLUTION ────────────────────────────────────────────
  resolveCombat() {
    const combat=GameState.activeCombat;
    const outcome=combat.outcome;
    const hero=combat.trigger==='hero'?HEROES[combat.enemyId]:null;
    const results={outcome,cards:[],opContinues:false};

    switch(outcome){
      case 'victory':
        GameState.notoriety+=5;
        if(hero){
          GameEngine.autoUnlockIntel(hero.id,true);
          const cc=GameEngine._awardHeroCard(hero.id);
          if(cc) results.cards.push(cc);
          GameState.heroStates[hero.id].active=false;
          GameState.heroStates[hero.id].reactivateWeek=GameState.week+4;
          GameState.heroStates[hero.id].defeatedCount=(GameState.heroStates[hero.id].defeatedCount||0)+1;
          if (!GameState.heroRelationships) GameState.heroRelationships = {};
          if (!GameState.heroRelationships[hero.id]) GameState.heroRelationships[hero.id]={score:0,encounters:0,defeats:0,events:[]};
          GameState.heroRelationships[hero.id].defeats = (GameState.heroRelationships[hero.id].defeats||0)+1;
          GameState.heroRelationships[hero.id].encounters = (GameState.heroRelationships[hero.id].encounters||0)+1;
          const randH=combat.playerSide.find(c=>c.role==='henchman');
          if(randH&&GameState.henchmanState[randH.id]){
            GameState.henchmanState[randH.id].morale=Math.min(100,(GameState.henchmanState[randH.id].morale||100)+15);
          }
        }
        results.opContinues=true; break;

      case 'capture':
        if(hero){
          if(GameState.heroIntel[hero.id]) GameState.heroIntel[hero.id].tier=5;
          GameState.heroStates[hero.id].active=false;
          GameState.heroStates[hero.id].capturedUntil=GameState.week+3;
          GameState.notoriety+=8;
        }
        results.opContinues=true; break;

      case 'defeat':
        combat.playerSide.filter(c=>c.role==='henchman'&&c.hp<=0).forEach(c=>{
          const st=GameState.henchmanState[c.id];
          if(st){
            st.status='injured'; st.injuredUntil=GameState.week+Math.ceil(Math.random()*2)+1;
            st.morale=Math.max(0,(st.morale||100)-20);
            st.defeats=(st.defeats||0)+1;
            if(st.defeats>=3&&!st.scar) st.scar=Math.random()<0.5?'battle_hardened':'shell_shocked';
          }
        });
        if(hero){
          const key=`${hero.id}_${combat.districtId}_defeats`;
          GameState.flags[key]=(GameState.flags[key]||0)+1;
          if(GameState.flags[key]>=2){ GameState.districtData[combat.districtId].lockedUntil=GameState.week+3; GameState.districtData[combat.districtId].securityMod+=20; }
        }
        GameState.heat.local+=15; GameState.heat.city+=8; break;

      case 'retreat': break;
      case 'mutual_ko': GameState.heat.local+=5; break;
    }

    // Scar notifications
    combat.playerSide.filter(c=>c.role==='henchman').forEach(c=>{
      const st=GameState.henchmanState[c.id];
      if(st?.scar&&!st.scarNotified){
        st.scarNotified=true;
        results.cards.push({ type:'henchman_scar', title:`${HENCHMEN[c.id]?.name} — Permanent Trait`,
          text:`After repeated injuries, ${HENCHMEN[c.id]?.name} is ${st.scar==='battle_hardened'?'battle-hardened — +2 resilience.':'shell-shocked — refuses high-heat operations.'}` });
      }
    });

    GameState.activeCombat=null;
    SaveSystem.save();
    return results;
  },
};
