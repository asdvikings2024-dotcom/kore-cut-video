// Effetti speciali stile CapCut / street: graffiti, doodle, camcorder, scintille, cuori, coriandoli, ecc.
// Tutto procedurale su canvas (nessun file esterno): disegna in coordinate centrate (x=-w/2, y=-h/2).
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const hash=n=>{const k=Math.sin(n*127.1+311.7)*43758.5453;return k-Math.floor(k)};
const PAL=['#ff2d92','#39f5ff','#ffe14e','#7cff5d','#a56eff','#ff8a3d'];

// [valore, etichetta] per il menu effetti (i valori "fx…" compaiono anche nel pannello Effetti WOW del telefono)
export const SPECIAL_FX=[
 ['fxSpRgbSplit','🔴 RGB Split'],['fxSpZoomBlur','💨 Zoom blur'],['fxSpGlitch','📺 Glitch digitale'],['fxSpWave','🌊 Onda liquida'],['fxSpPixel','🟦 Pixel'],['fxSpTiles','🔳 Griglia 3×3'],['fxSpLens','🔍 Lente'],['fxSpPolaroid','📷 Polaroid'],['fxSpBlurBg','🌫 Sfondo sfocato'],['fxSpFlipBeat','🔁 Flip a ritmo'],['fxSpVhsRip','📼 VHS strappato'],['fxSpVortex','🌀 Vortice'],
 ['fxSpGraffiti','🎨 Graffiti spray'],['fxSpPaintDrip','🖌 Vernice che cola'],['fxSpDoodle','✏️ Doodle neon'],
 ['fxSpCamcorder','📹 Camcorder REC'],['fxSpSparkle','✨ Scintille'],['fxSpHearts','💖 Cuori'],
 ['fxSpConfetti','🎉 Coriandoli'],['fxSpSnow','❄️ Neve'],['fxSpRain','🌧 Pioggia'],
 ['fxSpBeatFlash','⚡ Flash a ritmo'],['fxSpComic','💥 Fumetto POW'],['fxSpEQ','🎧 Equalizzatore'],
 ['fxSpHUD','🎯 Mirino HUD'],['fxSpFilmBurn','🔥 Pellicola bruciata'],['fxSpLights','🪩 Luci da club'],
 ['fxSpNeonBloom','💜 Neon bloom'],['fxSpLightLeak','🌅 Luce che trapela'],['fxSpAuroraGlow','🌌 Aurora viola-rosa'],['fxSpGrain90','🎞 Pellicola 90s'],['fxSpFlare','☀️ Lens flare'],['fxSpStrobe','🚨 Strobo club'],
 ['fxSpCinema','🎬 Cinema'],['fxSpDream','☁️ Sogno soft'],['fxSpBokeh','🫧 Bokeh pastello'],['fxSpPrism','🌈 Prisma'],['fxSpTube','📺 TV a tubo'],['fxSpDuotone','💜 Duotone viola-rosa'],['fxSpSunset','🌇 Tramonto'],['fxSpLaser','🔦 Laser neon'],
 ['fxSpNeonFrame','🟣 Cornice neon'],['fxSpScanBar','📡 Scanner'],['fxSpStreaks','💫 Scie neon'],['fxSpFilmFrame','🎞 Bordo pellicola'],['fxSpRings','🔵 Onde concentriche'],['fxSpDisco','🕺 Faro disco'],['fxSpShimmer','✨ Riflesso lucido'],['fxSpWarm','🧡 Tono caldo vintage'],['fxSpIcy','🧊 Tono ghiaccio'],['fxSpNoir','🖤 Noir contrasto'],['fxSpHalftone','🔴 Pop art puntini'],['fxSpHeartbeat','❤️ Battito'],['fxSpGoldDust','🌟 Polvere d’oro'],['fxSpCornerGlow','🔆 Angoli luminosi'],
 ['fxSpY2K','💫 Stelle Y2K'],['fxSpMirror','🪞 Specchio'],['fxSpKaleido','🔮 Caleidoscopio'],['fxSpEcho','👻 Eco fantasma']
];
export const SPECIAL_MOTION=[
 ['motionSpBeat','Zoom a ritmo'],['motionSpJelly','Gelatina'],['motionSpSwing','Pendolo'],['motionSpShakeBeat','Scossa a ritmo'],['motionSpDrop','Drop con zoom']
];
export const SPECIAL_IDS=new Set([...SPECIAL_FX,...SPECIAL_MOTION].map(x=>x[0]));
// effetti che hanno bisogno dell'immagine sorgente (disegnati con drawClipFx)
export const SPECIAL_SOURCE=new Set(['fxSpMirror','fxSpKaleido','fxSpEcho','fxSpRgbSplit','fxSpZoomBlur','fxSpGlitch','fxSpWave','fxSpPixel','fxSpTiles','fxSpLens','fxSpPolaroid','fxSpBlurBg','fxSpFlipBeat','fxSpVhsRip','fxSpVortex']);

const star4=(ctx,x,y,r,k=.22)=>{ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,rr=i%2?r*k:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath()};
const heart=(ctx,x,y,r)=>{ctx.beginPath();ctx.moveTo(x,y+r*.9);ctx.bezierCurveTo(x-r*1.6,y-r*.1,x-r*.7,y-r*1.1,x,y-r*.35);ctx.bezierCurveTo(x+r*.7,y-r*1.1,x+r*1.6,y-r*.1,x,y+r*.9);ctx.closePath()};
function spray(ctx,cx,cy,r,col,n,seed){ctx.fillStyle=col;for(let i=0;i<n;i++){const a=hash(seed+i*3)*TAU,d=Math.pow(hash(seed+i*3+1),.6)*r,rr=Math.max(.8,r*.035*hash(seed+i*3+2));ctx.globalAlpha=.25+.6*(1-d/r);ctx.beginPath();ctx.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d,rr,0,TAU);ctx.fill()}ctx.globalAlpha=1}
function drip(ctx,x,y,len,wd,col){ctx.fillStyle=col;ctx.beginPath();ctx.roundRect?ctx.roundRect(x-wd/2,y,wd,Math.max(0,len),wd/2):ctx.rect(x-wd/2,y,wd,Math.max(0,len));ctx.fill();ctx.beginPath();ctx.arc(x,y+len,wd*.78,0,TAU);ctx.fill()}
function polyDraw(ctx,pts,p){const n=pts.length-1,f=clamp(p,0,1)*n,k=Math.floor(f);ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<=Math.min(k,n);i++)ctx.lineTo(pts[i][0],pts[i][1]);if(k<n){const a=pts[k],b=pts[k+1],r=f-k;ctx.lineTo(a[0]+(b[0]-a[0])*r,a[1]+(b[1]-a[1])*r)}ctx.stroke()}
const circlePts=(cx,cy,r,n=40,a0=0)=>Array.from({length:n+1},(_,i)=>[cx+Math.cos(a0+i/n*TAU)*r,cy+Math.sin(a0+i/n*TAU)*r]);
const starPts=(cx,cy,r)=>[0,2,4,1,3,0].map(i=>[cx+Math.cos(i/5*TAU-Math.PI/2)*r,cy+Math.sin(i/5*TAU-Math.PI/2)*r]);
const heartPts=(cx,cy,r)=>Array.from({length:41},(_,i)=>{const t=i/40*TAU;return[cx+r*16*Math.pow(Math.sin(t),3)/16,cy-r*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/16]});
const squigglePts=(x0,y0,len,amp)=>Array.from({length:31},(_,i)=>[x0+len*i/30,y0+Math.sin(i/30*TAU*3)*amp]);
const spiralPts=(cx,cy,r)=>Array.from({length:61},(_,i)=>{const t=i/60,a=t*TAU*2.6;return[cx+Math.cos(a)*r*t,cy+Math.sin(a)*r*t]});
const arrowPts=(x0,y0,x1,y1)=>{const a=Math.atan2(y1-y0,x1-x0),h=Math.hypot(x1-x0,y1-y0)*.22;return[[x0,y0],[x1,y1],[x1-Math.cos(a-.5)*h,y1-Math.sin(a-.5)*h],[x1,y1],[x1-Math.cos(a+.5)*h,y1-Math.sin(a+.5)*h]]};

