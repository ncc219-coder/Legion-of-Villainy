// RivalEngine.js — rival Supervillain interactions (bible 23, Milestone G)
//
// Rival leaders are Supervillains, not recruits (bible 23.2) — negotiated
// on equal terms via discrete interactions rather than a hiring flow.
// Information Deal, Non-Aggression Pact, Sabotage and Temporary Alliance
// are implemented; Joint Operation/Trade/War/Conquest need their own
// mission and combat support and are intentionally out of scope here —
// the RIVAL_FACTIONS/faction-state data model is built so they slot in
// without another restructure.

const RivalEngine = {
  get(factionId) {
    return LegionState.rivals.factions.find(f => f.id === factionId);
  },

  // bible 23.1 "Information deal": buy a hard confidence jump on a hero
  // dossier field, same mechanism as CaptiveEngine.interrogate but bought
  // rather than extracted.
  informationDeal(factionId, heroId) {
    const faction = this.get(factionId);
    const hero = HEROES_V2[heroId];
    if (!faction || !hero) return { error: 'invalid' };
    const cost = 800;
    if (LegionState.organisation.cash < cost) return { error: 'insufficient_cash' };
    LegionState.organisation.cash -= cost;

    const dossier = AttentionEngine.ensureDossier(heroId);
    const order = ['weakness', 'patrol', 'identity'];
    for (const key of order) {
      const f = dossier.dossierFields[key];
      if (f.confidence < 100) {
        f.confidence = Math.min(100, f.confidence + 50);
        f.source = RIVAL_FACTIONS[factionId].name;
        if (f.confidence >= 60 && !f.value) {
          if (key === 'weakness') f.value = hero.weakness;
          if (key === 'patrol') f.value = hero.patrolDistricts.join(', ');
          if (key === 'identity') f.value = hero.secretIdentity || 'No secret identity detected';
        }
        break;
      }
    }
    faction.relationship = Math.min(100, faction.relationship + 3);
    return { success: true };
  },

  nonAggressionPact(factionId) {
    const faction = this.get(factionId);
    if (!faction) return { error: 'invalid' };
    if (faction.relationship < 20) return { error: 'relationship_too_low' };
    if (faction.treaties.some(t => t.type === 'non_aggression')) return { error: 'already_pacted' };
    faction.treaties.push({ type: 'non_aggression', createdAt: Date.now() });
    faction.relationship = Math.min(100, faction.relationship + 5);
    return { success: true };
  },

  offerAlliance(factionId) {
    const faction = this.get(factionId);
    if (!faction) return { error: 'invalid' };
    faction.relationship = Math.min(100, faction.relationship + 10);
    return { success: true };
  },

  sabotage(factionId) {
    const faction = this.get(factionId);
    if (!faction) return { error: 'invalid' };
    faction.relationship = Math.max(-100, faction.relationship - 20);
    faction.grudges.push({ type: 'sabotage', at: Date.now() });
    LegionState.organisation.infamy = Math.min(100, LegionState.organisation.infamy + 5);
    LegionState.organisation.heat = Math.min(100, LegionState.organisation.heat + 5);
    return { success: true };
  },
};
