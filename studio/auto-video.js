// KORE Auto: dialogo "Crea video automatico" (richiesta scritta + canzone + foto/video)
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const STYLES=[['','Auto'],['sport','Sport'],['dj','DJ / Party'],['street','Street'],['cinema','Cinema'],['social','Social']];
 const PACES=[['','Auto'],['fast','Veloce'],['medium','Medio'],['slow','Lento']];
 let timer=null;
 function chips(name,list){const w=document.createElement('div');w.className='ka-chips';w.dataset.name=name;list.forEach(([v,l],i)=>{const b=document.createElement('button');b.type='button';b.textContent=l;b.dataset.v=v;if(!i)b.classList.add('on');b.onclick=()=>{w.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));read()};w.append(b)});return w}
 const val=n=>document.querySelector('#koreAutoDialog .ka-chips[data-name="'+n+'"] .on')?.dataset.v||'';
 function read(){
  const d=$('koreAutoDialog');if(!d)return;const api=window.koreApi;if(!api?.autoParse)return;
  const p=api.autoParse(d.querySelector('textarea').value),style=val('style')||p.style,pace=val('pace')||p.pace;
  const names={sport:'Sport',dj:'DJ / Party',street:'Street',cinema:'Cinema',social:'Social'},pn={fast:'veloce',medium:'medio',slow:'lento'};
  const bits=[style?'stile '+names[style]:'stile Social (predefinito)',pace?'ritmo '+pn[pace]:'ritmo adatto allo stile'];
  const dur=Number(d.querySelector('.ka-dur').value)||p.seconds;if(dur)bits.push(dur+' s');if(p.title)bits.push('titolo «'+p.title+'»');
  d.querySelector('.ka-read').textContent='Ho capito: '+bits.join(' · ');
 }
 function refreshMedia(){
  const d=$('koreAutoDialog');if(!d||!window.koreApi?.autoMedia)return;const list=window.koreApi.autoMedia();
  const vis=list.filter(m=>m.kind!=='audio'),songs=list.filter(m=>m.kind==='audio');
  const info=d.querySelector('.ka-media');info.textContent=vis.length?'Foto e video nel progetto: '+vis.length+' ('+vis.filter(m=>m.kind==='image').length+' foto · '+vis.filter(m=>m.kind==='video').length+' video)':'Nessuna foto o video: nessun problema, creo io gli sfondi nello stile scelto (oppure aggiungi i tuoi qui sotto).';
  const sel=d.querySelector('.ka-song'),cur=sel.value,key=songs.map(s=>s.id).join('|');
  if(sel.dataset.key!==key){sel.dataset.key=key;sel.replaceChildren(new Option('Senza canzone',''),...songs.map(s=>new Option('♫ '+(s.name||'Canzone'),s.id)));if(!cur&&songs.length&&!sel.dataset.touched)sel.value=songs[0].id;else sel.value=cur}
  
 }
 function close(){clearInterval(timer);$('koreAutoDialog')?.remove()}
 function open(){
  if($('koreAutoDialog'))return;
  const wrap=document.createElement('div');wrap.id='koreAutoDialog';wrap.className='kore-caption-dialog ka-dialog';wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');wrap.setAttribute('aria-label','Crea video automatico');
  const panel=document.createElement('section');panel.className='kore-caption-panel ka-panel';
  const h=document.createElement('h3');h.textContent='✨ Crea video automatico';
  const p=document.createElement('p');p.textContent='Scrivi cosa vuoi. KORE monta le tue foto e i tuoi video, taglia sul ritmo della canzone e sceglie transizioni, effetti e movimenti.';
  const ta=document.createElement('textarea');ta.rows=3;ta.maxLength=300;ta.placeholder='Es. video sport veloce di 20 secondi, titolo "Estate 2026"';ta.oninput=read;
  const rd=document.createElement('div');rd.className='ka-read';
  const ll=document.createElement('label');ll.textContent='Testo o parole (una frase per riga, facoltativo)';const lyr=document.createElement('textarea');lyr.rows=3;lyr.className='ka-lyrics';lyr.placeholder='Es. le parole della canzone: compaiono a tempo sulle scene';
  const l1=document.createElement('label');l1.textContent='Stile';const l2=document.createElement('label');l2.textContent='Ritmo';
  const dl=document.createElement('label');dl.textContent='Durata (secondi)';const dur=document.createElement('input');dur.type='number';dur.className='ka-dur';dur.min=3;dur.max=180;dur.placeholder='Auto';dur.oninput=read;
  const ml=document.createElement('label');ml.textContent='Canzone';const song=document.createElement('select');song.className='ka-song';song.onchange=()=>{song.dataset.touched='1'};
  const mi=document.createElement('div');mi.className='ka-media';
  const rl=document.createElement('label');rl.className='ka-rep';const rc=document.createElement('input');rc.type='checkbox';rc.checked=true;rc.className='ka-replace';rl.append(rc,document.createTextNode(' Sostituisci la timeline attuale (puoi sempre annullare)'));
  const add=document.createElement('button');add.type='button';add.className='ka-add';add.textContent='＋ Aggiungi foto, video o canzone';add.onclick=()=>$('import')?.click();
  const msg=document.createElement('div');msg.className='ka-msg';msg.setAttribute('aria-live','polite');
  const go=document.createElement('button');go.type='button';go.className='ka-go primary';go.textContent='✨ Crea il video';
  const no=document.createElement('button');no.type='button';no.textContent='Annulla';no.onclick=close;
  go.onclick=async()=>{
   go.disabled=true;no.disabled=true;msg.textContent='Sto creando il video…';
   try{
    const info=await window.koreApi.autoCreate({text:ta.value,style:val('style')||undefined,pace:val('pace')||undefined,seconds:Number(dur.value)||undefined,songId:song.value||undefined,lines:lyr.value.split('\n'),replace:rc.checked});
    close();window.dispatchEvent(new CustomEvent('kore-auto-done',{detail:info}));
    const note=document.createElement('div');note.className='ka-toast';note.textContent='✓ Video creato: '+info.scenes+' scene · '+info.seconds+' s'+(info.generated?' con sfondi creati da KORE':'')+(info.song?' sul ritmo della canzone':'')+' · premi Play. Non ti piace? Premi ↶ per annullare e riprova.';document.body.append(note);setTimeout(()=>note.remove(),7000);
   }catch(e){msg.textContent='⚠ '+(e?.message||'Errore')+'';go.disabled=false;no.disabled=false;refreshMedia()}
  };
  const row=document.createElement('div');row.className='ka-actions';row.append(go,no);
  panel.append(h,p,ta,rd,ll,lyr,l1,chips('style',STYLES),l2,chips('pace',PACES),dl,dur,ml,song,mi,rl,add,msg,row);wrap.append(panel);document.body.append(wrap);
  ta.focus();refreshMedia();read();timer=setInterval(refreshMedia,900);
 }
 function mount(){
  if($('koreAutoBtn'))return;
  const mk=(cls,html)=>{const b=document.createElement('button');b.id='koreAutoBtn';b.type='button';b.className=cls;b.innerHTML=html;b.onclick=open;return b};
  const add=$('add');if(add)add.after(mk('ka-btn','✨ Crea video'));
  const act=document.querySelector('.mobile-start-actions');
  if(act&&!$('koreAutoStart')){const b=document.createElement('button');b.id='koreAutoStart';b.type='button';b.innerHTML='<span class="mobile-action-icon">✨</span><span><strong>Crea video automatico</strong><small>Scrivi cosa vuoi · sul ritmo della canzone</small></span>';b.onclick=open;act.append(b)}
  const mm=$('mobileModels');if(mm&&!$('koreAutoMobile')){const b=document.createElement('button');b.id='koreAutoMobile';b.type='button';b.innerHTML='<span>✨</span>Auto';b.onclick=open;mm.after(b)}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
 window.koreOpenAuto=open;
})();