// Disegna l'overlay speciale. Ritorna true se l'effetto è gestito qui.
export function drawSpecial(ctx,v,s,w,h){
 if(!SPECIAL_IDS.has(v)||v.startsWith('motion')||SPECIAL_SOURCE.has(v))return false;
 const x=-w/2,y=-h/2,u=Math.min(w,h);
 ctx.save();ctx.filter='none';ctx.globalCompositeOperation='source-over';ctx.lineCap='round';ctx.lineJoin='round';
 if(v==='fxSpGraffiti'){
  // spruzzi di colore + tag "KORE" che si scrive e cola
  const cyc=s%7,reveal=clamp(cyc/1.3,0,1),fade=clamp((7-cyc)/.5,0,1);ctx.globalAlpha=fade;
  spray(ctx,x+w*.14,y+h*.16,u*.28,'#ff2d92',90,1);spray(ctx,x+w*.88,y+h*.82,u*.3,'#39f5ff',100,2);spray(ctx,x+w*.82,y+h*.12,u*.18,'#ffe14e',60,3);
  ctx.save();ctx.translate(x+w*.5,y+h*.72);ctx.rotate(-.09);
  const fs=u*.3;ctx.font='900 '+fs+'px Anton,Impact,Arial Black,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const tw=ctx.measureText('KORE').width;ctx.beginPath();ctx.rect(-tw/2-fs*.1,-fs,tw*reveal+fs*.2,fs*2);ctx.clip();
  ctx.lineWidth=fs*.14;ctx.strokeStyle='#08070c';ctx.strokeText('KORE',fs*.05,fs*.05);
  const g=ctx.createLinearGradient(-tw/2,0,tw/2,0);g.addColorStop(0,'#ff2d92');g.addColorStop(.5,'#ffe14e');g.addColorStop(1,'#39f5ff');ctx.fillStyle=g;ctx.fillText('KORE',0,0);
  ctx.lineWidth=fs*.025;ctx.strokeStyle='#ffffffcc';ctx.strokeText('KORE',-fs*.02,-fs*.02);
  for(let i=0;i<7;i++){const dx=-tw/2+tw*(i+.5)/7+(hash(i+9)-.5)*fs*.1,len=fs*(.12+.5*hash(i+20))*clamp((cyc-1.1-i*.07)/1.6,0,1);if(len>1)drip(ctx,dx,fs*.34,len,fs*.045,i%2?'#ffe14e':'#ff2d92')}
  ctx.restore();
  // doodle a spray: corona e freccia
  ctx.strokeStyle='#ffffff';ctx.lineWidth=u*.012;ctx.globalAlpha=fade*.9;polyDraw(ctx,[[x+w*.34,y+h*.5],[x+w*.38,y+h*.44],[x+w*.43,y+h*.5],[x+w*.5,y+h*.42],[x+w*.57,y+h*.5],[x+w*.62,y+h*.44],[x+w*.66,y+h*.5]],clamp((cyc-.6)/1,0,1));
 }
 else if(v==='fxSpPaintDrip'){
  const cyc=s%8,grow=clamp(cyc/2.4,0,1),fade=clamp((8-cyc)/.6,0,1);ctx.globalAlpha=fade;
  for(let i=0;i<12;i++){const px=x+w*(i+.5)/12+(hash(i)-.5)*w*.03,col=PAL[i%PAL.length],len=h*(.08+.36*hash(i+5))*(1-Math.pow(1-clamp(grow*1.1-hash(i+40)*.25,0,1),3)),wd=u*(.02+.025*hash(i+11));drip(ctx,px,y,len,wd,col)}
  ctx.fillStyle=PAL[0];ctx.fillRect(x,y,w,h*.035*grow);
  spray(ctx,x+w*.05,y+h*.95,u*.25,'#ffe14e',70,7);spray(ctx,x+w*.95,y+h*.93,u*.22,'#a56eff',70,8);
 }
 else if(v==='fxSpDoodle'){
  const cyc=s%6,fade=clamp((6-cyc)/.5,0,1),col=['#ff2d92','#39f5ff','#ffe14e','#7cff5d'];ctx.globalAlpha=fade;ctx.shadowBlur=u*.03;
  const items=[[starPts(x+w*.16,y+h*.17,u*.07),0],[heartPts(x+w*.85,y+h*.2,u*.075),.4],[spiralPts(x+w*.14,y+h*.8,u*.08),.8],[squigglePts(x+w*.58,y+h*.88,w*.3,u*.02),1.2],[circlePts(x+w*.86,y+h*.62,u*.06),1.6],[arrowPts(x+w*.28,y+h*.32,x+w*.42,y+h*.2),2]];
  items.forEach(([pts,d],i)=>{ctx.strokeStyle=ctx.shadowColor=col[i%4];ctx.lineWidth=u*.011;polyDraw(ctx,pts,clamp((cyc-d*.4)/.9,0,1))});
 }
 else if(v==='fxSpCamcorder'){
  const m=u*.045,L=u*.07;ctx.strokeStyle='#ffffffdd';ctx.lineWidth=Math.max(2,u*.005);ctx.lineCap='square';
  for(const [cx,cy,dx,dy] of [[x+m,y+m,1,1],[x+w-m,y+m,-1,1],[x+m,y+h-m,1,-1],[x+w-m,y+h-m,-1,-1]]){ctx.beginPath();ctx.moveTo(cx+dx*L,cy);ctx.lineTo(cx,cy);ctx.lineTo(cx,cy+dy*L);ctx.stroke()}
  const fs=u*.042;ctx.font='700 '+fs+'px "Space Mono",ui-monospace,Menlo,monospace';ctx.textBaseline='top';ctx.fillStyle='#fff';ctx.shadowColor='#000';ctx.shadowBlur=3;
  if(Math.floor(s*1.2)%2===0){ctx.fillStyle='#ff2020';ctx.beginPath();ctx.arc(x+m*1.9,y+m*1.9+fs*.5,fs*.38,0,TAU);ctx.fill()}
  ctx.fillStyle='#fff';ctx.textAlign='left';ctx.fillText('REC',x+m*1.9+fs,y+m*1.9);
  const T=Math.floor(s),F=Math.floor((s%1)*25),pad=n=>String(n).padStart(2,'0');ctx.textAlign='right';ctx.fillText('00:'+pad(Math.floor(T/60))+':'+pad(T%60)+':'+pad(F),x+w-m*1.9,y+m*1.9);
  ctx.textAlign='left';ctx.fillText('▶ SP  AUTO',x+m*1.9,y+h-m*1.9-fs);
  const bx=x+w-m*1.9-fs*2.2,by=y+h-m*1.9-fs;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(bx,by,fs*2,fs*.9);ctx.fillRect(bx+fs*2,by+fs*.28,fs*.18,fs*.34);ctx.fillRect(bx+3,by+3,fs*1.35,fs*.9-6);
 }
 else if(v==='fxSpSparkle'){
  ctx.globalCompositeOperation='screen';
  for(let i=0;i<22;i++){const per=1.2+hash(i)*1.8,ph=(s/per+hash(i+50))%1,a=Math.pow(Math.sin(ph*Math.PI),3);if(a<.03)continue;const px=x+hash(i+3)*w,py=y+hash(i+9)*h,r=u*(.018+.04*hash(i+13))*(.6+.6*a);ctx.globalAlpha=a;ctx.fillStyle=i%3?'#fff4d6':'#ffd1f0';ctx.shadowColor='#fff';ctx.shadowBlur=r*1.2;ctx.save();ctx.translate(px,py);ctx.rotate(ph*.8);star4(ctx,0,0,r);ctx.fill();ctx.restore()}
 }
 else if(v==='fxSpHearts'){
  for(let i=0;i<16;i++){const per=4+hash(i)*3,ph=(s/per+hash(i+7))%1,px=x+w*(.06+.88*hash(i+3))+Math.sin(s*1.5+i)*u*.025,py=y+h*(1.08-1.2*ph),r=u*(.025+.04*hash(i+11));ctx.globalAlpha=Math.sin(ph*Math.PI)*.85;ctx.fillStyle=['#ff4d94','#ff9ccb','#ff2d6f','#ffd1e6'][i%4];ctx.shadowColor='#ff2d92';ctx.shadowBlur=r*.6;heart(ctx,px,py,r);ctx.fill()}
 }
 else if(v==='fxSpConfetti'){
  for(let i=0;i<46;i++){const per=2.4+hash(i)*2,ph=(s/per+hash(i+5))%1,px=x+w*hash(i+3)+Math.sin(s*2+i)*u*.03,py=y+h*(-.05+1.1*ph),a=s*(2+hash(i+8)*4)+i,sz=u*(.014+.014*hash(i+12));ctx.save();ctx.translate(px,py);ctx.rotate(a);ctx.scale(1,Math.cos(a*1.3));ctx.fillStyle=PAL[i%PAL.length];ctx.fillRect(-sz,-sz*.5,sz*2,sz);ctx.restore()}
 }
 else if(v==='fxSpSnow'){
  ctx.fillStyle='#ffffff';ctx.shadowColor='#cfe8ff';ctx.shadowBlur=u*.01;
  for(let i=0;i<70;i++){const per=3+hash(i)*4,ph=(s/per+hash(i+5))%1,px=x+w*hash(i+3)+Math.sin(s*.9+i)*u*.04,py=y+h*(-.03+1.06*ph),r=u*(.004+.009*hash(i+9));ctx.globalAlpha=.45+.5*hash(i+14);ctx.beginPath();ctx.arc(px,py,r,0,TAU);ctx.fill()}
 }
 else if(v==='fxSpRain'){
  ctx.fillStyle='#0a2a5a22';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#cfe6ffaa';ctx.lineWidth=Math.max(1,u*.0025);
  for(let i=0;i<90;i++){const per=.55+hash(i)*.5,ph=(s/per+hash(i+5))%1,px=x+w*hash(i+3)+ph*u*.05,py=y+h*(-.1+1.2*ph),l=u*(.03+.04*hash(i+9));ctx.globalAlpha=.25+.5*hash(i+14);ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-l*.18,py-l);ctx.stroke()}
 }

 else if(v==='fxSpNeonBloom'){
  const p=.5+.5*Math.sin(s*3.2),r=Math.hypot(w,h)*.62;
  const g=ctx.createRadialGradient(0,0,u*.28,0,0,r);g.addColorStop(0,'#0000');g.addColorStop(.7,'#a56eff33');g.addColorStop(1,'#ff2d92'+Math.round(90+80*p).toString(16).padStart(2,'0'));
  ctx.globalCompositeOperation='screen';ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  ctx.globalAlpha=.18+.14*p;ctx.strokeStyle='#ff7be0';ctx.lineWidth=u*.012;ctx.strokeRect(x+u*.01,y+u*.01,w-u*.02,h-u*.02);
 }
 else if(v==='fxSpLightLeak'){
  ctx.globalCompositeOperation='screen';
  for(let i=0;i<3;i++){const t=s*.35+i*2.1,cx=Math.sin(t)*w*.45,cy=Math.cos(t*.8+i)*h*.4,rr=u*(.55+.2*Math.sin(t*1.7));
   const g=ctx.createRadialGradient(cx,cy,0,cx,cy,rr);const col=['#ff8a3d','#ff2d92','#a56eff'][i];g.addColorStop(0,col+'aa');g.addColorStop(1,col+'00');ctx.fillStyle=g;ctx.globalAlpha=.55;ctx.fillRect(x,y,w,h)}
 }
 else if(v==='fxSpAuroraGlow'){
  ctx.globalCompositeOperation='soft-light';
  const g=ctx.createLinearGradient(x,y,x+w,y+h);const a=.5+.5*Math.sin(s*.8);
  g.addColorStop(0,'#a56eff');g.addColorStop(.5+.2*a,'#ff4fb0');g.addColorStop(1,'#7be0ff');ctx.globalAlpha=.55;ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  ctx.globalCompositeOperation='screen';const v2=ctx.createRadialGradient(0,-h*.2,0,0,-h*.2,u*.9);v2.addColorStop(0,'#c58bff55');v2.addColorStop(1,'#0000');ctx.globalAlpha=.6;ctx.fillStyle=v2;ctx.fillRect(x,y,w,h);
 }
 else if(v==='fxSpGrain90'){
  const slot=Math.floor(s*14);ctx.globalAlpha=.5;ctx.fillStyle='#fff';
  for(let i=0;i<260;i++){const px=x+w*hash(slot*131+i),py=y+h*hash(slot*77+i+3),q=u*(.002+.003*hash(i));ctx.globalAlpha=.1+.3*hash(i+slot);ctx.fillRect(px,py,q,q)}
  ctx.globalAlpha=.35;ctx.fillStyle='#ffe0b0';const sx=x+w*hash(slot+9);ctx.fillRect(sx,y,u*.0025,h);
  ctx.globalCompositeOperation='multiply';const vg=ctx.createRadialGradient(0,0,u*.3,0,0,Math.hypot(w,h)*.62);vg.addColorStop(0,'#fff');vg.addColorStop(1,'#3a2418');ctx.globalAlpha=.9;ctx.fillStyle=vg;ctx.fillRect(x,y,w,h);
 }
 else if(v==='fxSpFlare'){
  const t=(s*.25)%1,cx=x+w*(-.2+1.4*t),cy=y+h*(.18+.1*Math.sin(s*1.3));ctx.globalCompositeOperation='screen';
  const g=ctx.createRadialGradient(cx,cy,0,cx,cy,u*.55);g.addColorStop(0,'#ffffffee');g.addColorStop(.25,'#ffd6f5aa');g.addColorStop(1,'#ff2d9200');ctx.fillStyle=g;ctx.globalAlpha=.9;ctx.fillRect(x,y,w,h);
  for(let i=1;i<=4;i++){const fx=cx+(w/2-cx)*i*.35,fy=cy+(h/2+y-cy)*i*.35,rr=u*(.04+.03*i);ctx.globalAlpha=.35;ctx.fillStyle=['#a56eff','#ff2d92','#7be0ff','#ffe14e'][i-1];ctx.beginPath();ctx.arc(fx,fy,rr,0,TAU);ctx.fill()}
  ctx.globalAlpha=.5;ctx.fillStyle='#fff';ctx.fillRect(x,cy-u*.002,w,u*.004);
 }
 else if(v==='fxSpStrobe'){
  const p=(s*4)%1,a=p<.12?1-p/.12:0,k=Math.floor(s*4)%3;ctx.globalCompositeOperation='screen';
  ctx.globalAlpha=a*.7;ctx.fillStyle=['#ffffff','#ff2d92','#7be0ff'][k];ctx.fillRect(x,y,w,h);
  ctx.globalAlpha=.25;for(let i=0;i<5;i++){const bx=x+w*((i+.5)/5),bh=h*(.4+.5*Math.abs(Math.sin(s*3+i)));const g=ctx.createLinearGradient(bx,y,bx,y+bh);g.addColorStop(0,['#a56eff','#ff2d92','#7be0ff'][i%3]+'aa');g.addColorStop(1,'#0000');ctx.fillStyle=g;ctx.fillRect(bx-u*.04,y,u*.08,bh)}
 }

 else if(v==='fxSpCinema'){
  ctx.globalCompositeOperation='overlay';const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#1d6f8c');g.addColorStop(1,'#ff9a4d');ctx.globalAlpha=.42;ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.fillStyle='#000';const bar=h*.1;ctx.fillRect(x,y,w,bar);ctx.fillRect(x,y+h-bar,w,bar);
 }
 else if(v==='fxSpDream'){
  ctx.globalCompositeOperation='screen';const g=ctx.createRadialGradient(0,-h*.1,0,0,-h*.1,Math.hypot(w,h)*.6);g.addColorStop(0,'#ffe3f6aa');g.addColorStop(.6,'#ffc2ec44');g.addColorStop(1,'#a56eff33');ctx.globalAlpha=.55+.15*Math.sin(s*1.4);ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
 }
 else if(v==='fxSpBokeh'){
  ctx.globalCompositeOperation='screen';const cols=['#ff9ec7','#c58bff','#ffe3f6','#7be0ff'];
  for(let i=0;i<14;i++){const sp=.05+.08*hash(i),px=x+w*((hash(i+1)+s*sp*.3)%1),py=y+h*((hash(i+2)-s*sp)%1+1)%h,r=u*(.03+.06*hash(i+3));
   const g=ctx.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,cols[i%4]+'88');g.addColorStop(.8,cols[i%4]+'44');g.addColorStop(1,cols[i%4]+'00');ctx.globalAlpha=.55+.35*Math.sin(s*2+i);ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,r,0,TAU);ctx.fill()}
 }
 else if(v==='fxSpPrism'){
  ctx.globalCompositeOperation='screen';const cols=['#ff4d6d','#ffb84d','#fff04d','#4dff88','#4dc8ff','#a04dff'];const sh=(s*.15)%1;
  for(let i=0;i<6;i++){const g=ctx.createLinearGradient(x+w*(sh+i*.07-.3),y,x+w*(sh+i*.07-.1),y+h);g.addColorStop(0,cols[i]+'00');g.addColorStop(.5,cols[i]+'66');g.addColorStop(1,cols[i]+'00');ctx.globalAlpha=.5;ctx.fillStyle=g;ctx.fillRect(x,y,w,h)}
 }
 else if(v==='fxSpTube'){
  ctx.globalAlpha=.22;ctx.fillStyle='#000';for(let yy=y;yy<y+h;yy+=u*.012)ctx.fillRect(x,yy,w,u*.005);
  ctx.globalAlpha=1;const g=ctx.createRadialGradient(0,0,u*.4,0,0,Math.hypot(w,h)*.62);g.addColorStop(0,'#0000');g.addColorStop(1,'#000c');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  ctx.globalCompositeOperation='screen';ctx.globalAlpha=.12;const ty=y+((s*.2)%1)*h;ctx.fillStyle='#bfe';ctx.fillRect(x,ty,w,u*.05);
 }
 else if(v==='fxSpDuotone'){
  ctx.globalCompositeOperation='color';const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#7a3cff');g.addColorStop(1,'#ff4fb0');ctx.globalAlpha=.75;ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.5;ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
 }
 else if(v==='fxSpSunset'){
  ctx.globalCompositeOperation='overlay';const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#6a3cff');g.addColorStop(.5,'#ff4fb0');g.addColorStop(1,'#ffb347');ctx.globalAlpha=.6;ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  ctx.globalCompositeOperation='screen';ctx.globalAlpha=.35;const sun=ctx.createRadialGradient(0,h*.28,0,0,h*.28,u*.5);sun.addColorStop(0,'#ffe0a0');sun.addColorStop(1,'#ff8a3d00');ctx.fillStyle=sun;ctx.fillRect(x,y,w,h);
 }
 else if(v==='fxSpLaser'){
  ctx.globalCompositeOperation='screen';ctx.lineCap='round';
  for(let i=0;i<5;i++){const a=Math.sin(s*1.3+i*1.7)*.9,col=['#ff2d92','#7be0ff','#c58bff','#ffe14e','#4dff88'][i];ctx.strokeStyle=col;ctx.globalAlpha=.8;ctx.lineWidth=u*.006;ctx.shadowColor=col;ctx.shadowBlur=u*.03;ctx.beginPath();ctx.moveTo(x+w*(i+.5)/5,y+h);ctx.lineTo(x+w*(i+.5)/5+Math.tan(a)*h,y);ctx.stroke()}
  ctx.shadowBlur=0;
 }

 else if(v==='fxSpNeonFrame'){
  const p=.6+.4*Math.sin(s*4);ctx.globalCompositeOperation='screen';ctx.strokeStyle='#ff4fb0';ctx.shadowColor='#c58bff';ctx.shadowBlur=u*.04*p;ctx.lineWidth=u*.012;ctx.globalAlpha=.9;ctx.strokeRect(x+u*.03,y+u*.03,w-u*.06,h-u*.06);ctx.strokeStyle='#7be0ff';ctx.lineWidth=u*.004;ctx.strokeRect(x+u*.05,y+u*.05,w-u*.1,h-u*.1);ctx.shadowBlur=0;
 }
 else if(v==='fxSpScanBar'){
  const ty=y+((s*.35)%1)*h;ctx.globalCompositeOperation='screen';const g=ctx.createLinearGradient(0,ty-u*.12,0,ty+u*.02);g.addColorStop(0,'#7be0ff00');g.addColorStop(.9,'#7be0ff66');g.addColorStop(1,'#ffffffcc');ctx.fillStyle=g;ctx.fillRect(x,ty-u*.12,w,u*.14);
  ctx.globalAlpha=.12;ctx.fillStyle='#000';for(let yy=y;yy<y+h;yy+=u*.01)ctx.fillRect(x,yy,w,u*.003);
 }
 else if(v==='fxSpStreaks'){
  ctx.globalCompositeOperation='screen';ctx.lineCap='round';for(let i=0;i<7;i++){const t=(s*(.4+.3*hash(i))+hash(i+5))%1,len=u*(.25+.3*hash(i+9)),px=x-len+(w+len*2)*t,py=y+h*hash(i+1),col=['#ff4fb0','#c58bff','#7be0ff'][i%3];ctx.strokeStyle=col;ctx.shadowColor=col;ctx.shadowBlur=u*.02;ctx.globalAlpha=.8;ctx.lineWidth=u*.005;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-len,py+len*.35);ctx.stroke()}ctx.shadowBlur=0;
 }
 else if(v==='fxSpFilmFrame'){
  ctx.fillStyle='#0b0b0b';const bw=u*.07;ctx.fillRect(x,y,bw,h);ctx.fillRect(x+w-bw,y,bw,h);ctx.fillStyle='#f4efe2';for(let yy=y+((s*u*.15)%(u*.08))-u*.08;yy<y+h;yy+=u*.08){ctx.fillRect(x+bw*.3,yy,bw*.4,u*.045);ctx.fillRect(x+w-bw*.7,yy,bw*.4,u*.045)}
 }
 else if(v==='fxSpRings'){
  ctx.globalCompositeOperation='screen';for(let i=0;i<4;i++){const t=(s*.5+i/4)%1,r=t*Math.hypot(w,h)*.55;ctx.globalAlpha=(1-t)*.7;ctx.strokeStyle=['#ff4fb0','#c58bff','#7be0ff','#ffe3f6'][i];ctx.lineWidth=u*.01;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke()}
 }
 else if(v==='fxSpDisco'){
  ctx.globalCompositeOperation='screen';for(let i=0;i<3;i++){const a=Math.sin(s*1.1+i*2.1)*.7,col=['#ff4fb0','#7be0ff','#ffe14e'][i];const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,col+'aa');g.addColorStop(1,col+'00');ctx.globalAlpha=.55;ctx.fillStyle=g;ctx.beginPath();const bx=x+w*(i+.5)/3;ctx.moveTo(bx-u*.02,y);ctx.lineTo(bx+u*.02,y);ctx.lineTo(bx+Math.tan(a)*h+u*.2,y+h);ctx.lineTo(bx+Math.tan(a)*h-u*.2,y+h);ctx.closePath();ctx.fill()}
 }
 else if(v==='fxSpShimmer'){
  const t=((s*.4)%1.6)-.3;ctx.globalCompositeOperation='screen';const g=ctx.createLinearGradient(x+w*(t-.2),y,x+w*(t+.2),y+h*.6);g.addColorStop(0,'#fff0');g.addColorStop(.5,'#ffffffaa');g.addColorStop(1,'#fff0');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
 }
 else if(v==='fxSpWarm'){
  ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.55;ctx.fillStyle='#ff9a3d';ctx.fillRect(x,y,w,h);ctx.globalCompositeOperation='multiply';ctx.globalAlpha=.25;ctx.fillStyle='#ffd9a0';ctx.fillRect(x,y,w,h);
  ctx.globalCompositeOperation='source-over';const g=ctx.createRadialGradient(0,0,u*.35,0,0,Math.hypot(w,h)*.62);g.addColorStop(0,'#0000');g.addColorStop(1,'#2a120066');ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
 }
 else if(v==='fxSpIcy'){
  ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.6;ctx.fillStyle='#3db8ff';ctx.fillRect(x,y,w,h);ctx.globalCompositeOperation='screen';ctx.globalAlpha=.18;ctx.fillStyle='#bfe9ff';ctx.fillRect(x,y,w,h);
 }
 else if(v==='fxSpNoir'){
  ctx.globalCompositeOperation='saturation';ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(x,y,w,h);ctx.globalCompositeOperation='overlay';ctx.globalAlpha=.6;ctx.fillStyle='#777';ctx.fillRect(x,y,w,h);ctx.globalCompositeOperation='source-over';const g=ctx.createRadialGradient(0,0,u*.3,0,0,Math.hypot(w,h)*.6);g.addColorStop(0,'#0000');g.addColorStop(1,'#000d');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
 }
 else if(v==='fxSpHalftone'){
  ctx.globalCompositeOperation='multiply';ctx.fillStyle='#ff4fb0';ctx.globalAlpha=.35;const st=u*.035;for(let yy=y,r=0;yy<y+h;yy+=st,r++)for(let xx=x+(r%2)*st/2;xx<x+w;xx+=st){const rr=st*.32*(.6+.4*Math.sin((xx+yy)/u*8+s*2));ctx.beginPath();ctx.arc(xx,yy,rr,0,TAU);ctx.fill()}
 }
 else if(v==='fxSpHeartbeat'){
  const b=Math.pow(Math.max(0,Math.sin(s*7)),6);const g=ctx.createRadialGradient(0,0,u*.3,0,0,Math.hypot(w,h)*.6);g.addColorStop(0,'#0000');g.addColorStop(1,'#ff1f5a'+Math.round(60+150*b).toString(16).padStart(2,'0'));ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
 }
 else if(v==='fxSpGoldDust'){
  ctx.globalCompositeOperation='screen';for(let i=0;i<70;i++){const t=(s*(.04+.06*hash(i))+hash(i+3))%1,px=x+w*hash(i+1)+Math.sin(s+i)*u*.02,py=y+h*(1-t),r=u*(.002+.005*hash(i+7)),tw=.4+.6*Math.abs(Math.sin(s*3+i));ctx.globalAlpha=tw*Math.min(1,t*4)*Math.min(1,(1-t)*4);ctx.fillStyle=i%5?'#ffd76a':'#fff6d0';ctx.beginPath();ctx.arc(px,py,r,0,TAU);ctx.fill()}
 }
 else if(v==='fxSpCornerGlow'){
  ctx.globalCompositeOperation='screen';const cs=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]],cols=['#ff4fb0','#c58bff','#7be0ff','#ffe14e'];cs.forEach((c,i)=>{const g=ctx.createRadialGradient(c[0],c[1],0,c[0],c[1],u*.55);g.addColorStop(0,cols[i]+'aa');g.addColorStop(1,cols[i]+'00');ctx.globalAlpha=.55+.4*Math.sin(s*2+i*1.5);ctx.fillStyle=g;ctx.fillRect(x,y,w,h)});
 }
 else if(v==='fxSpBeatFlash'){
  const p=(s*2)%1,a=Math.exp(-p*9);ctx.globalAlpha=a*.55;ctx.fillStyle='#fff';ctx.fillRect(x,y,w,h);
  const g=ctx.createRadialGradient(0,0,u*.2,0,0,Math.hypot(w,h)*.6);g.addColorStop(0,'#0000');g.addColorStop(1,'#ff2d9266');ctx.globalAlpha=.3+.7*a;ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
 }
 else if(v==='fxSpComic'){
  ctx.globalCompositeOperation='multiply';
  const step=u*.034;for(let gy=0;gy<h/step;gy++)for(let gx=0;gx<w/step;gx++){const px=x+gx*step+(gy%2?step/2:0),py=y+gy*step,dd=Math.min(Math.hypot(px-x,py-y),Math.hypot(px-x-w,py-y-h))/(u*.7),r=step*.5*clamp(1-dd*1.5,0,1);if(r<.6)continue;ctx.fillStyle='#ff2d92';ctx.globalAlpha=.55;ctx.beginPath();ctx.arc(px,py,r,0,TAU);ctx.fill()}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  const cyc=s%4,p=clamp((cyc-.2)/.35,0,1);if(cyc>.2&&cyc<2.6){const sc=(.4+.6*(1-Math.pow(1-p,3)))*(1+.04*Math.sin(s*20));ctx.save();ctx.translate(x+w*.72,y+h*.22);ctx.rotate(-.18);ctx.scale(sc,sc);ctx.beginPath();for(let i=0;i<24;i++){const a=i/24*TAU,r=u*(i%2?.12:.2);ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fillStyle='#ffe14e';ctx.fill();ctx.lineWidth=u*.012;ctx.strokeStyle='#08070c';ctx.stroke();ctx.font='900 '+u*.1+'px Anton,Impact,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ff2d2d';ctx.strokeStyle='#08070c';ctx.lineWidth=u*.012;ctx.strokeText('POW!',0,0);ctx.fillText('POW!',0,0);ctx.restore()}
 }
 else if(v==='fxSpEQ'){
  const n=24,bw=w/n*.62;for(let i=0;i<n;i++){const a=.5+.5*Math.sin(s*7+i*.9)*Math.sin(s*3.1+i*.37),bh=h*.22*(.12+.88*a),g=ctx.createLinearGradient(0,y+h-bh,0,y+h);g.addColorStop(0,'#39f5ff');g.addColorStop(.6,'#a56eff');g.addColorStop(1,'#ff2d92');ctx.fillStyle=g;ctx.globalAlpha=.9;ctx.fillRect(x+w/n*i+(w/n-bw)/2,y+h-bh,bw,bh)}
 }
 else if(v==='fxSpHUD'){
  const cx=Math.sin(s*.9)*w*.18,cy=Math.cos(s*1.3)*h*.12,r=u*.13;ctx.strokeStyle='#7cff5d';ctx.shadowColor='#7cff5d';ctx.shadowBlur=u*.015;ctx.lineWidth=Math.max(2,u*.004);
  const L=r*.4;for(const [sx,sy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ctx.beginPath();ctx.moveTo(cx+sx*r,cy+sy*(r-L));ctx.lineTo(cx+sx*r,cy+sy*r);ctx.lineTo(cx+sx*(r-L),cy+sy*r);ctx.stroke()}
  ctx.beginPath();ctx.moveTo(cx-r*.3,cy);ctx.lineTo(cx+r*.3,cy);ctx.moveTo(cx,cy-r*.3);ctx.lineTo(cx,cy+r*.3);ctx.stroke();
  ctx.save();ctx.translate(cx,cy);ctx.rotate(s*1.5);ctx.setLineDash([u*.02,u*.02]);ctx.beginPath();ctx.arc(0,0,r*1.35,0,TAU);ctx.stroke();ctx.restore();
  const fs=u*.032;ctx.font='700 '+fs+'px "Space Mono",ui-monospace,monospace';ctx.fillStyle='#7cff5d';ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText(Math.floor(s*10)%2?'TARGET LOCK':'TARGET LOCK ●',cx+r*1.1,cy-r);ctx.fillText('X '+(cx|0)+'  Y '+(cy|0),cx+r*1.1,cy-r+fs*1.3);
  ctx.globalAlpha=.1;ctx.fillStyle='#7cff5d';ctx.fillRect(x,y+((s*.4)%1)*h,w,Math.max(2,h*.01));
 }
 else if(v==='fxSpFilmBurn'){
  ctx.globalCompositeOperation='screen';const q=Math.sin(s*1.7)*.5+.5,f=Math.pow(Math.max(0,Math.sin(s*2.3+1)),4);
  const g=ctx.createRadialGradient(x+w*(.1+.8*q),y+h*.2,0,x+w*(.1+.8*q),y+h*.2,u*.9);g.addColorStop(0,'rgba(255,170,60,'+(.5+.4*f)+')');g.addColorStop(.5,'rgba(255,60,20,'+(.25+.2*f)+')');g.addColorStop(1,'#ff3c0000');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  const g2=ctx.createLinearGradient(x,0,x+w*.22,0);g2.addColorStop(0,'rgba(255,200,80,'+(.45*f+.15)+')');g2.addColorStop(1,'#ffc85000');ctx.fillStyle=g2;ctx.fillRect(x,y,w*.22,h);
  ctx.globalCompositeOperation='source-over';for(let i=0;i<14;i++){ctx.fillStyle=hash(i+Math.floor(s*12)*3)>.5?'#ffffff40':'#00000050';ctx.fillRect(x+hash(i*3+Math.floor(s*12))*w,y+hash(i*7+Math.floor(s*12))*h,u*.004,u*.004)}
 }
 else if(v==='fxSpLights'){
  ctx.globalCompositeOperation='screen';for(let i=0;i<5;i++){const a=Math.sin(s*1.2+i*1.3)*.5,bx=x+w*(i+.5)/5;ctx.save();ctx.translate(bx,y);ctx.rotate(a);const g=ctx.createLinearGradient(0,0,0,h*1.1);g.addColorStop(0,PAL[i%PAL.length]+'99');g.addColorStop(1,PAL[i%PAL.length]+'00');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-u*.012,0);ctx.lineTo(u*.012,0);ctx.lineTo(u*.14,h*1.1);ctx.lineTo(-u*.14,h*1.1);ctx.closePath();ctx.fill();ctx.restore()}
  ctx.globalAlpha=.06+.06*Math.sin(s*9);ctx.fillStyle='#a56eff';ctx.fillRect(x,y,w,h);
 }
 else if(v==='fxSpY2K'){
  const n=14;for(let i=0;i<n*2;i++){const t=(i%n)/n,side=i<n?0:1;const sp=[[x+w*t,y+u*.03],[x+w*t,y+h-u*.03]][side],pulse=.6+.4*Math.sin(s*3+i),r=u*.02*pulse*(i%3===0?1.7:1);ctx.fillStyle=i%2?'#39f5ff':'#ff6ad5';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=r;star4(ctx,sp[0],sp[1],r*1.6,.3);ctx.fill()}
  for(let i=0;i<8;i++){const t=i/8,sy=y+h*t,pulse=.6+.4*Math.sin(s*3+i*2),r=u*.016*pulse;ctx.fillStyle=i%2?'#ffe14e':'#a56eff';star4(ctx,x+u*.03,sy,r*1.6,.3);ctx.fill();star4(ctx,x+w-u*.03,sy,r*1.6,.3);ctx.fill()}
  ctx.shadowBlur=u*.02;ctx.shadowColor='#ff6ad5';ctx.strokeStyle='#ffffffb0';ctx.lineWidth=u*.006;ctx.strokeRect(x+u*.06,y+u*.06,w-u*.12,h-u*.12);
 }
 ctx.restore();return true;
}

