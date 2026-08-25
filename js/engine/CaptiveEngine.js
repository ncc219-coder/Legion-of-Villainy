// CaptiveEngine.js — captives, holding cells, side-switching (bible 22, Milestone G)
//
// Captives are people physically present in the lair (bible 22), not
// inventory items — LegionState.lair.captives lives alongside walls and
// objects for exactly that reason. Containment is a real constraint: no
// free holding-cell capacity means a defeated hero simply cannot be held,
// whatever the player might want.

const CaptiveEngine = {
  capacity() {
    return LegionState.lair.objects.reduce((n,o)=>n+(o.facilityId==='holding_cells'?1:o.facilityId==='containment_wing'?2:0),0);
  },

  hasSpace() {
    return LegionState.lair.captives.length < this.capacity();
  },

  _slots(){const slots=[];for(const o of LegionState.lair.objects){const count=o.facilityId==='holding_cells'?1:o.facilityId==='containment_wing'?2:0;for(let i=0;i<count;i++)slots.push({cellObjectId:o.id,cellSlot:i});}return slots;},
  ensureAssignments(){const used=new Set();for(const c of LegionState.lair.captives){const key=`${c.cellObjectId}:${c.cellSlot||0}`;if(c.cellObjectId&&this._slots().some(s=>`${s.cellObjectId}:${s.cellSlot}`===key)&&!used.has(key))used.add(key);else{const slot=this._slots().find(s=>!used.has(`${s.cellObjectId}:${s.cellSlot}`));if(slot){c.cellObjectId=slot.cellObjectId;c.cellSlot=slot.cellSlot;used.add(`${slot.cellObjectId}:${slot.cellSlot}`);}}}return LegionState.lair.captives;},
  occupantsForCell(objectId){this.ensureAssignments();return LegionState.lair.captives.filter(c=>c.cellObjectId===objectId);},
  _availableSlot(){this.ensureAssignments();const used=new Set(LegionState.lair.captives.map(c=>`${c.cellObjectId}:${c.cellSlot||0}`));return this._slots().find(s=>!used.has(`${s.cellObjectId}:${s.cellSlot}`))||null;},

  captureHero(heroId) {
    const hero = HEROES_V2[heroId];
    if (!hero) return false;
    const captive=this.captureTarget({type:'hero',refId:heroId,name:hero.heroName,ransomValue:3000+(hero.stats?.power||5)*250});if(!captive)return false;
    if(typeof HeroStrategyEngine!=='undefined')HeroStrategyEngine.onCaptured(heroId);
    else AttentionEngine.ensureDossier(heroId).captured = true;
    return true;
  },

  captureTarget(target){const slot=this._availableSlot();if(!slot)return null;const advanced=LegionState.lair.objects.find(o=>o.id===slot.cellObjectId)?.facilityId==='containment_wing';const captive={id:`captive_${Date.now()}_${Math.floor(Math.random()*1000)}`,type:target.type||'official',refId:target.refId||null,name:target.name||'Unknown Captive',role:target.role||'Mission target',publicFacts:target.publicFacts||'',ransomValue:target.ransomValue||2400,intelValue:target.intelValue||10,capturedAt:Date.now(),interrogations:0,failedConversions:0,cooperation:0,escapeRisk:advanced?5:10,cellObjectId:slot.cellObjectId,cellSlot:slot.cellSlot};LegionState.lair.captives.push(captive);FacilityManager.log('New captive',`${captive.name} was placed in holding.`);return captive;},

  _advanced(captive){return LegionState.lair.objects.find(o=>o.id===captive.cellObjectId)?.facilityId==='containment_wing';},
  _staffGate(captive){const room=LegionState.lair.objects.find(o=>o.id===captive?.cellObjectId);if(!room)return{error:'invalid'};return typeof MinionEngine==='undefined'?null:(MinionEngine.staffingStatus(room).operational?null:{error:'idle',text:`${LAIR_FACILITIES[room.facilityId].label} is unstaffed. Assign security Minions before handling this captive.`});},

  releaseCaptive(captiveId, mode='release') {
    const idx = LegionState.lair.captives.findIndex(c => c.id === captiveId);
    if (idx === -1) return null;
    const captive = LegionState.lair.captives.splice(idx, 1)[0];
    if (captive.type === 'hero') {
      const dossier = AttentionEngine.ensureDossier(captive.refId);
      dossier.captured = false;
      if(typeof HeroStrategyEngine!=='undefined')HeroStrategyEngine.onReleased(captive.refId,mode);
    }
    return captive;
  },

  // 22.1: ransom for money
  ransom(captiveId) {
    const captive = LegionState.lair.captives.find(c => c.id === captiveId);
    if (!captive) return { error: 'invalid' };
    const gate=this._staffGate(captive);if(gate)return gate;
    const dossier = captive.type==='hero'?LegionState.city.heroDossiers[captive.refId]:null;
    const amount = captive.ransomValue || 2000 + Math.round((dossier?.suspicion || 0) * 20);
    LegionState.organisation.cash += amount;
    LegionState.organisation.notoriety += 5;
    const heroId=captive.type==='hero'?captive.refId:null;
    this.releaseCaptive(captiveId,heroId?'ransom':'release');
    return { success: true, amount };
  },

  ransomPreview(captiveId){const c=LegionState.lair.captives.find(c=>c.id===captiveId);if(!c)return 0;const d=c.type==='hero'?LegionState.city.heroDossiers[c.refId]:null;return c.ransomValue||2000+Math.round((d?.suspicion||0)*20);},

  // 22.1: interrogate for intelligence — a hard, immediate confidence jump
  // vs. the Intelligence Room's slow passive reveal.
  interrogate(captiveId) {
    const captive = LegionState.lair.captives.find(c => c.id === captiveId);
    if (!captive) return { error: 'invalid' };
    const gate=this._staffGate(captive);if(gate)return gate;
    if(captive.interrogations>=4)return{error:'exhausted'};
    if(captive.type!=='hero'){const gain=Math.max(3,Math.round((captive.intelValue||10)*(1-captive.interrogations*.18)));FacilityManager.addResource('intel',gain);captive.interrogations++;captive.cooperation=Math.min(100,captive.cooperation+8);captive.escapeRisk=Math.min(100,captive.escapeRisk+(this._advanced(captive)?2:5));FacilityManager.log('Captive questioned',`${captive.name} yielded ${gain} Intel.`);return{success:true,intel:gain};}
    const hero = HEROES_V2[captive.refId];
    const dossier = AttentionEngine.ensureDossier(captive.refId);
    const order = ['weakness', 'patrol', 'identity'];
    for (const key of order) {
      const f = dossier.dossierFields[key];
      if (f.confidence < 100) {
        f.confidence = Math.min(100, f.confidence + (FacilityManager.hasUpgrade('containment_protocols')?50:40));
        f.source = 'Interrogation';
        if (f.confidence >= 60 && !f.value) {
          if (key === 'weakness') f.value = hero.weakness;
          if (key === 'patrol') f.value = hero.patrolDistricts.join(', ');
          if (key === 'identity') f.value = hero.secretIdentity || 'No secret identity detected';
        }
        break;
      }
    }
    captive.interrogations++;
    captive.cooperation=Math.min(100,captive.cooperation+6);captive.escapeRisk=Math.min(100,captive.escapeRisk+(this._advanced(captive)?3:7));
    return { success: true, text:'New hero intelligence extracted.' };
  },

  offerDeal(captiveId){const c=LegionState.lair.captives.find(c=>c.id===captiveId);if(!c)return{error:'invalid'};const gate=this._staffGate(c);if(gate)return gate;if(LegionState.organisation.cash<400)return{error:'cash'};LegionState.organisation.cash-=400;c.cooperation=Math.min(100,(c.cooperation||0)+22);c.escapeRisk=Math.max(0,(c.escapeRisk||10)-5);FacilityManager.log('Deal offered',`${c.name} was offered money, protection and a way out.`);return{success:true,text:'Cooperation +22; escape risk reduced.'};},
  threaten(captiveId){const c=LegionState.lair.captives.find(c=>c.id===captiveId);if(!c)return{error:'invalid'};const gate=this._staffGate(c);if(gate)return gate;LegionState.organisation.evilness=Math.min(100,LegionState.organisation.evilness+3);c.cooperation=Math.min(100,(c.cooperation||0)+12);c.escapeRisk=Math.min(100,(c.escapeRisk||10)+(this._advanced(c)?8:15));const result=this.interrogate(captiveId);FacilityManager.log('Pressure applied',`${c.name} was threatened; containment risk increased.`);return result.error?{success:true,text:'They revealed nothing, but the threat changed the relationship.'}:{...result,text:`${result.text||`+${result.intel||0} Intel`} Escape risk increased.`};},

  // 22.3: side-switching is exceptional, not a progress bar — low base
  // chance, some heroes flatly unconvertible, and failure has no undo.
  attemptConversion(captiveId) {
    const captive = LegionState.lair.captives.find(c => c.id === captiveId);
    if (!captive || captive.type !== 'hero') return { error: 'invalid' };
    const gate=this._staffGate(captive);if(gate)return gate;
    const hero = HEROES_V2[captive.refId];
    if (hero.convertible === false) return { error: 'unconvertible' };

    const heldDays = (Date.now() - captive.capturedAt) / (24 * 60 * 60 * 1000);
    const chance = Math.min(0.55, 0.08 + heldDays * 0.05 + captive.interrogations * 0.025 + (captive.cooperation||0)*.003 + (FacilityManager.hasUpgrade('containment_protocols')?.08:0));
    if (Math.random() < chance) {
      const turned = {
        id: `turned_${hero.id}`, name: `${hero.heroName}`, epithet: 'The Fallen Hero',
        archetype: hero.publicFacts, portrait: hero.portrait, colorHex: hero.colorHex,
        stats: hero.stats, battlefieldRole: 'brute',
        strategicSpecialties: { brute: 0.1, stealth: 0.1, cunning: 0.1 },
        personality: { riskTolerance: 'unstable', cruelty: 'conflicted', ego: 'wounded', ambition: 'high', greed: 'low' },
        morale: 55, loyalty: 35, respect: 60, fear: 25,
        henchmanTheme: 'tactical', henchmanCap: 2,
        wants: ['a new purpose', 'to prove the old life meant nothing'],
        grievances: [], payTerms: { hiringCost: 0, weeklyCost: 150 }, reqInfamy: 0, condition: null,
        status: 'active', joinedAt: Date.now(), henchmen: [], opsCount: 0,
      };
      LegionState.personnel.villains.push(turned);
      LegionState.organisation.evilness = Math.min(100, LegionState.organisation.evilness + 10);
      this.releaseCaptive(captiveId,'turned');
      return { success: true, villain: turned };
    }
    captive.failedConversions++;
    return { success: false };
  },
};
