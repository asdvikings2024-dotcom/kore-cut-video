import {enhanceSpeech,highPass} from '../studio/asr-audio.js';
let fails=0;const ok=(n,c)=>{console.log((c?'✓ ':'✗ ')+n);if(!c)fails++};
const R=16000,N=R*12,x=new Float32Array(N);
// 0-4 s silenzio+rumore, 4-8 s parlato debole (400 Hz) + rumble 30 Hz, 8-12 s rumore
for(let i=0;i<N;i++){const t=i/R,noise=(Math.random()-.5)*.002,rumble=.02*Math.sin(2*Math.PI*30*t);let v=noise+rumble;if(t>=4&&t<8)v+=.01*Math.sin(2*Math.PI*400*t)*(.6+.4*Math.sin(t*9));x[i]=v}
const rms=(a,s,e)=>{let q=0;for(let i=s*R;i<e*R;i++)q+=a[i]*a[i];return Math.sqrt(q/((e-s)*R))};
const hp=highPass(x);ok('rombo 30 Hz attenuato dal filtro',rms(hp,0.5,3.5)<rms(x,.5,3.5)*.4);
const y=enhanceSpeech(x);
ok('parlato debole portato vicino al livello utile (>.04)',rms(y,4.5,7.5)>.04);
ok('mai oltre il limite (no clipping)',y.every(v=>Math.abs(v)<=1));
ok('rumore di pausa non gonfiato come il parlato',rms(y,.5,3.5)<rms(y,4.5,7.5)*.35);
ok('stessa lunghezza',y.length===x.length);
// voce lontana: -45 dB di segnale con fruscio e ronzio; il fondo deve scendere e la voce salire
{const M=R*20,z=new Float32Array(M);let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296-.5};
 for(let i=0;i<M;i++){const t=i/R,talk=(t%5)<3.5;let v=.0006*rnd()+.0003*Math.sin(2*Math.PI*120*t);if(talk)v+=.0025*Math.sin(2*Math.PI*(300+60*Math.sin(t*3))*t)*(.6+.4*Math.sin(t*11));z[i]=v}
 const info={},w=enhanceSpeech(Float32Array.from(z),info);
 ok('voce lontana: amplificata oltre 20 dB',info.gainDb>=20);
 ok('voce lontana: parlato utile dopo la pulizia (>.03)',rms(w,.5,3)>.03);
 ok('voce lontana: fondo nelle pause sotto il parlato di 8x',rms(w,3.8,4.9)*8<rms(w,.5,3));
}
process.exit(fails?1:0);