// Effetti che ridisegnano l'immagine sorgente (specchio, RGB split, glitch, onda…). ctx è già centrato sulla clip.
const _off={};const off=(k,w,h)=>{const c=_off[k]||(_off[k]=document.createElement('canvas'));w=Math.max(2,Math.round(w));h=Math.max(2,Math.round(h));if(c.width!==w||c.height!==h){c.width=w;c.height=h}const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.imageSmoothingEnabled=true;x.clearRect(0,0,w,h);return c};
const srcSize=el=>[el.videoWidth||el.naturalWidth||el.width||1,el.videoHeight||el.naturalHeight||el.height||1];
const cap=(w,h,m=960)=>{const k=Math.min(1,m/Math.max(w,h));return[w*k,h*k]};
const rr=(ctx,x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h)};
function blurred(el,w,h,div=14){const [sw,sh]=srcSize(el),c=off('blur',w/div,h/div);c.getContext('2d').drawImage(el,0,0,sw,sh,0,0,c.width,c.height);return c}
export function drawSpecialSource(ctx,v,s,el,w,h){
 if(!SPECIAL_SOURCE.has(v))return false;
 try{
 const x=-w/2,y=-h/2,u=Math.min(w,h),[sw,sh]=srcSize(el),hit=Math.exp(-((s*2)%1)*7);
 if(v==='fxSpMirror'){ctx.save();ctx.beginPath();ctx.rect(0,-h/2,w/2,h);ctx.clip();ctx.scale(-1,1);ctx.drawImage(el,-w/2,-h/2,w,h);ctx.restore()}
 else if(v==='fxSpKaleido'){const k=1+.06*Math.sin(s*1.5);for(const [sx,sy] of [[1,1],[-1,1],[1,-1],[-1,-1]]){ctx.save();ctx.beginPath();ctx.rect(sx>0?0:-w/2,sy>0?0:-h/2,w/2,h/2);ctx.clip();ctx.scale(sx,sy);ctx.drawImage(el,0,0,w/2*k,h/2*k);ctx.restore()}}
 else if(v==='fxSpEcho'){for(let i=3;i>=1;i--){ctx.save();ctx.globalAlpha*=.22+(3-i)*.04;const k=1+i*.05,dx=Math.sin(s*3)*i*w*.012;ctx.drawImage(el,-w*k/2+dx,-h*k/2,w*k,h*k);ctx.restore()}}
 else if(v==='fxSpRgbSplit'){
  const [cw,ch]=cap(w,h),d=u*(.006+.022*hit)*(1+.4*Math.sin(s*3)),cols=['#ff0000','#00ff00','#0000ff'],offs=[[-d,-d*.3],[0,0],[d,d*.3]];
  ctx.save();ctx.fillStyle='#000';ctx.fillRect(x-4,y-4,w+8,h+8);ctx.globalCompositeOperation='lighter';
  cols.forEach((col,i)=>{const c=off('ch'+i,cw,ch),g=c.getContext('2d');g.drawImage(el,0,0,sw,sh,0,0,cw,ch);g.globalCompositeOperation='multiply';g.fillStyle=col;g.fillRect(0,0,cw,ch);ctx.drawImage(c,x+offs[i][0],y+offs[i][1],w,h)});
  ctx.restore()}
 else if(v==='fxSpZoomBlur'){
  const maxZ=.05+.12*hit;ctx.drawImage(el,x,y,w,h);ctx.save();
  for(let k=1;k<=8;k++){const z=1+maxZ*k/8;ctx.globalAlpha=.16;ctx.drawImage(el,-w*z/2,-h*z/2,w*z,h*z)}
  ctx.restore()}
 else if(v==='fxSpGlitch'){
  ctx.drawImage(el,x,y,w,h);const slot=Math.floor(s*10),on=hash(slot)>.45||hit>.55;if(!on)return true;
  for(let i=0;i<6;i++){const sy=hash(slot*7+i)*sh*.9,hh=sh*(.015+.07*hash(slot*3+i)),dx=(hash(slot*11+i)-.5)*w*.18;ctx.drawImage(el,0,sy,sw,hh,x+dx,y+sy/sh*h,w,hh/sh*h)}
  ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.55;ctx.fillStyle='#00ffff';ctx.fillRect(x,y+hash(slot)*h,w,u*.006);ctx.fillStyle='#ff2d92';ctx.fillRect(x,y+hash(slot+9)*h,w,u*.004);ctx.restore()}
 else if(v==='fxSpWave'){
  const n=44,amp=w*(.016+.012*Math.sin(s*1.3));for(let i=0;i<n;i++){const dx=Math.sin(s*3.2+i*.42)*amp;ctx.drawImage(el,0,i*sh/n,sw,sh/n+1,x+dx-amp,y+i*h/n,w+amp*2,h/n+1)}}
 else if(v==='fxSpPixel'){
  const blk=Math.max(6,Math.round(u/(10+26*(.5+.5*Math.sin(s*1.6))))),c=off('px',w/blk,h/blk);c.getContext('2d').drawImage(el,0,0,sw,sh,0,0,c.width,c.height);ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,x,y,w,h);ctx.restore()}
 else if(v==='fxSpTiles'){
  const tw=w/3,th=h/3;for(let r=0;r<3;r++)for(let c=0;c<3;c++){const k=1+.06*Math.sin(s*2+r*1.3+c*.9);ctx.save();ctx.beginPath();ctx.rect(x+c*tw,y+r*th,tw,th);ctx.clip();ctx.translate(x+c*tw+tw/2,y+r*th+th/2);ctx.scale(k,k);if((r+c)%2&&Math.floor(s*2)%2)ctx.scale(-1,1);ctx.drawImage(el,-tw/2,-th/2,tw,th);ctx.restore()}
  ctx.save();ctx.strokeStyle='#08070c';ctx.lineWidth=Math.max(2,u*.006);for(let i=1;i<3;i++){ctx.beginPath();ctx.moveTo(x+i*tw,y);ctx.lineTo(x+i*tw,y+h);ctx.moveTo(x,y+i*th);ctx.lineTo(x+w,y+i*th);ctx.stroke()}ctx.restore()}
 else if(v==='fxSpLens'){
  ctx.drawImage(el,x,y,w,h);const cx=Math.sin(s*.9)*w*.25,cy=Math.cos(s*1.3)*h*.18,r=u*.19,z=1.8;
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,TAU);ctx.clip();ctx.translate(cx,cy);ctx.scale(z,z);ctx.drawImage(el,x-cx,y-cy,w,h);ctx.restore();
  ctx.save();ctx.strokeStyle='#ffffffee';ctx.lineWidth=u*.012;ctx.shadowColor='#39f5ff';ctx.shadowBlur=u*.04;ctx.beginPath();ctx.arc(cx,cy,r,0,TAU);ctx.stroke();ctx.restore()}
 else if(v==='fxSpPolaroid'){
  ctx.save();ctx.fillStyle='#120b1a';ctx.fillRect(x-4,y-4,w+8,h+8);ctx.globalAlpha=.5;ctx.drawImage(blurred(el,w,h),x-w*.1,y-h*.1,w*1.2,h*1.2);ctx.globalAlpha=1;
  ctx.rotate(Math.sin(s*.8)*.035);const fw=w*.8,fh=h*.8,pad=fw*.05,bot=fh*.16;
  ctx.shadowColor='#000b';ctx.shadowBlur=u*.04;ctx.fillStyle='#fbf8f2';ctx.fillRect(-fw/2,-fh/2-bot/2+pad*.6,fw,fh);ctx.shadowBlur=0;
  const iw=fw-pad*2,ih=fh-pad-bot;ctx.save();ctx.beginPath();ctx.rect(-iw/2,-fh/2-bot/2+pad*.6+pad,iw,ih);ctx.clip();ctx.drawImage(el,-iw/2,-fh/2-bot/2+pad*.6+pad,iw,ih);ctx.restore();ctx.restore()}
 else if(v==='fxSpBlurBg'){
  ctx.save();ctx.drawImage(blurred(el,w,h),x-w*.12,y-h*.12,w*1.24,h*1.24);ctx.fillStyle='#00000066';ctx.fillRect(x,y,w,h);
  const k=.8+.02*Math.sin(s*1.2);ctx.shadowColor='#000c';ctx.shadowBlur=u*.05;rr(ctx,-w*k/2,-h*k/2,w*k,h*k,u*.03);ctx.clip();ctx.shadowBlur=0;ctx.drawImage(el,-w*k/2,-h*k/2,w*k,h*k);ctx.restore()}
 else if(v==='fxSpFlipBeat'){
  const flip=Math.floor(s*2)%2===1,k=1+.05*hit;ctx.save();ctx.scale(flip?-k:k,k);ctx.drawImage(el,x,y,w,h);ctx.restore()}
 else if(v==='fxSpVhsRip'){
  const n=30,slot=Math.floor(s*14);for(let i=0;i<n;i++){const big=hash(slot*5+i)>.93?w*.05:0,dx=(hash(slot*13+i)-.5)*(w*.008+big);ctx.drawImage(el,0,i*sh/n,sw,sh/n+1,x+dx,y+i*h/n,w,h/n+1)}
  ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.22;ctx.drawImage(el,x+u*.008,y,w,h);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.1;ctx.fillStyle='#000';for(let yy=0;yy<h;yy+=4)ctx.fillRect(x,y+yy,w,1.4);
  const by=((s*.35)%1)*h;ctx.globalAlpha=.25;ctx.fillStyle='#fff';ctx.fillRect(x,y+by,w,u*.012);ctx.restore()}
 else if(v==='fxSpVortex'){
  const R=Math.hypot(w,h)/2,tw=.5*Math.sin(s*1.2);ctx.drawImage(el,x,y,w,h);
  for(let k=1;k<=7;k++){const r=R*(1-k/8),ang=tw*k/7;ctx.save();ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.clip();ctx.rotate(ang);const z=1+.05*k;ctx.scale(z,z);ctx.drawImage(el,x,y,w,h);ctx.restore()}}
 }catch{}
 return true;
}

