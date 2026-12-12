// Editor desktop: un solo punto d'ingresso chiaro per aggiungere media (grande "＋" al centro dell'anteprima, anche trascinando i file).
(()=>{
 const wide=()=>matchMedia('(min-width:760px)').matches;
 const pv=document.getElementById('preview');const host=pv&&pv.parentElement;const input=document.getElementById('import');
 if(!host||!input)return;
 if(getComputedStyle(host).position==='static')host.style.position='relative';
 const cta=document.createElement('div');cta.className='k-empty-cta';cta.hidden=true;
 cta.innerHTML='<button type="button" class="k-empty-plus" aria-label="Aggiungi foto e video"><span>＋</span></button><strong>Aggiungi foto e video</strong><small>Tocca il più oppure trascina qui i tuoi file</small>';
 host.append(cta);
 cta.querySelector('button').onclick=()=>input.click();
 const add=document.getElementById('add');if(add)add.textContent='＋ Foto e video';
 const isEmpty=()=>!!document.querySelector('#projectMedia .asset-hint')&&!document.querySelector('#projectMedia .asset:not(.asset-hint)');
 const upd=()=>{const e=wide()&&isEmpty()&&!document.body.classList.contains('mobile-home-open');if(cta.hidden===e)cta.hidden=!e;document.body.classList.toggle('k-empty',e)};
 const pm=document.getElementById('projectMedia');
 if(pm)new MutationObserver(upd).observe(pm,{childList:true,subtree:true});
 new MutationObserver(upd).observe(document.body,{attributes:true,attributeFilter:['class']});
 addEventListener('resize',upd);upd();
 // durante il caricamento il grande ＋ diventa "Carico…" (niente doppi tocchi) e il messaggio sta in alto
 const strong=cta.querySelector('strong'),small=cta.querySelector('small'),btn=cta.querySelector('button');let was=false;
 setInterval(()=>{const f=document.getElementById('koreImportFeedback');const loading=!!f&&/Caricamento/.test(f.textContent);if(loading===was)return;was=loading;cta.classList.toggle('loading',loading);btn.disabled=loading;strong.textContent=loading?'Carico i tuoi file…':'Aggiungi foto e video';small.textContent=loading?'I video lunghi richiedono qualche secondo: non chiudere la pagina':'Tocca il più oppure trascina qui i tuoi file'},300);
 ['dragover','drop'].forEach(t=>host.addEventListener(t,e=>{if(!cta.hidden){e.preventDefault();if(t==='drop'&&e.dataTransfer?.files?.length){const dt=new DataTransfer();[...e.dataTransfer.files].forEach(f=>dt.items.add(f));input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}))}}}));

 // Barra comandi grande in basso (tablet e computer): tutto ciò che serve a portata di dito, come un'app.
 const clickBtn=re=>{const b=[...document.querySelectorAll('button')].find(b=>!b.closest('#kDock')&&re.test(b.textContent.trim()));b?.click();return !!b};
 const toast=t=>{let e=document.getElementById('kDockToast');if(!e){e=document.createElement('div');e.id='kDockToast';document.body.append(e)}e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),4200)};
 const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
 const setApp=on=>{document.body.classList.toggle('k-app',on);const b=document.querySelector('#kDock [data-k=fs] small');if(b)b.textContent=on?'Esci':'Schermo intero'};
 const toggleFs=async()=>{
  const on=!document.body.classList.contains('k-app');
  try{const d=document.documentElement;if(on){await (d.requestFullscreen?.()||d.webkitRequestFullscreen?.())}else if(fsEl()){await (document.exitFullscreen?.()||document.webkitExitFullscreen?.())}}
  catch(e){}
  if(on&&!fsEl()&&!(navigator.standalone||matchMedia('(display-mode:standalone)').matches))toast('Questo browser non permette lo schermo intero vero: ho nascosto le barre dell’app. Per averlo del tutto: Condividi → Aggiungi a Home.');
  setApp(on)};
 document.addEventListener('fullscreenchange',()=>{if(!fsEl()&&document.body.classList.contains('k-app')&&document.documentElement.dataset.kFs==='1')setApp(false);document.documentElement.dataset.kFs=fsEl()?'1':''});
 const byId=id=>document.getElementById(id);
 const openLib=()=>{document.body.classList.add('k-lib');const a=byId('assetDock');a?.classList.remove('hidden');document.querySelector('#kDock [data-k=lib]')?.classList.add('on')};
 document.addEventListener('click',e=>{if(e.target.closest('#assetDock .asset-head button')){document.body.classList.remove('k-lib');document.querySelector('#kDock [data-k=lib]')?.classList.remove('on')}},true);
 const more=()=>{
  let sh=document.getElementById('kMore');
  if(!sh){sh=document.createElement('div');sh.id='kMore';sh.innerHTML='<div class="km-box"><div class="km-head"><strong>Tutti gli strumenti</strong><button type="button" class="km-x" aria-label="Chiudi">✕</button></div><div class="km-body"></div></div>';document.body.append(sh);sh.addEventListener('click',e=>{if(e.target===sh||e.target.closest('.km-x'))sh.classList.remove('on')})}
  const body=sh.querySelector('.km-body');body.textContent='';
  const sec=(title,list)=>{const h=document.createElement('h4');h.textContent=title;const g=document.createElement('div');g.className='km-grid';body.append(h,g);
   for(const src of list){if(!src)continue;const t=document.createElement('button');t.type='button';t.textContent=src.textContent.trim();if(src.disabled)t.disabled=true;if(/Elimina/.test(t.textContent))t.classList.add('danger');t.onclick=()=>{sh.classList.remove('on');if(/^(showTransitions|showTemplates|showEffects|showMedia)$/.test(src.id||''))openLib();src.click()};g.append(t)}};
  sec('Testo e sottotitoli',['addCaptions','captionStyles','videoTranscribe','speechKaraoke','importSrt','exportSrt'].map(byId));
  const ovt={get textContent(){return '◫ Sovrapposizioni (foto/video sopra)'},click(){window.koreOverlay?.open()}};
  const bmt={get textContent(){return '⚡ Best Moment (riassunto da video lungo)'},click(){window.koreBestOpen?.()}};const cpt={get textContent(){return '✂ Togli pause (taglia i silenzi)'},click(){window.koreCutPauses?.()}};
  sec('Intelligenza AI',[bmt,cpt,byId('videoTranscribe')]);
  sec('Aggiungi',[ovt,...['showTransitions','showTemplates','addtrack','addImageLayer','addTitleLayer','addVideoTrack'].map(byId)]);
  sec('Sulla clip selezionata',[...document.querySelectorAll('.editbar button')]);
  const wm={get textContent(){return 'Filigrana KORE: '+(window.koreWatermark?.on?'attiva':'spenta')},click(){const v=window.koreWatermark?.toggle();toast('Filigrana KORE '+(v?'attiva sul video esportato':'spenta'))}};
  sec('Progetto',[wm,...[...document.querySelectorAll('#exportPanel button')].filter(b=>b.id!=='export'),byId('redo'),byId('new')]);
  sh.classList.add('on')};
 {const r=document.getElementById('resolution');if(r){let saved=null;try{saved=localStorage.getItem('koreRes')}catch(e){}if([...r.options].some(option=>option.value===saved))r.value=saved;r.addEventListener('change',()=>{try{localStorage.setItem('koreRes',r.value)}catch(e){}})}}
 const kFocus={manual:false,off:false};const kFocusSync=()=>{const b=document.body,want=b.classList.contains('k-dock')&&(kFocus.manual||((b.classList.contains('k-lib')||b.classList.contains('k-insp'))&&!kFocus.off));if(b.classList.contains('k-focus')!==want){b.classList.toggle('k-focus',want);setTimeout(()=>{try{fitInsp()}catch(e){}window.dispatchEvent(new Event('resize'))},60)}document.querySelector('#kDock [data-k=fv]')?.classList.toggle('on',b.classList.contains('k-focus'))};new MutationObserver(kFocusSync).observe(document.body,{attributes:true,attributeFilter:['class']});
 const items=[['play','▶','Riproduci',()=>byId('play')?.click()],['add','＋','Foto e video',()=>input.click()],['ov','◫','Sovrapposizioni',()=>window.koreOverlay?.open()],['split','✂','Dividi',()=>byId('split')?.click()],['format','▣','Formato',()=>window.koreOpenFormats?.()],['del','🗑','Elimina',()=>window.koreDeleteUi?.open()],['txt','T','Testo',()=>byId('addText')?.click()],['sub','▤','Sottotitoli',()=>byId('mobileSubtitles')?.click()],['aud','♫','Audio',()=>clickBtn(/Importa audio/)],['fx','✦','Effetti',()=>{openLib();byId('showEffects')?.click()}],['tr','⇄','Transizioni',()=>{openLib();byId('showTransitions')?.click()}],['more','⋯','Altro',more],['undo','↶','Annulla',()=>byId('undo')?.click()],['lib','▣','Libreria',()=>{const on=document.body.classList.toggle('k-lib');document.querySelector('#kDock [data-k=lib]')?.classList.toggle('on',on)}],['prop','⚙','Proprietà',()=>{const on=document.body.classList.toggle('k-insp');document.querySelector('#kDock [data-k=prop]')?.classList.toggle('on',on)}],['fv','⤢','Anteprima',()=>{const on=document.body.classList.contains('k-focus');kFocus.manual=!on;kFocus.off=on;kFocusSync()}],['fs','⛶','Schermo intero',toggleFs],['exp','↥','Esporta',()=>byId('export')?.click()]];
 const dock=document.createElement('nav');dock.id='kDock';dock.setAttribute('aria-label','Comandi rapidi');
 for(const [k,ic,lb,fn] of items){const b=document.createElement('button');b.type='button';b.dataset.k=k;b.innerHTML='<span aria-hidden="true">'+ic+'</span><small>'+lb+'</small>';b.onclick=fn;dock.append(b)}
 const lay=document.querySelector('main.layout'),bot=lay&&lay.querySelector('.bottom');if(lay&&bot)lay.insertBefore(dock,bot);else document.body.append(dock);
 const dockOn=()=>{const on=wide()&&!document.body.classList.contains('mobile-home-open');document.body.classList.toggle('k-dock',on)};
 new MutationObserver(dockOn).observe(document.body,{attributes:true,attributeFilter:['class']});addEventListener('resize',dockOn);dockOn();
 const fitInsp=()=>{const st=document.querySelector('main.layout>.stage');if(!st)return;const r=st.getBoundingClientRect();document.body.style.setProperty('--kst-top',Math.round(r.top+8)+'px');document.body.style.setProperty('--kst-h',Math.max(180,Math.round(r.height-16))+'px')};
 fitInsp();addEventListener('resize',fitInsp);if(window.ResizeObserver){const st=document.querySelector('main.layout>.stage');if(st)new ResizeObserver(fitInsp).observe(st)}
 new MutationObserver(fitInsp).observe(document.body,{attributes:true,attributeFilter:['class']});
})();
// Pulsante "Fatto" sempre presente nel riquadro Proprietà (in alto a destra)
(()=>{
 const insp=document.getElementById('inspector');if(!insp)return;
 const done=document.createElement('button');done.type='button';done.id='kInspDone';done.textContent='✓ Fatto';done.setAttribute('aria-label','Chiudi le proprietà');
 done.onclick=()=>{document.body.classList.remove('k-insp');document.querySelector('#kDock [data-k=prop]')?.classList.remove('on')};
 const place=()=>{if(insp.firstElementChild!==done)insp.prepend(done)};
 place();new MutationObserver(place).observe(insp,{childList:true});
})();

// Pulsanti principali (Riproduci, Foto e video, Esporta) evidenziati con il gradiente viola/rosa
(()=>{const mark=()=>document.querySelectorAll('.toolbar button,#kDock button').forEach(b=>{if(/^\W*(Riproduci|Pausa|Foto e video|Esporta|Importa)\b/i.test(b.textContent.trim()))b.classList.add('kcta')});mark();new MutationObserver(mark).observe(document.body,{childList:true,subtree:true})})();
