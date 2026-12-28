// Scelte prima di esportare: qualità, durata, metodo. Parte solo dopo "Esporta ora".
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const css=`#kExp{position:fixed;inset:0;z-index:99998;display:flex;align-items:flex-end;justify-content:center;background:#000a}
#kExp .card{width:min(520px,100%);max-height:88dvh;overflow:auto;background:#1a1330;color:#fff;border-radius:22px 22px 0 0;padding:16px 16px calc(env(safe-area-inset-bottom) + 16px);box-shadow:0 -10px 40px #0008}
#kExp h2{margin:0 0 4px;font-size:19px}#kExp p{margin:0 0 12px;font-size:12px;color:#cdbdf5}
#kExp .grp{margin:12px 0 6px;font-size:12px;font-weight:700;letter-spacing:.04em;color:#e9d5ff;text-transform:uppercase}
#kExp .opts{display:flex;flex-wrap:wrap;gap:8px}
#kExp .opt{flex:1 1 140px;border:1.5px solid #ffffff2e;background:#ffffff0f;color:#fff;border-radius:14px;padding:11px 12px;font:600 14px inherit;text-align:left}
#kExp .opt small{display:block;font-weight:400;font-size:11px;color:#cdbdf5;margin-top:2px}
#kExp .opt[aria-pressed=true]{border-color:#ec4899;background:linear-gradient(135deg,#8b5cf655,#ec489955)}
#kExp .go{width:100%;margin-top:16px;border:0;border-radius:16px;padding:15px;font:700 17px inherit;color:#fff;background:linear-gradient(135deg,#8b5cf6,#ec4899)}
#kExp .no{width:100%;margin-top:8px;border:0;border-radius:14px;padding:12px;font:600 14px inherit;color:#e9d5ff;background:#ffffff14}`;
let confirmed=false;
function open(origin){
 if($('kExp'))return;
 if(!$('kExpCss')){const s=el('style');s.id='kExpCss';s.textContent=css;document.head.append(s)}
 const wrap=el('div');wrap.id='kExp';const card=el('div','card');wrap.append(card);
 card.append(el('h2',null,'Esporta il video'),el('p',null,'Scegli come esportarlo, poi premi “Esporta ora”. Tieni KORE aperto finché finisce.'));
 const state={res:$('resolution')?.value||'1080',cap:$('storyCap')?.value??'0',mode:'fluid'};
 const group=(title,items,key)=>{card.append(el('div','grp',title));const row=el('div','opts');
  for(const [v,label,sub] of items){const b=el('button','opt',label);b.type='button';if(sub)b.append(el('small',null,sub));
   b.setAttribute('aria-pressed',String(String(state[key])===String(v)));
   b.onclick=()=>{state[key]=v;[...row.children].forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true')};row.append(b)}
  card.append(row)};
 group('Qualità',[['1080','Full HD 1080p','Massima qualità'],['720','HD 720p','Più veloce, file più leggero']],'res');
 group('Durata',[['0','Video intero','Tutta la timeline'],['60','Storia · 60 s','Primi 60 secondi'],['180','Fino a 3 minuti','']],'cap');
 group('Metodo',[['fluid','Fluido (consigliato)','Fotogramma per fotogramma, 30 fps esatti'],['realtime','Compatibile','In tempo reale: provalo se manca l’audio']],'mode');
 const go=el('button','go','↥ Esporta ora');go.type='button';const no=el('button','no','Annulla');no.type='button';
 card.append(go,no);document.body.append(wrap);
 no.onclick=()=>wrap.remove();wrap.addEventListener('click',e=>{if(e.target===wrap)wrap.remove()});
 go.onclick=()=>{
  const r=$('resolution');if(r){r.value=state.res;r.dispatchEvent(new Event('change',{bubbles:true}))}
  const c=$('storyCap');if(c){c.value=state.cap;c.dispatchEvent(new Event('change',{bubbles:true}))}
  window.koreForceRealtime=state.mode==='realtime';
  wrap.remove();confirmed=true;setTimeout(()=>origin.click(),0);
 };
}
document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('#export,#mobileExportTop');if(!b)return;
 if(confirmed){confirmed=false;return}
 if(navigator.webdriver&&!window.koreExportSheetTest)return;
 e.preventDefault();e.stopImmediatePropagation();open($('export')||b);
},true);
