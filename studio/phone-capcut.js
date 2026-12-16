// Editor da telefono in stile CapCut: anteprima, riproduzione con annulla/ripeti, timeline con cursore fisso al centro
// (scorre il filmato, non il cursore), righe per sovrimpressioni, audio e testo, barra strumenti in basso.
// Ogni azione richiama i pulsanti già esistenti dell'editor: la logica resta una sola.
const $=id=>document.getElementById(id);
const mobile=matchMedia('(max-width:759px)');
const ZOOMS=[16,28,44,80,150];let PPS=44;const ROW=46,FRAME_W=46,OVER=34,SMALL=28,DPR=2,MAX_SAMPLES=32;
let root,scroller,inner,toolbar,clock,playBtn,undoBtn,redoBtn,line;
let rail,built=false,raf=0,lastRows='',tools='root';
const thumbs=new Map();
const fmt=s=>{s=Math.max(0,s);const m=Math.floor(s/60),r=Math.floor(s%60);return String(m).padStart(2,'0')+':'+String(r).padStart(2,'0')};
function el(tag,cls,html){const n=document.createElement(tag);if(cls)n.className=cls;if(html!=null)n.innerHTML=html;return n}
const api=()=>window.koreCap;

function frameEvent(video,event,action){
 return new Promise((resolve,reject)=>{
  const finish=error=>{
   clearTimeout(timer);
   video.removeEventListener(event,onReady);
   video.removeEventListener('error',onError);
   error?reject(error):resolve();
  };
  const onReady=()=>finish();
  const onError=()=>finish(new Error('Miniatura non disponibile'));
  const timer=setTimeout(onError,4000);
  video.addEventListener(event,onReady,{once:true});
  video.addEventListener('error',onError,{once:true});
  try{action()}catch(error){finish(error)}
 });
}

let filmstripQueue=Promise.resolve();
function frames(c,tiles,element){
 const samples=c.image?1:Math.min(tiles,MAX_SAMPLES);
 const key=JSON.stringify([c.url,c.key,c.in,c.out,samples]);
 const task=filmstripQueue.then(async()=>{
  if(!element.isConnected)return null;
  if(thumbs.has(key))return thumbs.get(key);
  const tw=FRAME_W*DPR,th=ROW*DPR,cv=document.createElement('canvas');
  cv.width=tw*samples;cv.height=th;
  const ctx=cv.getContext('2d');
  const tile=(src,sw,sh,index)=>{
   const scale=Math.max(tw/sw,th/sh);
   ctx.save();ctx.beginPath();ctx.rect(index*tw,0,tw,th);ctx.clip();
   ctx.drawImage(src,index*tw+(tw-sw*scale)/2,(th-sh*scale)/2,sw*scale,sh*scale);
   ctx.restore();
  };
  let video;
  try{
   if(c.image?.naturalWidth)tile(c.image,c.image.naturalWidth,c.image.naturalHeight,0);
   else{
    video=document.createElement('video');video.muted=true;video.playsInline=true;video.preload='auto';
    await frameEvent(video,'loadeddata',()=>{video.src=c.url});
    for(let i=0;i<samples;i++){
     if(!element.isConnected)return null;
     const at=Math.max(0,Math.min(video.duration-.025,c.in+(c.out-c.in)*(i+.5)/samples));
     if(Math.abs(video.currentTime-at)>.001)await frameEvent(video,'seeked',()=>{video.currentTime=at});
     tile(video,video.videoWidth,video.videoHeight,i);
    }
   }
   const url=cv.toDataURL('image/jpeg',.72);
   thumbs.set(key,url);
   if(thumbs.size>48)thumbs.delete(thumbs.keys().next().value);
   return url;
  }finally{
   if(video){video.removeAttribute('src');video.load()}
   cv.width=cv.height=1;
  }
 }).catch(()=>null);
 filmstripQueue=task;
 return task;
}

