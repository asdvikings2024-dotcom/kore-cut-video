import assert from 'node:assert/strict';
import {syncLinkedCaptions} from '../studio/linked-captions.js';
import {transcriptAt} from '../studio/timed-transcript.js';
const source={id:'video',start:3,in:2,out:8,speed:1};
const caption={id:'text',transcriptSource:'video',start:3,in:2,out:8,speed:1,
 transcriptCues:[{text:'ciao',start:2,end:4}]};
const project={clips:[source,caption]};
const previous=()=>new Map([[source.id,{...source}]]);
let before=previous();source.start=7;syncLinkedCaptions(project,before);
assert.equal(caption.start,7);
assert.equal(transcriptAt(caption,7).text,'ciao');
before=previous();source.in=3;source.out=7;source.speed=2;
syncLinkedCaptions(project,before);
assert.equal(caption.in,3);assert.equal(caption.out,7);assert.equal(caption.speed,2);
assert.equal(transcriptAt(caption,7.25).text,'ciao');
assert.equal(transcriptAt(caption,7.6),null);
console.log('Sottotitoli collegati: spostamento, taglio e velocità sincronizzati');
