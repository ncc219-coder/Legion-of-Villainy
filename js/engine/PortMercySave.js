// PortMercySave.js — save/load for the canonical Port Mercy campaign
//
// Deliberately a distinct localStorage key from the legacy SaveSystem
// (js/engine/SaveSystem.js / 'villain_manager_save'), so a new-schema
// campaign can never collide with or silently inherit a legacy save
// (bible 30.5).

const PortMercySave = {
  KEY: 'port_mercy_save',
  _memSave: null,

  _canUseStorage() {
    try {
      localStorage.setItem('_pm_test', '1');
      localStorage.removeItem('_pm_test');
      return true;
    } catch (e) {
      return false;
    }
  },

  save() {
    try {
      const json = JSON.stringify(LegionState);
      if (this._canUseStorage()) {
        localStorage.setItem(this.KEY, json);
      } else {
        this._memSave = json;
      }
      return true;
    } catch (e) {
      console.warn('Port Mercy save failed:', e);
      return false;
    }
  },

  load() {
    try {
      const raw = this._canUseStorage() ? localStorage.getItem(this.KEY) : this._memSave;
      if (!raw) return false;
      if (SchemaVersion.isLegacySaveRaw(raw)) {
        console.warn('Refusing to load a pre-Port-Mercy save into the new campaign.');
        return false;
      }
      const data = JSON.parse(raw);
      Object.assign(LegionState, data);
      LairGeometry.bindTo(LegionState.lair);
      if (typeof TeamManagementEngine !== 'undefined') TeamManagementEngine.ensure();
      if (typeof CityStrategyEngine !== 'undefined') CityStrategyEngine.ensure();
      return true;
    } catch (e) {
      console.warn('Port Mercy load failed:', e);
      return false;
    }
  },

  hasSave() {
    try {
      const raw = this._canUseStorage() ? localStorage.getItem(this.KEY) : this._memSave;
      return !!raw && !SchemaVersion.isLegacySaveRaw(raw);
    } catch (e) {
      return false;
    }
  },

  deleteSave() {
    try {
      if (this._canUseStorage()) localStorage.removeItem(this.KEY);
      this._memSave = null;
    } catch (e) {}
  },
};
