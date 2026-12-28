import assert from 'node:assert/strict';
import {parseRequest,resolveSettings,planCuts} from '../studio/auto-plan.js';
let r=parseRequest('Fammi un video sport veloce di 20 secondi, titolo "Estate 2026"');
assert.equal(r.style,'sport');assert.equal(r.pace,'fast');assert.equal(r.seconds,20);assert.equal(r.title,'Estate 2026');
r=parseRequest('un ricordo romantico dolce di 1 minuto');assert.equal(r.style,'cinema');assert.equal(r.pace,'slow');assert.equal(r.seconds,60);
r=parseRequest('serata in discoteca senza effetti');assert.equal(r.style,'dj');assert.equal(r.intensity,'low');
r=parseRequest('boh');assert.equal(r.style,null);assert.equal(resolveSettings(r).style,'social');
const beats=[];for(let t=.5;t<20;t+=.5)beats.push(t);
const s=planCuts({beats,total:20,minLen:.5,maxLen:1.4,energy:new Array(40).fill(.5)});
assert.ok(s.length>=14&&s.length<=40);assert.ok(Math.abs(s.at(-1).end-20)<1e-9);
for(const x of s){assert.ok(x.seconds>.3);assert.ok(x.seconds<=1.5)}
assert.ok(s.filter(x=>x.onBeat).length>s.length*.7);
const s2=planCuts({beats:[],total:10,minLen:1,maxLen:2.6});assert.ok(s2.length>=4);
for(let i=1;i<s2.length;i++)assert.ok(Math.abs(s2[i].start-s2[i-1].end)<1e-9);
console.log('auto-plan ok');
