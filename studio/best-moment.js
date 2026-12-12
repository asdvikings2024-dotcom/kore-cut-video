import {energyProfile,windowScores,candidateWindows,chooseSegments,segmentCount} from './best-moment-core.js?v=44b4b62';
const fmt=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
let dlg=null;
function open(){
 const api=window.koreBest;if(!api)return;
 const t=api.target();
 dlg?.remove();dlg=document.createElement('dialog');dlg.id='koreBestDialog';dlg.className='kore-touch-dialog k-bm';
 const h=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
 const close=h('button',{type:'button',textContent:'✕',className:'k-bm-x'});close.onclick=()=>dlg.close();
 dlg.append(h('header',{},h('h3',{textContent:'⚡ Best Moment'}),close));
 if(!t){dlg.append(h('p',{textContent:'Carica prima un video lungo nella timeline (o selezionalo): ci penso io a ricavarne i momenti migliori.'}));finish();return}
 const lim=(()=>{try{return window.koreProjectSocialLimit?.()||0}catch(e){return 0}})();
 let target=Math.min(30,Math.floor(t.dur));
 dlg.append(h('p',{className:'k-bm-sub',textContent:'«'+t.name+'» dura '+fmt(t.dur)+'. Scegli quanti secondi vuoi nel riassunto: scelgo io le parti con più azione, voce e movimento e le metto in ordine.'}));
 const chips=h('div',{className:'k-bm-chips',role:'group','aria-label':'Durata riassunto'});
 const opts=[...new Set([15,30,45,60,90,...(lim?[lim]:[])])].filter(x=>x<t.dur-3).sort((a,b)=>a-b);
 if(!opts.length)opts.push(Math.max(5,Math.floor(t.dur/2)));
 if(!opts.includes(target))target=opts.includes(30)?30:opts[0];
 const custom=h('input',{type:'number',min:5,max:Math.floor(t.dur),value:target,inputMode:'numeric','aria-label':'Secondi personalizzati'});
 const paint=()=>{for(const b of chips.querySelectorAll('button'))b.setAttribute('aria-pressed',String(Number(b.dataset.s)===target));custom.value=target};
 for(const s of opts){const b=h('button',{type:'button',textContent:s+' s'+(lim&&s===lim?' · limite':''),className:'k-bm-chip'});b.dataset.s=s;b.onclick=()=>{target=s;paint()};chips.append(b)}
 custom.onchange=()=>{target=Math.max(5,Math.min(Math.floor(t.dur-1),Number(custom.value)||30));paint()};
 chips.append(h('label',{className:'k-bm-custom'},'oppure',custom,'s'));
 dlg.append(chips);
 const mo=h('input',{type:'checkbox',checked:true});dlg.append(h('label',{className:'k-bm-check'},mo,'Valuta anche il movimento (un po’ più lento, scelte migliori)'));
 const state=h('output',{className:'k-bm-state',textContent:''}),list=h('ol',{className:'k-bm-list'});
 const run=h('button',{type:'button',textContent:'⚡ Trova i momenti migliori',className:'k-bm-run'});
 const apply=h('button',{type:'button',textContent:'✓ Applica al video',className:'k-bm-apply',hidden:true});
 dlg.append(run,state,list,apply,h('p',{className:'k-bm-note',textContent:'Consiglio: fai il Best Moment prima di sottotitoli e sovrapposizioni. Puoi sempre annullare con «Annulla».'}));
 let segs=[],busy=false,keep=[];
 const render=()=>{list.replaceChildren();segs.forEach((s,i)=>{const li=h('li',{});const cb=h('input',{type:'checkbox',checked:keep[i]!==false});cb.onchange=()=>{keep[i]=cb.checked;sum()};li.append(cb,h('span',{textContent:' '+fmt(s[0])+' → '+fmt(s[1])+'  ('+Math.round(s[1]-s[0])+' s)'}));list.append(li)});sum()};
 const sum=()=>{const chosen=segs.filter((_,i)=>keep[i]!==false),tot=chosen.reduce((a,x)=>a+x[1]-x[0],0);state.textContent=chosen.length+' momenti · '+fmt(tot)+' totali'+(lim&&tot>lim+.5?' ⚠ oltre il limite':'');apply.disabled=!chosen.length};
 run.onclick=async()=>{if(busy)return;busy=true;run.disabled=true;apply.hidden=true;list.replaceChildren();try{
   state.textContent='Ascolto il video…';
   const {samples,offset}=await api.audio(t.id,x=>state.textContent=x);
   const hop=.5,profile=energyProfile(samples,16000,hop),total=samples.length/16000,count=segmentCount(target),len=target/count;
   state.textContent='Cerco i momenti con più energia…';
   const cands=candidateWindows(windowScores(profile,hop,len),len,count*3);
   let motion=null;
   if(mo.checked&&cands.length){state.textContent='Guardo il movimento…';const vals=await api.motion(t.id,cands.map(c=>offset+c.start+len/2),(i,n)=>state.textContent='Guardo il movimento… '+i+'/'+n);motion={};cands.forEach((c,i)=>motion[c.i]=vals[i])}
   const rel=chooseSegments(cands,motion,{target,count,profile,hop,total});
   segs=rel.map(x=>[x[0]+offset,x[1]+offset]);keep=segs.map(()=>true);
   if(!segs.length)state.textContent='Non trovo momenti chiari: prova con più secondi o con un video con audio.';else{render();apply.hidden=false}
  }catch(e){state.textContent=e?.name==='AbortError'?'Annullato.':'Non riesco ad analizzare: '+(e?.message||e)}finally{busy=false;run.disabled=false}};
 apply.onclick=()=>{const chosen=segs.filter((_,i)=>keep[i]!==false);const r=api.apply(t.id,chosen);if(r.error){state.textContent=r.error;return}dlg.close();document.getElementById('status')&&(document.getElementById('status').textContent='Best Moment: '+r.parts+' momenti, '+fmt(r.total));const el=document.getElementById('koreImportFeedback');if(el){el.textContent='⚡ Best Moment pronto: '+r.parts+' momenti · '+fmt(r.total)+'. Puoi annullare con «Annulla».';el.hidden=false;el.classList.add('show');setTimeout(()=>{el.hidden=true;el.classList.remove('show')},4500)}};
 finish();
 function finish(){dlg.addEventListener('close',()=>dlg?.remove());document.body.append(dlg);dlg.showModal()}
}
const toast=text=>{const el=document.getElementById('koreImportFeedback');if(!el)return;el.textContent=text;el.hidden=false;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>{el.hidden=true;el.classList.remove('show')},5200)};
window.koreCutPauses=async()=>{const t=window.koreBest?.target();if(!t){toast('Seleziona un video con parlato.');return}toast('Analizzo le pause…');try{const r=await window.koreCap.removeSilences(t.id,x=>toast(x));toast(r.error?r.error:!r.cuts?'Non ho trovato pause da togliere.':'✂ '+r.cuts+(r.cuts===1?' pausa tolta':' pause tolte')+' ('+r.removed.toFixed(1)+' s in meno). Puoi annullare con «Annulla».')}catch(e){toast((e&&e.message)||'Non riuscito.')}};
window.koreBestOpen=open;
// phone: voce nel menu Altro
const addPhone=()=>{const g=document.getElementById('phoneMoreGrid');if(!g||g.querySelector('[data-bm]'))return;const b=document.createElement('button');b.type='button';b.dataset.bm='1';b.textContent='⚡ Best Moment (riassunto)';b.onclick=open;g.prepend(b)};
addPhone();new MutationObserver(addPhone).observe(document.body,{childList:true,subtree:true});
