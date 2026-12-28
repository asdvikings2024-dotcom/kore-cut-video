// Timeline desktop/iPad: corsie con icona, colori per tipo e pastiglie di transizione tra le clip.
const wide=matchMedia('(min-width: 760px)');
let timer=0,obs=null;
const LANE=[[/sottotitol/i,'caps','CC'],[/audio|♫|musica/i,'audio','♪'],[/effett|✦/i,'fx','✦'],[/testo|titol/i,'text','T'],[/overlay|sopra/i,'over','🖼'],[/video/i,'main','🎬']];
function lane(name){for(const [re,k,i] of LANE)if(re.test(name))return [k,i];return ['main','🎬']}
function decorate(){
 if(!wide.matches)return;const tracks=document.getElementById('tracks');if(!tracks||!window.koreCap)return;
 obs?.disconnect();
 let rows=[];try{rows=window.koreCap.rows()}catch{}
 const byTrack=new Map(rows.map(r=>[r.id,r]));
 tracks.querySelectorAll('.track').forEach(t=>{
  const label=t.querySelector('.tracklabel'),body=t.querySelector('.trackbody');if(!label||!body)return;
  const raw=label.dataset.raw||label.textContent;label.dataset.raw=raw;
  const [k,icon]=lane(raw);t.dataset.lane=k;
  if(!label.querySelector('.dl-chip'))label.innerHTML='<i class="dl-chip dl-'+k+'">'+icon+'</i><span class="dl-name">'+raw.replace(/^[✦♫]\s*/,'').replace(/[<>&]/g,'')+'</span>';
  body.querySelectorAll('.dl-tx').forEach(n=>n.remove());
  if(k!=='main')return;
  const row=byTrack.get(body.dataset.track);if(!row)return;
  const cs=row.clips.filter(c=>c.kind==='video'||c.kind==='image').sort((a,b)=>a.start-b.start);
  for(let i=1;i<cs.length;i++){
   const a=cs[i-1],n=cs[i],end=a.start+a.dur;if(n.start-end>.25)continue;
   const el=body.querySelector('.clip[data-id="'+CSS.escape(n.id)+'"]');if(!el)continue;
   const x=el.offsetLeft;
   const b=document.createElement('button');b.type='button';b.className='dl-tx'+(n.tp&&n.tp!=='none'?' on':'');b.textContent='⇄';b.style.left=x+'px';
   b.title=n.tp&&n.tp!=='none'?'Cambia transizione':'Aggiungi transizione';
   b.onclick=e=>{e.stopPropagation();window.koreCap.select(n.id);setTimeout(()=>{const tab=[...document.querySelectorAll('button')].find(q=>q.offsetWidth&&/^\s*(⇄\s*)?Transizion/i.test(q.textContent)&&!q.classList.contains('asset-card'));tab?.click()},80)};
   body.append(b);
  }
 });
 obs?.observe(tracks,{childList:true});
}
const kick=()=>{clearTimeout(timer);timer=setTimeout(decorate,160)};
function init(){const t=document.getElementById('tracks');if(!t||!window.koreCap)return setTimeout(init,500);obs=new MutationObserver(kick);obs.observe(t,{childList:true});decorate()}
wide.addEventListener('change',kick);init();
