// Libreria musica KORE: basi originali (senza diritti), ascolta e aggiungi al video con un tocco.
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
let sheet=null;
function close(){window.koreMusicApi?.stop();sheet?.remove();sheet=null;document.body.classList.remove('kfx-open')}
export function openMusicSheet(uploadFn){
 const api=window.koreMusicApi;if(!api){uploadFn?.();return}
 close();
 sheet=el('div','kfx kfx-music');sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','Musica');
 const head=el('div','kfx-h');head.append(el('b',null,'♪ Musica per il tuo video'));const x=el('button',null,'✕');x.type='button';x.onclick=close;head.append(x);
 const note=el('p','kfx-note','Basi originali KORE: nessun diritto d\'autore, usale ovunque.');
 const list=el('div','kfx-music-list');
 const cats=el('div','kfx-cats');
 for(const s of api.list()){
  const row=el('div','kfx-song');const info=el('div','kfx-song-i');info.append(el('b',null,s.name),el('small',null,s.mood+(s.bpm?' · '+s.bpm+' BPM':'')));row.dataset.cat=s.cat;
  const play=el('button','kfx-play','▶');play.type='button';play.setAttribute('aria-label','Ascolta '+s.name);play.setAttribute('aria-pressed','false');
  play.onclick=async()=>{const was=play.getAttribute('aria-pressed')==='true';for(const b of list.querySelectorAll('.kfx-play')){b.textContent='▶';b.setAttribute('aria-pressed','false')}api.stop();if(was)return;play.textContent='■';play.setAttribute('aria-pressed','true');try{await api.preview(s.id,{textContent:'',setAttribute(){},getAttribute(){return 'false'}})}catch(e){}};
  const add=el('button','kfx-add','＋ Aggiungi');add.type='button';
  add.onclick=async()=>{add.disabled=true;add.textContent='…';try{await api.add(s.id);add.textContent='✓ Aggiunta';setTimeout(close,500)}catch(e){add.textContent='Riprova';add.disabled=false}};
  row.append(info,play,add);list.append(row);
 }
 const names=['Tutti',...new Set(api.list().map(x=>x.cat))];
 for(const n of names){const c=el('button',null,n);c.type='button';c.setAttribute('aria-pressed',String(n==='Tutti'));c.onclick=()=>{cats.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===c)));for(const r of list.children)r.hidden=!(n==='Tutti'||r.dataset.cat===n);list.scrollTop=0};cats.append(c)}
 const up=el('button','kfx-upload','📁 Carica un tuo brano');up.type='button';up.onclick=()=>{close();uploadFn?.()};
 const beat=el('div','kfx-beat');const bt=el('b',null,'🥁 Taglia a tempo');const bs=el('small',null,'Allinea i tuoi video ai battiti della musica.');
 const row2=el('div','kfx-beat-row');let beats=1;const opts=[['1 battito',1],['2 battiti',2],['4 battiti',4]].map(([t,v])=>{const b=el('button',null,t);b.type='button';b.setAttribute('aria-pressed',String(v===1));b.onclick=()=>{beats=v;opts.forEach(o=>o.setAttribute('aria-pressed',String(o===b)))};row2.append(b);return b});
 const go=el('button','kfx-add kfx-beat-go','✂ Taglia sui battiti');go.type='button';const msg=el('small','kfx-beat-msg','');
 go.onclick=async()=>{go.disabled=true;msg.textContent='Analizzo la musica…';const r=await api.autoBpm();if(!r){msg.textContent='Prima aggiungi una musica alla timeline.';go.disabled=false;return}const n=api.beatCut(r.bpm,beats);msg.textContent='Fatto: '+n+' clip a '+r.bpm+' BPM ('+r.from+').';go.disabled=false};
 beat.append(bt,bs,row2,go,msg);
 sheet.append(head,note,cats,list,beat,up);document.body.append(sheet);document.body.classList.add('kfx-open');
}
window.koreMusicSheet=openMusicSheet;

export function openMagicSheet(){
 const api=window.koreMagic;if(!api)return;close();
 sheet=el('div','kfx kfx-music');sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','Magia KORE');
 const head=el('div','kfx-h');head.append(el('b',null,'✨ Magia KORE'));const x=el('button',null,'✕');x.type='button';x.onclick=close;head.append(x);
 const note=el('p','kfx-note','Un tocco: tagli a tempo, musica e look. Scegli la versione che ti piace (puoi annullare).');
 const list=el('div','kfx-music-list');
 for(const m of api.list()){
  const row=el('div','kfx-song');const info=el('div','kfx-song-i');info.append(el('b',null,m.icon+' '+m.name),el('small',null,m.desc));
  const go=el('button','kfx-add','✨ Applica');go.type='button';
  go.onclick=async()=>{go.disabled=true;go.textContent='…';try{const n=await api.apply(m.id);if(!n){go.textContent='Aggiungi prima un video';go.disabled=false;return}go.textContent='✓ Fatto';setTimeout(close,600)}catch(e){go.textContent='Riprova';go.disabled=false}};
  row.append(info,go);list.append(row);
 }
 sheet.append(head,note,list);document.body.append(sheet);document.body.classList.add('kfx-open');
}
window.koreMagicSheet=openMagicSheet;
