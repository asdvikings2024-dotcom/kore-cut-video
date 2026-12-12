// "Lavora a tutto schermo": il video occupa tutto lo schermo e i comandi principali stanno sopra, come pulsanti a schermo.
const $=id=>document.getElementById(id);
let hud,slider,clock,playBtn,styleBtn,hidden=false,raf=0,active=false;
const fmt=t=>{t=Math.max(0,t||0);const m=Math.floor(t/60),s=Math.floor(t%60);return m+':'+String(s).padStart(2,'0')};
const click=id=>()=>{$(id)?.click()};
function btn(cls,icon,label,fn,aria){const b=document.createElement('button');b.type='button';b.className='ks-btn '+cls;b.innerHTML='<span aria-hidden="true">'+icon+'</span>'+(label?'<small>'+label+'</small>':'');b.setAttribute('aria-label',aria||label||icon);b.onclick=e=>{e.stopPropagation();fn()};return b}
function build(){
 if(hud)return;
 hud=document.createElement('div');hud.id='kStageHud';hud.hidden=true;
 const top=document.createElement('div');top.className='ks-top';
 clock=document.createElement('span');clock.className='ks-clock';
 const exp=btn('ks-pink','↥','Esporta',click('export'));
 top.append(btn('ks-exit','✕','Esci',()=>exit()),clock,document.createElement('i'),btn('','↶','',click('undo'),'Annulla'),btn('','↷','',click('redo'),'Ripeti'),exp);
 const side=document.createElement('div');side.className='ks-side';
 styleBtn=btn('','🎨','Stile',()=>{const i=window.koreStyles?.info();if(!i){window.koreCap?.select?.(window.koreCap.atPlayhead?.());const j=window.koreStyles?.info();if(!j)return toast('Tocca un sottotitolo per scegliere lo stile')}document.getElementById('kStyleBar')&&(window.koreStylesShow?.())});
 side.append(
  btn('','✂','Dividi',click('split')),btn('','T','Testo',click('addText')),styleBtn,
  btn('','✦','Effetti',()=>openLib('showEffects')),btn('','⇄','Transizioni',()=>openLib('showTransitions')),
  btn('','⚙','Proprietà',()=>{document.body.classList.toggle('k-insp')}),btn('ks-danger','🗑','Elimina',()=>window.koreDeleteUi?.open()));
 const bottom=document.createElement('div');bottom.className='ks-bottom';
 playBtn=btn('ks-play','▶','',click('play'),'Riproduci o pausa');
 slider=document.createElement('input');slider.type='range';slider.min=0;slider.max=1000;slider.value=0;slider.className='ks-seek';slider.setAttribute('aria-label','Posizione nel video');
 slider.oninput=()=>{const e=window.koreCap?.end?.()||0;window.koreCap?.seek?.(slider.value/1000*e)};
 const prev=btn('','⏮','',()=>window.koreCap?.seek?.(Math.max(0,window.koreCap.time()-3)),'Indietro di 3 secondi');
 const next=btn('','⏭','',()=>window.koreCap?.seek?.(Math.min(window.koreCap.end(),window.koreCap.time()+3)),'Avanti di 3 secondi');
 bottom.append(prev,playBtn,next,slider);
 const eye=btn('ks-eye','👁','',()=>{hidden=!hidden;hud.classList.toggle('ks-hidden',hidden)},'Mostra o nascondi i pulsanti');
 hud.append(top,side,bottom,eye);document.body.append(hud);
}
function toast(t){const s=$('status');if(s)s.textContent=t;const f=$('koreImportFeedback');if(f){f.textContent=t;f.hidden=false;f.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>{f.hidden=true;f.classList.remove('show')},3500)}}
function openLib(tab){document.body.classList.add('k-lib');$(tab)?.click()}
function loop(){
 if(!active)return;
 const c=window.koreCap;if(c){const e=c.end()||0;clock.textContent=fmt(c.time())+' / '+fmt(e);if(document.activeElement!==slider)slider.value=e?Math.round(c.time()/e*1000):0;playBtn.firstChild.textContent=c.playing()?'⏸':'▶'}
 styleBtn.classList.toggle('ks-on',!!window.koreStyles?.info());
 raf=requestAnimationFrame(loop);
}
const relayout=()=>{for(const d of [60,300,700])setTimeout(()=>window.dispatchEvent(new Event('resize')),d)};
export async function enter(){
 build();if(active)return;active=true;hidden=false;hud.classList.remove('ks-hidden');hud.hidden=false;
 document.body.classList.add('k-stage','k-focus');
 try{const d=document.documentElement;await (d.requestFullscreen?.()||d.webkitRequestFullscreen?.())}catch{}
 relayout();loop();
}
export function exit(){
 if(!active)return;active=false;cancelAnimationFrame(raf);hud.hidden=true;document.body.classList.remove('k-stage','k-lib');
 try{if(document.fullscreenElement)document.exitFullscreen?.()}catch{}
 relayout();
}
window.koreStage={enter,exit,toggle:()=>active?exit():enter(),active:()=>active};
// Il pulsante "Schermo intero" sull'anteprima e la voce nel dock aprono questa modalità
document.addEventListener('click',e=>{const t=e.target.closest?.('#full,#kDock [data-k=fs]');if(!t)return;e.stopImmediatePropagation();e.preventDefault();window.koreStage.toggle()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active&&!document.querySelector('dialog[open],.kore-caption-dialog:not(.hidden)'))exit()});
