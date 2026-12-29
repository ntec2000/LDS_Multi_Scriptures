'use strict';
const assert = require('node:assert/strict');
const api = require('../assets/p0-study.js');
const k = '1-ne__1__7';
const record = {bm:[{k}], nt:{[k]:{text:'믿음',c:'pu'}}, hl:{[k]:'g'},
  phl:{[k]:{l1:{0:'cy'},l2:{1:'sk'}}}};
const json = api.exportJSON(record, {});
assert.equal(JSON.parse(json).records[0].ref, '1-ne 1:7');
const merged = api.importJSON({}, {}, json);
assert.deepEqual(merged.state.phl, record.phl);
assert.equal(merged.state.nt[k].c, 'pu');
assert.equal(merged.state.nt[k].text, '믿음');
assert.equal(merged.state.hl[k], 'g');
assert.equal(merged.state.bm[0].k, k);
const existing = {nt:{[k]:{text:'내 기록',c:'r'}},phl:{[k]:{l1:{0:'o'},l2:{}}}};
const again = api.importJSON(existing, {}, json);
assert.deepEqual(again.state.nt,existing.nt);
assert.equal(again.state.phl[k].l1[0],'o');
assert.equal(again.state.phl[k].l2[1],'sk');
const map = new Map([['lds_nt','previous']]);
const storage = {
  getItem:key=>map.get(key)??null, removeItem:key=>map.delete(key),
  setItem(key,value){if(key==='lds_phl') throw Error('quota'); map.set(key,value);}
};
const state = {};
assert.equal(api.persistRecords(storage,state,merged),false);
assert.deepEqual([...map],[['lds_nt','previous']]);
assert.deepEqual(state,{});
storage.setItem = (key,value)=>map.set(key,value);
assert.equal(api.persistRecords(storage,state,merged),true);
assert.deepEqual(JSON.parse(map.get('lds_phl')),record.phl);
assert.deepEqual(state.phl,record.phl);
console.log('Study backup and rollback passed');
