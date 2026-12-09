import assert from 'node:assert/strict';
import {energyProfile,windowScores,candidateWindows,chooseSegments,segmentCount} from '../studio/best-moment-core.js';
const rate=16000,total=600,samples=new Float32Array(rate*total);
for(let i=0;i<samples.length;i++)samples[i]=(Math.random()-.5)*.02; // fondo quasi silenzioso
for(const [c,d] of [[100,8],[250,8],[400,8]])for(let i=Math.floor((c-d/2)*rate);i<(c+d/2)*rate;i++)samples[i]=(Math.random()-.5)*(.8+.6*Math.sin(i/2000));
const hop=.5,profile=energyProfile(samples,rate,hop);
const target=30,count=segmentCount(target),len=target/count;
const cands=candidateWindows(windowScores(profile,hop,len),len,count*3);
const segs=chooseSegments(cands,null,{target,count,profile,hop,total});
const sum=segs.reduce((a,x)=>a+x[1]-x[0],0);
assert.ok(Math.abs(sum-target)<=1.2,'totale '+sum);
for(const c of [100,250,400])assert.ok(segs.some(([s,e])=>s<=c+4&&e>=c-4),'manca momento '+c+' '+JSON.stringify(segs));
for(let i=1;i<segs.length;i++)assert.ok(segs[i][0]>=segs[i-1][1]-1e-6,'sovrapposti');
assert.equal(segmentCount(15),2);assert.equal(segmentCount(60),9);
console.log('best-moment ok',segs.map(x=>x.map(v=>v.toFixed(1)).join('-')).join(' | '));
