// Miniature (filmstrip) dentro le clip della timeline, come nei montatori moderni.
const cache=new Map(),queue=[];let busy=false,timer=0;
const H=64;
const desktop=matchMedia('(min-width: 760px)');
function awaitFrame(video,event,action){
 return new Promise(resolve=>{
  const finish=ok=>{
   clearTimeout(timer);
   video.removeEventListener(event,onReady);
   video.removeEventListener('error',onError);
   resolve(ok);
  };
  const onReady=()=>finish(true),onError=()=>finish(false);
  const timer=setTimeout(onError,4000);
  video.addEventListener(event,onReady,{once:true});
  video.addEventListener('error',onError,{once:true});
  try{action()}catch{onError()}
 });
}
async function makeVideo(info,n,element){
 const video=document.createElement('video');
 video.muted=true;video.playsInline=true;video.preload='auto';
 const canvas=document.createElement('canvas');
 try{
  if(!await awaitFrame(video,'loadeddata',()=>{video.src=info.url}))return null;
  const width=Math.max(24,Math.min(192,Math.round(H*video.videoWidth/video.videoHeight)));
  canvas.width=width*n;canvas.height=H;
  const ctx=canvas.getContext('2d');
  for(let i=0;i<n;i++){
   if(!desktop.matches||!element.isConnected)return null;
   const at=Math.max(0,Math.min(video.duration-.025,info.in+(info.out-info.in)*(i+.5)/n));
   if(Math.abs(video.currentTime-at)>.001&&!await awaitFrame(video,'seeked',()=>{video.currentTime=at}))return null;
   ctx.drawImage(video,i*width,0,width,H);
  }
  return canvas.toDataURL('image/jpeg',.6);
 }finally{
  video.removeAttribute('src');video.load();canvas.width=canvas.height=1;
 }
}
async function work(){
 if(busy)return;busy=true;
 while(queue.length){
  const {el,id,key,n}=queue.shift();if(!desktop.matches||!el.isConnected)continue;
  const info=window.koreThumbs?.info(id);if(!info)continue;
  let url=cache.get(key);
  if(!url){try{url=await makeVideo(info,n,el)}catch{url=null}if(url){cache.set(key,url);if(cache.size>48)cache.delete(cache.keys().next().value)}}
  const live=document.querySelector('#tracks .clip[data-id="'+CSS.escape(id)+'"]');
  if(url&&live?.dataset.thk===key)paint(live,url,'auto 100%');
  else if(el.dataset.thk===key)delete el.dataset.thk;
 }
 busy=false;
}
function paint(el,url,size){el.style.backgroundImage='url('+url+')';el.style.backgroundSize=size;el.style.backgroundRepeat='repeat-x';el.classList.add('kt-th')}
function scan(){
 if(!desktop.matches)return;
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
desktop.addEventListener('change',kick);
init();