function addHandles(b,c){
 for(const side of ['l','r']){
  const h=el('i','kc-h '+side);h.setAttribute('aria-label',side==='l'?'Taglia l\'inizio trascinando':'Taglia la fine trascinando');
  let st=null;
  h.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();if(!api().trimBegin(c.id))return;st={x:e.clientX,id:e.pointerId};try{h.setPointerCapture(e.pointerId)}catch(_){}});
  h.addEventListener('pointermove',e=>{if(!st||e.pointerId!==st.id)return;e.preventDefault();const r=api().trimTo(side,(e.clientX-st.x)/PPS);if(r){b.style.left=r.start*PPS+'px';b.style.width=Math.max(10,r.dur*PPS)+'px';api().seek(side==='l'?r.start:Math.max(0,r.start+r.dur-.05))}});
  const end=e=>{if(!st||e.pointerId!==st.id)return;st=null;api().trimEnd()};
  h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end);h.addEventListener('click',e=>e.stopPropagation());
  b.append(h);
 }
}
// Onda del suono sulle tracce audio
const WAVES=new Map();
function wavePeaks(url){
 if(WAVES.has(url))return WAVES.get(url);
 const pr=(async()=>{const buf=await (await fetch(url)).arrayBuffer();const AC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!AC)return null;const a=await new AC(1,1,16000).decodeAudioData(buf);const d=a.getChannelData(0),N=1500,step=Math.max(1,Math.floor(d.length/N)),peaks=new Float32Array(N);for(let i=0;i<N;i++){let m=0;const s=i*step,e=Math.min(d.length,s+step),k=Math.max(1,Math.floor(step/24));for(let j=s;j<e;j+=k){const v=Math.abs(d[j]);if(v>m)m=v}peaks[i]=m}return {peaks,dur:a.duration}})().catch(()=>null);
 WAVES.set(url,pr);if(WAVES.size>32)WAVES.delete(WAVES.keys().next().value);return pr;
}
function drawWave(b,c){
 wavePeaks(c.audioUrl).then(w=>{
  if(!w||!b.isConnected)return;const cw=Math.max(10,Math.round(c.dur*PPS)),ch=28,cv=document.createElement('canvas');cv.className='kc-wave';cv.width=Math.min(2400,cw*DPR);cv.height=ch*DPR;cv.style.width=cw+'px';cv.style.height=ch+'px';
  const g=cv.getContext('2d');g.fillStyle='#ffffffb8';const bars=Math.floor(cv.width/(3*DPR/2));for(let i=0;i<bars;i++){const t=(c.in||0)+(i/bars)*(c.out-c.in||c.dur),idx=Math.min(w.peaks.length-1,Math.floor(t/w.dur*w.peaks.length)),h=Math.max(2*DPR,w.peaks[idx]*cv.height*.95);g.fillRect(i*(3*DPR/2),(cv.height-h)/2,Math.max(1,DPR),h)}
  b.append(cv);
 });
}
function clipEl(c,rowKind){
 const b=el('button','kc-clip kc-'+rowKind);b.type='button';b.dataset.id=c.id;
 b.style.left=c.start*PPS+'px';b.style.width=Math.max(10,c.dur*PPS)+'px';
 b.setAttribute('aria-label',(c.label||c.kind)+', '+c.dur.toFixed(1)+' secondi');
 if(rowKind==='main'||rowKind==='over'){
  if(c.url||c.image){const n=Math.max(1,Math.ceil(c.dur*PPS/FRAME_W));frames(c,n,b).then(u=>{if(!u||!b.isConnected)return;b.style.backgroundImage='url('+u+')';b.style.backgroundSize=c.image?FRAME_W+'px 100%':'100% 100%';b.style.backgroundRepeat=c.image?'repeat-x':'no-repeat';b.style.backgroundPosition='left center'})}
  else b.textContent=c.label||'';
 }else{b.append(el('span','kc-l',(rowKind==='caps'?'':c.kind==='title'?'T ':'♪ ')+(c.label||'')));if(c.kind==='audio'&&c.audioUrl)drawWave(b,c)}
 addHandles(b,c);
 b.onclick=e=>{e.stopPropagation();const on=api().selected()===c.id;api().select(on?null:c.id)};
 return b;
}
function placeholder(text,icon,fn){
 const b=el('button','kc-add','<span>'+icon+'</span>'+text);b.type='button';b.onclick=e=>{e.stopPropagation();fn()};return b;
}
function pickAudio(){
 const inp=document.createElement('input');inp.type='file';inp.accept='audio/*,video/*';inp.onchange=async()=>{const f=[...inp.files];if(f.length)await api().addFiles(f)};inp.click();
}
function addMedia(){const l=$('import');if(l){window.koreImportTarget=null;l.click()}}

