// Miniature (filmstrip) dentro le clip della timeline, come nei montatori moderni.
const cache=new Map(),vids=new Map(),queue=[];let busy=false,timer=0;
const H=64;
function videoFor(url){let v=vids.get(url);if(v)return v;v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.crossOrigin='anonymous';v.src=url;vids.set(url,v);return v}
function seek(v,t){return new Promise(res=>{let done=false;const fin=ok=>{if(done)return;done=true;v.removeEventListener('seeked',on);res(ok)};const on=()=>fin(true);v.addEventListener('seeked',on);setTimeout(()=>fin(false),4000);try{v.currentTime=t}catch{fin(false)}})}
async function ready(v){if(v.readyState>=2)return true;return new Promise(res=>{const ok=()=>{v.removeEventListener('loadeddata',ok);res(true)};v.addEventListener('loadeddata',ok);setTimeout(()=>res(v.readyState>=2),6000)})}
async function makeVideo(info,n){
 const v=videoFor(info.url);if(!await ready(v))return null;
 const ar=(v.videoWidth||16)/(v.videoHeight||9),tw=Math.max(24,Math.round(H*ar)),c=document.createElement('canvas');c.width=tw*n;c.height=H;const g=c.getContext('2d');
 const span=Math.max(.1,info.out-info.in);
 for(let i=0;i<n;i++){const t=Math.min(Math.max(0,info.in+span*(i+.5)/n),(v.duration||info.out)-.05);if(!await seek(v,t))return null;try{g.drawImage(v,i*tw,0,tw,H)}catch{return null}}
 return c.toDataURL('image/jpeg',.6);
}
async function work(){
 if(busy)return;busy=true;
 while(queue.length){
  const {el,id,key,n}=queue.shift();if(!el.isConnected&&!document.contains(el))continue;
  const info=window.koreThumbs?.info(id);if(!info)continue;
  let url=cache.get(key);
  if(!url){try{url=await makeVideo(info,n)}catch{url=null}if(url)cache.set(key,url)}
  const live=document.querySelector('#tracks .clip[data-id="'+CSS.escape(id)+'"]');
  if(url&&live)paint(live,url,'auto 100%');
 }
 busy=false;
}
function paint(el,url,size){el.style.backgroundImage='url('+url+')';el.style.backgroundSize=size;el.style.backgroundRepeat='repeat-x';el.classList.add('kt-th')}
function scan(){
 document.querySelectorAll('#tracks .clip[data-kind="video"],#tracks .clip[data-kind="image"]').forEach(el=>{
  const id=el.dataset.id,info=window.koreThumbs?.info(id);if(!info)return;
  const w=el.getBoundingClientRect().width;if(w<30)return;
  if(info.kind==='image'){paint(el,info.url,'auto 100%');return}
  const n=Math.max(1,Math.min(12,Math.round(w/(H*.56)))),key=info.url+'|'+info.in.toFixed(2)+'|'+info.out.toFixed(2)+'|'+n;
  if(cache.has(key)){paint(el,cache.get(key),'auto 100%');return}
  if(el.dataset.thk===key)return;el.dataset.thk=key;queue.push({el,id,key,n});
 });
 work();
}
const kick=()=>{clearTimeout(timer);timer=setTimeout(scan,220)};
function init(){const t=document.getElementById('tracks');if(!t)return setTimeout(init,500);new MutationObserver(kick).observe(t,{childList:true,subtree:true});scan()}
init();
