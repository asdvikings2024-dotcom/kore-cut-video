// Diagnostica: se un errore blocca qualcosa (es. i sottotitoli), lo mostra a schermo con il testo da mandare.
(()=>{const seen=new Set();let pill;
 function show(msg){if(seen.has(msg))return;seen.add(msg);if(seen.size>8)return;
  try{const l=JSON.parse(localStorage.getItem('koreErrors')||'[]');l.push({t:Date.now(),m:msg});localStorage.setItem('koreErrors',JSON.stringify(l.slice(-8)))}catch{}
  if(!document.body)return;pill?.remove();pill=document.createElement('button');pill.type='button';pill.id='kDiag';
  pill.textContent='⚠ Errore: '+msg.slice(0,/^SOTTOTITOLI/.test(msg)?460:140)+'  (tocca per chiudere)';pill.onclick=()=>pill.remove();document.body.append(pill);setTimeout(()=>pill?.remove(),20000)}
 addEventListener('error',e=>{if(/ResizeObserver|Script error\.?$/.test(e.message||''))return;show((e.message||'errore')+(e.filename?' @'+e.filename.split('/').pop()+':'+e.lineno:''))});
 addEventListener('unhandledrejection',e=>{const r=e.reason;show('Promise: '+(r&&r.message||String(r)))});

 // Sottotitoli che esistono ma non vengono disegnati durante la riproduzione: mostra i dati per capire perché.
 let last=-1,still=0;setInterval(()=>{try{if(!document.body.classList.contains('kc-playing')){still=0;last=window.__kcd||0;return}
  const n=window.__kcd||0;if(n!==last){still=0;last=n;return}
  const d=window.koreCapDiag&&window.koreCapDiag();if(!d||!d.caps||!d.caps.some(c=>!c.cues)){still=0;return}
  if(++still>=3){still=-999;show('SOTTOTITOLI NON DISEGNATI '+JSON.stringify(d).slice(0,420))}}catch{}},1500);
})();
