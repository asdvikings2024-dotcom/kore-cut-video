// Muxer MP4 minimale (H.264 + AAC) per l'esportazione non in tempo reale di KORE.
// Niente B-frame: i campioni video devono arrivare in ordine di timestamp. moov prima di mdat (avvio rapido).
const enc=new TextEncoder();
const u8=(...a)=>Uint8Array.from(a);
const u16=n=>u8(n>>8&255,n&255);
const u32=n=>u8(n>>>24&255,n>>>16&255,n>>>8&255,n&255);
const str=s=>enc.encode(s);
const cat=(...parts)=>{const list=parts.flat(),len=list.reduce((a,p)=>a+p.length,0),out=new Uint8Array(len);let o=0;for(const p of list){out.set(p,o);o+=p.length}return out};
const box=(type,...c)=>{const body=cat(c);return cat(u32(body.length+8),str(type),body)};
const full=(type,ver,flags,...c)=>box(type,u8(ver,flags>>16&255,flags>>8&255,flags&255),...c);
const zeros=n=>new Uint8Array(n);
const MATRIX=cat(u32(0x10000),u32(0),u32(0),u32(0),u32(0x10000),u32(0),u32(0),u32(0),u32(0x40000000));
const desc=(tag,...c)=>{const body=cat(c);return cat(u8(tag,body.length),body)};

function runs(counts){const out=[];let first=1;let i=0;while(i<counts.length){let j=i;while(j<counts.length&&counts[j]===counts[i])j++;out.push([first,counts[i]]);first+=j-i;i=j}return out}

