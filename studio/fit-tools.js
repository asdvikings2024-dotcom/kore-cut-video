// Pulsante "Tutta la barra": allunga la foto/logo/titolo selezionato dall'inizio alla fine del video.
const $=id=>document.getElementById(id);
let btn;
function ensure(){
 if(btn)return btn;btn=document.createElement('button');btn.type='button';btn.id='kStretch';btn.hidden=true;
 btn.innerHTML='<span aria-hidden="true">↔</span> Tutta la barra';
 btn.onclick=()=>{const el=document.querySelector('#tracks .clip.selected');const id=el?.dataset.id;if(!id)return;const ok=window.koreApi?.stretchToAll(id);const st=$('status');if(st)st.textContent=ok?'Allungato su tutta la barra.':'Non posso allungare questo elemento.'};
 document.body.append(btn);return btn;
}
setInterval(()=>{
 const el=document.querySelector('#tracks .clip.selected');const k=el?.dataset.kind;
 const on=!!el&&(k==='image'||k==='title')&&!document.body.classList.contains('k-stage')&&!document.getElementById('welcome')?.matches(':not(.hidden)');
 ensure().hidden=!on;
},350);

