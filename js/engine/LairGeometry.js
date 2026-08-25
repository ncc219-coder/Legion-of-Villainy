// LairGeometry.js — wall/door/room/object grid for the living lair (Milestone B)
//
// Build mode, normal simulation and raids all read/write this SAME geometry
// (bible 7.2) — there is no separate abstract defence board. Operates on
// LegionState.lair (a plain, JSON-serialisable object) via `this.state`, so
// PortMercySave's whole-state serialisation captures it with no extra work.
//
// Wall convention: walls live on grid LINES, not cells.
//   Vertical wall   key `V,x,y`  (x in 0..cols, y in 0..rows-1) sits on the
//     line between column x-1 and column x, spanning row y.
//   Horizontal wall key `H,x,y`  (x in 0..cols-1, y in 0..rows) sits on the
//     line between row y-1 and row y, spanning column x.
// A wall entry is `{ exterior: bool, doorType: null|'standard'|'reinforced'|'secret' }`.
// Movement between two adjacent cells is blocked only by a wall with no door.

const LairGeometry = {
  state: null, // set to LegionState.lair

  bindTo(lairState) {
    this.state = lairState;
  },

  initFromProperty(propertyId) {
    const prop = PROPERTIES[propertyId];
    if (!prop) throw new Error(`Unknown property: ${propertyId}`);
    const { cols, rows } = prop.bounds;
    const walls = {};

    // Exterior boundary walls
    for (let y = 0; y < rows; y++) {
      walls[`V,0,${y}`] = { exterior: true, doorType: null };
      walls[`V,${cols},${y}`] = { exterior: true, doorType: null };
    }
    for (let x = 0; x < cols; x++) {
      walls[`H,${x},0`] = { exterior: true, doorType: null };
      walls[`H,${x},${rows}`] = { exterior: true, doorType: null };
    }

    // Entrance: a door in the middle of the south wall
    const entranceX = Math.floor(cols / 2);
    walls[`H,${entranceX},${rows}`] = { exterior: true, doorType: 'standard' };

    Object.assign(this.state, {
      propertyId,
      cols, rows,
      walls,
      objects: [],
      entrance: { x: entranceX, y: rows - 1 },
      built: true,
      roomSystemVersion: 2,
    });
    this._placeSignatureRoom();
  },

  inBounds(x, y) {
    return x >= 0 && y >= 0 && x < this.state.cols && y < this.state.rows;
  },

  // Wall/door lookup between two orthogonally adjacent cells
  wallBetween(x1, y1, x2, y2) {
    if (x1 === x2 && Math.abs(y1 - y2) === 1) {
      const y = Math.max(y1, y2);
      return this.state.walls[`H,${x1},${y}`] || null;
    }
    if (y1 === y2 && Math.abs(x1 - x2) === 1) {
      const x = Math.max(x1, x2);
      return this.state.walls[`V,${x},${y1}`] || null;
    }
    return null; // not adjacent
  },

  canMove(x1, y1, x2, y2) {
    if (!this.inBounds(x2, y2)) return false;
    if (this.isCellBlocked(x2, y2)) return false;
    const wall = this.wallBetween(x1, y1, x2, y2);
    if (!wall) return true; // no wall — open
    return !!wall.doorType; // wall present — only passable if it has a door
  },

  // ── BUILD MODE EDITING ──────────────────────────────────────


  toggleInteriorWall(key) {
    const existing = this.state.walls[key];
    if (existing && existing.exterior) return false; // can't touch exterior walls
    if (existing) {
      delete this.state.walls[key];
    } else {
      this.state.walls[key] = { exterior: false, doorType: null };
    }
    return true;
  },

  setDoor(key, doorType) {
    const wall = this.state.walls[key];
    if (!wall) return false;
    if (wall.exterior && key !== `H,${this.state.entrance.x},${this.state.rows}`) return false;
    wall.doorType = doorType;
    return true;
  },

  isRoom(obj) {
    // Do not silently expand a raw v1 tile into a full room until
    // ensureRoomSystem() has deliberately migrated/repacked the save.
    return !!obj && (obj.kind === 'room' || (!!obj.w && !!obj.h && !!LAIR_ROOM_BLUEPRINTS[obj.facilityId]));
  },

  dimensionsFor(facilityId, rotation = 0) {
    const bp = lairBlueprint(facilityId);
    return rotation % 2 ? { w:bp.h, h:bp.w } : { w:bp.w, h:bp.h };
  },

  boundsFor(obj) {
    if (!this.isRoom(obj)) return {x:obj.x,y:obj.y,w:1,h:1,x2:obj.x,y2:obj.y};
    const d = obj.w && obj.h ? {w:obj.w,h:obj.h} : this.dimensionsFor(obj.facilityId,obj.rotation||0);
    return {x:obj.x,y:obj.y,w:d.w,h:d.h,x2:obj.x+d.w-1,y2:obj.y+d.h-1};
  },

  containsCell(obj, x, y) {
    const b=this.boundsFor(obj);return x>=b.x&&y>=b.y&&x<=b.x2&&y<=b.y2;
  },

  objectAt(x, y) {
    return this.state.objects.slice().reverse().find(o => this.containsCell(o,x,y)) || null;
  },

  roomAt(x,y){const o=this.objectAt(x,y);return this.isRoom(o)?o:null;},

  isCellBlocked(x,y){
    const o=this.objectAt(x,y);if(!o||this.isRoom(o))return false;
    return ['automated_turret','barricade'].includes(o.facilityId);
  },

  canPlaceObject(x, y, facilityId = null, rotation = 0) {
    if (facilityId && LAIR_ROOM_BLUEPRINTS[facilityId]) return this.roomPlacement(facilityId,x,y,rotation).ok;
    return this.inBounds(x, y) && !this.objectAt(x, y);
  },

  _rotateBoundaryPoint(x,y,w,h,rotation){
    const r=((rotation%4)+4)%4;
    if(r===1)return{x:h-y,y:x};
    if(r===2)return{x:w-x,y:h-y};
    if(r===3)return{x:y,y:w-x};
    return{x,y};
  },

  _rotateCell(x,y,w,h,rotation){
    const r=((rotation%4)+4)%4;
    if(r===1)return{x:h-1-y,y:x};
    if(r===2)return{x:w-1-x,y:h-1-y};
    if(r===3)return{x:y,y:w-1-x};
    return{x,y};
  },

  doorInfo(facilityId,x,y,rotation=0,overrideDims=null){
    const bp=lairBlueprint(facilityId),baseW=overrideDims?.baseW||bp.w,baseH=overrideDims?.baseH||bp.h;
    const offset=Math.max(0,Math.min(baseW-1,overrideDims?.doorOffset??bp.doorOffset??Math.floor(baseW/2)));
    const a=this._rotateBoundaryPoint(offset,baseH,baseW,baseH,rotation),b=this._rotateBoundaryPoint(offset+1,baseH,baseW,baseH,rotation);
    const dims=rotation%2?{w:baseH,h:baseW}:{w:baseW,h:baseH};
    if(a.y===b.y){const sx=Math.min(a.x,b.x),sy=a.y,top=sy===0;return{key:`H,${x+sx},${y+sy}`,inside:{x:x+sx,y:y+(top?0:dims.h-1)},outside:{x:x+sx,y:y+(top?-1:dims.h)},side:top?'north':'south'};}
    const sx=a.x,sy=Math.min(a.y,b.y),left=sx===0;return{key:`V,${x+sx},${y+sy}`,inside:{x:x+(left?0:dims.w-1),y:y+sy},outside:{x:x+(left?-1:dims.w),y:y+sy},side:left?'west':'east'};
  },

  roomPlacement(facilityId,x,y,rotation=0,ignoreId=null){
    const dims=this.dimensionsFor(facilityId,rotation),door=this.doorInfo(facilityId,x,y,rotation);
    if(x<0||y<0||x+dims.w>this.state.cols||y+dims.h>this.state.rows)return{ok:false,reason:'The room does not fit inside this property.',...dims,door};
    for(let yy=y;yy<y+dims.h;yy++)for(let xx=x;xx<x+dims.w;xx++){const o=this.objectAt(xx,yy);if(o&&o.id!==ignoreId)return{ok:false,reason:`The footprint overlaps ${LAIR_FACILITIES[o.facilityId]?.label||'another room'}.`,...dims,door};}
    if(!this.inBounds(door.outside.x,door.outside.y))return{ok:false,reason:'Rotate the room so its door faces an interior corridor.',...dims,door};
    const outsideObj=this.objectAt(door.outside.x,door.outside.y);if(outsideObj&&outsideObj.id!==ignoreId)return{ok:false,reason:'The doorway must open onto a free corridor tile.',...dims,door};
    return{ok:true,reason:'',...dims,door};
  },

  addRoom(facilityId,x,y,rotation=0){
    const p=this.roomPlacement(facilityId,x,y,rotation);if(!p.ok)return null;
    const obj={id:`room_${Date.now()}_${Math.floor(Math.random()*1000)}`,kind:'room',facilityId,x,y,w:p.w,h:p.h,rotation:((rotation%4)+4)%4,doorKey:p.door.key,condition:100,damaged:false};
    this.state.objects.push(obj);this._clearRoomInterior(obj);this.rebuildRoomWalls();return obj;
  },

  addProp(facilityId,x,y){
    if(!this.inBounds(x,y)||this.objectAt(x,y))return null;
    const obj={id:`prop_${Date.now()}_${Math.floor(Math.random()*1000)}`,kind:'prop',facilityId,x,y,w:1,h:1,rotation:0,condition:100,damaged:false};this.state.objects.push(obj);return obj;
  },

  addObject(facilityId, x, y, rotation=0) {
    return LAIR_ROOM_BLUEPRINTS[facilityId]?this.addRoom(facilityId,x,y,rotation):this.addProp(facilityId,x,y);
  },

  removeObject(objId) {
    const idx = this.state.objects.findIndex(o => o.id === objId);
    if (idx === -1) return null;
    const removed=this.state.objects.splice(idx, 1)[0];if(this.isRoom(removed))this.rebuildRoomWalls();if(typeof MinionEngine!=='undefined')MinionEngine.ensure();return removed;
  },

  _clearRoomInterior(obj){
    const b=this.boundsFor(obj);
    for(let xx=b.x+1;xx<=b.x2;xx++)for(let yy=b.y;yy<=b.y2;yy++){const k=`V,${xx},${yy}`;if(!this.state.walls[k]?.exterior)delete this.state.walls[k];}
    for(let yy=b.y+1;yy<=b.y2;yy++)for(let xx=b.x;xx<=b.x2;xx++){const k=`H,${xx},${yy}`;if(!this.state.walls[k]?.exterior)delete this.state.walls[k];}
  },

  _addAutoWall(key,roomId,isDoor=false){
    const existing=this.state.walls[key];
    if(existing?.exterior)return;
    if(existing&&!existing.autoRoom){if(isDoor)existing.doorType=existing.doorType||'standard';return;}
    if(existing){existing.roomIds=existing.roomIds||[];if(!existing.roomIds.includes(roomId))existing.roomIds.push(roomId);if(isDoor)existing.doorType='standard';return;}
    this.state.walls[key]={exterior:false,doorType:isDoor?'standard':null,autoRoom:true,roomIds:[roomId]};
  },

  rebuildRoomWalls(){
    for(const [key,wall] of Object.entries(this.state.walls))if(wall.autoRoom)delete this.state.walls[key];
    for(const obj of this.state.objects.filter(o=>this.isRoom(o))){
      const b=this.boundsFor(obj);
      for(let yy=b.y;yy<=b.y2;yy++){this._addAutoWall(`V,${b.x},${yy}`,obj.id,obj.doorKey===`V,${b.x},${yy}`);this._addAutoWall(`V,${b.x+b.w},${yy}`,obj.id,obj.doorKey===`V,${b.x+b.w},${yy}`);}
      for(let xx=b.x;xx<=b.x2;xx++){this._addAutoWall(`H,${xx},${b.y}`,obj.id,obj.doorKey===`H,${xx},${b.y}`);this._addAutoWall(`H,${xx},${b.y+b.h}`,obj.id,obj.doorKey===`H,${xx},${b.y+b.h}`);}
    }
  },

  interactionPoint(obj){
    if(!this.isRoom(obj))return{x:obj.x,y:obj.y};
    const bp=lairBlueprint(obj.facilityId),cell=bp.useCell||{x:Math.floor(bp.w/2),y:Math.floor(bp.h/2)};
    if(obj.compact)return{x:obj.x+Math.floor(obj.w/2),y:obj.y+Math.floor(obj.h/2)};
    const p=this._rotateCell(cell.x,cell.y,bp.w,bp.h,obj.rotation||0);return{x:obj.x+p.x,y:obj.y+p.y};
  },

  captivePoint(obj,slot=0){
    const bp=lairBlueprint(obj.facilityId),cells=bp.captiveCells||[bp.useCell||{x:0,y:0}],cell=cells[Math.min(slot,cells.length-1)];
    if(obj.compact)return this.interactionPoint(obj);
    const p=this._rotateCell(cell.x,cell.y,bp.w,bp.h,obj.rotation||0);return{x:obj.x+p.x,y:obj.y+p.y};
  },

  decorPoints(obj){
    if(!this.isRoom(obj)||obj.compact)return[];const bp=lairBlueprint(obj.facilityId);
    return(bp.decor||[]).map(d=>{const p=this._rotateBoundaryPoint(d.x,d.y,bp.w,bp.h,obj.rotation||0);return{...d,x:obj.x+p.x,y:obj.y+p.y,rotation:(obj.rotation||0)*Math.PI/2};});
  },

  roomCenter(obj){const b=this.boundsFor(obj);return{x:b.x+(b.w-1)/2,y:b.y+(b.h-1)/2};},

  _placeSignatureRoom(){
    if(this.state.objects.some(o=>o.facilityId==='signature_chamber'))return;
    const d=this.dimensionsFor('signature_chamber',0),preferred={x:Math.max(0,this.state.cols-d.w),y:0};
    const spot=this.findRoomPlacement('signature_chamber',preferred.x,preferred.y);if(spot)this.addRoom('signature_chamber',spot.x,spot.y,spot.rotation);
  },

  findRoomPlacement(facilityId,preferredX=0,preferredY=0){
    const candidates=[];for(let r=0;r<4;r++){const d=this.dimensionsFor(facilityId,r);for(let y=0;y<=this.state.rows-d.h;y++)for(let x=0;x<=this.state.cols-d.w;x++)candidates.push({x,y,rotation:r,score:Math.abs(x-preferredX)+Math.abs(y-preferredY)+r*.15});}
    candidates.sort((a,b)=>a.score-b.score);return candidates.find(c=>this.roomPlacement(facilityId,c.x,c.y,c.rotation).ok)||null;
  },

  ensureRoomSystem(){
    if(!this.state?.built)return;
    const legacy=(this.state.objects||[]).some(o=>!o.kind&&LAIR_ROOM_BLUEPRINTS[o.facilityId]);
    if(this.state.roomSystemVersion>=2&&!legacy){this._placeSignatureRoom();this.rebuildRoomWalls();return;}
    const originals=[...(this.state.objects||[])];this.state.objects=[];this.state.roomSystemVersion=2;this._placeSignatureRoom();
    for(const old of originals){
      if(old.facilityId==='signature_chamber')continue;
      if(!LAIR_ROOM_BLUEPRINTS[old.facilityId]){let p=null;if(this.inBounds(old.x,old.y)&&!this.objectAt(old.x,old.y))p={x:old.x,y:old.y};if(!p){for(let y=0;y<this.state.rows&&!p;y++)for(let x=0;x<this.state.cols&&!p;x++)if(!this.objectAt(x,y))p={x,y};}if(p)this.addProp(old.facilityId,p.x,p.y);continue;}
      const spot=this.findRoomPlacement(old.facilityId,old.x,old.y);if(spot)this.addRoom(old.facilityId,spot.x,spot.y,spot.rotation);
      else this._addCompactLegacyRoom(old.facilityId);
    }
    this.rebuildRoomWalls();
  },

  _addCompactLegacyRoom(facilityId){
    for(let y=0;y<this.state.rows-2;y++)for(let x=0;x<this.state.cols-1;x++){
      let free=true;for(let yy=y;yy<y+2;yy++)for(let xx=x;xx<x+2;xx++)if(this.objectAt(xx,yy))free=false;
      if(!free||!this.inBounds(x,y+2)||this.objectAt(x,y+2))continue;
      const obj={id:`room_${Date.now()}_${Math.floor(Math.random()*1000)}`,kind:'room',facilityId,x,y,w:2,h:2,rotation:0,compact:true,doorKey:`H,${x},${y+2}`,condition:100,damaged:false};this.state.objects.push(obj);this._clearRoomInterior(obj);return obj;
    }
    // A very crowded pre-v2.2 save may not physically contain another 2×2
    // shell. Preserve the facility as a labelled temporary packed room rather
    // than silently deleting the player's investment; it can be sold and
    // rebuilt at full size after space is cleared or the headquarters moves.
    for(let y=0;y<this.state.rows;y++)for(let x=0;x<this.state.cols;x++){
      if(this.objectAt(x,y))continue;
      const exits=[{dx:0,dy:1,key:`H,${x},${y+1}`},{dx:1,dy:0,key:`V,${x+1},${y}`},{dx:-1,dy:0,key:`V,${x},${y}`},{dx:0,dy:-1,key:`H,${x},${y}`}];
      const exit=exits.find(e=>this.inBounds(x+e.dx,y+e.dy)&&!this.objectAt(x+e.dx,y+e.dy));if(!exit)continue;
      const obj={id:`room_${Date.now()}_${Math.floor(Math.random()*1000)}`,kind:'room',facilityId,x,y,w:1,h:1,rotation:0,compact:true,packedLegacy:true,doorKey:exit.key,condition:100,damaged:false};this.state.objects.push(obj);return obj;
    }
    return null;
  },

  // ── PATHING ──────────────────────────────────────────────────

  randomFloorCell() {
    for(let i=0;i<80;i++){const p={x:Math.floor(Math.random()*this.state.cols),y:Math.floor(Math.random()*this.state.rows)};if(!this.isCellBlocked(p.x,p.y))return p;}
    return{x:this.state.entrance?.x||0,y:this.state.entrance?.y||0};
  },

  findPath(x1, y1, x2, y2) {
    if (x1 === x2 && y1 === y2) return [{ x: x1, y: y1 }];
    const key = (x, y) => `${x},${y}`;
    const visited = new Set([key(x1, y1)]);
    const queue = [{ x: x1, y: y1, path: [{ x: x1, y: y1 }] }];
    const deltas = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    while (queue.length) {
      const cur = queue.shift();
      for (const [dx, dy] of deltas) {
        const nx = cur.x + dx, ny = cur.y + dy;
        if (!this.inBounds(nx, ny)) continue;
        if (visited.has(key(nx, ny))) continue;
        if (!this.canMove(cur.x, cur.y, nx, ny)) continue;
        const nextPath = [...cur.path, { x: nx, y: ny }];
        if (nx === x2 && ny === y2) return nextPath;
        visited.add(key(nx, ny));
        queue.push({ x: nx, y: ny, path: nextPath });
      }
    }
    return null; // unreachable
  },
};
