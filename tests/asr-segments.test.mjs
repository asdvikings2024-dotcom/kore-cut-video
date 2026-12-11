import assert from 'node:assert/strict';
import {recognizeSegments} from '../studio/asr-segments.js';

const speech=new Float32Array(16_000*15).fill(.04);
let first;
const complete=await recognizeSegments(async(_,config)=>{
 assert.equal(config.return_timestamps,'word');
 return {text:'ciao',chunks:[{text:'ciao',timestamp:[1,1.3]}]};
},speech,{wordTimestamps:true,windowSeconds:6,checkpoint:checkpoint=>{first??=checkpoint}});
assert(complete.wordAligned);
assert(!complete.timingEstimated);
assert(first.nextStart>0&&first.nextStart<15);
const resumed=await recognizeSegments(async()=>({text:'ciao',chunks:[{text:'ciao',timestamp:[1,1.3]}]}),
 speech,{wordTimestamps:true,windowSeconds:6,resume:first});
assert.deepEqual(resumed.chunks,complete.chunks);

const fallback=await recognizeSegments(async(_,config)=>{
 if(config.return_timestamps==='word')throw Error('Allineamento non disponibile');
 return {text:'ciao mondo',chunks:[{text:'ciao mondo',timestamp:[0,1.8]}]};
},speech.subarray(0,32000),{wordTimestamps:true,windowSeconds:6});
assert(fallback.phraseTiming);
assert(fallback.timingEstimated);
assert.equal(fallback.text,'ciao mondo');
console.log('asr-segments: parole, ripresa da checkpoint e rilevamento dei tempi stimati');
