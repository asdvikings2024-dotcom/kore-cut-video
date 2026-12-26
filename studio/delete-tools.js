// Pannello "Elimina": cancella o ripulisce tutto ciò che sta sulla timeline, con conferma sulle azioni grosse.
let sheet,armed=null;
function close(){if(sheet)sheet.hidden=true;armed=null}
function row(icon,label,sub,kind,danger){
 const b=document.createElement('button');b.type='button';b.className='kds-row'+(danger?' kds-danger':'');b.dataset.kind=kind;
 b.innerHTML='<span class="kds-i" aria-hidden="true">'+icon+'</span><span class="kds-t"><b>'+label+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span>';
 b.onclick=()=>{
  if(kind==='all'&&armed!=='all'){armed='all';b.querySelector('b').textContent='Tocca ancora per confermare';b.classList.add('kds-armed');return}
  window.koreDelete.run(kind);close();
 };
 return b;
}
export function open(){
 if(!window.koreDelete)return;
 if(!sheet){sheet=document.createElement('div');sheet.id='kDelSheet';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','Elimina dalla timeline');document.body.append(sheet);
  sheet.addEventListener('click',e=>{if(e.target===sheet)close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.hidden)close()})}
 const i=window.koreDelete.info();armed=null;sheet.replaceChildren();
 const card=document.createElement('div');card.className='kds-card';
 const head=document.createElement('div');head.className='kds-head';head.innerHTML='<strong>🗑 Elimina</strong>';
 const x=document.createElement('button');x.type='button';x.className='kds-x';x.textContent='✕';x.setAttribute('aria-label','Chiudi');x.onclick=close;head.append(x);card.append(head);
 const list=document.createElement('div');list.className='kds-list';
 if(i.sel){
  list.append(row('🗑','Elimina «'+i.sel.name+'»','La clip selezionata','selected',true));
  if(i.sel.fx)list.append(row('✦','Togli l’effetto da questa clip','Resta la clip','effect'));
  if(i.sel.tr)list.append(row('⇄','Togli le transizioni da questa clip','Resta la clip','transitions'));
 }else{const n=document.createElement('p');n.className='kds-hint';n.textContent='Per eliminare una singola clip toccala nella timeline, poi premi di nuovo Elimina.';list.append(n)}
 const more=[];
 if(i.subs)more.push(row('💬','Elimina tutti i sottotitoli',i.subs+(i.subs===1?' blocco':' blocchi'),'subs'));
 if(i.overlays)more.push(row('◫','Elimina tutte le sovrapposizioni','Loghi, foto, testi sopra il video ('+i.overlays+')','overlays'));
 if(i.audio)more.push(row('♫','Elimina tutte le musiche',i.audio+(i.audio===1?' traccia':' tracce'),'audio'));
 if(i.fx)more.push(row('✦','Togli tutti gli effetti','da '+i.fx+(i.fx===1?' clip':' clip'),'allfx'));
 if(i.tr)more.push(row('⇄','Togli tutte le transizioni','da '+i.tr+(i.tr===1?' clip':' clip'),'alltr'));
 if(i.total)more.push(row('⚠️','Svuota tutta la timeline','Elimina '+i.total+(i.total===1?' elemento':' elementi'),'all',true));
 if(more.length){const h=document.createElement('p');h.className='kds-sec';h.textContent='Tutto il progetto';list.append(h,...more)}
 if(!i.total){const n=document.createElement('p');n.className='kds-hint';n.textContent='La timeline è vuota.';list.append(n)}
 card.append(list);sheet.append(card);sheet.hidden=false;
}
window.koreDeleteUi={open,close};
