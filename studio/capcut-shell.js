// Desktop in stile editor professionale: barra strumenti a sinistra, pannello contenuti, anteprima al centro,
// timeline con i suoi strumenti sotto. Riusa i pulsanti esistenti (stessi comandi), cambia solo dove stanno.
const mq=matchMedia('(min-width:1100px) and (hover:hover) and (pointer:fine)');
const RAIL=['add','txt','aud','ov','fx','tr','lib','more'];
const TL=['undo','play','split','del'];
const TOP=['prop','fv','fs','exp'];
const LABEL={add:'Media',txt:'Testo',aud:'Audio',ov:'Overlay',fx:'Effetti',tr:'Transizioni',lib:'Modelli',more:'Altro'};
let orig=null;
function btn(k){return document.querySelector('#kDock [data-k="'+k+'"]')||document.querySelector('[data-k="'+k+'"]')}
function bar(){let b=document.getElementById('kTlBar');if(!b){b=document.createElement('div');b.id='kTlBar';const bottom=document.querySelector('main.layout>.bottom');bottom?.prepend(b)}return b}
function top(){let a=document.querySelector('header .header-actions');return a}
function enter(){
 const dock=document.getElementById('kDock');if(!dock||!document.body.classList.contains('k-dock'))return false;
 if(!orig){orig=[...dock.children].map(b=>b.dataset.k);for(const k of orig){const b=btn(k);const s=b?.querySelector('small');if(s)b.dataset.orig=s.textContent}}
 document.body.classList.add('k-cc');
 const tb=bar();for(const k of TL){const b=btn(k);if(b){b.title=b.dataset.orig||k;tb.append(b)}}
 const ha=top();if(ha)for(const k of [...TOP].reverse()){const b=btn(k);if(b){b.title=b.dataset.orig||k;ha.prepend(b)}}
 for(const k of RAIL){const b=btn(k);if(b){dock.append(b);const s=b.querySelector('small');if(s&&LABEL[k])s.textContent=LABEL[k]}}
 return true;
}
function leave(){
 document.body.classList.remove('k-cc');const dock=document.getElementById('kDock');if(!dock||!orig)return;
 for(const k of orig){const b=btn(k);if(!b)continue;dock.append(b);const s=b.querySelector('small');if(s&&b.dataset.orig)s.textContent=b.dataset.orig;b.removeAttribute('title')}
 document.getElementById('kTlBar')?.remove();
}
function sync(){mq.matches?enter():leave()}
let tries=0;const t=setInterval(()=>{tries++;if(document.getElementById('kDock')){sync();clearInterval(t)}if(tries>80)clearInterval(t)},250);
mq.addEventListener?.('change',sync);
new MutationObserver(()=>{if(mq.matches&&!document.body.classList.contains('k-cc')&&document.body.classList.contains('k-dock'))enter();if(!document.body.classList.contains('k-dock')&&document.body.classList.contains('k-cc'))leave()}).observe(document.body,{attributes:true,attributeFilter:['class']});
