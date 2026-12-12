// Pulizia "intelligente" del testo riconosciuto: punteggiatura, ripetizioni, frasi allucinate, parole speciali, maiuscole.
const strip=w=>String(w||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
const phon=w=>strip(w).replace(/ck/g,'k').replace(/qu/g,'kw').replace(/c(?=[aou]|$|[^eiy])/g,'k').replace(/q/g,'k').replace(/ph/g,'f').replace(/h/g,'').replace(/w/g,'v').replace(/y/g,'i').replace(/x/g,'ks').replace(/(.)\1+/g,'$1');
export function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let prev=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const cur=[i];for(let j=1;j<=n;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=cur}return prev[n]}
export function parseVocab(text){return [...new Set(String(text||'').split(/[,\n;]+/).map(x=>x.trim()).filter(Boolean))].slice(0,60)}
const split=t=>{const m=String(t).match(/^([^\p{L}\p{N}]*)([\s\S]*?)([^\p{L}\p{N}]*)$/u);return {pre:m[1],core:m[2],post:m[3]}};
export function cleanCues(cues,{vocab=[]}={}){
 let out=[];
 for(const c of cues||[]){const t=String(c.text||'').trim();if(!t)continue;if(/^[.,;:!?…»«"')\]-]+$/.test(t)&&out.length){const p=out[out.length-1];p.text+=t;p.end=Math.max(p.end,c.end);continue}out.push({...c,text:t})}
 // frasi inventate dal modello (mai parlato reale)
 for(let i=0;i<out.length;i++){if(strip(out[i].text)!=='sottotitoli')continue;let last=-1;for(let j=i+1;j<Math.min(out.length,i+9);j++){const n=strip(out[j].text);if(/amara|qtss|cura|revisione|comunita|creati/.test(n))last=j}if(last>0){out.splice(i,last-i+1+(strip(out[last+1]?.text)==='amaraorg'?1:0));i--}}
 // ripetizioni a raffica (tre o più uguali di fila → una)
 const res=[];for(let i=0;i<out.length;){let j=i;while(j+1<out.length&&strip(out[j+1].text)&&strip(out[j+1].text)===strip(out[i].text))j++;if(j-i>=2){res.push({...out[i],end:out[j].end});i=j+1}else{for(let k=i;k<=j;k++)res.push(out[k]);i=j+1}}
 out=res;
 // parole speciali (nomi, squadre, marchi): correzione per somiglianza di suono
 const terms=[];for(const v of vocab||[])for(const w of String(v).split(/\s+/)){if(strip(w).length>=3)terms.push({w,p:phon(w),n:strip(w)})}
 if(terms.length)for(const c of out){const {pre,core,post}=split(c.text);const n=strip(core);if(n.length<3)continue;const p=phon(core);let best=null;for(const t of terms){if(n===t.n){best={t,d:0};break}const d=lev(p,t.p);if(p.length>=4&&d<=(p.length<=6?1:2)&&d/p.length<=.34&&p[0]===t.p[0]&&(!best||d<best.d))best={t,d}}if(best)c.text=pre+best.t.w+post}
 // maiuscola a inizio frase
 let cap=true;for(const c of out){const {pre,core,post}=split(c.text);if(cap&&core)c.text=pre+core[0].toLocaleUpperCase('it')+core.slice(1)+post;cap=/[.!?…]$/.test(c.text)}
 return out;
}
