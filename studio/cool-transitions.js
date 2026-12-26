// KORE · transizioni "cool": ogni transizione disegna sulla clip che entra (ritaglio, trasformazione, lampi, particelle).
// Nessuna immagine esterna: tutto procedurale su canvas, quindi funziona uguale in anteprima ed esportazione.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const E=p=>1-Math.pow(1-p,3),IO=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
const BACK=p=>{const c=1.70158,x=p-1;return 1+(c+1)*x*x*x+c*x*x};
const BOUNCE=p=>{const n=7.5625,d=2.75;if(p<1/d)return n*p*p;if(p<2/d){p-=1.5/d;return n*p*p+.75}if(p<2.5/d){p-=2.25/d;return n*p*p+.9375}p-=2.625/d;return n*p*p+.984375};
const R=(i,s=0)=>{const x=Math.sin(i*127.1+s*311.7+.5)*43758.5453;return x-Math.floor(x)};
const rects=(ctx,list)=>{ctx.beginPath();for(const r of list)ctx.rect(r[0],r[1],r[2],r[3]);ctx.clip()};
const poly=(ctx,pts)=>{ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath()};
const over=(ctx,fn)=>{ctx.save();ctx.globalAlpha=1;ctx.setTransform(1,0,0,1,0,0);fn();ctx.restore()};
const fade=(ctx,k)=>{ctx.globalAlpha*=clamp(k,0,1)};
const around=(ctx,w,h,fn)=>{ctx.translate(w/2,h/2);fn();ctx.translate(-w/2,-h/2)};
const heart=(ctx,cx,cy,s)=>{ctx.beginPath();ctx.moveTo(cx,cy+s*.35);ctx.bezierCurveTo(cx-s*1.1,cy-s*.35,cx-s*.55,cy-s*1.0,cx,cy-s*.45);ctx.bezierCurveTo(cx+s*.55,cy-s*1.0,cx+s*1.1,cy-s*.35,cx,cy+s*.35);ctx.closePath()};
const star=(ctx,cx,cy,r,rot=0)=>{ctx.beginPath();for(let i=0;i<10;i++){const a=rot-Math.PI/2+i*Math.PI/5,rr=i%2?r*.42:r;ctx.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}ctx.closePath()};
const glow=(ctx,x,y,r,c0,c1)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c0);g.addColorStop(1,c1);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)};
const DIRS=[[-1,0],[1,0],[0,-1],[0,1]];
const FLASH=['#ffffff','#000000','#00f0ff','#ff3fb4','#ffb347','#8b5cf6'];

