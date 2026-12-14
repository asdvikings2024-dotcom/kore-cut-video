// Barra "Stile sottotitoli": compare ogni volta che tocchi un sottotitolo (timeline o anteprima) e permette
// di cambiare stile/effetto karaoke in un tocco, anche dopo averli creati.
const FONT={montserrat:'Montserrat',outfit:'Outfit',anton:'Anton',space:'Space Grotesk',playfair:'Playfair Display',oswald:'Oswald',bebas:'Bebas Neue',mono:'Space Mono',righteous:'Righteous'};
let bar,strip,scopeBtn,title,all=true,dismissed=null,built=false,lastKey='';
function hide(){dismissed=window.koreStyles?.info()?.id||'x';if(bar)bar.hidden=true;clearTimeout(idle)}
let idle=0;const poke=()=>{clearTimeout(idle);idle=setTimeout(hide,12000)};
addEventListener('pointerdown',e=>{if(!bar||bar.hidden)return;if(e.target.closest?.('#kStyleBar,#kStageHud,#kDock,dialog'))return;hide()},true);
function build(){
 if(built||!window.koreStyles)return;built=true;
 bar=document.createElement('div');bar.id='kStyleBar';bar.hidden=true;bar.setAttribute('role','region');bar.setAttribute('aria-label','Stile sottotitoli');
 const head=document.createElement('div');head.className='ksb-head';
 title=document.createElement('strong');title.textContent='🎨 Stile sottotitoli';
 scopeBtn=document.createElement('button');scopeBtn.type='button';scopeBtn.className='ksb-scope';scopeBtn.onclick=()=>{all=!all;refreshScope()};
 const close=document.createElement('button');close.type='button';close.className='ksb-x';close.textContent='✓ Fatto';close.setAttribute('aria-label','Chiudi stili');close.onclick=hide;
 const edit=document.createElement('button');edit.type='button';edit.className='ksb-scope';
 edit.textContent='✎ Parole';edit.setAttribute('aria-label','Correggi parole');
 edit.onclick=()=>{hide();window.koreOpenTranscriptEditor?.()};
 head.append(title,edit,scopeBtn,close);
 strip=document.createElement('div');strip.className='ksb-strip';
 for(const s of window.koreStyles.list()){
  const b=document.createElement('button');b.type='button';b.dataset.id=s.id;b.title=s.name;
  const aa=document.createElement('span');aa.className='ksb-aa';aa.textContent=s.sample||'La tua storia';aa.style.color=s.fontColor;aa.style.fontFamily=(FONT[s.fontFamily]||'Outfit')+', sans-serif';
  aa.style.webkitTextStroke=s.stroke&&s.stroke.toLowerCase()!=='#000000'?'1px '+s.stroke:'0';aa.style.textShadow='0 2px 3px #000a';if(s.mode==='plate'){aa.style.background=s.accent;aa.style.color='#101114';aa.style.padding='3px 6px';aa.style.borderRadius='5px'}
  const nm=document.createElement('small');nm.textContent=s.name;
  b.append(aa,nm);b.onclick=()=>{window.koreStyles.apply(s.id,all);mark();poke()};strip.append(b);
 }
 bar.append(head,strip);document.body.append(bar);refreshScope();
}
function refreshScope(){const i=window.koreStyles?.info();scopeBtn.textContent=all?'Tutte le frasi'+(i?.total?' ('+i.total+')':''):'Solo questa frase';scopeBtn.setAttribute('aria-pressed',String(all));scopeBtn.classList.toggle('on',all)}
function mark(){const i=window.koreStyles.info();strip.querySelectorAll('button').forEach(b=>b.classList.toggle('on',!!i&&b.dataset.id===i.style))}
function place(){
 const host=[document.querySelector('#timeline'),document.querySelector('.bottom')].find(e=>e&&e.getBoundingClientRect().height>40);
 const top=host?host.getBoundingClientRect().top+(host.id==='timeline'?26:0):innerHeight-120;bar.style.bottom=Math.max(8,innerHeight-top+6)+'px';
}
function tick(){
 build();if(!built)return;
 const i=window.koreStyles.info(),busy=document.body.classList.contains('exporting')||document.querySelector('#koreTranscriptEditor,dialog[open],.kore-caption-dialog:not(.hidden),.modal:not(.hidden)');
 if(!i||busy||dismissed===i.id){if(!i)dismissed=null;bar.hidden=true;return}
 if(bar.hidden)poke();bar.hidden=false;place();const key=i.id+':'+i.style+':'+i.total+':'+all;if(key!==lastKey){lastKey=key;refreshScope();mark()}
}
setInterval(tick,350);
window.koreStylesShow=()=>{dismissed=null;tick()};
