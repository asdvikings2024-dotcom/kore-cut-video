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

// Scelta media del modello: se la libreria è vuota, un tocco su una scena apre subito la galleria.
new MutationObserver(()=>{
 const d=document.getElementById('koreMixDialog');if(!d||d.dataset.ktReady)return;d.dataset.ktReady='1';
 const create=d.querySelector('#sceneCreate');
 if(create){const pick=document.createElement('button');pick.type='button';pick.className='primary kt-pick';pick.textContent='＋ Scegli foto e video';pick.onclick=()=>d.querySelector('#sceneImport')?.click();create.before(pick);
  const upd=()=>{const empty=!d.querySelector('.scene-media');pick.hidden=!empty;create.hidden=empty};upd();new MutationObserver(upd).observe(d,{childList:true,subtree:true})}
 d.addEventListener('click',e=>{
  const slot=e.target.closest('.scene-slot');if(!slot)return;
  if(d.querySelector('.scene-media'))return;
  const input=d.querySelector('#sceneImport');if(input&&!input.disabled){e.stopPropagation();input.click()}
 },true);
}).observe(document.body,{childList:true});
