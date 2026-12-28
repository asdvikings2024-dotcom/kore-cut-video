// Scheda di caricamento ben visibile: file, dimensione, fase, secondi trascorsi. Resta finché il file è pronto e salvato.
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const css=`#kImp{position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 96px);z-index:99990;max-width:520px;margin:0 auto;background:linear-gradient(135deg,#241046f2,#3b1245f2);color:#fff;border:1px solid #ec489988;border-radius:18px;padding:12px 14px;box-shadow:0 10px 36px #000a;font-family:inherit}
#kImp .t{display:flex;align-items:center;gap:8px;font-weight:700;font-size:15px}#kImp .sp{width:16px;height:16px;border-radius:50%;border:3px solid #ffffff44;border-top-color:#ff7bc8;animation:kimpspin .8s linear infinite}
#kImp .f{font-size:12px;color:#e9d5ff;margin:4px 0 8px;word-break:break-all}
#kImp .bar{height:8px;border-radius:6px;background:#ffffff22;overflow:hidden;position:relative}#kImp .bar i{position:absolute;inset:0;width:40%;background:linear-gradient(90deg,#8b5cf6,#ec4899);border-radius:6px;animation:kimpbar 1.3s ease-in-out infinite}
#kImp .bar.done i{animation:none;width:100%}
#kImp .s{display:flex;justify-content:space-between;font-size:12px;color:#f3e8ff;margin-top:7px;gap:8px}
#kImp .h{font-size:11.5px;color:#fbcfe8;margin-top:6px}
@keyframes kimpspin{to{transform:rotate(360deg)}}@keyframes kimpbar{0%{left:-40%}100%{left:100%}}`;
let box=null,timer=null,t0=0,state=null;
const mb=b=>b>=1048576?(b/1048576).toFixed(b>=1.07e8?0:1)+' MB':Math.max(1,Math.round(b/1024))+' KB';
function ensure(){if(box)return;if(!document.getElementById('kImpCss')){const s=el('style');s.id='kImpCss';s.textContent=css;document.head.append(s)}
 box=el('div');box.id='kImp';box.setAttribute('role','status');box.setAttribute('aria-live','polite');
 box.innerHTML='<div class="t"><span class="sp"></span><span class="tt"></span></div><div class="f"></div><div class="bar"><i></i></div><div class="s"><span class="st"></span><span class="el"></span></div><div class="h"></div>';document.body.append(box)}
function paint(){if(!box||!state)return;const sec=Math.round((performance.now()-t0)/1000);
 box.querySelector('.tt').textContent=state.title;box.querySelector('.f').textContent=state.file;box.querySelector('.st').textContent=state.stage;box.querySelector('.el').textContent=sec+' s';
 const big=state.size>150*1048576;box.querySelector('.h').textContent=state.done?'':(sec>6||big)?(big?'File grande: ci vuole un po’. Non uscire dall’app e non spegnere lo schermo.':'Sto ancora lavorando, non uscire dall’app.'):''}
function begin(files){t0=performance.now();ensure();state={title:'Caricamento in corso…',file:'',stage:'Lettura del file',size:0,done:false};box.querySelector('.bar').classList.remove('done');clearInterval(timer);timer=setInterval(paint,500);paint()}
window.koreImportUI={
 start(files){begin(files)},
 file(i,n,f){if(!box)begin([f]);state.title=n>1?'Caricamento '+(i+1)+' di '+n:'Caricamento in corso…';state.file=f.name+' · '+mb(f.size);state.size=f.size;state.stage='Lettura del file…';paint()},
 stage(t){if(state){state.stage=t;paint()}},
 watchSave(m){if(!state)return;state.stage='Salvataggio sul telefono (puoi già montare)…';paint();const iv=setInterval(()=>{if(!m||m.saveState==='saved'||m.saveState==='session'||!document.body.contains(box||document.body)){clearInterval(iv);window.koreImportUI.end(m?.saveState==='session'?'Pronto (solo questa sessione)':'✓ Pronto e salvato')}},500);setTimeout(()=>clearInterval(iv),600000)},
 end(msg){if(!state)return;state.title=msg||'✓ Pronto';state.stage=state.title;state.done=true;box?.querySelector('.bar').classList.add('done');box?.querySelector('.sp')?.remove();paint();clearInterval(timer);const b=box;setTimeout(()=>{if(b===box&&state?.done){b.remove();box=null;state=null}},1800)},
 fail(msg){if(!state){begin([]);}state.title='⚠ '+msg;state.stage='';state.done=true;box?.querySelector('.sp')?.remove();paint();clearInterval(timer);const b=box;setTimeout(()=>{if(b===box){b.remove();box=null;state=null}},6000)}
};
