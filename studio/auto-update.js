// Aggiornamento automatico: confronta la versione caricata con quella pubblicata e ricarica da sola.
(()=>{const mine=document.documentElement.dataset.koreBuild||'';if(!mine||mine.startsWith('__'))return;
 const check=async()=>{try{const r=await fetch('./build.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const j=await r.json();
  if(j.sha&&j.sha!==mine){const k='koreAutoReload',last=+sessionStorage.getItem(k)||0;if(Date.now()-last<60000)return;sessionStorage.setItem(k,String(Date.now()));
   const u=new URL(location.href);u.searchParams.set('r',j.sha);location.replace(u.toString())}}catch{}};
 check();document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});setInterval(check,120000)})();