// id -> [tipo, variante, etichetta, famiglia]
export const COOL_TRANSITIONS={};
const add=(group,type,list)=>list.forEach(([v,label],i)=>{COOL_TRANSITIONS['cool_'+type+i]=[type,v,label,group]});
add('Luce','flash',[[1,'⬛ Dip nero'],[0,'⬜ Dip bianco'],[2,'💠 Flash neon ciano'],[3,'💗 Flash neon rosa'],[4,'🔶 Flash arancio'],[5,'🟣 Flash viola']]);
add('Luce','strobe',[[0,'✴ Strobo']]);
add('Luce','leak',[[0,'🌅 Light leak caldo'],[1,'🌸 Light leak rosa'],[2,'🔮 Light leak viola']]);
add('Luce','burn',[[0,'🔥 Pellicola bruciata']]);
add('Luce','flare',[[0,'✨ Lens flare'],[1,'🎞 Flare anamorfico']]);
add('Luce','bolt',[[0,'⚡ Fulmine']]);
add('Camera','whip',[[0,'💨 Whip pan sinistra'],[1,'💨 Whip pan destra'],[2,'💨 Whip pan su'],[3,'💨 Whip pan giù']]);
add('Camera','camshake',[[0,'📳 Camera shake']]);
add('Camera','inhale',[[0,'😮 Respiro tremante']]);
add('Camera','roll',[[0,'🎡 Camera roll'],[1,'🎡 Camera roll inverso']]);
add('Camera','dolly',[[0,'🎬 Dolly zoom']]);
add('Zoom','crash',[[0,'💥 Crash zoom']]);
add('Zoom','tunnel',[[0,'🕳 Zoom tunnel']]);
add('Zoom','elastic',[[0,'🪀 Zoom elastico']]);
add('Zoom','zshake',[[0,'🌪 Zoom tremante']]);
add('Glitch','tear',[[0,'📺 Screen tear']]);
add('Glitch','pixels',[[0,'🟦 Pixel glitch'],[1,'🧩 Mosaico']]);
add('Glitch','static',[[0,'📡 Disturbo TV']]);
add('Glitch','vhs',[[0,'📼 VHS']]);
add('Glitch','lost',[[0,'🚫 Segnale perso']]);
add('Glitch','rgb',[[0,'🌈 RGB split']]);
add('Scorrimenti','sdiag',[[0,'↖ Diagonale alto-sinistra'],[1,'↗ Diagonale alto-destra'],[2,'↙ Diagonale basso-sinistra'],[3,'↘ Diagonale basso-destra']]);
add('Scorrimenti','selastic',[[0,'🎯 Scorri elastico sinistra'],[1,'🎯 Scorri elastico destra']]);
add('Scorrimenti','parallax',[[0,'🏞 Parallasse']]);
add('3D','curl',[[0,'📖 Pagina che gira'],[1,'📖 Pagina che gira (destra)']]);
add('3D','fold',[[0,'🪗 Schermo a fisarmonica']]);
add('3D','carousel',[[0,'🎠 Carosello 3D']]);
add('3D','spin3d',[[0,'🧭 Rotazione 3D sinistra'],[1,'🧭 Rotazione 3D destra']]);
add('Distorsioni','whirl',[[0,'🌀 Vortice'],[1,'🌀 Vortice inverso']]);
add('Distorsioni','ripple',[[0,'💧 Onde concentriche']]);
add('Distorsioni','stretch',[[0,'↕ Allungamento']]);
add('Distorsioni','melt',[[0,'🫠 Scioglimento']]);
add('Distorsioni','heat',[[0,'♨ Aria calda']]);
add('Maschere','rectrev',[[0,'▭ Rettangolo che si apre']]);
add('Maschere','letter',[[0,'🎞 Bande cinema']]);
add('Maschere','heart',[[0,'💗 Cuore']]);
add('Maschere','star',[[0,'⭐ Stella']]);
add('Maschere','clock',[[0,'🕐 Orologio']]);
add('Split','quad',[[0,'▦ Quattro riquadri']]);
add('Split','comic',[[0,'💬 Vignette fumetto']]);
add('Split','puzzle',[[0,'🧩 Puzzle']]);
add('Split','shatter',[[0,'💎 Vetro in frantumi']]);
add('Velocità','ramp',[[0,'⏩ Speed ramp']]);
add('Velocità','freeze',[[0,'🧊 Freeze impact']]);
add('Velocità','drop',[[0,'🎧 Beat drop']]);
add('Velocità','vbounce',[[0,'🏀 Rimbalzo veloce']]);
add('Cinema','strip',[[0,'🎞 Pellicola']]);
add('Cinema','cfade',[[0,'🎬 Dissolvenza cinematografica']]);
add('Cinema','double',[[0,'🌓 Doppia esposizione']]);
add('Cinema','grain',[[0,'🎥 Dissolvenza con grana']]);
add('Cinema','shutter',[[0,'📷 Otturatore']]);
add('Effetti speciali','fire',[[0,'🔥 Fuoco']]);
add('Effetti speciali','smoke',[[0,'💨 Fumo']]);
add('Effetti speciali','dust',[[0,'🏜 Esplosione di polvere']]);
add('Effetti speciali','splash',[[0,'🌊 Spruzzo d’acqua']]);
add('Effetti speciali','ink',[[0,'🖋 Inchiostro']]);
add('Effetti speciali','energy',[[0,'⚡ Esplosione di energia']]);
add('Effetti speciali','dissolve',[[0,'✨ Particelle']]);
add('Effetti speciali','portal',[[0,'🌌 Portale']]);
add('Smart','morph',[[0,'🤖 Morph morbido']]);
add('Smart','match',[[0,'🎯 Motion match']]);

