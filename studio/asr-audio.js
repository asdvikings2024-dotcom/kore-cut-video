// Pre-elaborazione dell'audio prima di Whisper: toglie vento/rombo, livella il volume del parlato
// (voci lontane o a bordo campo diventano chiare) senza amplificare il rumore nei momenti di pausa.
const RATE=16000;
export function highPass(samples,cut=100,rate=RATE){
 const out=new Float32Array(samples.length),rc=1/(2*Math.PI*cut),dt=1/rate,a=rc/(rc+dt);
 let px=0,py=0;for(let i=0;i<samples.length;i++){const x=samples[i];py=a*(py+x-px);px=x;out[i]=py}return out;
}
export function levelSpeech(samples,{rate=RATE,target=.1,maxGain=10,win=.5,inPlace=false}={}){
 const n=Math.floor(samples.length/(rate*win)),size=Math.round(rate*win);if(n<2)return samples;
 const rms=new Float32Array(n);for(let k=0;k<n;k++){let e=0;for(let i=k*size;i<(k+1)*size;i++)e+=samples[i]*samples[i];rms[k]=Math.sqrt(e/size)}
 const sorted=[...rms].sort((a,b)=>a-b),floor=Math.max(.0008,sorted[Math.floor(n*.2)]*1.6);
 // guadagno desiderato per finestra: solo dove c'è segnale sopra il rumore di fondo
 const want=new Float32Array(n);let last=1;for(let k=0;k<n;k++){if(rms[k]>floor){last=Math.min(maxGain,Math.max(.6,target/rms[k]));want[k]=last}else want[k]=-1}
 let prev=1;for(let k=0;k<n;k++){if(want[k]<0)want[k]=prev;else prev=want[k]}
 // smussa il guadagno (media su 5 finestre) per non creare "pompaggio"
 const g=new Float32Array(n);for(let k=0;k<n;k++){let s=0,c=0;for(let j=Math.max(0,k-2);j<=Math.min(n-1,k+2);j++){s+=want[j];c++}g[k]=s/c}
 const out=inPlace?samples:new Float32Array(samples.length);
 for(let i=0;i<samples.length;i++){const pos=Math.min(n-1,Math.max(0,i/size-.5)),k=Math.floor(pos),f=pos-k,gain=g[k]*(1-f)+g[Math.min(n-1,k+1)]*f;out[i]=Math.tanh(samples[i]*gain*.95)}
 return out;
}
export function enhanceSpeech(samples){return levelSpeech(highPass(samples),{inPlace:true})}
