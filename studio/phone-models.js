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
 gridBtn.onclick=()=>{const h=strip.clientHeight||1,i=Math.round(strip.scrollTop/h);setGrid(true);requestAnimationFrame(()=>{const t=list.children[i];t?.scrollIntoView({block:'center'})})};

 function buildChips(){
  chips.replaceChildren();
  for(const o of select.options){const b=document.createElement('button');b.type='button';b.textContent=o.textContent.replace(/^\s+/,'');b.dataset.v=o.value;b.setAttribute('role','tab');b.setAttribute('aria-selected',String(o.value===select.value));
   b.onclick=()=>{select.value=o.value;select.dispatchEvent(new Event('change',{bubbles:true}));chips.querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',String(x===b)));b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});list.scrollTop=0};chips.append(b)}
 }
 let lastSig='';
 function buildGrid(){
  const cards=[...strip.querySelectorAll('.model-feed-card')];const sig=cards.map(c=>c.getAttribute('aria-label')).join('|');if(sig===lastSig)return;lastSig=sig;
  list.replaceChildren();count.textContent=cards.length?cards.length+' modelli':'Nessun modello trovato';
  cards.forEach((c,i)=>{
   const name=c.querySelector('h2')?.textContent||'Modello',det=c.querySelector('small')?.textContent||'',isNew=/🔥|WOW/i.test(name);
   const t=document.createElement('button');t.type='button';t.className='kt-tile';t.dataset.i=i;t.setAttribute('aria-label','Apri anteprima '+name);
   const img=document.createElement('span');img.className='kt-img';img.style.backgroundImage=c.style.backgroundImage;img.style.animationDelay=(-(i%7)*.8)+'s';
   const badge=document.createElement('span');badge.className='kt-badge';badge.textContent=isNew?'🔥 WOW':'';if(!isNew)badge.hidden=true;
   const play=document.createElement('span');play.className='kt-play';play.textContent='▶';
   const meta=document.createElement('span');meta.className='kt-meta';const b=document.createElement('b');b.textContent=name;const sm=document.createElement('small');sm.textContent=det.replace(/ ?foto o video/,' clip');let h=0;for(const ch of name)h=(h*31+ch.charCodeAt(0))>>>0;img.style.filter='hue-rotate('+((h%11)*32-160)+'deg) saturate(1.1)';meta.append(b,sm);
   t.append(img,badge,play,meta);
   t.onclick=()=>{setGrid(false);requestAnimationFrame(()=>{strip.scrollTo({top:i*strip.clientHeight,behavior:'instant'})})};
   list.append(t);
  });
 }
 new MutationObserver(()=>buildGrid()).observe(strip,{childList:true});
 const sync=()=>{buildChips();buildGrid()};
 select.addEventListener('change',()=>chips.querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',String(x.dataset.v===select.value))));
 // all'apertura dei modelli parte sempre la griglia
 let wasHidden=home.classList.contains('hidden');
 new MutationObserver(()=>{const hidden=home.classList.contains('hidden');if(wasHidden&&!hidden){setGrid(true);sync()}wasHidden=hidden}).observe(home,{attributes:true,attributeFilter:['class']});
 setTimeout(sync,600);if(!home.classList.contains('hidden'))setGrid(true);
}