// Passate extra (sfocatura di movimento, zoom radiale, rotazione, split RGB): le legge studio.js quando disegna la clip che entra.
export const coolGhost={plan:null};
export function takeGhost(){const p=coolGhost.plan;coolGhost.plan=null;return p}
const TINT=['sepia(1) saturate(9) hue-rotate(320deg)','sepia(1) saturate(9) hue-rotate(170deg)'];
export function runGhost(ctx,plan,paint,w,h){
 const base=ctx.globalAlpha,n=Math.max(1,Math.min(14,plan.n||8)),has=plan.blur||plan.zoom||plan.spin;
 if(has){for(let k=0;k<n;k++){const f=n>1?k/(n-1)-.5:0;ctx.save();ctx.globalAlpha=base/(k+1);
  if(plan.blur)ctx.translate(plan.blur[0]*f,plan.blur[1]*f);if(plan.zoom){const s=1+plan.zoom*f;ctx.scale(s,s)}if(plan.spin)ctx.rotate(plan.spin*f);paint(ctx);ctx.restore()}}
 else paint(ctx);
 if(plan.rgb){const d=plan.rgb*w,keep=ctx.filter;ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=base*.6;
  ctx.filter=TINT[0]+' '+(keep&&keep!=='none'?keep:'');ctx.translate(d,0);paint(ctx);ctx.translate(-2*d,0);ctx.filter=TINT[1]+' '+(keep&&keep!=='none'?keep:'');paint(ctx);ctx.restore()}
}
function plan(o){coolGhost.plan=o}
// Prepara la passata extra, poi il resto della transizione gira come prima.
function premium(type,v,p,w,h){
 const q=E(p),a=1-q,sl=Math.floor(p*18);
 switch(type){
 case 'whip':{const [dx,dy]=DIRS[v];plan({blur:[-dx*w*.55*Math.pow(a,1.2),-dy*h*.55*Math.pow(a,1.2)],n:10,rgb:.012*a});break}
 case 'selastic':plan({blur:[(v?-1:1)*w*.25*a,0],n:8});break;
 case 'sdiag':plan({blur:[w*.25*a,h*.18*a],n:8});break;
 case 'parallax':plan({blur:[w*.12*a,0],n:6});break;
 case 'crash':plan({zoom:.9*Math.pow(a,1.4),n:12,rgb:.01*a});break;
 case 'tunnel':plan({zoom:.5*a,n:10,spin:.15*a});break;
 case 'zshake':case 'inhale':plan({zoom:.35*a,n:8,blur:[(R(sl,1)-.5)*w*.06*a,(R(sl,2)-.5)*h*.04*a]});break;
 case 'drop':plan({zoom:.6*a*a,n:10,rgb:.015*a});break;
 case 'dolly':plan({zoom:.4*a,n:8});break;
 case 'energy':case 'portal':plan({zoom:.45*a,n:9});break;
 case 'roll':case 'whirl':plan({spin:(v?-1:1)*.6*a,n:10});break;
 case 'spin3d':plan({blur:[(v?1:-1)*w*.18*a,0],n:7});break;
 case 'camshake':plan({blur:[(R(sl,1)-.5)*w*.12*a,(R(sl,2)-.5)*h*.08*a],n:7,rgb:.008*a});break;
 case 'rgb':plan({rgb:.045*Math.sin(Math.PI*Math.min(1,p*1.2))+.01*a,blur:[w*.05*a,0],n:5});break;
 case 'tear':case 'lost':case 'vhs':plan({rgb:.03*a+.006,n:1});break;
 case 'stretch':plan({blur:[0,h*.3*a],n:8});break;
 case 'ramp':plan({zoom:.5*Math.sin(Math.PI*p),n:8});break;
 case 'morph':plan({zoom:.06*a,n:5,blur:[w*.02*a,0]});break;
 case 'freeze':plan({rgb:.03*a,n:1,blur:[(R(sl,1)-.5)*w*.08*a,0]});break;
 }
}
const SIG=[
 ['💥 Kore Burst',(c,p,w,h)=>{coolTransition(c,'flash',3,p,w,h);coolTransition(c,'crash',0,p,w,h)}],
 ['🌈 Kore Whip RGB',(c,p,w,h)=>{coolTransition(c,'whip',1,p,w,h);coolTransition(c,'rgb',0,p,w,h)}],
 ['⚡ Kore Neon Cut',(c,p,w,h)=>{coolTransition(c,'strobe',0,p,w,h);coolTransition(c,'drop',0,p,w,h)}],
 ['📺 Kore Glitch Slice',(c,p,w,h)=>{coolTransition(c,'tear',0,p,w,h);coolTransition(c,'camshake',0,p,w,h)}],
 ['🌀 Kore Vortex',(c,p,w,h)=>{coolTransition(c,'whirl',0,p,w,h);coolTransition(c,'tunnel',0,p,w,h)}],
 ['🎞 Kore Cinema Push',(c,p,w,h)=>{coolTransition(c,'letter',0,p,w,h);coolTransition(c,'dolly',0,p,w,h)}],
 ['🌅 Kore Dream',(c,p,w,h)=>{coolTransition(c,'leak',1,p,w,h);coolTransition(c,'morph',0,p,w,h)}],
 ['🥊 Kore Impact',(c,p,w,h)=>{coolTransition(c,'freeze',0,p,w,h);coolTransition(c,'zshake',0,p,w,h)}],
 ['✨ Kore Light Sweep',(c,p,w,h)=>{coolTransition(c,'flare',0,p,w,h);coolTransition(c,'selastic',1,p,w,h)}],
 ['🔮 Kore Portal Pro',(c,p,w,h)=>{coolTransition(c,'portal',0,p,w,h);coolTransition(c,'energy',0,p,w,h)}]
];
SIG.forEach(([label],i)=>{COOL_TRANSITIONS['cool_sig'+i]=['sig',i,label,'Signature']});
/** Applica la transizione alla clip che entra. p: 0 = inizio, 1 = fine. Ritorna true se gestita. */
export function coolTransition(ctx,type,v,p,w,h){
 premium(type,v,p,w,h);
 const q=E(p),a=1-q,hy=Math.hypot(w,h),cx=w/2,cy=h/2,slot=Math.floor(p*18);
 switch(type){
 case 'sig':{SIG[v][1](ctx,p,w,h);return true}
 case 'flash':{const c=FLASH[v];over(ctx,()=>{ctx.globalAlpha=clamp(a*1.25,0,1);ctx.fillStyle=c;ctx.fillRect(0,0,w,h)});fade(ctx,q*1.3);return true}
 case 'strobe':{const on=slot%2===1;over(ctx,()=>{ctx.globalAlpha=on?.9*a+.1:0;ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)});fade(ctx,on?.4:Math.min(1,q*1.5+.3));return true}
 case 'leak':{const cols=[['#ffb347','#ff3f6c'],['#ff7ac8','#ff3fb4'],['#b46bff','#5b6bff']][v];over(ctx,()=>{ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.sin(Math.PI*p)*.95;glow(ctx,w*(v===1?.2:.85),h*.15,hy*.8,cols[0],'#0000');glow(ctx,w*(v===1?.8:.1),h*.9,hy*.6,cols[1],'#0000')});fade(ctx,Math.min(1,q*1.6));return true}
 case 'burn':{over(ctx,()=>{ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.sin(Math.PI*p)*1;glow(ctx,cx,cy,hy*(.3+.6*p),'#ffd27a','#ff4a0000');ctx.globalAlpha*=.6;glow(ctx,w*.2,h*.8,hy*.5,'#ff5a1f','#0000')});fade(ctx,Math.min(1,q*1.8));return true}
 case 'flare':{over(ctx,()=>{ctx.globalCompositeOperation='lighter';const k=Math.sin(Math.PI*p),ht=h*(v?.05:.025)*(1+k);const g=ctx.createLinearGradient(0,0,w,0);g.addColorStop(0,'#0000');g.addColorStop(.5,v?'#9bd8ff':'#fff');g.addColorStop(1,'#0000');ctx.globalAlpha=k;ctx.fillStyle=g;ctx.fillRect(w*(.5-.5-.2*(p-.5)),cy-ht/2,w*1.2,ht);glow(ctx,cx+(p-.5)*w*.6,cy,hy*.22,'#fff','#0000')});fade(ctx,Math.min(1,q*2));return true}
 case 'bolt':{over(ctx,()=>{if(p<.55){ctx.strokeStyle='#fff';ctx.shadowColor='#9bd8ff';ctx.shadowBlur=24;ctx.lineWidth=Math.max(2,w*.006);ctx.globalAlpha=slot%2?.95:.4;for(let k=0;k<2;k++){let x=w*(.25+.5*R(slot,k)),y=0;ctx.beginPath();ctx.moveTo(x,y);while(y<h){y+=h/9;x+=(R(y+slot,k+3)-.5)*w*.18;ctx.lineTo(x,y)}ctx.stroke()}}ctx.globalAlpha=p<.3&&slot%2?.8:0;ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)});fade(ctx,p<.2?.2:Math.min(1,q*1.4));return true}
 case 'whip':{const [dx,dy]=DIRS[v],s=Math.pow(a,1.6);ctx.translate(-dx*s*w*1.1,-dy*s*h*1.1);ctx.translate(cx,cy);ctx.transform(1,dy?dy*s*.35:0,dx?dx*s*.4:0,1,0,0);ctx.translate(-cx,-cy);fade(ctx,Math.min(1,q*2.2));return true}
 case 'camshake':{const j=a;ctx.translate((R(slot,1)-.5)*w*.07*j,(R(slot,2)-.5)*h*.05*j);around(ctx,w,h,()=>{ctx.scale(1+.1*j,1+.1*j);ctx.rotate((R(slot,3)-.5)*.05*j)});fade(ctx,Math.min(1,q*2));return true}
 case 'inhale':{const k=Math.sin(p*Math.PI*3)*a;around(ctx,w,h,()=>{ctx.scale(1+.18*k+.25*a,1+.18*k+.25*a);ctx.translate((R(slot,4)-.5)*w*.02*a,(R(slot,5)-.5)*h*.02*a)});fade(ctx,Math.min(1,q*2));return true}
 case 'roll':{around(ctx,w,h,()=>{ctx.rotate((v?-1:1)*a*Math.PI*1.2);const s=1+a*.55;ctx.scale(s,s)});fade(ctx,Math.min(1,q*2));return true}
 case 'dolly':{around(ctx,w,h,()=>{const s=1.8-.8*q;ctx.scale(s,s);ctx.rotate(a*.04)});fade(ctx,Math.min(1,q*1.6));return true}
 case 'crash':{const s=1+3.2*Math.pow(a,2.2);around(ctx,w,h,()=>ctx.scale(s,s));fade(ctx,Math.min(1,p*6));return true}
 case 'tunnel':{ctx.beginPath();ctx.arc(cx,cy,hy*.55*Math.pow(q,1.4)+2,0,7);ctx.clip();around(ctx,w,h,()=>{const s=1+a*.9;ctx.scale(s,s);ctx.rotate(a*.4)});fade(ctx,Math.min(1,q*3));return true}
 case 'elastic':{const e=BACK(p);around(ctx,w,h,()=>{const s=Math.max(.05,.25+.75*e);ctx.scale(s,s)});fade(ctx,Math.min(1,p*3));return true}
 case 'zshake':{around(ctx,w,h,()=>{const s=1+.35*a;ctx.scale(s,s);ctx.translate((R(slot,6)-.5)*w*.04*a,(R(slot,7)-.5)*h*.03*a)});fade(ctx,Math.min(1,q*2));return true}
 case 'tear':{const n=14,l=[];for(let i=0;i<n;i++)if(R(i,slot*.13)<Math.min(1,p*1.3))l.push([0,h*i/n,w,h/n+1]);rects(ctx,l);ctx.translate((R(slot,8)-.5)*w*.1*a,0);return true}
 case 'pixels':{const cols=v?18:7,rowsN=Math.max(2,Math.round(cols*h/w)),l=[],cw=w/cols,ch=h/rowsN;for(let r=0;r<rowsN;r++)for(let c=0;c<cols;c++)if(R(r*31+c,v)<Math.min(1.05,p*1.15))l.push([c*cw,r*ch,cw+1,ch+1]);rects(ctx,l);return true}
 case 'static':{over(ctx,()=>{const g=slot*7;for(let i=0;i<260;i++){const x=R(i,g)*w,y=R(i,g+1)*h,s=3+R(i,g+2)*w*.03;ctx.globalAlpha=a*.85*R(i,g+3);ctx.fillStyle=R(i,g+4)>.5?'#fff':'#999';ctx.fillRect(x,y,s*3,s)}});fade(ctx,Math.min(1,q*1.4));return true}
 case 'vhs':{over(ctx,()=>{ctx.globalAlpha=.22*a;ctx.fillStyle='#000';for(let y=0;y<h;y+=4)ctx.fillRect(0,y,w,2);const by=(p*3%1)*h;ctx.globalAlpha=.5*a;ctx.fillStyle='#ff3fb4';ctx.fillRect(0,by,w,h*.02);ctx.fillStyle='#00f0ff';ctx.fillRect(0,by+h*.02,w,h*.01)});ctx.translate((R(slot,9)-.5)*w*.06*a,0);fade(ctx,Math.min(1,q*1.8));return true}
 case 'lost':{const on=slot%3!==0;over(ctx,()=>{for(let i=0;i<9;i++){ctx.globalAlpha=a*.9;ctx.fillStyle=['#ff3fb4','#00f0ff','#39ff88','#fff'][Math.floor(R(i,slot)*4)];ctx.fillRect(0,R(i,slot+1)*h,w,h*.012+R(i,slot+2)*h*.03)}});fade(ctx,on?Math.min(1,q*1.6):.25);return true}
 case 'rgb':{over(ctx,()=>{ctx.globalCompositeOperation='lighter';const o=w*.03*a;ctx.globalAlpha=.55*a;ctx.fillStyle='#ff0040';ctx.fillRect(o,0,w*.02,h);ctx.fillStyle='#00e5ff';ctx.fillRect(w-o,0,w*.02,h)});ctx.translate((R(slot,3)-.5)*w*.05*a,0);fade(ctx,Math.min(1,q*2));return true}
 case 'sdiag':{const [sx,sy]=[[-1,-1],[1,-1],[-1,1],[1,1]][v];ctx.translate(sx*a*w,sy*a*h);return true}
 case 'selastic':{ctx.translate((v?-1:1)*(1-BACK(p))*w,0);return true}
 case 'parallax':{ctx.translate(a*w*.7,0);around(ctx,w,h,()=>{const s=1+a*.12;ctx.scale(s,s)});fade(ctx,Math.min(1,q*2));return true}
 case 'curl':{const t=q*2,m=v?(x=>w-x):(x=>x);let pts;if(t<=1)pts=[[0,0],[t*w,0],[0,t*h]];else pts=[[0,0],[w,0],[w,(t-1)*h],[(t-1)*w,h],[0,h]];ctx.beginPath();pts.forEach((pt,i)=>i?ctx.lineTo(m(pt[0]),pt[1]):ctx.moveTo(m(pt[0]),pt[1]));ctx.closePath();ctx.clip();return true}
 case 'fold':{const n=6,bw=w/n,l=[];for(let i=0;i<n;i++)l.push([i*bw,0,bw*clamp(q*1.5-i*.1,0,1)+1,h]);rects(ctx,l);return true}
 case 'carousel':{ctx.translate(a*w*.9,0);around(ctx,w,h,()=>{const s=.78+.22*q;ctx.scale(s,s)});fade(ctx,Math.min(1,q*2));return true}
 case 'spin3d':{around(ctx,w,h,()=>{ctx.translate((v?1:-1)*a*w*.25,0);ctx.transform(1,0,(v?1:-1)*a*.35,1,0,0);ctx.scale(Math.max(.04,q),1)});fade(ctx,Math.min(1,q*2));return true}
 case 'whirl':{ctx.beginPath();ctx.arc(cx,cy,hy*q/2+1,0,7);ctx.clip();around(ctx,w,h,()=>{ctx.rotate((v?-1:1)*a*Math.PI*2.5);const s=Math.max(.2,q*.8+.2);ctx.scale(s,s)});return true}
 case 'ripple':{over(ctx,()=>{ctx.lineWidth=Math.max(2,w*.006);for(let k=0;k<4;k++){const r=hy*q*.5*(1-k*.13);if(r>0){ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.strokeStyle=k%2?'#ff3fb4':'#ffffff';ctx.globalAlpha=a*.9;ctx.stroke()}}});ctx.beginPath();ctx.arc(cx,cy,hy*q/2+1,0,7);ctx.clip();return true}
 case 'stretch':{around(ctx,w,h,()=>ctx.scale(1-a*.25,1+a*2.2));fade(ctx,Math.min(1,q*1.6));return true}
 case 'melt':{const n=16,bw=w/n,l=[];for(let i=0;i<n;i++)l.push([i*bw,0,bw+1,h*clamp(q*1.7-R(i)*.7,0,1)]);rects(ctx,l);return true}
 case 'heat':{ctx.translate(Math.sin(p*70)*w*.012*a,Math.cos(p*55)*h*.006*a);around(ctx,w,h,()=>{const s=1+.04*a;ctx.scale(s,s)});fade(ctx,Math.min(1,q*1.5));return true}
 case 'rectrev':{const ww=w*q,hh=h*q;rects(ctx,[[cx-ww/2,cy-hh/2,ww,hh]]);return true}
 case 'letter':{const hh=h*q;rects(ctx,[[0,cy-hh/2,w,hh]]);return true}
 case 'heart':{heart(ctx,cx,cy+h*.04*a,hy*.62*Math.pow(q,1.1)+1);ctx.clip();return true}
 case 'star':{star(ctx,cx,cy,hy*.62*q+1,a*1.2);ctx.clip();return true}
 case 'clock':{ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,hy,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(.001,p));ctx.closePath();ctx.clip();return true}
 case 'quad':{const ww=w/2*q,hh=h/2*q;rects(ctx,[[0,0,ww,hh],[w-ww,0,ww,hh],[0,h-hh,ww,hh],[w-ww,h-hh,ww,hh]]);return true}
 case 'comic':{ctx.beginPath();const n=3,sl=w*.12;for(let i=0;i<n;i++){const k=clamp(q*1.7-i*.35,0,1),x0=w*i/n,x1=w*(i+1)/n,y=h*k;ctx.moveTo(x0,0);ctx.lineTo(x1+sl,0);ctx.lineTo(x1+sl-sl*k,y);ctx.lineTo(x0-sl*k+0,y)}ctx.clip();return true}
 case 'puzzle':{const cols=6,rowsN=Math.max(3,Math.round(cols*h/w)),cw=w/cols,ch=h/rowsN,l=[];for(let r=0;r<rowsN;r++)for(let c=0;c<cols;c++){const k=clamp(q*1.7-R(r*9+c)*.7,0,1);l.push([c*cw+cw*(1-k)/2,r*ch+ch*(1-k)/2,cw*k+1,ch*k+1])}rects(ctx,l);return true}
 case 'shatter':{const cols=7,rowsN=Math.max(4,Math.round(cols*h/w)),cw=w/cols,ch=h/rowsN;ctx.beginPath();for(let r=0;r<rowsN;r++)for(let c=0;c<cols;c++){const x=c*cw,y=r*ch;if(R(r*17+c,1)<q*1.15){ctx.moveTo(x,y);ctx.lineTo(x+cw+1,y);ctx.lineTo(x,y+ch+1);ctx.closePath()}if(R(r*17+c,2)<q*1.15){ctx.moveTo(x+cw+1,y+ch+1);ctx.lineTo(x+cw+1,y);ctx.lineTo(x,y+ch+1);ctx.closePath()}}ctx.clip();over(ctx,()=>{ctx.strokeStyle='#fff';ctx.globalAlpha=a*.6;ctx.lineWidth=1.5;for(let i=0;i<10;i++){ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(i*.63+.2)*hy,cy+Math.sin(i*.63+.2)*hy);ctx.stroke()}});return true}
 case 'ramp':{around(ctx,w,h,()=>{const s=1.45-.45*IO(p);ctx.scale(s,s)});fade(ctx,IO(p));return true}
 case 'freeze':{over(ctx,()=>{ctx.globalAlpha=Math.max(0,.9-p*4);ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)});ctx.translate((R(slot,1)-.5)*w*.05*a,(R(slot,2)-.5)*h*.04*a);fade(ctx,Math.min(1,p*5));return true}
 case 'drop':{const k=a*a;over(ctx,()=>{ctx.globalAlpha=clamp(k*1.4,0,1);ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)});around(ctx,w,h,()=>{const s=1+.3*k;ctx.scale(s,s)});fade(ctx,Math.min(1,q*2));return true}
 case 'vbounce':{ctx.translate(0,-(1-BOUNCE(p))*h*.9);fade(ctx,Math.min(1,p*6));return true}
 case 'strip':{over(ctx,()=>{ctx.globalAlpha=a*.95;ctx.fillStyle='#000';ctx.fillRect(0,0,w,h*.12*(a+.2));ctx.fillRect(0,h-h*.12*(a+.2),w,h*.12*(a+.2));ctx.fillStyle='#fff';ctx.globalAlpha=a*.6;for(let x=0;x<w;x+=w/16){ctx.fillRect(x+w*.01,h*.03,w*.02,h*.03);ctx.fillRect(x+w*.01,h*.94,w*.02,h*.03)}});const n=5,bw=w/n,l=[];for(let i=0;i<n;i++)if(q>i/n*.8)l.push([i*bw+bw*.03,0,bw*.94,h]);rects(ctx,l);return true}
 case 'cfade':{over(ctx,()=>{ctx.globalAlpha=Math.sin(Math.PI*p)*.85;ctx.fillStyle='#000';ctx.fillRect(0,0,w,h)});fade(ctx,IO(p));return true}
 case 'double':{around(ctx,w,h,()=>{const s=1.08-.08*IO(p);ctx.scale(s,s)});fade(ctx,Math.pow(IO(p),1.2));return true}
 case 'grain':{over(ctx,()=>{for(let i=0;i<500;i++){ctx.globalAlpha=a*.35*R(i,slot);ctx.fillStyle=R(i,slot+1)>.5?'#fff':'#000';ctx.fillRect(R(i,slot+2)*w,R(i,slot+3)*h,2,2)}});fade(ctx,IO(p));return true}
 case 'shutter':{const r=hy*.55*q+1,rot=a*1.3;ctx.beginPath();for(let i=0;i<8;i++){const an=rot+i*Math.PI/4;ctx.lineTo(cx+Math.cos(an)*r,cy+Math.sin(an)*r)}ctx.closePath();ctx.clip();return true}
 case 'fire':{over(ctx,()=>{ctx.globalCompositeOperation='lighter';const top=h*(1-q*1.25);const g=ctx.createLinearGradient(0,h,0,top);g.addColorStop(0,'#ffe07a');g.addColorStop(.35,'#ff7a1a');g.addColorStop(.75,'#d1181860');g.addColorStop(1,'#0000');ctx.globalAlpha=Math.min(1,Math.sin(Math.PI*p)*1.4);ctx.fillStyle=g;ctx.fillRect(0,top-h*.1,w,h*1.2)});ctx.beginPath();ctx.moveTo(0,h);for(let x=0;x<=w;x+=w/24)ctx.lineTo(x,h*(1-q*1.1)+Math.sin(x*.02+p*14)*h*.03*Math.sin(Math.PI*p));ctx.lineTo(w,h);ctx.closePath();ctx.clip();return true}
 case 'smoke':{over(ctx,()=>{for(let i=0;i<10;i++){const x=w*R(i,1),y=h*R(i,2),r=hy*.2*(q+.1)*(.7+R(i,3));ctx.globalAlpha=a*.55;glow(ctx,x,y,r,'#cfcfd8','#cfcfd800')}});ctx.beginPath();for(let i=0;i<10;i++){const x=w*R(i,1),y=h*R(i,2),r=hy*.34*q*(.7+R(i,3));ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,7)}ctx.clip();return true}
 case 'dust':{over(ctx,()=>{for(let i=0;i<70;i++){const an=R(i,1)*Math.PI*2,d=hy*.6*q*(.3+R(i,2));ctx.globalAlpha=a*(.5+.5*R(i,3));ctx.fillStyle=R(i,4)>.5?'#e8d5b0':'#b59a74';ctx.beginPath();ctx.arc(cx+Math.cos(an)*d,cy+Math.sin(an)*d,2+R(i,5)*w*.012*(1+q),0,7);ctx.fill()}glow(ctx,cx,cy,hy*.4*a+1,'#ffffffc0','#fff0')});around(ctx,w,h,()=>{const s=1.1-.1*q;ctx.scale(s,s)});fade(ctx,Math.min(1,q*1.5));return true}
 case 'splash':{over(ctx,()=>{ctx.strokeStyle='#bfe9ff';ctx.lineWidth=Math.max(2,w*.006);for(let k=0;k<3;k++){ctx.globalAlpha=a*.8;ctx.beginPath();ctx.arc(cx,h,hy*q*(.9-k*.13),Math.PI,Math.PI*2);ctx.stroke()}for(let i=0;i<40;i++){const an=-Math.PI*(.1+.8*R(i,1)),d=hy*.8*q*(.4+R(i,2));ctx.globalAlpha=a;ctx.fillStyle='#d8f3ff';ctx.beginPath();ctx.arc(cx+Math.cos(an)*d,h+Math.sin(an)*d,2+R(i,3)*w*.01,0,7);ctx.fill()}});ctx.beginPath();ctx.arc(cx,h,hy*q*.95+1,0,7);ctx.clip();return true}
 case 'ink':{const pts=[[.5,.5],[.2,.3],[.8,.7],[.25,.8],[.8,.25]];over(ctx,()=>{ctx.fillStyle='#07040d';ctx.globalAlpha=.95;ctx.beginPath();pts.forEach((pt,i)=>{const r=hy*.55*q*(.7+R(i,1)*.6)*1.1;ctx.moveTo(pt[0]*w+r,pt[1]*h);ctx.arc(pt[0]*w,pt[1]*h,r,0,7)});ctx.fill()});ctx.beginPath();pts.forEach((pt,i)=>{const r=hy*.55*q*(.7+R(i,1)*.6);ctx.moveTo(pt[0]*w+r,pt[1]*h);ctx.arc(pt[0]*w,pt[1]*h,r,0,7)});ctx.clip();return true}
 case 'energy':{over(ctx,()=>{ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.sin(Math.PI*Math.min(1,p*1.2));glow(ctx,cx,cy,hy*.6*(.3+p),'#7ff3ff','#ff3fb400');ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(2,w*.004);for(let i=0;i<18;i++){const an=i*Math.PI/9+p;ctx.beginPath();ctx.moveTo(cx+Math.cos(an)*hy*.1*q,cy+Math.sin(an)*hy*.1*q);ctx.lineTo(cx+Math.cos(an)*hy*(.15+.5*q),cy+Math.sin(an)*hy*(.15+.5*q));ctx.stroke()}});around(ctx,w,h,()=>{const s=1.3-.3*q;ctx.scale(s,s)});fade(ctx,Math.min(1,q*2));return true}
 case 'dissolve':{const cols=22,rowsN=Math.max(4,Math.round(cols*h/w)),cw=w/cols,ch=h/rowsN;ctx.beginPath();for(let r=0;r<rowsN;r++)for(let c=0;c<cols;c++){const k=clamp(q*1.8-R(r*41+c)*.8,0,1),rad=Math.hypot(cw,ch)*.55*k;if(rad>.5){ctx.moveTo(c*cw+cw/2+rad,r*ch+ch/2);ctx.arc(c*cw+cw/2,r*ch+ch/2,rad,0,7)}}ctx.clip();return true}
 case 'portal':{const r=hy*.55*Math.pow(q,1.4)+1;over(ctx,()=>{ctx.globalCompositeOperation='lighter';ctx.lineWidth=Math.max(4,w*.014);const g=ctx.createLinearGradient(cx-r,0,cx+r,0);g.addColorStop(0,'#ff3fb4');g.addColorStop(1,'#7f5cff');ctx.strokeStyle=g;ctx.shadowColor='#ff3fb4';ctx.shadowBlur=30;ctx.globalAlpha=Math.min(1,a*2+.2);ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke()});ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.clip();around(ctx,w,h,()=>{ctx.rotate(a*.8);const s=1+a*.3;ctx.scale(s,s)});return true}
 case 'morph':{around(ctx,w,h,()=>{const s=1.1-.1*IO(p);ctx.scale(s,s);ctx.rotate((1-IO(p))*.03)});fade(ctx,IO(p));return true}
 case 'match':{around(ctx,w,h,()=>{const s=1.5-.5*q;ctx.scale(s,s)});fade(ctx,Math.min(1,q*1.8));return true}
 }
 return false;
}
