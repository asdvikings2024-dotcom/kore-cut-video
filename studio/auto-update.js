// Aggiornamento versione: ricarica da sola SOLO nei primi secondi dopo l'apertura (Home vuota).
// Dopo, non tocca mai il lavoro in corso: mostra solo un invito "Aggiorna".
(()=>{const mine=document.documentElement.dataset.koreBuild||'';if(!mine||mine.startsWith('__'))return;let pill;
 const offer=sha=>{if(pill||!document.body)return;pill=document.createElement('button');pill.type='button';pill.id='kUpdate';pill.textContent='✨ Nuova versione pronta · tocca per aggiornare (salva prima il lavoro)';
  pill.onclick=()=>{const u=new URL(location.href);u.searchParams.set('r',sha);location.replace(u.toString())};document.body.append(pill)};
 const check=async()=>{try{const r=await fetch('./build.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const j=await r.json();
  if(!j.sha||j.sha===mine)return;
  if(performance.now()<6000){const k='koreAutoReload',last=+sessionStorage.getItem(k)||0;if(Date.now()-last<60000)return;sessionStorage.setItem(k,String(Date.now()));const u=new URL(location.href);u.searchParams.set('r',j.sha);location.replace(u.toString());return}
  offer(j.sha)}catch{}};
 check();document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});setInterval(check,180000)})();
