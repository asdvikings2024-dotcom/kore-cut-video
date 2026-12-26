// Computer/iPad: scegli un effetto o una transizione, controlla il nome, poi premi "Applica" (il trascinamento sulla clip resta immediato).
(()=>{
const wide=matchMedia('(min-width: 760px)');
let bar,name,hint,pending=null;
const SEL='#effectLibrary .asset-card,#assetTransitions .asset-card';
function ensureBar(){
 if(bar)return bar;const dock=document.getElementById('assetDock');if(!dock)return null;
 bar=document.createElement('div');bar.className='aa-bar';bar.hidden=true;bar.setAttribute('role','group');bar.setAttribute('aria-label','Applica alla clip');
 name=document.createElement('div');name.className='aa-name';hint=document.createElement('small');
 const ok=document.createElement('button');ok.type='button';ok.className='aa-ok';ok.textContent='✓ Applica alla clip';
 const no=document.createElement('button');no.type='button';no.className='aa-no';no.textContent='Annulla';
 ok.onclick=()=>{if(!pending)return;const card=pending;card.dataset.aaGo='1';card.click();delete card.dataset.aaGo;clear('Applicato · lo vedi nella timeline sotto la clip')};
 no.onclick=()=>clear();
 const text=document.createElement('div');text.className='aa-text';text.append(name,hint);bar.append(text,no,ok);document.body.append(bar);return bar;
}
function place(){const dock=document.getElementById('assetDock');if(!bar||!dock)return;const r=dock.getBoundingClientRect();bar.style.left=Math.round(r.left+10)+'px';bar.style.width=Math.round(r.width-20)+'px';bar.style.top=Math.round(r.bottom-bar.offsetHeight-12)+'px'}
addEventListener('resize',()=>place());
function clear(msg){document.querySelectorAll('.asset-card.aa-pending').forEach(c=>c.classList.remove('aa-pending'));pending=null;if(!bar)return;if(msg){name.textContent='✓ '+msg;hint.textContent='';bar.hidden=false;place();bar.classList.add('aa-done');setTimeout(()=>{if(!pending){bar.hidden=true;bar.classList.remove('aa-done')}},2200)}else bar.hidden=true}
document.addEventListener('click',e=>{
 if(!wide.matches)return;const card=e.target.closest?.(SEL);if(!card||card.dataset.aaGo==='1')return;
 if(card.dataset.dragValue==null&&!card.dataset.dragKind)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(!ensureBar())return;
 document.querySelectorAll('.asset-card.aa-pending').forEach(c=>c.classList.remove('aa-pending'));
 pending=card;card.classList.add('aa-pending');bar.classList.remove('aa-done');
 const kind=card.dataset.dragKind==='effect'?'Effetto':'Transizione';
 name.textContent=kind+': '+(card.querySelector('.asset-label')?.textContent||card.textContent).trim();
 hint.textContent=kind==='Effetto'?'Seleziona la clip nella timeline e premi Applica (o trascina la scheda sulla clip).':'Scegli Inizio/Fine e durata qui sopra, poi premi Applica (o trascina sulla clip).';
 bar.hidden=false;place();
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pending)clear()});

})();
