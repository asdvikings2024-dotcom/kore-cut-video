// Coriandoli pastello quando l'esportazione è pronta
let last=0;
function burst(){
 const now=Date.now();if(now-last<4000)return;last=now;
 const c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:9999;pointer-events:none';c.width=innerWidth;c.height=innerHeight;document.body.append(c);
 const g=c.getContext('2d'),cols=['#ff7ab8','#b995ff','#7cc8ff','#5fe0c8','#ffc27a','#f58ad9','#8fe9a6'];
 const P=Array.from({length:150},()=>({x:innerWidth/2+(Math.random()-.5)*160,y:innerHeight*.62,vx:(Math.random()-.5)*16,vy:-8-Math.random()*13,s:5+Math.random()*7,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[Math.random()*cols.length|0]}));
 const t0=performance.now();
 (function f(t){const k=(t-t0)/1700;g.clearRect(0,0,c.width,c.height);for(const p of P){p.vy+=.34;p.x+=p.vx;p.y+=p.vy;p.vx*=.992;p.r+=p.vr;g.save();g.globalAlpha=Math.max(0,1-k);g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.fillRect(-p.s/2,-p.s/3,p.s,p.s*.6);g.restore()}
  if(k<1)requestAnimationFrame(f);else c.remove()})(t0);
}
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType===1&&(n.matches?.('.big-save')||n.querySelector?.('.big-save')))burst()}}).observe(document.body,{childList:true,subtree:true});
