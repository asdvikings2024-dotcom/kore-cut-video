import {refineWordsByEnergy,findPauses,snapWordsToSpeech} from '../studio/asr-timing.js';
const rate=16000,N=rate*6,x=new Float32Array(N);let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647-.5;
// parlato reale (rumore forte) 0.50-1.00, 1.90-2.40 ; pausa 1.00-1.90 ; rumore di fondo leggero ovunque
const speech=[[.5,1],[1.9,2.4]];
for(let i=0;i<N;i++){const t=i/rate;const on=speech.some(([a,b])=>t>=a&&t<b);x[i]=rnd()*(on?.6:.01)}
// Whisper sbaglia: parola 1 stimata 0.30-1.35, parola 2 stimata 1.60-2.65
const cues=[{text:'ciao',start:.3,end:1.35},{text:'mondo',start:1.6,end:2.65}];
const out=refineWordsByEnergy(snapWordsToSpeech(cues,findPauses(x,rate,{frame:.02,minLength:.2})),x,rate);
let ok=true;const near=(a,b,t=.06)=>Math.abs(a-b)<=t;
const exp=[[.5,1],[1.9,2.4]];
out.forEach((c,i)=>{const good=near(c.start,exp[i][0])&&near(c.end,exp[i][1]);console.log(c.text,c.start.toFixed(2),c.end.toFixed(2),good?'OK':'KO');ok=ok&&good});
if(!ok)process.exit(1);console.log('asr-timing: ok');