function ruler(total){
 const r=el('div','kc-ruler');const step=total>90?10:total>40?5:total>14?2:1;
 for(let t=0;t<=total+.001;t+=step){const m=el('span','kc-tick',fmt(t));m.style.left=t*PPS+'px';r.append(m)}
 return r;
}
function render(){
 if(!built||!api())return;
 const rows=api().rows(),total=Math.max(1,api().end()),sel=api().selected();
 const sig=JSON.stringify(rows.map(r=>r.clips.map(c=>[c.id,c.start,c.dur,c.in,c.out,c.label,c.key,c.url,c.tp])))+'|'+total;
 if(sig===lastRows){mark(sel);return}
 lastRows=sig;
 inner.replaceChildren();inner.style.width=total*PPS+'px';
 inner.append(ruler(total));
 const main=rows[0],over=rows.slice(1);
 const overClips=over.flatMap(r=>r.clips.filter(c=>c.kind==='video'||c.kind==='image'));
 const textClips=rows.filter(r=>!r.caption).flatMap(r=>r.clips.filter(c=>c.kind==='title'));
 const capClips=rows.filter(r=>r.caption).flatMap(r=>r.clips.filter(c=>c.kind==='title'));
 const audioClips=rows.flatMap(r=>r.clips.filter(c=>c.kind==='audio'));
 let h=26;
 const mk=(cls,hh)=>{const d=el('div','kc-row '+cls);d.style.height=hh+'px';inner.append(d);h+=hh+7;return d};
 const rm=mk('main',ROW);const mainClips=main.clips.filter(c=>c.kind!=='title'&&c.kind!=='audio').sort((x,y)=>x.start-y.start);for(const c of mainClips)rm.append(clipEl(c,'main'));
 for(let i=1;i<mainClips.length;i++){const a=mainClips[i-1],n=mainClips[i],end=a.start+a.dur;if(n.start-end>.25)continue;const x=Math.min(n.start,end);const t=el('button','kc-tx'+(n.tp&&n.tp!=='none'?' on':''),'<span>⇄</span>');t.type='button';t.dataset.next=n.id;t.style.left=x*PPS+'px';t.setAttribute('aria-label',n.tp&&n.tp!=='none'?'Cambia transizione':'Aggiungi transizione');t.onclick=e=>{e.stopPropagation();api().select(n.id);setTimeout(()=>transPop(n.id),60)};rm.append(t)}
 const plus=el('button','kc-plus','＋');plus.type='button';plus.setAttribute('aria-label','Aggiungi un altro video o foto');plus.style.left=(total*PPS+8)+'px';plus.onclick=e=>{e.stopPropagation();addMedia()};rm.append(plus);
 if(overClips.length){const ro=mk('over',OVER);for(const c of overClips)ro.append(clipEl(c,'over'))}
 if(textClips.length){const rt=mk('text',SMALL);for(const c of textClips)rt.append(clipEl(c,'text'))}
 if(capClips.length){const rc=mk('caps',SMALL);for(const c of capClips)rc.append(clipEl(c,'caps'))}
 if(audioClips.length){const ra=mk('audio',SMALL);for(const c of audioClips)ra.append(clipEl(c,'audio'))}
 scroller.style.height=(h+2)+'px';
 laneLabels();
 inner.onclick=()=>api().select(null);
 mark(sel);
}
const LANES={main:['🎬','Video'],over:['🖼','Sopra'],text:['T','Testo'],caps:['CC','Sottotitoli'],audio:['♪','Audio']};
function laneLabels(){
 const tl=root?.querySelector('.kc-tl');if(!tl)return;let box=tl.querySelector('.kc-lanes');if(!box){box=el('div','kc-lanes');box.setAttribute('aria-hidden','true');tl.append(box)}
 box.replaceChildren();
 for(const r of inner.querySelectorAll('.kc-row')){const k=[...r.classList].find(x=>LANES[x]);if(!k)continue;const chip=el('i','kc-lane kc-lane-'+k,'<b>'+LANES[k][0]+'</b>');chip.title=LANES[k][1];chip.style.top=(r.offsetTop+Math.max(0,(r.offsetHeight-24)/2))+'px';box.append(chip)}
}
function mark(sel){
 for(const b of inner.querySelectorAll('.kc-clip'))b.classList.toggle('on',b.dataset.id===sel);
 const mode=sel||'root';if(mode!==tools){tools=mode;buildTools()}
 undoBtn.disabled=!!$('undo')?.disabled;redoBtn.disabled=!!$('redo')?.disabled;
}

