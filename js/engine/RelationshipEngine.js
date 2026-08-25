// RelationshipEngine.js — morale/loyalty/promises/grievances/Henchmen (bible 17.2, 18)
//
// Dialogue is allowed to change the simulation only through validated
// structured outcomes (bible 18 AI REQUIREMENT) — every effect here is
// clamped before it touches a Villain record. There is no live language
// model; DIALOGUE_TEMPLATES (data/dialogue_templates.js) supplies
// pre-authored prompts/options standing in for that generation step, per
// the no-backend decision for this milestone. Villains initiate contact
// (bible 18.4) via tickPassive() queuing events — the player never has to
// open a chat window unprompted to discover how someone feels.

const RelationshipEngine = {
  ensurePersonnelExtras() {
    if (!LegionState.personnel.promises) LegionState.personnel.promises = [];
    if (!LegionState.personnel.conversationQueue) LegionState.personnel.conversationQueue = [];
    if (typeof TeamManagementEngine !== 'undefined') TeamManagementEngine.ensure();
  },

  clamp(v, min, max) { return Math.max(min, Math.min(max, v)); },

  // bible 17.2: "A recruit who arrived alone may later walk through the
  // lair with a recognisable entourage." Uses the Milestone A Henchman
  // archetype generator — nothing new to build here, just the trigger.
  checkHenchmanGrowth(v) {
    v.henchmen = v.henchmen || [];
    if (v.henchmen.length >= v.henchmanCap) return;
    if (v.loyalty < 50) return;
    if ((v.opsCount || 0) % 3 !== 0) return;
    if (Math.random() >= 0.5) return;
    const henchman = generateHenchman(v.id, v.henchmanTheme);
    if (!henchman) return;
    v.henchmen.push(henchman);
    LegionState.personnel.henchmen.push(henchman);
  },

  tickPassive() {
    this.ensurePersonnelExtras();
    for (const v of LegionState.personnel.villains) {
      if (v.status !== 'active') continue;
      if (this._hasPendingEvent(v.id)) continue;
      if (v.grievances?.length && Math.random() < 0.1) { this._queueEvent(v, 'grievance'); continue; }
      const roll = Math.random();
      if (v.morale < 35 && roll < 0.15) this._queueEvent(v, 'low_morale');
      else if (v.loyalty > 70 && (v.opsCount || 0) >= 2 && roll < 0.08) this._queueEvent(v, 'request_role');
      else if (roll < 0.03) this._queueEvent(v, 'check_in');
    }
    this._checkPromiseExpiries();
  },

  _hasPendingEvent(villainId) {
    return LegionState.personnel.conversationQueue.some(e => e.villainId === villainId);
  },

  _queueEvent(v, type) {
    if (!DIALOGUE_TEMPLATES[type]) return;
    LegionState.personnel.conversationQueue.push({
      id: `conv_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      villainId: v.id, type, createdAt: Date.now(),
    });
  },

  eventsFor(villainId) {
    this.ensurePersonnelExtras();
    return LegionState.personnel.conversationQueue.filter(e => e.villainId === villainId);
  },

  resolveChoice(eventId, optionId) {
    this.ensurePersonnelExtras();
    const idx = LegionState.personnel.conversationQueue.findIndex(e => e.id === eventId);
    if (idx === -1) return { error: 'not_found' };
    const event = LegionState.personnel.conversationQueue[idx];
    const v = LegionState.personnel.villains.find(v => v.id === event.villainId);
    const template = DIALOGUE_TEMPLATES[event.type];
    const option = template?.options.find(o => o.id === optionId);
    if (!v || !option) return { error: 'invalid' };

    const effects = option.effects || {};
    if (effects.cashCost && LegionState.organisation.cash < effects.cashCost) {
      return { error: 'insufficient_cash' };
    }

    if (effects.moraleDelta) v.morale = this.clamp(v.morale + this.clamp(effects.moraleDelta, -25, 25), 0, 100);
    if (effects.loyaltyDelta) v.loyalty = this.clamp(v.loyalty + this.clamp(effects.loyaltyDelta, -25, 25), 0, 100);
    if (effects.respectDelta) v.respect = this.clamp(v.respect + this.clamp(effects.respectDelta, -25, 25), 0, 100);
    if (effects.fearDelta) v.fear = this.clamp(v.fear + this.clamp(effects.fearDelta, -25, 25), 0, 100);
    if (effects.cashCost) LegionState.organisation.cash -= effects.cashCost;

    if (effects.createsPromise) {
      LegionState.personnel.promises.push({
        id: `promise_${Date.now()}`, villainId: v.id, type: effects.createsPromise,
        description: option.promiseDescription || option.label,
        createdAt: Date.now(), expiresAt: Date.now() + (effects.promiseExpiryMs || 7 * 24 * 60 * 60 * 1000),
        status: 'pending',
      });
    }

    if (event.type === 'grievance' && v.grievances?.length) v.grievances.shift();

    LegionState.personnel.conversationQueue.splice(idx, 1);
    return { villain: v, resultText: option.resultText || '' };
  },

  _checkPromiseExpiries() {
    const now = Date.now();
    for (const p of LegionState.personnel.promises) {
      if (p.status !== 'pending') continue;
      if (now > p.expiresAt) {
        p.status = 'broken';
        const v = LegionState.personnel.villains.find(v => v.id === p.villainId);
        if (v) {
          v.loyalty = this.clamp(v.loyalty - 15, 0, 100);
          v.grievances = v.grievances || [];
          v.grievances.push(`Promise broken: ${p.description}`);
        }
      }
    }
  },

  // Direct player action from the Team screen — fulfilling a promise costs
  // the promised resource immediately and pays a real trust dividend,
  // distinct from just letting time (and the passive tick) resolve it.
  fulfillPromise(promiseId) {
    this.ensurePersonnelExtras();
    const p = LegionState.personnel.promises.find(p => p.id === promiseId);
    if (!p || p.status !== 'pending') return { error: 'invalid' };
    const v = LegionState.personnel.villains.find(v => v.id === p.villainId);
    if (!v) return { error: 'invalid' };

    if (p.type === 'cash_share') {
      const cost = 500;
      if (LegionState.organisation.cash < cost) return { error: 'insufficient_cash' };
      LegionState.organisation.cash -= cost;
    }
    if (p.type === 'better_quarters') {
      const cost = 300;
      if (LegionState.organisation.cash < cost) return { error: 'insufficient_cash' };
      LegionState.organisation.cash -= cost;
    }
    if (p.type === 'personal_project') {
      const cost = 750;
      if (LegionState.organisation.cash < cost) return { error: 'insufficient_cash' };
      LegionState.organisation.cash -= cost;
      v.ambitionProgress = this.clamp((v.ambitionProgress || 0) + 35, 0, 100);
    }

    p.status = 'kept';
    v.loyalty = this.clamp(v.loyalty + 15, 0, 100);
    v.respect = this.clamp(v.respect + 5, 0, 100);
    return { villain: v };
  },
};
