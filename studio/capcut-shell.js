// Desktop in stile editor professionale: barra strumenti a sinistra, pannello contenuti, anteprima al centro,
// timeline con i suoi strumenti sotto. Riusa i pulsanti esistenti (stessi comandi), cambia solo dove stanno.
const mq=matchMedia('(min-width:1100px) and (hover:hover) and (pointer:fine)');
const RAIL=['add','lib','txt','aud','cap','fx','tr','ov','format','more'];
const TL=['undo','play','split','del'];
const TOP=['prop','exp'];
const LABEL={add:'Media',txt:'Testo',aud:'Audio',ov:'Overlay',fx:'Effetti',tr:'Transizioni',lib:'Modelli',more:'Altro',cap:'Sottotitoli',asr:'Trascrizione'};
const EXTRA={cap:['▤',null]};
const SUB=[['🎙','Trascrizione AI','Scrive i sottotitoli dal parlato del video, parola per parola','videoTranscribe'],['✎','Scrivi o incolla il testo','Crea i sottotitoli a mano, anche in stile karaoke','addCaptions'],['↑','Importa file SRT / VTT','Usa sottotitoli già pronti, sincronizzati nel tempo','importSrt'],['✦','Stili ed effetti parole','Font, colori e karaoke su sottotitoli esistenti','captionStyles'],['↓','Esporta SRT','Scarica i sottotitoli come file','exportSrt']];
function subPanel(){let p=document.getElementById('kSubPanel');if(p)return p;const stage=document.querySelector('main.layout>.stage');if(!stage)return null;p=document.createElement('aside');p.id='kSubPanel';p.hidden=true;p.innerHTML='<button type="button" class="ksp-done">✓ Fatto</button><h3>Sottotitoli</h3><p>Scegli come crearli o modificarli.</p>';p.querySelector('.ksp-done').onclick=()=>showSub(false);for(const [ic,t,d,id] of SUB){const b=document.createElement('button');b.type='button';b.className='ksp-card';b.innerHTML='<i aria-hidden="true">'+ic+'</i><span><strong>'+t+'</strong><small>'+d+'</small></span>';b.onclick=()=>{document.getElementById(id)?.click();if(!document.body.classList.contains('k-cc'))showSub(false)};p.append(b)}stage.append(p);return p}
function showSub(on){const p=subPanel();if(p){const host=document.body.classList.contains('k-cc')?document.querySelector('main.layout>.stage'):document.body;if(host&&p.parentElement!==host)host.append(p);p.hidden=!on}document.querySelector('#kDock [data-k=cap]')?.classList.toggle('on',!!on)}
document.addEventListener('click',e=>{const b=e.target.closest?.('#kDock button');if(!b)return;if(b.dataset.k==='lib'&&document.body.classList.contains('k-cc')){e.stopImmediatePropagation();e.preventDefault();document.getElementById('showTemplates')?.click();}if(b.dataset.k==='cap'){showSub(document.getElementById('kSubPanel')?.hidden!==false)}else showSub(false)},true);
let orig=null;document.body.dataset.pastel='1';
function btn(k){return document.querySelector('#kDock [data-k="'+k+'"]')||document.querySelector('[data-k="'+k+'"]')}
function bar(){let b=document.getElementById('kTlBar');if(!b){b=document.createElement('div');b.id='kTlBar';const bottom=document.querySelector('main.layout>.bottom');bottom?.prepend(b)}return b}
function top(){let a=document.querySelector('header .header-actions');return a}
function enter(){
 const dock=document.getElementById('kDock');if(!dock||!document.body.classList.contains('k-dock'))return false;
 if(!orig){orig=[...dock.children].map(b=>b.dataset.k);for(const k of orig){const b=btn(k);const s=b?.querySelector('small');if(s)b.dataset.orig=s.textContent}}
 document.body.classList.add('k-cc');
 for(const [k,[ic,id]] of Object.entries(EXTRA)){if(btn(k))continue;const b=document.createElement('button');b.type='button';b.dataset.k=k;b.dataset.extra='1';b.innerHTML='<span aria-hidden="true">'+ic+'</span><small>'+LABEL[k]+'</small>';if(id)b.onclick=()=>document.getElementById(id)?.click();dock.append(b)}
 const tb=bar();for(const k of TL){const b=btn(k);if(b){b.title=b.dataset.orig||k;tb.append(b)}}
 const ha=top();if(ha)for(const k of [...TOP].reverse()){const b=btn(k);if(b){b.title=b.dataset.orig||k;ha.prepend(b)}}
 for(const k of RAIL){const b=btn(k);if(b){dock.append(b);const s=b.querySelector('small');if(s&&LABEL[k])s.textContent=LABEL[k]}}
 return true;
}
function leave(){
 document.body.classList.remove('k-cc');const dock=document.getElementById('kDock');if(!dock||!orig)return;
 for(const k of orig){const b=btn(k);if(!b)continue;dock.append(b);const s=b.querySelector('small');if(s&&b.dataset.orig)s.textContent=b.dataset.orig;b.removeAttribute('title')}
 document.getElementById('kTlBar')?.remove();document.querySelectorAll('#kDock [data-extra]').forEach(b=>b.remove());document.getElementById('kSubPanel')?.remove();
}
function touchCap(){const dock=document.getElementById('kDock');if(!dock||!document.body.classList.contains('k-dock')||dock.querySelector('[data-k=cap]'))return;if([...dock.querySelectorAll('button')].some(x=>/Sottotitoli/.test(x.textContent)&&!x.dataset.extra))return;const b=document.createElement('button');b.type='button';b.dataset.k='cap';b.dataset.extra='1';b.innerHTML='<span aria-hidden="true">▤</span><small>Sottotitoli</small>';const after=dock.querySelector('[data-k=aud]')||dock.querySelector('[data-k=txt]');after?after.after(b):dock.append(b)}
function sync(){if(mq.matches)enter();else{leave();touchCap()}}
let tries=0;const t=setInterval(()=>{tries++;if(document.getElementById('kDock')){sync();clearInterval(t)}if(tries>80)clearInterval(t)},250);
mq.addEventListener?.('change',sync);
new MutationObserver(()=>{if(mq.matches&&!document.body.classList.contains('k-cc')&&document.body.classList.contains('k-dock'))enter();if(!document.body.classList.contains('k-dock')&&document.body.classList.contains('k-cc'))leave()}).observe(document.body,{attributes:true,attributeFilter:['class']});

addEventListener('pointerdown',e=>{const p=document.getElementById('kSubPanel');if(!p||p.hidden||document.body.classList.contains('k-cc'))return;if(e.target.closest?.('#kSubPanel,#kDock'))return;showSub(false)},true);