function btn(icon,label,fn,cls){const b=el('button',cls||null,'<span aria-hidden="true">'+icon+'</span><small>'+label+'</small>');b.type='button';b.onclick=fn;return b}
function needClip(){let id=api().selected();if(!id){id=api().atPlayhead();if(id)api().select(id)}return id}
let pop=null;
function closePop(){pop?.remove();pop=null}
function openPop(title){closePop();pop=el('div','kc-pop');const h=el('div','kc-pop-h');h.append(el('b',null,title));const x=el('button',null,'✕');x.type='button';x.setAttribute('aria-label','Chiudi');x.onclick=closePop;h.append(x);pop.append(h);root.insertBefore(pop,toolbar);return pop}
function speedPop(id){
 const info=api().info(id);if(!info)return;const p=openPop('Velocità');const row=el('div','kc-chips');
 for(const v of [.5,1,1.5,2]){const b=el('button',null,String(v).replace('.',',')+'×');b.type='button';b.setAttribute('aria-pressed',String(Math.abs(info.speed-v)<.01));b.onclick=()=>{api().setSpeed(id,v);for(const o of row.children)o.setAttribute('aria-pressed',String(o===b))};row.append(b)}
 p.append(row);
}
function volumePop(id){
 const info=api().info(id);if(!info)return;const p=openPop('Volume');const out=el('span','kc-val',Math.round(info.volume*100)+'%');
 const r=el('input');r.type='range';r.min='0';r.max='200';r.step='5';r.value=String(Math.round(info.volume*100));r.setAttribute('aria-label','Volume');
 r.oninput=()=>{out.textContent=r.value+'%';api().setVolume(id,Number(r.value)/100)};
 const mute=el('button','kc-mute','🔇 Muto');mute.type='button';mute.onclick=()=>{r.value='0';r.oninput()};
 const row=el('div','kc-vol');row.append(r,out);p.append(row,mute);
}
function setInput(id,v){const i=document.getElementById(id);if(!i)return false;i.value=String(v);i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));return true}
function durPop(id){
 const pop=openPop('Durata foto');
 const cur=(()=>{try{return window.koreCap.rows().flatMap(r=>r.clips).find(q=>q.id===id)}catch(e){return null}})();
 const dur0=cur?Math.max(.3,Number(cur.dur)||3):3;
 const lab=el('div','kc-val',dur0.toFixed(1)+' s');lab.style.cssText='font-size:22px;font-weight:700;text-align:center;margin:4px 0 8px';
 const set=v=>{v=Math.max(.5,Math.min(120,v));window.koreApi?.setPhotoDuration?.(id,v);lab.textContent=v.toFixed(1)+' s';r.value=String(Math.min(30,v))};
 const r=el('input');r.type='range';r.min='.5';r.max='30';r.step='.5';r.value=String(Math.min(30,dur0));r.oninput=()=>set(Number(r.value));
 const row=el('div','');row.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin:8px 0';
 const chip=(t,fn,strong)=>{const b=el('button','',t);b.type='button';b.style.cssText='flex:1 1 30%;border-radius:12px;padding:10px 8px;font-weight:700;border:1px solid #ffffff33;color:#fff;background:'+(strong?'linear-gradient(135deg,#8b5cf6,#ec4899)':'#ffffff14');b.onclick=fn;return b};
 row.append(chip('−1 s',()=>set((Number(r.value))-1)),chip('+1 s',()=>set((Number(r.value))+1)),chip('+5 s',()=>set((Number(r.value))+5)),chip('3 s',()=>set(3)),chip('5 s',()=>set(5)),chip('10 s',()=>set(10)));
 const big=el('div','');big.style.cssText='display:flex;flex-direction:column;gap:8px';
 big.append(chip('🎵 Fino a fine audio',()=>{window.koreApi?.extendPhotoToAudio?.(id);closePop()},true),chip('🎞 Distribuisci tutte le foto su tutto l’audio',()=>{const n=window.koreApi?.fitPhotosToAudio?.();closePop();if(!n)alert('Aggiungi prima una traccia audio.')},true),chip('↔ Tutta la barra',()=>{window.koreApi?.stretchToAll?.(id);closePop()}));
 pop.append(lab,r,row,big);
}
function transPop(id){
 const p=openPop('Transizioni');
 const sel=document.getElementById('transitionPreset');if(!sel){p.append(el('div','kc-val','Seleziona una clip.'));return}
 const tabs=el('div','kc-chips');tabs.style.cssText='display:flex;gap:6px;margin:0 0 8px;flex-wrap:wrap';
 const side=document.getElementById('transitionSide');
 const mk=(t,fn,strong)=>{const b=el('button',strong?'kc-mute':'',t);b.type='button';b.style.cssText='border-radius:12px;padding:8px 11px;font-weight:600;border:1px solid #ffffff33;background:'+(strong?'linear-gradient(135deg,#8b5cf6,#ec4899)':'#ffffff14')+';color:#fff';b.onclick=fn;return b};
 const dur=document.getElementById('transitionDuration');let d=Number(dur?.value||.7);
 const dl=el('span','kc-val',d.toFixed(1)+' s'),dr=el('input');dr.type='range';dr.min='.2';dr.max='2';dr.step='.1';dr.value=String(d);dr.oninput=()=>{d=Number(dr.value);dl.textContent=d.toFixed(1)+' s';setInput('transitionDuration',String(d))};
 const row=el('div','kc-vol');row.append(el('div','kc-val','Durata'),dr,dl);p.append(row);
 tabs.append(mk('🎲 Mix automatico su tutte',()=>{const n=window.koreApi?.autoTransitions?.(d);closePop()},true),mk('Applica questa a tutte',()=>{window.koreApi?.setTransitionAll?.(sel.value,d);closePop()}),mk('🖼 Foto prima',()=>{closePop();window.koreApi?.photoBefore?.(id)}),mk('Nessuna',()=>{sel.value='none';sel.dispatchEvent(new Event('change',{bubbles:true}));closePop()}));
 p.append(tabs);
 const list=el('div','');list.style.cssText='max-height:36dvh;overflow:auto;-webkit-overflow-scrolling:touch';
 const groups=[...sel.children];
 const addGroup=(label,opts)=>{const h=el('div','kc-val',label);h.style.cssText='text-align:left;margin:8px 0 4px;font-weight:700';const g=el('div','');g.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
  for(const o of opts){if(o.value==='none')continue;const b=el('button','',o.textContent);b.type='button';b.style.cssText='border-radius:12px;padding:8px 10px;font-size:13px;border:1.5px solid '+(sel.value===o.value?'#ec4899':'#ffffff2e')+';background:'+(sel.value===o.value?'#ec489955':'#ffffff10')+';color:#fff';
   b.onclick=()=>{sel.value=o.value;sel.dispatchEvent(new Event('change',{bubbles:true}));[...list.querySelectorAll('button')].forEach(x=>{x.style.borderColor='#ffffff2e';x.style.background='#ffffff10'});b.style.borderColor='#ec4899';b.style.background='#ec489955'};g.append(b)}
  list.append(h,g)};
 for(const n of groups){if(n.tagName==='OPTGROUP')addGroup(n.label,[...n.children]);}
 const loose=groups.filter(n=>n.tagName==='OPTION');if(loose.length)addGroup('Base',loose);
 p.append(list);
}
function fadePop(id,kind){
 const p=openPop('Entrata / uscita');
 const rowFor=(label,visId,audId)=>{const cur=Number(document.getElementById(visId)?.value||document.getElementById(audId)?.value)||0;
  const wrap=el('div','kc-vol');const t=el('div','kc-val',label);t.style.textAlign='left';const out=el('span','kc-val',cur.toFixed(1)+' s');
  const r=el('input');r.type='range';r.min='0';r.max='3';r.step='0.1';r.value=String(cur);r.setAttribute('aria-label',label);
  r.oninput=()=>{out.textContent=Number(r.value).toFixed(1)+' s';if(kind!=='audio')setInput(visId,r.value);if(kind!=='image'&&kind!=='title')setInput(audId,r.value)};
  wrap.append(r,out);p.append(t,wrap)};
 rowFor('Dissolvenza in entrata','fadeIn','audioFadeIn');rowFor('Dissolvenza in uscita','fadeOut','audioFadeOut');
 const cf=document.getElementById('crossfade');if(cf&&kind!=='audio'){const b=el('button','kc-mute','↔ Sovrapponi alla clip precedente');b.type='button';b.onclick=()=>cf.click();p.append(b)}
}
function opacityPop(id){
 const p=openPop('Trasparenza');const cur=Number(document.getElementById('opacity')?.value)||100;const out=el('span','kc-val',cur+'%');
 const r=el('input');r.type='range';r.min='10';r.max='100';r.step='5';r.value=String(cur);r.setAttribute('aria-label','Opacità');
 r.oninput=()=>{out.textContent=r.value+'%';setInput('opacity',r.value)};
 const row=el('div','kc-vol');row.append(r,out);p.append(row);
}
function mirror(){const m=document.getElementById('mirror');setInput('mirror',m&&m.value==='on'?'off':'on')}
function turn90(id){const b=window.koreHandles?.box(id);if(!b)return;let v=(b.rotation||0)+90;v=((v+540)%360)-180;window.koreHandles.begin();window.koreHandles.set(id,{rotation:v});window.koreHandles.end()}
async function pausesPop(id){
 const p=openPop('Togli pause');const msg=el('p','kc-msg','Analizzo l\'audio… può volerci qualche secondo.');p.append(msg);
 try{
  const r=await api().removeSilences(id,t=>{msg.textContent=t});
  if(!pop||!pop.contains(msg)){openPop('Togli pause').append(msg)}
  if(r.error)msg.textContent=r.error;
  else if(!r.cuts)msg.textContent='Non ho trovato pause da togliere.';
  else msg.textContent='Fatto: '+r.cuts+(r.cuts===1?' pausa tolta':' pause tolte')+' ('+r.removed.toFixed(1)+' s in meno). Se non ti piace premi Annulla. Sottotitoli e audio sopra restano al loro posto: falli dopo i tagli.';
 }catch(e){if(!pop||!pop.contains(msg))openPop('Togli pause').append(msg);msg.textContent=(e&&e.message)||'Non riuscito.'}
}
function subtitleEdit(){if(window.koreTranscript?.find())window.koreOpenTranscriptEditor?.();else $('mobileSubtitles')?.click()}
function subtitleMenu(){closePop();const panel=el('div','kc-pop');const h=el('div','kc-pop-h','<strong>Sottotitoli</strong>');const x=el('button','','×');x.onclick=()=>panel.remove();h.append(x);panel.append(h,btn('✎','Modifica parole e frasi',()=>{panel.remove();subtitleEdit()}),btn('✦','Genera sottotitoli AI',()=>{panel.remove();$('videoTranscribe')?.click()}));root.insertBefore(panel,toolbar)}
function buildTools(){
 closePop();toolbar.replaceChildren();toolbar.classList.toggle('clip',tools!=='root');toolbar.hidden=false;
 if(tools==='root')toolbar.append(
  btn('＋','Aggiungi clip',addMedia,'kc-primary'),
  btn('✂','Dividi',()=>{needClip();$('mobileSplit')?.click()}),
  btn('T','Testo',()=>{$('mobileText')?.click();setTimeout(()=>{window.koreTextSheet?.()},700)}),
  btn('♪','Audio',()=>window.koreMusicSheet?window.koreMusicSheet(pickAudio):pickAudio()),
  btn('✦','Effetti',()=>{needClip();window.koreFxSheet?window.koreFxSheet():$('mobileEffects')?.click()}));
 toolbar.append(btn('▣','Formato',()=>window.koreOpenFormats?.()),btn('✎','Parole',subtitleEdit));
 if(tools==='root')return;
 const sel=api().selected(),c=api().rows().flatMap(r=>r.clips).find(x=>x.id===sel);
 toolbar.append(btn('‹','Indietro',()=>api().select(null)),
  btn('✂','Dividi',()=>$('mobileSplit')?.click()),
  btn('⇤','Taglia inizio',()=>$('trimStart')?.click()),
  btn('⇥','Taglia fine',()=>$('trimEnd')?.click()),
  btn('☷','Modifica',()=>$('mobileAdvanced')?.click()),
  btn('⏱','Velocità',()=>speedPop(sel)),
  btn('🔊','Volume',()=>volumePop(sel)),
  btn('✦','Transizione',()=>transPop(sel)),
  btn('🖼','Foto prima',()=>window.koreApi?.photoBefore?.(sel)),
  btn('◑','Entrata/uscita',()=>fadePop(sel,c&&c.kind)),
  btn('⧉','Duplica',()=>$('duplicate')?.click()));
 if(c&&c.kind!=='audio')toolbar.append(btn('◐','Trasparenza',()=>opacityPop(sel)),btn('⇋','Specchia',mirror),btn('⟳','Ruota 90°',()=>turn90(sel)));
 if(c&&(c.kind==='video'||c.kind==='audio')&&c.url!==undefined)toolbar.append(btn('🤫','Togli pause',()=>pausesPop(sel)));
 if(c&&c.kind==='title')toolbar.append(btn('Aa','Stile testo',()=>window.koreTextSheet?.()));
 if(c&&(c.tr||c.kind==='title'))toolbar.append(btn('✎','Correggi parole',()=>window.koreOpenTranscriptEditor?.()));
 if(c&&c.kind==='image')toolbar.append(
  btn('⏱','Durata foto',()=>durPop(sel)),
  btn('↔','Fino a fine audio',()=>window.koreApi?.extendPhotoToAudio(sel)),
  btn('✦','Togli sfondo',()=>window.koreCutoutAI?.(sel))
 );
 toolbar.append(btn('🗑','Elimina',()=>$('remove')?.click(),'danger'));
}
// Barra laterale a destra del video, come nelle app social: ogni strumento a un tocco.
function buildRail(){
 const stage=document.querySelector('.stage');if(!stage||rail)return;
 rail=el('div','kc-rail');rail.id='koreRail';rail.setAttribute('aria-label','Strumenti');
 const add=(icon,label,fn)=>{const b=el('button',null,'<i aria-hidden="true">'+icon+'</i><small>'+label+'</small>');b.type='button';b.onclick=fn;rail.append(b)};
 add('◫','Logo / Foto',()=>$('phoneOverlayOpen')?.click());
 add('T','Testo',()=>{$('mobileText')?.click();setTimeout(()=>{window.koreTextSheet?.()},700)});
 add('▤','Sottotitoli',subtitleMenu);
 add('♪','Audio',()=>window.koreMusicSheet?window.koreMusicSheet(pickAudio):pickAudio());
 add('✦','Effetti',()=>{needClip();window.koreFxSheet?window.koreFxSheet():$('mobileEffects')?.click()});
 add('✨','Magia',()=>window.koreMagicSheet?.());
 add('☷','Modifica',()=>{if(needClip())$('mobileAdvanced')?.click()});
 stage.append(rail);
 const back=el('button','kc-back','▤ Montaggio');back.id='koreCapBack';back.type='button';back.onclick=()=>{document.body.classList.remove('kc-clean');setTimeout(()=>window.dispatchEvent(new Event('kore-cap-refresh')),30);setTimeout(()=>window.dispatchEvent(new Event('resize')),60)};stage.append(back);
 const cp=el('button','kc-cleanplay','▶');cp.id='koreCapPlay2';cp.type='button';cp.setAttribute('aria-label','Riproduci o ferma');cp.onclick=()=>api().toggle();stage.append(cp);
 const fs=el('button','kc-fs','⛶');fs.id='koreCapFs';fs.type='button';fs.setAttribute('aria-label','Schermo intero');fs.onclick=()=>document.body.classList.add('kc-clean');stage.append(fs);
}
// Altezza reale visibile (Chrome/Safari iOS: 100dvh può finire sotto la barra del browser)
function setVh(){const ios=/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);document.documentElement.style.setProperty('--kbar',ios?'78px':'0px');const h=(window.visualViewport?.height||window.innerHeight);document.documentElement.style.setProperty('--kvh',Math.round(h)+'px')}
setVh();window.addEventListener('resize',setVh);window.visualViewport?.addEventListener('resize',setVh);window.addEventListener('orientationchange',()=>setTimeout(setVh,300));
// Timeline mossa con la trasformazione (non con lo scorrimento del browser): niente rimbalzi né scatti.
let drag=null,inertia=0,dragged=false;
const endT=()=>Math.max(.1,api().end());
let renderedOffset=null;
function setView(t){
 const offset=-t*PPS;
 if(offset===renderedOffset)return;
 renderedOffset=offset;
 inner.style.transform='translate3d('+offset+'px,0,0)';
}
function setClock(now,end){
 const value=fmt(now)+' / '+fmt(end);
 if(clock.textContent!==value)clock.textContent=value;
}
function stopInertia(){if(inertia){cancelAnimationFrame(inertia);inertia=0}}
function moveTo(t){t=Math.max(0,Math.min(endT(),t));setView(t);api().seek(t);setClock(t,endT());return t}
function loop(){
 raf=0;if(root&&!root.isConnected){const bt=document.querySelector('.bottom');if(bt){const t=document.getElementById('phoneTransport');t&&t.parentNode===bt?t.after(root):bt.append(root)}}
 if(!root||root.hidden)return;
 const k=api();if(k){
  if(!drag&&!inertia)setView(k.time());
  if(!drag&&!inertia)setClock(k.time(),k.end());
  const p=k.playing();if(playBtn.dataset.p!==String(p)){playBtn.dataset.p=String(p);playBtn.firstChild.textContent=p?'❚❚':'▶';const c2=document.getElementById('koreCapPlay2');if(c2)c2.textContent=p?'❚❚':'▶';document.body.classList.toggle('kc-playing',!!p)}
 }
 raf=requestAnimationFrame(loop);
}
function setZoom(level){
 level=Math.max(0,Math.min(ZOOMS.length-1,level));if(ZOOMS[level]===PPS)return;PPS=ZOOMS[level];lastRows='';render();setView(api().time());
}
const zoomLevel=()=>Math.max(0,ZOOMS.indexOf(PPS));
function bindDrag(){
 const pts=new Map();let pinch=null;
 scroller.addEventListener('pointerdown',e=>{
  if(e.button>0)return;stopInertia();dragged=false;pts.set(e.pointerId,e.clientX);
  if(pts.size===2){const [a,b]=[...pts.values()];pinch={d0:Math.max(20,Math.abs(a-b)),lvl:zoomLevel(),done:false};drag=null;return}
  drag={x:e.clientX,t0:api().time(),id:e.pointerId,on:false,last:[{x:e.clientX,at:performance.now()}]};
 });
 scroller.addEventListener('pointermove',e=>{
  if(pts.has(e.pointerId))pts.set(e.pointerId,e.clientX);
  if(pinch){if(pts.size>=2&&!pinch.done){const [a,b]=[...pts.values()],r=Math.abs(a-b)/pinch.d0;if(r>1.35){pinch.done=true;dragged=true;setZoom(pinch.lvl+1)}else if(r<.72){pinch.done=true;dragged=true;setZoom(pinch.lvl-1)}}e.preventDefault();return}
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x;
  if(!drag.on){if(Math.abs(dx)<6)return;drag.on=true;dragged=true;try{scroller.setPointerCapture(e.pointerId)}catch(_){}if(api().playing())api().toggle()}
  e.preventDefault();drag.last.push({x:e.clientX,at:performance.now()});if(drag.last.length>6)drag.last.shift();
  moveTo(drag.t0-dx/PPS);
 });
 const up=e=>{
  pts.delete(e.pointerId);
  if(pinch){if(pts.size<2){pinch=null;setTimeout(()=>{dragged=false},80)}return}
  if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;
  if(!d.on){return}
  setTimeout(()=>{dragged=false},60);
  const a=d.last[0],b=d.last[d.last.length-1],dt=Math.max(1,b.at-a.at);let v=-(b.x-a.x)/dt/PPS*1000;
  if(performance.now()-b.at>90||Math.abs(v)<.4)return;
  let t=api().time(),prev=performance.now();
  const step=now=>{const dt2=Math.min(40,now-prev);prev=now;t+=v*dt2/1000;v*=Math.pow(.93,dt2/16);const c=Math.max(0,Math.min(endT(),t));moveTo(c);if(Math.abs(v)<.35||c!==t){inertia=0;return}inertia=requestAnimationFrame(step)};
  inertia=requestAnimationFrame(step);
 };
 scroller.addEventListener('pointerup',up);scroller.addEventListener('pointercancel',up);
 scroller.addEventListener('click',e=>{if(dragged){e.stopPropagation();e.preventDefault()}},true);
}

