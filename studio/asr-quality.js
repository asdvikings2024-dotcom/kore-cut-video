export function suspiciousRepetition(text){const words=String(text||'').toLocaleLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(Boolean);if(words.length<24)return false;const grams=new Map();for(let i=0;i<=words.length-4;i++){const key=words.slice(i,i+4).join(' ');grams.set(key,(grams.get(key)||0)+1)}const repeated=[...grams.values()].reduce((n,v)=>n+Math.max(0,v-2),0);return repeated/Math.max(1,words.length-3)>.35}

// Frasi che Whisper inventa sul rumore o sulla musica (sigle, ringraziamenti, titoli di coda): non sono parlato reale.
const GHOST=/(sottotitoli\s+(creati|a cura|e revisione|di)|amara\.org|grazie\s+(per\s+(la\s+visione|aver\s+guardato|l.ascolto))|thanks?\s+for\s+watching|subscribe|iscriviti\s+al\s+canale|alla\s+prossima|al\s+prossimo\s+video|www\.\w+|♪|\[\s*(musica|music|applausi)\s*\]|\(\s*(musica|music|applausi)\s*\))/i;
export function hallucinated(text){const t=String(text||'').trim();if(!t)return false;const words=t.split(/\s+/).length;return words<=14&&GHOST.test(t)||/^[\s♪♫\-–.…]+$/.test(t)}
// Tratto con voce reale (non solo rumore costante)? Serve a decidere se un tratto "muto" va riprovato.
export function hasSpeechActivity(audio,rate=16000){
 const size=Math.round(rate*.05),n=Math.floor(audio.length/size);if(n<8)return false;const r=new Float32Array(n);
 for(let k=0;k<n;k++){let e=0;for(let i=k*size;i<(k+1)*size;i++)e+=audio[i]*audio[i];r[k]=Math.sqrt(e/size)}
 const s=[...r].sort((a,b)=>a-b),thr=Math.max(.012,s[Math.floor(n*.2)]*3);let on=0;for(const v of r)if(v>thr)on++;return on/n>=.12;
}