export class Mp4Muxer{
 constructor({width,height,avcC,audio=null,videoTimescale=90000}){
  this.w=width;this.h=height;this.avcC=avcC;this.audio=audio;this.vts=videoTimescale;
  this.v={data:[],ts:[],key:[]};this.a={data:[]};this.lastTs=-1;
 }
 addVideo(data,timestampUs,isKey){
  if(timestampUs<=this.lastTs&&this.v.data.length)throw new Error('Ordine dei fotogrammi non valido (B-frame)');
  this.lastTs=timestampUs;this.v.data.push(data);this.v.ts.push(timestampUs);this.v.key.push(!!isKey);
 }
 addAudio(data){this.a.data.push(data)}
 // sposta i campioni in gruppi (chunk) di n campioni
 _chunks(list,n){const out=[];for(let i=0;i<list.length;i+=n)out.push(list.slice(i,i+n));return out}
 finish(totalDurationUs){
  const V=this.v,A=this.a,vn=V.data.length;if(!vn)throw new Error('Nessun fotogramma video');
  // durate video in timescale
  const vticks=V.ts.map(t=>Math.round(t*this.vts/1e6)),vdur=[];
  for(let i=0;i<vn;i++)vdur.push(i<vn-1?Math.max(1,vticks[i+1]-vticks[i]):(vn>1?vdur[i-1]:Math.round(this.vts/30)));
  const vTotal=vdur.reduce((a,b)=>a+b,0),fps=Math.max(1,Math.round(1e6/((V.ts[vn-1]-V.ts[0])/Math.max(1,vn-1)||33333)));
  const vChunkN=fps,vChunks=this._chunks(V.data,vChunkN);
  const hasA=!!this.audio&&A.data.length>0,aN=hasA?A.data.length:0,aRate=this.audio?.sampleRate||48000;
  const aChunkN=Math.max(1,Math.round(aRate/1024)),aChunks=hasA?this._chunks(A.data,aChunkN):[];
  const aTotal=aN*1024;
  // ordine nel mdat: alterna i chunk per tempo
  const order=[];let vi=0,ai=0;
  while(vi<vChunks.length||ai<aChunks.length){
   const vTime=vi<vChunks.length?(V.ts[vi*vChunkN]/1e6):Infinity,aTime=ai<aChunks.length?(ai*aChunkN*1024/aRate):Infinity;
   if(vTime<=aTime){order.push(['v',vi++])}else order.push(['a',ai++])}
  const build=(offV,offA)=>{
   const movieMs=Math.round((totalDurationUs?totalDurationUs/1000:Math.max(vTotal/this.vts*1000,aTotal/aRate*1000)));
   const track=(id,kind,timescale,dur,stbl,w,h)=>box('trak',
    full('tkhd',0,3,u32(0),u32(0),u32(id),u32(0),u32(Math.round(dur/timescale*1000)),zeros(8),u16(0),u16(0),u16(kind==='soun'?0x100:0),u16(0),MATRIX,u32(w<<16),u32(h<<16)),
    box('mdia',full('mdhd',0,0,u32(0),u32(0),u32(timescale),u32(dur),u16(0x55c4),u16(0)),
     full('hdlr',0,0,u32(0),str(kind),zeros(12),str(kind==='vide'?'KORE Video\0':'KORE Audio\0')),
     box('minf',kind==='vide'?full('vmhd',0,1,u16(0),zeros(6)):full('smhd',0,0,u16(0),u16(0)),
      box('dinf',full('dref',0,0,u32(1),full('url ',0,1))),stbl)));
   // --- video
   const sync=[];V.key.forEach((k,i)=>{if(k)sync.push(i+1)});
   const stts=[];{let i=0;while(i<vn){let j=i;while(j<vn&&vdur[j]===vdur[i])j++;stts.push([j-i,vdur[i]]);i=j}}
   const vcnt=vChunks.map(c=>c.length);
   const vstbl=box('stbl',
    full('stsd',0,0,u32(1),box('avc1',zeros(6),u16(1),u16(0),u16(0),zeros(12),u16(this.w),u16(this.h),u32(0x480000),u32(0x480000),u32(0),u16(1),zeros(32),u16(0x18),u16(0xffff),box('avcC',this.avcC))),
    full('stts',0,0,u32(stts.length),...stts.map(([c,d])=>cat(u32(c),u32(d)))),
    full('stss',0,0,u32(sync.length||1),...(sync.length?sync:[1]).map(u32)),
    full('stsc',0,0,u32(runs(vcnt).length),...runs(vcnt).map(([f,n])=>cat(u32(f),u32(n),u32(1)))),
    full('stsz',0,0,u32(0),u32(vn),...V.data.map(d=>u32(d.length))),
    full('stco',0,0,u32(offV.length),...offV.map(u32)));
   const traks=[track(1,'vide',this.vts,vTotal,vstbl,this.w,this.h)];
   if(hasA){
    const asc=this.audio.asc,ch=this.audio.channels||2;
    const esds=full('esds',0,0,desc(3,u16(0),u8(0),desc(4,u8(0x40,0x15),u8(0,0,0),u32(0),u32(this.audio.bitrate||128000),desc(5,asc)),desc(6,u8(2))));
    const acnt=aChunks.map(c=>c.length);
    const astbl=box('stbl',
     full('stsd',0,0,u32(1),box('mp4a',zeros(6),u16(1),zeros(8),u16(ch),u16(16),u16(0),u16(0),u32(aRate*65536>>>0),esds)),
     full('stts',0,0,u32(1),u32(aN),u32(1024)),
     full('stsc',0,0,u32(runs(acnt).length),...runs(acnt).map(([f,n])=>cat(u32(f),u32(n),u32(1)))),
     full('stsz',0,0,u32(0),u32(aN),...A.data.map(d=>u32(d.length))),
     full('stco',0,0,u32(offA.length),...offA.map(u32)));
    traks.push(track(2,'soun',aRate,aTotal,astbl,0,0));
   }
   return box('moov',full('mvhd',0,0,u32(0),u32(0),u32(1000),u32(movieMs),u32(0x10000),u16(0x100),u16(0),zeros(8),MATRIX,zeros(24),u32(hasA?3:2)),...traks);
  };
  const ftyp=box('ftyp',str('isom'),u32(512),str('isom'),str('iso2'),str('avc1'),str('mp41'));
  const dummyV=vChunks.map(()=>0),dummyA=aChunks.map(()=>0);
  const moovLen=build(dummyV,dummyA).length;
  let pos=ftyp.length+moovLen+8;const offV=[],offA=[],parts=[];
  for(const [k,i] of order){const list=k==='v'?vChunks[i]:aChunks[i];(k==='v'?offV:offA).push(pos);for(const d of list){parts.push(d);pos+=d.length}}
  if(pos>0xFFFFFFFF)throw new Error('File troppo grande per MP4 a 32 bit');
  const mdatSize=pos-(ftyp.length+moovLen);
  const out=[ftyp,build(offV,offA),cat(u32(mdatSize),str('mdat')),...parts];
  return new Blob(out,{type:'video/mp4'});
 }
}

// Descrizione AudioSpecificConfig per AAC-LC
export function aacConfig(sampleRate,channels){
 const rates=[96000,88200,64000,48000,44100,32000,24000,22050,16000,12000,11025,8000,7350],sfi=Math.max(0,rates.indexOf(sampleRate));
 const v=(2<<11)|(sfi<<7)|(channels<<3);return u8(v>>8&255,v&255);
}
