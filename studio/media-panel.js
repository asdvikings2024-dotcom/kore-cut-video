// Computer/iPad: libreria media unica e chiara (miniatura, nome, "in timeline ×N", Aggiungi / Mostra).
(()=>{
 const wide=matchMedia('(min-width: 760px)');
 let grid,head,raf=0;
 const txt=el=>(el?.querySelector('.asset-label')?.firstChild?.textContent||el?.textContent||'').trim();
 function build(){
  raf=0;const lib=document.getElementById('mediaLibrary');if(!lib||!wide.matches)return;
  if(!grid){head=document.createElement('div');head.className='mp-head';grid=document.createElement('div');grid.id='kMediaGrid';grid.className='mp-grid';lib.after(head,grid);document.body.classList.add('k-mp')}
  const use=new Map();document.querySelectorAll('#projectMedia [data-media-id]').forEach(c=>{const n=parseInt((c.querySelector('small')?.textContent.match(/(\d+)\s*clip/)||[])[1]||'1',10);use.set(c.dataset.mediaId,{n,el:c})});
  const cards=[...lib.querySelectorAll('[data-media-id]')];
  const names={};cards.forEach(c=>{const n=txt(c);names[n]=(names[n]||0)+1});const seen={};
  grid.replaceChildren();
  head.innerHTML='';const h=document.createElement('strong');h.textContent='Media importati · '+cards.length;const p=document.createElement('small');p.textContent='＋ Aggiungi mette il file in fondo alla timeline. ◎ Mostra lo seleziona dov’è già usato. Puoi anche trascinare la miniatura sulla timeline.';head.append(h,p);
  if(!cards.length){const e=document.createElement('p');e.className='mp-empty';e.textContent='Nessun media importato. Premi ＋ Importa media.';grid.append(e);return}
  for(const src of cards){
   const id=src.dataset.mediaId,name=txt(src),kindTxt=(src.querySelector('small')?.textContent||'').split('·')[0].trim(),u=use.get(id);
   seen[name]=(seen[name]||0)+1;const label=names[name]>1?name+' · n°'+seen[name]:name;
   const card=document.createElement('div');card.className='mp-card'+(u?' used':'');card.draggable=true;card.dataset.mediaId=id;
   card.addEventListener('dragstart',e=>{e.dataTransfer.setData('application/x-kore-media',id);e.dataTransfer.effectAllowed='copy'});
   const th=document.createElement('div');th.className='mp-thumb';const img=src.querySelector('img');
   if(img){const i=document.createElement('img');i.src=img.src;i.alt='';i.draggable=false;th.append(i)}else{const ic=document.createElement('span');ic.className='mp-icon';ic.textContent=kindTxt==='Audio'?'♫':'▶';th.append(ic)}
   const k=document.createElement('span');k.className='mp-kind';k.textContent=kindTxt||'Media';th.append(k);
   const nm=document.createElement('div');nm.className='mp-name';nm.textContent=label;nm.title=label;
   const st=document.createElement('div');st.className='mp-use';st.textContent=u?'✓ In timeline · '+u.n+(u.n>1?' clip':' clip'):'Non ancora usato';
   const ac=document.createElement('div');ac.className='mp-actions';
   const add=document.createElement('button');add.type='button';add.textContent='＋ Aggiungi';add.title='Aggiunge una copia in fondo alla timeline';add.onclick=()=>src.click();
   const show=document.createElement('button');show.type='button';show.textContent='◎ Mostra';show.title='Seleziona la clip nella timeline';show.disabled=!u;show.onclick=()=>u?.el.click();
   ac.append(add,show);card.append(th,nm,st,ac);grid.append(card);
  }
 }
 const sched=()=>{if(!raf)raf=requestAnimationFrame(build)};
 const start=()=>{const lib=document.getElementById('mediaLibrary');if(!lib){setTimeout(start,500);return}
  const mo=new MutationObserver(sched);mo.observe(lib,{childList:true,subtree:true});const pm=document.getElementById('projectMedia');if(pm)mo.observe(pm,{childList:true,subtree:true});sched()};
 start();wide.addEventListener?.('change',sched);
})();
