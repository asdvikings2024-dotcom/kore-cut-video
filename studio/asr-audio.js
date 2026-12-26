// Pre-elaborazione dell'audio prima di Whisper: toglie vento/rombo, livella il volume del parlato
// (voci lontane o a bordo campo diventano chiare) senza amplificare il rumore nei momenti di pausa.
const RATE=16000;
export function highPass(samples,cut=100,rate=RATE){
 const out=new Float32Array(samples.length),rc=1/(2*Math.PI*cut),dt=1/rate,a=rc/(rc+dt);
 let px=0,py=0;for(let i=0;i<samples.length;i++){const x=samples[i];py=a*(py+x-px);px=x;out[i]=py}return out;
}
// Taglia fruscio e sibili sopra la banda della voce (il parlato utile sta sotto ~4 kHz): meno errori con audio ambientale.
export function lowPass(samples,cut=4200,rate=RATE){
 const out=new Float32Array(samples.length),dt=1/rate,rc=1/(2*Math.PI*cut),al=dt/(rc+dt);let y1=0,y2=0;
 for(let i=0;i<samples.length;i++){y1+=al*(samples[i]-y1);y2+=al*(y1-y2);out[i]=y2}return out;
}
// Seconda possibilità per un tratto che non ha dato testo: porta il picco a ~0.7 (max +30 dB) senza toccare l'originale.
export function boostWindow(audio){let peak=1e-6;for(let i=0;i<audio.length;i+=4)peak=Math.max(peak,Math.abs(audio[i]));const g=Math.min(31.6,Math.max(1,.7/peak)),out=new Float32Array(audio.length);for(let i=0;i<audio.length;i++)out[i]=Math.max(-1,Math.min(1,audio[i]*g));return out}
export function levelSpeech(samples,{rate=RATE,target=.1,maxGain=10,win=.5,inPlace=false}={}){
 const n=Math.floor(samples.length/(rate*win)),size=Math.round(rate*win);if(n<2)return samples;
 const rms=new Float32Array(n);for(let k=0;k<n;k++){let e=0;for(let i=k*size;i<(k+1)*size;i++)e+=samples[i]*samples[i];rms[k]=Math.sqrt(e/size)}
 const sorted=[...rms].sort((a,b)=>a-b),floor=Math.max(.0002,Math.min(sorted[Math.floor(n*.2)]*1.6,sorted[Math.floor(n*.9)]*.3));
 // guadagno desiderato per finestra: solo dove c'è segnale sopra il rumore di fondo
 const want=new Float32Array(n);let last=1;for(let k=0;k<n;k++){if(rms[k]>floor){last=Math.min(maxGain,Math.max(.6,target/rms[k]));want[k]=last}else want[k]=-1}
 let prev=1;for(let k=0;k<n;k++){if(want[k]<0)want[k]=prev;else prev=want[k]}
 // smussa il guadagno (media su 5 finestre) per non creare "pompaggio"
 const g=new Float32Array(n);for(let k=0;k<n;k++){let s=0,c=0;for(let j=Math.max(0,k-2);j<=Math.min(n-1,k+2);j++){s+=want[j];c++}g[k]=s/c}
 const out=inPlace?samples:new Float32Array(samples.length);
 for(let i=0;i<samples.length;i++){const pos=Math.min(n-1,Math.max(0,i/size-.5)),k=Math.floor(pos),f=pos-k,gain=g[k]*(1-f)+g[Math.min(n-1,k+1)]*f;out[i]=Math.tanh(samples[i]*gain*.95)}
 return out;
}

