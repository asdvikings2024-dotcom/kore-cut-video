// "Sovrapponi" da telefono: foto, loghi o video sopra il montaggio, con scontorno (colore o AI) e controlli touch.
import {removeBackgroundColor,applyMask,visibleBounds} from './overlay-cutout.js?v=overlay-1';
import {createObjectAI} from './product-studio.js?v=objects-5';
const $=id=>document.getElementById(id);
const MAX_SIDE=1400;
let ai=null,dialog,state=null,runId=0,replaceId=null;

function el(tag,props={},...kids){const n=Object.assign(document.createElement(tag),props);n.append(...kids);return n}
function toast(text){let t=$('phoneOverlayToast');if(!t){t=el('div',{id:'phoneOverlayToast',role:'status'});document.body.append(t)}t.textContent=text;t.classList.add('on');clearTimeout(t.timer);t.timer=setTimeout(()=>t.classList.remove('on'),5200)}

async function loadImage(file){
 try{return await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){}
 return await new Promise((resolve,reject)=>{const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Immagine non leggibile'))};img.src=url});
}
function workCanvas(img){
 const sw=img.width||img.naturalWidth,sh=img.height||img.naturalHeight,k=Math.min(1,MAX_SIDE/Math.max(sw,sh)),c=document.createElement('canvas');
 c.width=Math.max(1,Math.round(sw*k));c.height=Math.max(1,Math.round(sh*k));c.getContext('2d',{willReadFrequently:true}).drawImage(img,0,0,c.width,c.height);return c;
}
function fromPixels(data,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').putImageData(new ImageData(data,w,h),0,0);return c}
function cropped(c){
 const ctx=c.getContext('2d',{willReadFrequently:true}),d=ctx.getImageData(0,0,c.width,c.height),b=visibleBounds(d.data,c.width,c.height);
 if(!b||(b.w===c.width&&b.h===c.height))return c;
 const o=document.createElement('canvas');o.width=b.w;o.height=b.h;o.getContext('2d').drawImage(c,b.x,b.y,b.w,b.h,0,0,b.w,b.h);return o;
}

function setBusy(text){state.busy=!!text;dialog.querySelector('[data-status]').textContent=text||state.note||'';dialog.classList.toggle('busy',!!text);for(const b of dialog.querySelectorAll('[data-mode],[data-add],[data-back]'))b.disabled=!!text&&b.dataset.back===undefined}
function show(canvas){
 const view=dialog.querySelector('canvas');view.width=canvas.width;view.height=canvas.height;const ctx=view.getContext('2d');ctx.clearRect(0,0,view.width,view.height);ctx.drawImage(canvas,0,0);
}

async function apply(mode){
 if(!state||!state.work)return;const id=++runId;state.mode=mode;state.note='';
 for(const b of dialog.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
 dialog.querySelector('[data-tol]').hidden=mode!=='color';
 const w=state.work.width,h=state.work.height,ctx=state.work.getContext('2d',{willReadFrequently:true});
 try{
  if(mode==='orig'){state.result=state.work;show(state.work);setBusy('');return}
  const src=ctx.getImageData(0,0,w,h);
  if(mode==='color'){
   const tol=Number(dialog.querySelector('[data-tol] input').value),r=removeBackgroundColor(src.data,w,h,tol);
   if(id!==runId)return;
   if(!r.background){state.note='Lo sfondo è già trasparente.';state.result=state.work;show(state.work);setBusy('');return}
   state.note=r.removed<.02?'Quasi nulla tolto: lo sfondo non è uniforme. Prova "Foto · AI".':r.removed>.97?'Tolto quasi tutto: abbassa la precisione.':'Sfondo tolto. Regola la precisione se serve.';
   state.result=cropped(fromPixels(r.data,w,h));show(state.result);setBusy('');return;
  }
  if(!state.mask){
   ai??=createObjectAI();setBusy('Preparazione AI…');
   state.mask=await ai.run(state.work,{onProgress:t=>{if(id===runId)setBusy(t)}});
  }
  if(id!==runId)return;
  const r=applyMask(src.data,w,h,state.mask.mask,state.mask.width,state.mask.height);
  state.note=r.kept<.01?'Nessun soggetto trovato.':'Soggetto separato. Controlla i bordi prima di aggiungere.';
  state.result=cropped(fromPixels(r.data,w,h));show(state.result);setBusy('');
 }catch(e){if(id!==runId)return;state.result=state.work;show(state.work);state.mask=null;state.note='';setBusy('');dialog.querySelector('[data-status]').textContent=(e&&e.message)||'Non riuscito. Riprova.';for(const b of dialog.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode==='orig'))}
}

// Ritaglio con il dito: trascina un rettangolo sull'anteprima, poi "Ritaglia".
function startCrop(){
 if(!state||state.busy)return;runId++;
 const stage=dialog.querySelector('.po-stage'),view=stage.querySelector('canvas');state.mode='orig';state.result=state.work;show(state.work);
 for(const b of dialog.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode==='orig'));dialog.querySelector('[data-tol]').hidden=true;
 const box=el('div',{className:'po-crop'}),bar=el('div',{className:'po-cropbar'});const ok=el('button',{type:'button',textContent:'✓ Ritaglia'}),no=el('button',{type:'button',textContent:'Annulla'});ok.disabled=true;bar.append(no,ok);
 const rect=el('div',{className:'po-rect'});rect.hidden=true;box.append(rect);stage.append(box);dialog.querySelector('.po-actions').hidden=true;dialog.querySelector('.po-modes').hidden=true;stage.after(bar);
 dialog.querySelector('[data-status]').textContent='Trascina con il dito per scegliere la parte da tenere.';
 let a=null,sel=null;const area=()=>view.getBoundingClientRect();
 const pt=e=>{const r=area();return {x:Math.max(0,Math.min(r.width,e.clientX-r.left)),y:Math.max(0,Math.min(r.height,e.clientY-r.top))}};
 const paint=()=>{const r=area(),s0=stage.getBoundingClientRect();if(!sel){rect.hidden=true;return}rect.hidden=false;rect.style.left=(r.left-s0.left+sel.x)+'px';rect.style.top=(r.top-s0.top+sel.y)+'px';rect.style.width=sel.w+'px';rect.style.height=sel.h+'px'};
 box.addEventListener('pointerdown',e=>{e.preventDefault();box.setPointerCapture(e.pointerId);a=pt(e);sel={x:a.x,y:a.y,w:0,h:0};paint()});
 box.addEventListener('pointermove',e=>{if(!a)return;const b=pt(e);sel={x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(b.x-a.x),h:Math.abs(b.y-a.y)};ok.disabled=sel.w<12||sel.h<12;paint()});
 const up=()=>{a=null};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
 const done=()=>{box.remove();bar.remove();dialog.querySelector('.po-actions').hidden=false;dialog.querySelector('.po-modes').hidden=false;dialog.querySelector('[data-status]').textContent=''};
 no.onclick=done;
 ok.onclick=()=>{const r=area(),k=state.work.width/r.width,x=Math.round(sel.x*k),y=Math.round(sel.y*k),w=Math.max(1,Math.round(sel.w*k)),h=Math.max(1,Math.round(sel.h*k));
  const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(state.work,x,y,w,h,0,0,w,h);state.work=c;state.mask=null;state.result=c;done();show(c);apply('orig')};
}
function reset(){replaceId=null;const ab=dialog?.querySelector('[data-add]');if(ab)ab.textContent='＋ Aggiungi al video';runId++;ai?.dispose();ai=null;state=null;dialog.classList.remove('editing','busy');dialog.querySelector('[data-status]').textContent=''}
async function chooseImage(file){
 if(!file)return;
 try{
  const img=await loadImage(file);state={file,work:workCanvas(img),result:null,mask:null,mode:'orig',note:'',busy:false};
  img.close?.();dialog.classList.add('editing');state.result=state.work;show(state.work);apply('orig');
  dialog.querySelector('[data-tol] input').value=28;
 }catch(e){state=null;toast(e.message||'File non valido')}
}
async function addToProject(files,label,opts){
 if(typeof window.koreOverlayImport!=='function')return toast('Funzione non disponibile in questa versione.');
 $('phoneMoreDialog')?.close?.();
 let r={imported:0};for(const f of files){const x=await window.koreOverlayImport([f],opts);if(x?.imported){r={imported:r.imported+x.imported,clipId:x.clipId}}}
 if(!r||!r.imported)return toast('Non sono riuscito ad aggiungerlo. Riprova con un altro file.');
 document.body.classList.remove('mobile-timeline-open');$('mobileTimeline')?.setAttribute('aria-pressed','false');
 if(r.clipId)window.koreTouchEdit?.(r.clipId);
 toast(label+' aggiunto · trascinalo con un dito, due dita per ingrandire e ruotare');
}

async function composeLogos(files){
 const imgs=[];for(const f of files){try{const u=URL.createObjectURL(f);const im=new Image();im.src=u;await im.decode();imgs.push({im,u})}catch{}}
 if(!imgs.length)return null;
 const n=imgs.length,cols=n<=3?n:Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols),cw=600,ch=360,pad=36;
 const c=document.createElement('canvas');c.width=cols*cw;c.height=rows*ch;const g=c.getContext('2d');
 imgs.forEach(({im,u},i)=>{const col=i%cols,row=Math.floor(i/cols),s=Math.min((cw-pad*2)/im.naturalWidth,(ch-pad*2)/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;g.drawImage(im,col*cw+(cw-w)/2,row*ch+(ch-h)/2,w,h);URL.revokeObjectURL(u)});
 const blob=await new Promise(r=>c.toBlob(r,'image/png'));
 return blob?new File([blob],'loghi-insieme.png',{type:'image/png'}):null;
}
async function confirmAdd(){
 if(!state||state.busy)return;const {result,file}=state;let out=file;
 if(result!==state.work){
  const blob=await new Promise(r=>result.toBlob(r,'image/png'));
  if(!blob)return toast('Esportazione immagine non riuscita.');
  out=new File([blob],(file.name.replace(/\.[^.]+$/,'')||'logo')+'-senza-sfondo.png',{type:'image/png'});
 }
 const target=replaceId;dialog.close();reset();
 if(target){const ok=await window.koreSimple?.replace(target,out);toast(ok?'Sfondo tolto. Puoi muoverlo con un dito.':'Non sono riuscito a sostituire l\'immagine.');if(ok)window.koreTouchEdit?.(target);return}
 await addToProject([out],'Elemento');
}

function build(){
 if($('phoneOverlayDialog'))return;
 dialog=el('dialog',{id:'phoneOverlayDialog'});dialog.setAttribute('aria-labelledby','phoneOverlayTitle');
 const imageInput=el('input',{type:'file',accept:'image/*',multiple:true,hidden:true}),videoInput=el('input',{type:'file',accept:'video/*,image/*',multiple:true,hidden:true}),logosInput=el('input',{type:'file',accept:'image/*',multiple:true,hidden:true});
 const head=el('div',{className:'po-head'},el('h2',{id:'phoneOverlayTitle',textContent:'Sovrapponi sul video'}),el('button',{type:'button',textContent:'✕',ariaLabel:'Chiudi'}));
 head.querySelector('button').onclick=()=>dialog.close();
 const pick=el('div',{className:'po-pick'},
  Object.assign(el('button',{type:'button',className:'po-big'},el('span',{textContent:'▧'}),el('b',{textContent:'Foto o logo'}),el('small',{textContent:'Una sola per togliere lo sfondo, o tante insieme'})),{onclick:()=>imageInput.click()}),
  Object.assign(el('button',{type:'button',className:'po-big'},el('span',{textContent:'▶'}),el('b',{textContent:'Video'}),el('small',{textContent:'Scegline anche tanti insieme'})),{onclick:()=>videoInput.click()}),
  Object.assign(el('button',{type:'button',className:'po-big'},el('span',{textContent:'▦'}),el('b',{textContent:'Più loghi insieme'}),el('small',{textContent:'Tutti sullo stesso livello, in fila'})),{onclick:()=>logosInput.click()}));
 const modes=el('div',{className:'po-modes',role:'group',ariaLabel:'Sfondo'});
 for(const [mode,label] of [['orig','Originale'],['color','Logo · togli colore'],['ai','Foto · AI']]){const b=el('button',{type:'button',textContent:label});b.dataset.mode=mode;b.setAttribute('aria-pressed',String(mode==='orig'));b.onclick=()=>apply(mode);modes.append(b)}
 const tol=el('label',{className:'po-tol'},el('span',{textContent:'Precisione'}),el('input',{type:'range',min:6,max:90,step:1,value:28}));tol.dataset.tol='1';tol.hidden=true;
 let timer;tol.querySelector('input').oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>apply('color'),120)};
 const stage=el('div',{className:'po-stage'},el('canvas',{ariaLabel:'Anteprima della sovrapposizione'}));
 const status=el('p',{className:'po-status',role:'status'});status.dataset.status='1';
 const add=el('button',{type:'button',className:'po-add',textContent:'＋ Aggiungi al video'});add.dataset.add='1';add.onclick=confirmAdd;
 const back=el('button',{type:'button',className:'po-back',textContent:'Cambia file'});back.dataset.back='1';back.onclick=reset;
 const cropBtn=el('button',{type:'button',textContent:'✂ Ritaglia'});cropBtn.onclick=startCrop;modes.append(cropBtn);
 const edit=el('div',{className:'po-edit'},stage,modes,tol,status,el('div',{className:'po-actions'},back,add));
 dialog.append(head,pick,edit,imageInput,videoInput,logosInput);
 logosInput.onchange=async()=>{const fs=[...(logosInput.files||[])];logosInput.value='';if(!fs.length)return;dialog.close();const f=fs.length>1?await composeLogos(fs):fs[0];if(f)await addToProject([f],fs.length>1?fs.length+' loghi':'Logo',{zoom:fs.length>1?.8:.45});else toast('Non riesco a leggere questi loghi.')};
 imageInput.onchange=async()=>{const fs=[...(imageInput.files||[])];imageInput.value='';if(fs.length>1){dialog.close();await addToProject(fs,fs.length+' foto')}else chooseImage(fs[0])};
 videoInput.onchange=async()=>{const fs=[...(videoInput.files||[])];videoInput.value='';if(fs.length){dialog.close();await addToProject(fs,fs.length>1?fs.length+' file':'Video')}};
 dialog.addEventListener('close',reset);dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 document.body.append(dialog);
}

