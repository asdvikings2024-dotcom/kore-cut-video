// "Crea nuovo video" apre subito l'editor vuoto (niente richiesta di file) + schermata vuota con invito a caricare.
const $=id=>document.getElementById(id);
function addNewCard(parent,openId,tplId){
 if(!parent||parent.querySelector('.k-newvideo'))return;
 const tpl=document.getElementById(tplId);if(tpl&&!tpl.dataset.entryCard)return; // aspetta che il menu sia pronto
 const arrow=tpl?.querySelector('.entry-card-arrow')?.innerHTML||'';
 const b=document.createElement('button');b.type='button';b.className='entry-card k-newvideo';b.dataset.entryCard='video';
 b.innerHTML='<span class="entry-icon mobile-action-icon"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M12 9v6M9 12h6"/></svg></span><span class="entry-card-copy"><strong>Crea nuovo video</strong><small>Apri subito l’editor e aggiungi i media dopo.</small></span><span class="entry-card-arrow" aria-hidden="true">'+arrow+'</span><span class="entry-card-tag">NUOVO</span>';
 b.onclick=async()=>{try{await window.koreNewProject?.()}catch(e){}document.getElementById(openId)?.click()};
 parent.prepend(b);
}
function installHome(){
 addNewCard($('desktopOpenEditor')?.parentElement,'desktopOpenEditor','desktopEntryImport');
 addNewCard($('mobileStartEditor')?.parentElement,'mobileStartEditor','mobileStartImport');
 const mi=document.querySelector('#mobileStart .mobile-start-actions');
 if(mi&&!mi.querySelector('.k-newvideo')){
  const b=document.createElement('button');b.type='button';b.className='primary k-newvideo';
  b.innerHTML='<span class="mobile-action-icon">＋</span><span><strong>Crea nuovo video</strong><small>Apri subito l’editor vuoto</small></span>';
  b.onclick=async()=>{try{await window.koreNewProject?.()}catch(e){}$('mobileStartEditor')?.click()};mi.prepend(b);
 }
}
let empty,tlEmpty;
function build(){
 const stage=document.querySelector('main.layout>.stage');if(!stage||empty)return;
 empty=document.createElement('i');empty.hidden=true;
 const bottom=document.querySelector('main.layout>.bottom');
 tlEmpty=document.createElement('div');tlEmpty.id='kTlEmpty';tlEmpty.hidden=true;tlEmpty.textContent='▤  Trascina e rilascia i file multimediali qui';tlEmpty.onclick=()=>$('import')?.click();
 bottom?.append(tlEmpty);
 for(const el of [stage,bottom]){if(!el)continue;
  el.addEventListener('dragover',e=>{if(e.dataTransfer?.types?.includes('Files')){e.preventDefault();stage.classList.add('k-drop')}});
  el.addEventListener('dragleave',()=>stage.classList.remove('k-drop'));
  el.addEventListener('drop',e=>{stage.classList.remove('k-drop');const f=e.dataTransfer?.files;if(!f?.length)return;e.preventDefault();const inp=$('import');if(!inp)return;const dt=new DataTransfer();for(const x of f)dt.items.add(x);inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}))});
 }
}
function tick(){
 installHome();build();if(!empty)return;
 const editorOpen=!document.body.classList.contains('mobile-home-open')&&$('welcome')?.classList.contains('hidden')&&!($('mobileStart')&&!$('mobileStart').classList.contains('hidden'));
 const none=!document.querySelector('#tracks .clip');
 const on=editorOpen&&none;empty.hidden=!on;tlEmpty.hidden=!on;document.body.classList.toggle('k-isempty',on);
}
setInterval(tick,400);

;(()=>{const mark=()=>document.querySelectorAll('#mobileStart .entry-card:not([id]):not(.k-newvideo)').forEach(b=>{if(/Riprendi ultimo/i.test(b.textContent))b.classList.add('k-resume')});mark();new MutationObserver(mark).observe(document.body,{childList:true,subtree:true})})();
