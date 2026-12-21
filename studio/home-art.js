// Home computer/iPad: illustrazioni neon sulle schede, slogan e pulsanti a sinistra (come nel disegno).
const svg=(w,h,body,c)=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" fill="none" stroke="'+c+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>')+'")';
const ART={
 video:c=>svg(160,120,'<rect x="26" y="50" width="108" height="58" rx="9"/><path d="M24 44 128 22l6 20L30 62zM50 38l10 18M74 33l10 18M98 28l10 18"/><path d="M70 66l22 13-22 13z" fill="'+c+'" fill-opacity=".35"/>',c),
 import:c=>svg(160,120,'<rect x="58" y="16" width="82" height="64" rx="8" transform="rotate(8 99 48)"/><rect x="26" y="34" width="84" height="66" rx="8"/><path d="M26 88l22-24 18 18 12-12 32 30"/><circle cx="90" cy="54" r="6"/>',c),
 models:c=>svg(160,120,'<path d="M80 14l60 30-60 30-60-30z"/><path d="M20 62l60 30 60-30M20 80l60 30 60-30" stroke-opacity=".75"/><path d="M72 36l20 10-20 10z" fill="'+c+'" fill-opacity=".4"/>',c),
 photolab:c=>svg(160,120,'<rect x="22" y="26" width="104" height="80" rx="9"/><path d="M22 90l28-30 22 22 16-16 38 34"/><circle cx="56" cy="50" r="7"/><path d="M130 6v22M119 17h22M144 40v14M137 47h14" stroke-width="2.6"/>',c),
 highlights:c=>svg(160,120,'<path d="M14 60h10M30 48v24M42 36v48M54 26v68M66 40v40M78 18v84M90 44v32M102 32v56M114 50v20M126 40v40M138 56v8"/><path d="M104 12 86 56h22L92 108" stroke-width="3.4"/>',c),
 projects:c=>svg(160,120,'<path d="M20 36a8 8 0 0 1 8-8h34l10 12h52a8 8 0 0 1 8 8v48a8 8 0 0 1-8 8H28a8 8 0 0 1-8-8z"/><circle cx="104" cy="78" r="20"/><circle cx="104" cy="78" r="4" fill="'+c+'"/><path d="M104 58v8M104 90v8M84 78h8M116 78h8"/>',c),
 resume:c=>svg(420,100,'<rect x="6" y="18" width="84" height="64" rx="9"/><rect x="104" y="18" width="84" height="64" rx="9"/><rect x="202" y="18" width="84" height="64" rx="9"/><rect x="300" y="18" width="84" height="64" rx="9"/><path d="M6 66l24-20 20 16 14-10 26 18M104 64l30-22 24 18 30-14M300 60l26-18 22 16 36-16"/><circle cx="244" cy="50" r="19" fill="'+c+'" fill-opacity=".35"/><path d="M238 40l16 10-16 10z" fill="'+c+'"/>',c)
};
const MAP={'.k-newvideo':['video','#ff3fb4'],'#desktopEntryImport':['import','#b46bff'],'#desktopStartModels':['models','#8b7bff'],'#startPhotoEditor':['photolab','#e879f9'],'#startHighlights':['highlights','#ff7aa8'],'#desktopProjects':['projects','#a78bfa']};
function paint(){
 const root=document.getElementById('welcome');if(!root)return;const box=root.querySelector('.entry-functions');if(!box)return;
 for(const [sel,[k,c]] of Object.entries(MAP)){const el=box.querySelector(sel);if(el&&!el.querySelector('.hp-art')){const i=document.createElement('i');i.className='hp-art';i.setAttribute('aria-hidden','true');i.style.backgroundImage=ART[k](c);el.append(i)}}
 const last=box.lastElementChild;if(last&&last.classList.contains('entry-card')&&!last.querySelector('.hp-art')){const i=document.createElement('i');i.className='hp-art';i.setAttribute('aria-hidden','true');i.style.backgroundImage=ART.resume('#d946ef');last.append(i)}
 const copy=root.querySelector('.entry-intro-copy');
 if(copy&&!copy.querySelector('.hp-actions')){
  const eb=copy.querySelector('.entry-eyebrow');if(eb)eb.innerHTML='<i></i> CREA · MONTA · EDITA · CONDIVIDI';
  const p=copy.querySelector('p');if(p)p.textContent='Video, foto, musica e contenuti professionali, con strumenti semplici e potenti.';
  const a=document.createElement('div');a.className='hp-actions';
  a.innerHTML='<button type="button" class="hp-new">＋ Nuovo progetto</button><button type="button" class="hp-proj">▢ I miei progetti</button>';
  a.querySelector('.hp-new').onclick=()=>root.querySelector('.k-newvideo')?.click();
  a.querySelector('.hp-proj').onclick=()=>root.querySelector('#desktopProjects')?.click();
  copy.append(a);
 }
}
const start=()=>{paint();const box=document.querySelector('#welcome .entry-functions');if(box)new MutationObserver(()=>paint()).observe(box,{childList:true})};
let n=0;const t=setInterval(()=>{n++;if(document.querySelector('#welcome .entry-functions')&&document.querySelector('#welcome .entry-intro-copy')){clearInterval(t);start()}if(n>60)clearInterval(t)},250);