function addButton(){
 const bar=$('mobileEditorBar');if(!bar||$('phoneOverlayOpen'))return !!$('phoneOverlayOpen');
 const b=el('button',{id:'phoneOverlayOpen',type:'button'});b.innerHTML='<span aria-hidden="true">◫</span><small>Sovrapponi</small>';b.setAttribute('aria-label','Sovrapponi foto, logo o video');b.style.order='2';
 b.onclick=()=>{reset();dialog.showModal()};bar.append(b);return true;
}

// Controlli extra nel pannello touch per foto/video: ruota, specchia, trasparenza, elimina.
function extras(panel){
 if(panel.querySelector('.kore-extra'))return;
 const bold=panel.querySelector('[data-style="bold"]');if(!bold||!bold.hidden)return; // solo foto/video, non titoli
 const set=(id,value)=>{const input=$(id);input.value=String(value);input.dispatchEvent(new Event('change',{bubbles:true}))};
 const row=el('div',{className:'kore-extra'});
 const mk=(label,aria,fn)=>{const b=el('button',{type:'button',textContent:label,ariaLabel:aria});b.onclick=fn;row.append(b);return b};
 const turn=d=>{const v=Number($('rotation').value)||0;set('rotation',Math.round(((v+d+540)%360)-180))};
 mk('⇥ Fino alla fine','Il logo dura quanto il video',()=>window.koreTouchToEnd());
 mk('⇤ Sinistra','Allinea a sinistra',()=>window.koreTouchAlign('left'));mk('⇥ Destra','Allinea a destra',()=>window.koreTouchAlign('right'));mk('⤒ Alto','Allinea in alto',()=>window.koreTouchAlign('top'));mk('⤓ Basso','Allinea in basso',()=>window.koreTouchAlign('bottom'));
 mk('⟲ 15°','Ruota a sinistra',()=>turn(-15));mk('⟳ 15°','Ruota a destra',()=>turn(15));
 mk('◐ −','Più trasparente',()=>set('opacity',Math.max(10,(Number($('opacity').value)||100)-15)));
 mk('◐ +','Meno trasparente',()=>set('opacity',Math.min(100,(Number($('opacity').value)||100)+15)));
 mk('⇋ Specchia','Specchia',()=>set('mirror',$('mirror').value==='on'?'off':'on'));
 mk('✂ Dividi','Dividi qui',()=>$('split').click());mk('⧉ Duplica','Duplica',()=>$('duplicate').click());
 const cut=mk('✦ Togli sfondo','Togli lo sfondo da questa immagine',async()=>{const id=window.koreSimple?.selected();const f=id&&await window.koreSimple.sourceFile(id);if(!f)return toast('Lo sfondo si toglie solo dalle foto e dai loghi.');panel.querySelector('[aria-label="Chiudi modifica touch"]')?.click();reset();dialog.showModal();await chooseImage(f);replaceId=id;dialog.querySelector('[data-add]').textContent='✓ Applica'});
 const del=el('button',{type:'button',textContent:'🗑 Elimina',ariaLabel:'Elimina elemento',className:'danger'});
 del.onclick=()=>{$('remove').click();panel.querySelector('[aria-label="Chiudi modifica touch"]')?.click()};row.append(del);
 panel.querySelector('.touch-actions').after(row);
}
function watchPanel(){
 new MutationObserver(()=>{const p=$('koreTouchEditor');if(p)extras(p)}).observe(document.body,{childList:true});
}

