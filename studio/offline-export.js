// Esportazione "fluida": NON in tempo reale. Ogni fotogramma viene disegnato con calma (seek preciso delle sorgenti),
// codificato in H.264 con WebCodecs e inserito in un MP4 insieme all'audio mixato offline (AAC).
// Risultato: 30 fps esatti, nessuno scatto anche se il dispositivo è lento (basta più tempo).
import {Mp4Muxer,aacConfig} from './mp4-mux.js?v=44b4b62';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

async function pickVideoConfig(width,height,bitrate,fps){
 const px=width*height;
 const levels=px>2.2e6?['33']:['2A','28','1F'];
 const profiles=['64','4D','42'];
 for(const lv of levels)for(const pr of profiles){
  const codec='avc1.'+pr+(pr==='64'?'00':pr==='4D'?'40':'40')+lv;
  const cfg={codec,width,height,bitrate,framerate:fps,avc:{format:'avc'},latencyMode:'quality',bitrateMode:'variable'};
  try{const r=await VideoEncoder.isConfigSupported(cfg);if(r.supported)return cfg}catch{}
 }
 return null;
}
const AUDIO_CFG={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:192000};

// true se questo browser può fare l'esportazione fluida per questo progetto
export async function offlineSupported({width,height,needAudio,fps=30}){
 try{
  if(typeof VideoEncoder==='undefined'||typeof VideoFrame==='undefined')return {ok:false,why:'WebCodecs non disponibile'};
  if(width%2||height%2)return {ok:false,why:'dimensioni dispari'};
  if(!await pickVideoConfig(width,height,8e6,fps))return {ok:false,why:'H.264 non supportato'};
  if(needAudio){
   if(typeof AudioEncoder==='undefined'||typeof OfflineAudioContext==='undefined')return {ok:false,why:'audio AAC non disponibile'};
   const a=await AudioEncoder.isConfigSupported(AUDIO_CFG);if(!a.supported)return {ok:false,why:'AAC non supportato'};
  }
  return {ok:true};
 }catch(e){return {ok:false,why:e.message}}
}

// renderFrame(t) -> disegna sul canvas il fotogramma al tempo t (async, deve attendere i seek)
// mixAudio() -> AudioBuffer stereo 48k oppure null
export async function offlineExport({canvas,total,fps=30,bitrate,renderFrame,mixAudio,report,checkCancelled}){
 const width=canvas.width,height=canvas.height,N=Math.max(1,Math.ceil(total*fps)),frameUs=1e6/fps;
 const cfg=await pickVideoConfig(width,height,bitrate,fps);if(!cfg)throw new Error('Encoder H.264 non disponibile');
 let audio=null,audioErr=null;
 report('Preparazione dell’audio…');
 audio=await mixAudio();checkCancelled();
 let muxer=null,avcC=null,encErr=null,vcount=0,lastKey=-1;
 const pending=[];
 const venc=new VideoEncoder({
  output:(chunk,meta)=>{
   if(!avcC&&meta?.decoderConfig?.description)avcC=new Uint8Array(meta.decoderConfig.description instanceof ArrayBuffer?meta.decoderConfig.description:meta.decoderConfig.description.buffer?meta.decoderConfig.description.buffer.slice(meta.decoderConfig.description.byteOffset,meta.decoderConfig.description.byteOffset+meta.decoderConfig.description.byteLength):meta.decoderConfig.description);
   const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);pending.push({data,ts:chunk.timestamp,key:chunk.type==='key'});
  },
  error:e=>{encErr=e}
 });
 venc.configure(cfg);
 const started=performance.now();
 try{
  for(let i=0;i<N;i++){
   checkCancelled();if(encErr)throw encErr;
   while(document.hidden){report('Torna su KORE per continuare l’esportazione…');await sleep(500);checkCancelled()}
   const t=Math.min(i/fps,Math.max(0,total-1/(fps*2)));
   await renderFrame(t,i);
   const frame=new VideoFrame(canvas,{timestamp:Math.round(i*frameUs),duration:Math.round(frameUs)});
   const key=i===0||i-lastKey>=fps*2;if(key)lastKey=i;
   try{venc.encode(frame,{keyFrame:key})}finally{frame.close()}
   while(venc.encodeQueueSize>6){await sleep(4);if(encErr)throw encErr}
   if(i%6===0||i===N-1){
    const el=(performance.now()-started)/1000,done=i+1,eta=done>3?el/done*(N-done):0;
    const mm=Math.floor(eta/60),ss=Math.round(eta%60);
    report(Math.round(95*done/N)+'% · fotogramma '+done+' di '+N+(eta>2?' · mancano circa '+(mm?mm+' min ':'')+ss+' s':'')+' · Mantieni KORE aperto');
    await sleep(0);
   }
  }
  await venc.flush();if(encErr)throw encErr;
 }finally{try{venc.close()}catch{}}
 if(!avcC)throw new Error('Encoder senza configurazione AVC');
 // audio
 let asc=null,aacChunks=[];
 if(audio){
  report('96% · Codifica audio…');
  const aenc=new AudioEncoder({output:(chunk,meta)=>{const d=new Uint8Array(chunk.byteLength);chunk.copyTo(d);aacChunks.push(d);if(!asc&&meta?.decoderConfig?.description){const x=meta.decoderConfig.description;asc=new Uint8Array(x instanceof ArrayBuffer?x:x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength))}},error:e=>{audioErr=e}});
  try{
   aenc.configure(AUDIO_CFG);
   const ch=[audio.getChannelData(0),audio.numberOfChannels>1?audio.getChannelData(1):audio.getChannelData(0)],step=4096;
  for(let s=0;s<audio.length;s+=step){
   checkCancelled();if(audioErr)throw audioErr;
   const n=Math.min(step,audio.length-s),buf=new Float32Array(n*2);buf.set(ch[0].subarray(s,s+n),0);buf.set(ch[1].subarray(s,s+n),n);
   const ad=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(s*1e6/48000),data:buf});
   try{aenc.encode(ad)}finally{ad.close()}
   while(aenc.encodeQueueSize>20){await sleep(2);if(audioErr)throw audioErr}
  }
   await aenc.flush();if(audioErr)throw audioErr;
  }finally{if(aenc.state!=='closed')aenc.close()}
  if(!aacChunks.length)throw new Error('Codifica audio vuota');
 }
 report('98% · Creazione del file MP4…');
 muxer=new Mp4Muxer({width,height,avcC,audio:audio?{sampleRate:48000,channels:2,asc:asc||aacConfig(48000,2),bitrate:AUDIO_CFG.bitrate}:null});
 for(const p of pending)muxer.addVideo(p.data,p.ts,p.key);
 for(const a of aacChunks)muxer.addAudio(a);
 const blob=muxer.finish(Math.round(total*1e6));
 return {blob,extension:'mp4',frames:N,seconds:(performance.now()-started)/1000};
}
