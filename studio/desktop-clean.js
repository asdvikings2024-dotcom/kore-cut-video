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
 ['dragover','drop'].forEach(t=>host.addEventListener(t,e=>{if(!cta.hidden){e.preventDefault();if(t==='drop'&&e.dataTransfer?.files?.length){const dt=new DataTransfer();[...e.dataTransfer.files].forEach(f=>dt.items.add(f));input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}))}}}));
})();