// Togli sfondo con l'AI in un tocco su una foto o un logo già nel video (si può annullare).
let cutBusy=false;
window.koreCutoutAI=async id=>{
 if(cutBusy)return;const file=await window.koreSimple?.sourceFile(id);
 if(!file)return toast('Lo sfondo si toglie solo dalle foto e dai loghi.');
 cutBusy=true;toast('Tolgo lo sfondo con l\'AI… la prima volta scarica il modello, poi è veloce.');
 let engine=null;
 try{
  const img=await loadImage(file),work=workCanvas(img);img.close?.();
  const w=work.width,h=work.height,src=work.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h);
  engine=createObjectAI();
  const mask=await engine.run(work,{onProgress:t=>toast(t)});
  const r=applyMask(src.data,w,h,mask.mask,mask.width,mask.height);
  if(r.kept<.01){toast('Non trovo un soggetto da separare. Prova con "Sovrimpressione" → Logo · togli colore.');return}
  const out=cropped(fromPixels(r.data,w,h)),blob=await new Promise(res=>out.toBlob(res,'image/png'));
  if(!blob)throw Error('Esportazione non riuscita');
  const ok=await window.koreSimple.replace(id,new File([blob],'senza-sfondo.png',{type:'image/png'}));
  toast(ok?'Sfondo tolto ✓ Se non va bene premi Annulla.':'Non sono riuscito a sostituire l\'immagine.');
 }catch(e){toast((e&&e.message)||'Non riuscito. Riprova.')}
 finally{try{engine?.dispose()}catch(e){}cutBusy=false}
};

window.koreOverlay={open(){build();reset();dialog.showModal()}};
function init(){build();watchPanel();let tries=0;const t=setInterval(()=>{if(addButton()||++tries>75)clearInterval(t)},200)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
