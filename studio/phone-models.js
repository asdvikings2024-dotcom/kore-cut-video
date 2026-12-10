// Modelli in stile CapCut: griglia di modelli con categorie in alto; tocchi un modello e si apre l'anteprima a tutto schermo.
const $=id=>document.getElementById(id);
const home=$('mobileHome'),strip=$('mobileModelStrip'),select=$('mobileModelCategory'),search=$('mobileSearch');
if(home&&strip&&select){
 const grid=document.createElement('div');grid.id='kTplGrid';grid.setAttribute('aria-label','Tutti i modelli');
 const chips=document.createElement('div');chips.className='kt-chips';chips.setAttribute('role','tablist');
 const count=document.createElement('div');count.className='kt-count';
 const list=document.createElement('div');list.className='kt-list';
 grid.append(chips,count,list);home.insertBefore(grid,home.querySelector('.mobile-nav'));
 const gridBtn=document.createElement('button');gridBtn.type='button';gridBtn.className='kt-gridbtn';gridBtn.setAttribute('aria-label','Torna alla griglia dei modelli');gridBtn.innerHTML='<i>▦</i><span>Tutti</span>';
 home.querySelector('.mobile-home-head')?.append(gridBtn);

 const setGrid=on=>{document.body.classList.toggle('kgrid',on);if(on)list.scrollTop=list.scrollTop};
 gridBtn.onclick=()=>{const i=window.koreModels?.index?.()||0;setGrid(true);requestAnimationFrame(()=>{const t=list.children[i];t?.scrollIntoView({block:'center'})})};

 function buildChips(){
  chips.replaceChildren();
  for(const o of select.options){const b=document.createElement('button');b.type='button';b.textContent=o.textContent.replace(/^\s+/,'');b.dataset.v=o.value;b.setAttribute('role','tab');b.setAttribute('aria-selected',String(o.value===select.value));
   b.onclick=()=>{select.value=o.value;select.dispatchEvent(new Event('change',{bubbles:true}));chips.querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',String(x===b)));b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});list.scrollTop=0};chips.append(b)}
 }
 let lastSig='';
 function buildGrid(){
  const data=window.koreModels?.meta?.()||[];const sig=data.map(d=>d.name).join('|');if(sig===lastSig)return;lastSig=sig;
  const frag=document.createDocumentFragment();count.textContent=data.length?data.length+' modelli':'Nessun modello trovato';
  data.forEach((d,i)=>{
   const t=document.createElement('button');t.type='button';t.className='kt-tile';t.dataset.i=i;t.setAttribute('aria-label','Apri anteprima '+d.name);
   const img=document.createElement('span');img.className='kt-img';img.style.backgroundImage='url(./demo-'+d.subject+'.jpg)';let h=0;for(const ch of d.name)h=(h*31+ch.charCodeAt(0))>>>0;img.style.filter='hue-rotate('+((h%11)*32-160)+'deg) saturate(1.1)';
   const badge=document.createElement('span');badge.className='kt-badge';badge.textContent='🔥 WOW';if(!d.wow)badge.hidden=true;
   const play=document.createElement('span');play.className='kt-play';play.textContent='▶';
   const meta=document.createElement('span');meta.className='kt-meta';const b=document.createElement('b');b.textContent=d.name;const sm=document.createElement('small');sm.textContent=d.detail;meta.append(b,sm);
   t.append(img,badge,play,meta);frag.append(t);
  });
  list.replaceChildren(frag);
 }
 list.addEventListener('click',e=>{const t=e.target.closest('.kt-tile');if(!t)return;window.koreModels?.openAt(Number(t.dataset.i))});
 document.addEventListener('kore-models-changed',()=>{lastSig='';buildGrid()});
 const sync=()=>{buildChips();buildGrid()};
 select.addEventListener('change',()=>chips.querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',String(x.dataset.v===select.value))));
 // all'apertura dei modelli parte sempre la griglia
 let wasHidden=home.classList.contains('hidden');
 new MutationObserver(()=>{const hidden=home.classList.contains('hidden');if(wasHidden&&!hidden){setGrid(true);sync()}wasHidden=hidden}).observe(home,{attributes:true,attributeFilter:['class']});
 setTimeout(sync,600);if(!home.classList.contains('hidden'))setGrid(true);
}

// Scelta media del modello in stile CapCut: griglia grande, selezione multipla numerata, Avanti che completa le scene.
new MutationObserver(()=>{
 const d=document.getElementById('koreMixDialog');if(!d||d.dataset.ktReady)return;d.dataset.ktReady='1';d.classList.add('kt-cc');
 const create=d.querySelector('#sceneCreate');
 const det=()=>d.querySelector('.scene-library-disclosure');
 const slotsFilled=()=>[...d.querySelectorAll('.scene-slot')].filter(s=>s.querySelector('.scene-assigned-thumb'));
 const next=document.createElement('button');next.type='button';next.className='primary kt-next';
 const pick=document.createElement('button');pick.type='button';pick.className='primary kt-pick';pick.textContent='＋ Scegli foto e video';pick.onclick=()=>d.querySelector('#sceneImport')?.click();
 if(create){create.before(pick,next)}
 const upd=()=>{
  const dt=det();if(dt&&!dt.open)dt.open=true;
  const empty=!d.querySelector('.scene-media'),total=d.querySelectorAll('.scene-slot').length,filled=slotsFilled().length,chosen=d.querySelectorAll('.scene-media.media-picked').length;
  pick.hidden=!empty;next.hidden=empty;if(create)create.hidden=true;
  next.disabled=!chosen&&!filled;
  const t=filled>=total&&total?'Avanti →':'Avanti · '+filled+'/'+total+(chosen?' · completa':'');if(next.textContent!==t)next.textContent=t;
 };
 upd();new MutationObserver(upd).observe(d,{childList:true,subtree:true});
 const wait=()=>new Promise(r=>setTimeout(r,0));
 // Avanti: riempie le scene vuote ripetendo in ordine i contenuti scelti, poi crea.
 next.onclick=async()=>{
  const total=d.querySelectorAll('.scene-slot').length;let guard=total*3;d.dataset.ktFill='1';
  while(slotsFilled().length<total&&guard-->0){
   const chosen=[...d.querySelectorAll('.scene-media.media-picked')];if(!chosen.length)break;
   const n=slotsFilled().length;chosen[n%chosen.length].click();await wait();
   if(slotsFilled().length===n){ // contenuto non adatto (video troppo corto): prova col successivo
    const alt=chosen[(n+1)%chosen.length];if(alt!==chosen[n%chosen.length]){alt.click();await wait()}
    if(slotsFilled().length===n)break}
  }
  delete d.dataset.ktFill;if(create&&!create.disabled)create.click();
 };
 d.addEventListener('click',e=>{
  const media=e.target.closest('.scene-media');
  if(media){ // tocco su contenuto già scelto = deselezione (rimuove l'ultimo uso)
   if(d.dataset.ktFill||!media.classList.contains('media-picked'))return;
   const nums=(media.querySelector('.picker-check')?.textContent||'').split(',').map(Number).filter(Boolean);
   if(!nums.length)return;e.stopPropagation();e.preventDefault();
   d.dataset.ktFill='1';const slot=d.querySelectorAll('.scene-slot')[nums[nums.length-1]-1];slot?.querySelector('button')?.click();
   const rm=[...d.querySelectorAll('button')].find(b=>/^Rimuovi contenuto/.test(b.textContent));rm?.click();delete d.dataset.ktFill;
   return}
  const slot=e.target.closest('.scene-slot');if(!slot)return;
  if(d.querySelector('.scene-media')){if(!d.dataset.ktFill&&slot.querySelector('video.scene-assigned-thumb')){const k=[...d.querySelectorAll('.scene-slot')].indexOf(slot);setTimeout(()=>trimSheet(d,k),30)};return}
  const input=d.querySelector('#sceneImport');if(input&&!input.disabled){e.stopPropagation();input.click()}
 },true);
}).observe(document.body,{childList:true});

// Punto di inizio del video in una scena: anteprima del fotogramma e cursore.
function trimSheet(d,idx){
 const slot=d.querySelectorAll('.scene-slot')[idx];if(!slot)return;const src=slot.querySelector('video.scene-assigned-thumb')?.src;if(idx<0||!src)return;
 d.querySelector('.kt-trim')?.remove();
 const secs=parseFloat((slot.querySelector('.scene-duration')?.textContent||'1').replace(',','.'))||1;
 const inp=[...d.querySelectorAll('label')].find(l=>/Secondo iniziale video/.test(l.textContent))?.querySelector('input');
 const sh=document.createElement('div');sh.className='kt-trim';
 sh.innerHTML='<div class="kt-trim-box"><div class="kt-trim-top"><strong>Scena '+(idx+1)+'</strong><span class="kt-trim-info"></span></div><video playsinline muted preload="auto"></video><input type="range" min="0" max="1" step="0.01" value="0" aria-label="Punto di inizio"><p>Scorri per scegliere da dove parte questa scena.</p><div class="kt-trim-act"><button type="button" class="kt-rep">Cambia video</button><button type="button" class="kt-del">Rimuovi</button><button type="button" class="primary kt-ok">Fatto</button></div></div>';
 const v=sh.querySelector('video'),r=sh.querySelector('input'),info=sh.querySelector('.kt-trim-info');
 const fmt=t=>t.toFixed(2).replace('.',',')+' s';
 const show=()=>{info.textContent='Inizio '+fmt(+r.value)+' · dura '+fmt(secs)};
 v.src=src.split('#')[0];
 v.addEventListener('loadedmetadata',()=>{const max=Math.max(0,(v.duration||0)-secs);r.max=String(max);r.value=String(Math.min(max,Number(inp?.value)||0));v.currentTime=+r.value;show()},{once:true});
 r.oninput=()=>{v.currentTime=+r.value;show()};
 const close=()=>sh.remove();
 sh.querySelector('.kt-ok').onclick=()=>{if(inp){inp.value=r.value;inp.dispatchEvent(new Event('change'))}close()};
 sh.querySelector('.kt-rep').onclick=()=>{close();[...d.querySelectorAll('button')].find(b=>/Sostituisci dalla galleria/.test(b.textContent))?.click()};
 sh.querySelector('.kt-del').onclick=()=>{close();[...d.querySelectorAll('button')].find(b=>/^Rimuovi contenuto/.test(b.textContent))?.click()};
 sh.addEventListener('click',e=>{if(e.target===sh)close()});
 d.querySelector('.kore-caption-panel').append(sh);show();
}
