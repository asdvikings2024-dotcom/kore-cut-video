import assert from 'node:assert/strict';
globalThis.indexedDB={open(){const req={};queueMicrotask(()=>req.onblocked?.());return req}};
const a=await import('../studio/asr-checkpoint.js');
assert.equal(await a.readCheckpoint('blocked'),null);
let aborts=0;
globalThis.indexedDB={open(){const req={result:{
 transaction(){return {objectStore(){return {get(){return {}},delete(){return {}}}},abort(){aborts++;this.onabort?.()}}}
}};queueMicrotask(()=>req.onsuccess?.());return req}};
assert.equal(await a.readCheckpoint('hang'),null);
assert.equal(await a.clearCheckpoint('hang'),null);
assert.equal(aborts,2);
console.log('asr-checkpoint: IndexedDB bloccato o senza risposta non ferma trascrizione e consegna');
