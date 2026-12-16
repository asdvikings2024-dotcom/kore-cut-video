// Editor semplice dei sottotitoli: una riga per frase, scrivi e basta. Più "Anticipa/Ritarda" per riallineare all'audio.
const advanced=window.koreOpenTranscriptEditor;
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const words=t=>String(t||'').split(/\s+/).filter(Boolean);
const css=`#kSE{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;background:#150f26;color:#fff;font-family:inherit}
#kSE header{display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top) + 12px) 14px 8px}
#kSE h2{flex:1;margin:0;font-size:18px}#kSE .x{background:#ffffff1f;border:0;color:#fff;border-radius:12px;width:38px;height:38px;font-size:18px}
#kSE .sync{display:flex;gap:6px;align-items:center;padding:4px 14px 8px;font-size:12px;color:#d9c9ff;flex-wrap:wrap}
#kSE .sync button,#kSE .row button{background:linear-gradient(135deg,#8b5cf6,#ec4899);border:0;color:#fff;border-radius:12px;padding:8px 12px;font-size:14px;font-weight:600}
#kSE .list{flex:1;overflow:auto;padding:4px 14px 12px;-webkit-overflow-scrolling:touch}
#kSE .row{display:flex;gap:8px;align-items:flex-start;margin:0 0 10px;padding:10px;border-radius:16px;background:#ffffff12}
#kSE .row .t{font-size:11px;color:#c4b5fd;min-width:34px;padding-top:6px}
#kSE textarea{flex:1;background:#00000040;border:1px solid #a78bfa66;color:#fff;border-radius:12px;padding:9px 10px;font:16px/1.3 inherit;resize:none;min-height:42px}
#kSE .row .go,#kSE .row .rm{padding:8px 10px;min-width:38px}#kSE .row .rm{background:#ffffff1f}
#kSE footer{display:flex;gap:8px;padding:10px 14px calc(env(safe-area-inset-bottom) + 12px);background:#1d1436}
#kSE footer button{flex:1;border:0;border-radius:14px;padding:13px;font-size:16px;font-weight:700;color:#fff;background:linear-gradient(135deg,#8b5cf6,#ec4899)}
#kSE footer .alt{flex:0 0 auto;background:#ffffff1f;font-size:13px;font-weight:600}`;
function open(){
 const api=window.koreTranscript;if(!api)return;const data=api.find();
 if(!data||!data.cues?.length){alert('Prima crea i sottotitoli con "Trascrivi audio del video".');return}
 if(document.getElementById('kSE'))return;
 if(!document.getElementById('kSEcss')){const s=el('style');s.id='kSEcss';s.textContent=css;document.head.append(s)}
 let cues=data.cues.map(c=>({...c,words:(c.words||[]).map(w=>({...w}))})),shift=0;
 const wrap=el('div');wrap.id='kSE';
 const head=el('header'),h=el('h2','', '✎ Modifica sottotitoli'),x=el('button','x','✕');x.type='button';head.append(h,x);
 const sync=el('div','sync');sync.append(el('span',null,'Non seguono l’audio?'));
 const mk=(t,d)=>{const b=el('button',null,t);b.type='button';b.onclick=()=>{shift+=d;lbl.textContent=(shift>=0?'+':'')+shift.toFixed(2)+' s';api.seek(data.id,Math.max(0,cues[0].start+shift))};return b};
 const lbl=el('span',null,'0.00 s');sync.append(mk('⏪ Anticipa',-.15),lbl,mk('Ritarda ⏩',.15),el('span',null,'(anticipa = compaiono prima)'));
 const list=el('div','list');
 const rows=[];
 cues.forEach((c,i)=>{const row=el('div','row'),t=el('div','t',(Math.floor(c.start/60))+':'+String(Math.floor(c.start%60)).padStart(2,'0'));
  const ta=el('textarea');ta.value=c.text;ta.rows=Math.max(1,Math.ceil(c.text.length/28));ta.enterKeyHint='done';
  const grow=()=>{ta.style.height='auto';ta.style.height=ta.scrollHeight+'px'};ta.oninput=grow;ta.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ta.blur()}});
  const go=el('button','go','▶');go.type='button';go.onclick=()=>api.seek(data.id,c.start+shift);
  const rm=el('button','rm','🗑');rm.type='button';rm.onclick=()=>{row.hidden=true;row.dataset.del='1'};
  row.append(t,ta,go,rm);list.append(row);rows.push({c,ta,row});setTimeout(grow,0)});
 const foot=el('footer');const adv=el('button','alt','Avanzato');adv.type='button';const save=el('button',null,'✓ Applica');save.type='button';foot.append(adv,save);
 wrap.append(head,sync,list,foot);document.body.append(wrap);
 const close=()=>wrap.remove();x.onclick=close;
 adv.onclick=()=>{close();advanced?.()};
 save.onclick=()=>{
  const out=[];
  for(const {c,ta,row} of rows){if(row.dataset.del)continue;const ws=words(ta.value);if(!ws.length)continue;
   const s=Math.max(0,c.start+shift),e=Math.max(s+.2,c.end+shift),old=(c.words||[]).map(w=>({...w,start:w.start+shift,end:w.end+shift}));
   const step=(e-s)/ws.length;
   out.push({...c,start:s,end:e,text:ws.join(' '),words:ws.map((w,i)=>{const o=ws.length===old.length?old[i]:null;return {word:w,start:o?.start??s+step*i,end:o?.end??s+step*(i+1)}})});}
  if(!out.length){alert('Nessun testo: lascia almeno una frase.');return}
  if(api.apply(data.id,out))close();else alert('Non sono riuscito ad applicare le modifiche. Riprova.');
 };
}
window.koreOpenTranscriptEditorAdvanced=advanced;
window.koreOpenTranscriptEditor=open;