function build(){
 if(built)return true;
 const host=$('phoneTransport');if(!host||!api())return false;
 root=el('section','kc');root.id='koreCap';root.setAttribute('aria-label','Montaggio');root.hidden=true;
 clock=el('span','kc-clock','00:00 / 00:00');
 playBtn=el('button','kc-play','<span>▶</span>');playBtn.type='button';playBtn.setAttribute('aria-label','Riproduci o ferma');playBtn.onclick=()=>api().toggle();
 undoBtn=el('button','kc-ur','<span>↶</span>');undoBtn.type='button';undoBtn.setAttribute('aria-label','Annulla');undoBtn.onclick=()=>$('undo')?.click();
 redoBtn=el('button','kc-ur','<span>↷</span>');redoBtn.type='button';redoBtn.setAttribute('aria-label','Ripeti');redoBtn.onclick=()=>$('redo')?.click();
 const zin=el('button','kc-ur','<span>＋</span>');zin.type='button';zin.setAttribute('aria-label','Ingrandisci la timeline');zin.onclick=()=>setZoom(zoomLevel()+1);const zout=el('button','kc-ur','<span>－</span>');zout.type='button';zout.setAttribute('aria-label','Riduci la timeline');zout.onclick=()=>setZoom(zoomLevel()-1);
 const trans=el('div','kc-trans');const right=el('div','kc-right');right.append(zout,zin,undoBtn,redoBtn);trans.append(clock,playBtn,right);
 scroller=el('div','kc-scroll');inner=el('div','kc-inner');scroller.append(inner);
 line=el('i','kc-line');line.setAttribute('aria-hidden','true');
 const tl=el('div','kc-tl');tl.append(scroller,line);
 toolbar=el('div','kc-tools');toolbar.setAttribute('aria-label','Strumenti');
 root.append(trans,tl,toolbar);host.after(root);
 bindDrag();
 buildRail();built=true;buildTools();return true;
}
function active(){
 return mobile.matches&&!document.body.classList.contains('mobile-home-open')&&!!document.querySelector('#tracks .clip');
}
function update(){
 if(!mobile.matches&&!built)return;
 if(!built&&!build())return;
 const on=active();
 document.body.classList.toggle('kore-cap',on);root.hidden=!on;if(rail)rail.hidden=!on;
 if(on){render();if(!raf)raf=requestAnimationFrame(loop)}
}
window.addEventListener('kore-cap-refresh',()=>update());
new MutationObserver(()=>update()).observe(document.body,{attributes:true,attributeFilter:['class']});
mobile.addEventListener('change',update);
let tries=0;const wait=setInterval(()=>{if(build()||++tries>75){clearInterval(wait);update()}},200);