// FFT radix-2 sul posto (re, im: Float32Array di lunghezza potenza di 2)
function fft(re,im,inv){
 const n=re.length;
 for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let len=2;len<=n;len<<=1){const ang=2*Math.PI/len*(inv?-1:1),wr=Math.cos(ang),wi=Math.sin(ang),h=len>>1;
  for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let k=0;k<h;k++){const a=i+k,b=a+h,xr=re[b]*cr-im[b]*ci,xi=re[b]*ci+im[b]*cr;re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}
 if(inv)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n}
}
// Riduzione del fondo (vento, brusio, ventola, stanza) per sottrazione spettrale leggera.
// Il profilo del rumore viene dai momenti più silenziosi dello stesso audio.
export function denoise(samples,{rate=RATE,size=512,strength=1.5,floor=.18}={}){
 const hop=size>>1,frames=Math.floor((samples.length-size)/hop)+1;if(frames<20)return samples;
 const win=new Float32Array(size);for(let i=0;i<size;i++)win[i]=Math.sqrt(.5-.5*Math.cos(2*Math.PI*(i+.5)/size));
 const en=new Float32Array(frames);for(let f=0;f<frames;f++){let e=0;for(let i=0,o=f*hop;i<size;i+=2){const v=samples[o+i];e+=v*v}en[f]=e}
 const order=[...en.keys()].sort((a,b)=>en[a]-en[b]),take=Math.max(8,Math.floor(frames*.12));
 const bins=size/2+1,noise=new Float32Array(bins),re=new Float32Array(size),im=new Float32Array(size);
 for(let q=0;q<take;q++){const o=order[q]*hop;for(let i=0;i<size;i++){re[i]=samples[o+i]*win[i];im[i]=0}fft(re,im);for(let b=0;b<bins;b++)noise[b]+=Math.hypot(re[b],im[b])/take}
 for(let b=1;b<bins-1;b++)noise[b]=(noise[b-1]+noise[b]*2+noise[b+1])/4;
 const out=new Float32Array(samples.length),prevG=new Float32Array(bins).fill(1),G=new Float32Array(bins),mag=new Float32Array(bins);
 for(let f=0;f<frames;f++){const o=f*hop;for(let i=0;i<size;i++){re[i]=samples[o+i]*win[i];im[i]=0}fft(re,im);
  for(let b=0;b<bins;b++){mag[b]=Math.hypot(re[b],im[b]);G[b]=Math.max(floor,1-strength*noise[b]/(mag[b]+1e-9))}
  for(let b=0;b<bins;b++){const sm=(G[Math.max(0,b-1)]+G[b]*2+G[Math.min(bins-1,b+1)])/4,g=Math.max(sm,prevG[b]*.65);prevG[b]=g;G[b]=g}
  for(let b=0;b<bins;b++){re[b]*=G[b];im[b]*=G[b];if(b>0&&b<size/2){re[size-b]=re[b];im[size-b]=-im[b]}}
  fft(re,im,true);for(let i=0;i<size;i++)out[o+i]+=re[i]*win[i]}
 const tail=frames*hop+hop;for(let i=tail;i<samples.length;i++)out[i]=samples[i];
 return out;
}
export function measureSpeech(samples,rate=RATE,win=.5){
 const size=Math.round(rate*win),n=Math.floor(samples.length/size);if(n<4)return {noise:0,speech:0,snr:99};
 const r=[];for(let k=0;k<n;k++){let e=0;for(let i=k*size;i<(k+1)*size;i++)e+=samples[i]*samples[i];r.push(Math.sqrt(e/size))}
 r.sort((a,b)=>a-b);const noise=Math.max(1e-6,r[Math.floor(n*.1)]),speech=Math.max(1e-6,r[Math.floor(n*.9)]);
 return {noise,speech,snr:20*Math.log10(speech/noise)};
}
// Voce lontana o microfono del telefono: più guadagno (fino a +35 dB) ma mai oltre il punto in cui il fondo diventa udibile.
export function enhanceSpeech(samples,info={}){
 let x=highPass(samples);
 const before=measureSpeech(x);info.before=before;
 if(before.snr<24||before.speech<.03){x=denoise(x,{strength:before.snr<12?1.9:1.5});info.denoised=true}
 if(before.snr<20){x=lowPass(x);info.lowPass=true}
 const after=measureSpeech(x),want=.1/after.speech;
 const maxGain=Math.max(4,Math.min(56,want*1.3,.06/after.noise));
 info.after=after;info.gainDb=Math.round(20*Math.log10(Math.min(maxGain,Math.max(1,want))));
 return levelSpeech(x,{inPlace:true,maxGain});
}
