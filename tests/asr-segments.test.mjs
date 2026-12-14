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

const {quietestCut}=await import('../studio/asr-segments.js');
const flat=new Float32Array(16_000*15).fill(.04);
assert.equal(quietestCut(flat,8,15,2),8,'uniform speech must not cut early on every window');
const twoPauses=flat.slice();
twoPauses.fill(0,6.1*16_000,6.4*16_000);
twoPauses.fill(0,8.2*16_000,8.5*16_000);
const cut=quietestCut(twoPauses,8,15,2);
assert(cut>=8.25&&cut<=8.45,'prefer the nearer pause, and cut within it');
console.log('asr-segments: scelta della pausa più vicina e segmenti uniformi senza deriva');

const instant=await recognizeSegments(async()=>({
 text:'una parola breve',chunks:[{text:'una',timestamp:[0,.4]},{text:'parola',timestamp:[.4,.4]},{text:'breve',timestamp:[.4,1]}]
}),speech.subarray(0,32000),{wordTimestamps:true,windowSeconds:8});
assert.equal(instant.text,'una parola breve','valid words must survive equal start and end timestamps');
const {normalizeAsrTiming}=await import('../studio/asr-timing.js');
assert.deepEqual(normalizeAsrTiming(instant,2).cues.map(c=>c.text),['una','parola','breve']);
console.log('asr-segments: parole con timestamp coincidenti conservate per la normalizzazione');
