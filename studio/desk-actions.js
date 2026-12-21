// Editor computer/iPad: barra con le azioni a portata di mano e con le scritte (Dividi, Taglia, Duplica, Elimina, durata foto...).
const $=id=>document.getElementById(id);
const wide=matchMedia('(min-width: 760px)');
const MAIN=[['split','Dividi','Taglia la clip dove si trova la linea rosa'],['trimStart','Taglia inizio','Elimina la parte prima della linea rosa'],['trimEnd','Taglia fine','Elimina la parte dopo la linea rosa'],['duplicate','Duplica','Copia la clip subito dopo'],['remove','Elimina','Toglie la clip selezionata']];
const LOOK=[['copyLook','Copia look'],['pasteLook','Incolla look']];
let bar,btns=[],photoBox,durInput,selId=null;
const selEl=()=>document.querySelector('#tracks .clip.selected');
function build(){
 const host=$('kTlBar');if(!host||bar)return !!bar;
 bar=document.createElement('div');bar.className='da-bar';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Azioni sulla clip');
 const mk=(id,label,tip,cls)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.title=tip||label;if(cls)b.className=cls;b.onclick=()=>$(id)?.click();btns.push([id,b]);return b};
 for(const [id,l,t] of MAIN)bar.append(mk(id,l,t,id==='remove'?'da-del':''));
 const sep=()=>{const s=document.createElement('i');s.className='da-sep';return s};
 bar.append(sep());for(const [id,l] of LOOK)bar.append(mk(id,l));
 photoBox=document.createElement('div');photoBox.className='da-photo';photoBox.hidden=true;
 photoBox.innerHTML='<i class="da-sep"></i><label>Durata foto <input type="number" min="0.3" max="600" step="0.1" aria-label="Durata della foto in secondi"> s</label><button type="button" data-a="audio" title="Allunga la foto fino alla fine dell’audio e sposta le clip dopo">Fino a fine audio</button><button type="button" data-a="fit" title="Distribuisce tutte le foto sulla durata dell’audio">Foto su tutto l’audio</button>';
 durInput=photoBox.querySelector('input');
 const apply=()=>{const id=selId;if(!id)return;const v=parseFloat(durInput.value);if(v>0)window.koreApi?.setPhotoDuration(id,v)};
 durInput.addEventListener('change',apply);durInput.addEventListener('keydown',e=>{if(e.key==='Enter'){apply();durInput.blur()}});
 photoBox.querySelector('[data-a=audio]').onclick=()=>$('extendPhotoAudio')?.click();
 photoBox.querySelector('[data-a=fit]').onclick=()=>window.koreApi?.fitPhotosToAudio?.();
 bar.append(photoBox);host.append(bar);return true;
}
function tick(){
 if(!wide.matches||!build())return;
 for(const [id,b] of btns){const o=$(id);b.disabled=!o||o.disabled}
 const el=selEl(),isPhoto=el?.dataset.kind==='image';selId=isPhoto?el.dataset.id:null;photoBox.hidden=!isPhoto;
 if(isPhoto&&document.activeElement!==durInput){let d=null;try{for(const r of window.koreCap.rows())for(const c of r.clips)if(c.id===selId)d=c.dur}catch{}if(d!=null)durInput.value=d.toFixed(1)}
}
setInterval(tick,300);