// Movimenti a ritmo (120 BPM): ritornano {dx,dy,rot,scale,alpha} oppure null.
export function specialMotion(v,s,W,H){
 const p=(s*2)%1,hit=Math.exp(-p*7);
 if(v==='motionSpBeat')return{dx:0,dy:0,rot:0,scale:1+.13*hit,alpha:1};
 if(v==='motionSpJelly'){const a=Math.sin(s*7)*Math.exp(-((s*1.2)%1)*3)*.07;return{dx:0,dy:0,rot:a*.8,scale:1.08+a,alpha:1}}
 if(v==='motionSpSwing')return{dx:0,dy:0,rot:Math.sin(s*2.6)*.16,scale:1.14,alpha:1};
 if(v==='motionSpShakeBeat'){const k=hit*.02;return{dx:Math.sin(s*90)*W*k,dy:Math.cos(s*80)*H*k,rot:Math.sin(s*70)*.015*hit,scale:1.04+.05*hit,alpha:1}}
 if(v==='motionSpDrop'){const q=(s%4)/4,zin=q<.85?1+.35*q/.85:1.35-.35*clamp((q-.85)/.06,0,1);return{dx:0,dy:0,rot:q>.85&&q<.93?.05:0,scale:zin,alpha:1}}
 return null;
}
