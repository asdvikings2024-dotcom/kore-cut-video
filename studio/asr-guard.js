// Se l'app si è chiusa durante la trascrizione AI, lo capisce al riavvio e passa alla modalità sicura.
(()=>{try{if(localStorage.getItem('koreAsrReset')!=='4'){localStorage.setItem('koreAsrReset','4');localStorage.removeItem('koreAsrSafe');localStorage.removeItem('koreAsrSmallBad')}const raw=localStorage.getItem('koreAsrCrumb');if(!raw)return;localStorage.removeItem('koreAsrCrumb');const c=JSON.parse(raw);if(!c||Date.now()-c.t>20*60*1000)return;
 localStorage.setItem('koreAsrSafe','1');if(c.m==='small')localStorage.setItem('koreAsrSmallBad','1');
 const show=()=>{if(!document.body)return setTimeout(show,300);const p=document.createElement('button');p.type='button';p.id='kDiag';
  p.textContent='ℹ️ Il telefono ha chiuso l’app durante la trascrizione («'+c.s+'»). Ho attivato la modalità sicura: ora uso un modello più leggero. Riprova i sottotitoli. (tocca per chiudere)';p.onclick=()=>p.remove();document.body.append(p);setTimeout(()=>p.remove(),25000)};
 setTimeout(show,3500)}catch{}})();
