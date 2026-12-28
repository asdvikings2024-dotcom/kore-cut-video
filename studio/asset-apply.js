// Computer/iPad: scegli un effetto o una transizione, controlla il nome, poi premi "Applica" (il trascinamento sulla clip resta immediato).
(()=>{
const wide=matchMedia('(min-width: 760px)');
let bar,name,hint,chips,pending=null,scope='auto';
const SEL='#effectLibrary .asset-card,#assetTransitions .asset-card';
function ensureBar(){
 if(bar)return bar;const dock=document.getElementById('assetDock');if(!dock)return null;
 bar=document.createElement('div');bar.className='aa-bar';bar.hidden=true;bar.setAttribute('role','group');bar.setAttribute('aria-label','Applica alla clip');
 name=document.createElement('div');name.className='aa-name';hint=document.createElement('small');
 const ok=document.createElement('button');ok.type='button';ok.className='aa-ok';ok.textContent='✓ Applica alla clip';
 const no=document.createElement('button');no.type='button';no.className='aa-no';no.textContent='Annulla';
 ok.onclick=()=>{if(!pending)return;const card=pending,isFx=chips&&!chips.hidden,t=isFx?targets():null;if(isFx&&t.ids.length){window.koreEffectTargets=t.ids;if(!selectedId()||!t.ids.includes(selectedId()))try{window.koreCap.select(t.ids[0])}catch{}}
 card.dataset.aaGo='1';card.click();delete card.dataset.aaGo;window.koreEffectTargets=null;clear('Applicato a '+(isFx?t.label:(window.koreTransitionScope==='one'?'questa clip':'tutte le clip'))+' · lo vedi nella timeline')};
 no.onclick=()=>clear();
 chips=document.createElement('div');chips.className='aa-scope';chips.setAttribute('role','group');chips.setAttribute('aria-label','Dove applicare');
 const text=document.createElement('div');text.className='aa-text';text.append(name,hint);bar.append(text,chips,no,ok);document.body.append(bar);return bar;
}
function mediaClips(){try{return window.koreCap.rows().filter(r=>!r.caption).flatMap(r=>r.clips).filter(c=>c.kind==='image'||c.kind==='video')}catch{return[]}}
function selectedId(){return document.querySelector('#tracks .clip.selected')?.dataset.id||null}
function targets(){const all=mediaClips(),sel=selectedId(),cur=all.find(c=>c.id===sel);let sc=scope;
 if(sc==='auto')sc=all.length>1?'all':'one';
 if(sc==='one')return {ids:cur?[cur.id]:(all[0]?[all[0].id]:[]),label:cur?'questa clip':'la prima clip',sc};
 if(sc==='photos'){const l=all.filter(c=>c.kind==='image');return {ids:l.map(c=>c.id),label:'tutte le foto ('+l.length+')',sc}}
 if(sc==='videos'){const l=all.filter(c=>c.kind==='video');return {ids:l.map(c=>c.id),label:'tutti i video ('+l.length+')',sc}}
 return {ids:all.map(c=>c.id),label:'tutte le clip ('+all.length+')',sc:'all'}}
function drawChips(effect){chips.hidden=!effect;if(!effect)return;chips.replaceChildren();const all=mediaClips(),np=all.filter(c=>c.kind==='image').length,nv=all.filter(c=>c.kind==='video').length,cur=targets().sc;
 const opts=[['one','Questa clip'],['photos','Tutte le foto ('+np+')',np<1],['videos','Tutti i video ('+nv+')',nv<1],['all','Tutte le clip ('+all.length+')',all.length<2]];
 for(const [k,l,off] of opts){if(off)continue;const b=document.createElement('button');b.type='button';b.textContent=l;b.className=k===cur?'on':'';b.onclick=()=>{scope=k;drawChips(true);hint.textContent='Verrà applicato a: '+targets().label+'.'};chips.append(b)}}
function place(){const dock=document.getElementById('assetDock');if(!bar||!dock)return;const r=dock.getBoundingClientRect();bar.style.left=Math.round(r.left+10)+'px';bar.style.width=Math.round(r.width-20)+'px';bar.style.top=Math.round(r.bottom-bar.offsetHeight-12)+'px'}
addEventListener('resize',()=>place());
function clear(msg){document.querySelectorAll('.asset-card.aa-pending').forEach(c=>c.classList.remove('aa-pending'));pending=null;if(!bar)return;if(msg){chips.hidden=true;name.textContent='✓ '+msg;hint.textContent='';bar.hidden=false;place();bar.classList.add('aa-done');setTimeout(()=>{if(!pending){bar.hidden=true;bar.classList.remove('aa-done')}},2200)}else bar.hidden=true}
document.addEventListener('click',e=>{
 if(!wide.matches)return;const card=e.target.closest?.(SEL);if(!card||card.dataset.aaGo==='1')return;
 if(card.dataset.dragValue==null&&!card.dataset.dragKind)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(!ensureBar())return;
 document.querySelectorAll('.asset-card.aa-pending').forEach(c=>c.classList.remove('aa-pending'));
 pending=card;card.classList.add('aa-pending');bar.classList.remove('aa-done');
 const kind=card.dataset.dragKind==='effect'?'Effetto':'Transizione';
 name.textContent=kind+': '+(card.querySelector('.asset-label')?.textContent||card.textContent).trim();
 drawChips(kind==='Effetto');hint.textContent=kind==='Effetto'?'Verrà applicato a: '+targets().label+'. Cambia qui sotto.':'Verrà applicato a: '+(window.koreTransitionScope==='one'?'solo la clip selezionata':'tutte le clip')+' (cambia con i pulsanti in alto). Poi premi Applica.';
 bar.hidden=false;place();
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pending)clear()});

})();
