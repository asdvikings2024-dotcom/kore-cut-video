// Diagnostica: se un errore blocca qualcosa (es. i sottotitoli), lo mostra a schermo con il testo da mandare.
(()=>{const seen=new Set();let pill;
 function show(msg){if(seen.has(msg))return;seen.add(msg);if(seen.size>6)return;
  try{const l=JSON.parse(localStorage.getItem('koreErrors')||'[]');l.push({t:Date.now(),m:msg});localStorage.setItem('koreErrors',JSON.stringify(l.slice(-8)))}catch{}
  if(!document.body)return;pill?.remove();pill=document.createElement('button');pill.type='button';pill.id='kDiag';
  pill.textContent='⚠ Errore: '+msg.slice(0,140)+'  (tocca per chiudere)';pill.onclick=()=>pill.remove();document.body.append(pill);setTimeout(()=>pill?.remove(),20000)}
 addEventListener('error',e=>{if(/ResizeObserver|Script error\.?$/.test(e.message||''))return;show((e.message||'errore')+(e.filename?' @'+e.filename.split('/').pop()+':'+e.lineno:''))});
 addEventListener('unhandledrejection',e=>{const r=e.reason;show('Promise: '+(r&&r.message||String(r)))});
})();
