import {enhanceSpeech} from './asr-audio.js?v=aud-3';
import {readCheckpoint,saveCheckpoint,clearCheckpoint} from './asr-checkpoint.js?v=nav-22';

export function prepareSpeech(samples){
 let energy=0;
 for(const value of samples)energy+=value*value;
 if(Math.sqrt(energy/Math.max(1,samples.length))<.00002){
  throw Error('Nell’audio non c’è praticamente nulla (silenzio digitale). Controlla che il video abbia l’audio acceso.');
 }
 const info={};const out=enhanceSpeech(samples,info);window.koreAsrAudio=info;return out;
}

let sharedWorker=null,pending=false,idle=null;
const results=new Map();
const abortError=()=>new DOMException('Analisi annullata','AbortError');

function disposeWorker(){
 clearTimeout(idle);
 sharedWorker?.terminate();
 sharedWorker=null;
}

export async function transcribeInWorker(samples,{language,model,wordTimestamps=false,progress=()=>{},onPartial=()=>{},signal}){
 if(signal?.aborted)throw abortError();
 if(pending)throw Error('Un’altra analisi è in corso');
 pending=true;
 try{
  const lowMemory=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let smallBad=false;try{smallBad=localStorage.getItem('koreAsrSmallBad')==='1'}catch{}
  if(lowMemory&&model==='small')model='base'; // small manda in crash Safari su iPhone: mai su iOS
  // Protezione anti-crash (iPhone/iPad): il primo giro usa il modello leggero; dopo un blocco resta in modalità sicura.
  const phone=/iPhone|iPod/.test(navigator.userAgent);let safe=false;
  try{safe=localStorage.getItem('koreAsrSafe')==='1'}catch{}
  if(lowMemory&&model!=='small'&&(safe||(phone&&localStorage.getItem('koreAsrTinyOk')!=='1'))&&model!=='tiny'){model='tiny';progress('Modalità sicura per questo telefono: uso il modello leggero')}
  const crumb=(stage)=>{try{localStorage.setItem('koreAsrCrumb',JSON.stringify({s:String(stage).slice(0,60),t:Date.now(),m:model}))}catch{}};
  crumb('Preparazione audio');
  const hash=await crypto.subtle.digest('SHA-256',samples);
  const digest=Array.from(new Uint8Array(hash),value=>value.toString(16).padStart(2,'0')).join('');
  const key=['precision-6',language,model,wordTimestamps,digest].join(':');
  if(signal?.aborted)throw abortError();
  if(results.has(key)){
   progress('Trascrizione già disponibile · riutilizzo risultato');
   return structuredClone(results.get(key));
  }
  let checkpoint=await readCheckpoint(key);
  if(signal?.aborted)throw abortError();
  const chunks=checkpoint?.chunks?.slice()||[];
  let lastSavedAt=-Infinity;
  if(checkpoint?.nextStart>0)progress('Riprendo l’analisi da '+Math.round(checkpoint.nextStart)+' secondi');
  try{
   const result=await runWorker();
   try{localStorage.removeItem('koreAsrCrumb');if(model==='tiny')localStorage.setItem('koreAsrTinyOk','1');else localStorage.removeItem('koreAsrSafe')}catch{}
   await clearCheckpoint(key);
   results.set(key,structuredClone(result));
   while(results.size>3)results.delete(results.keys().next().value);
   return result;
  }finally{
   try{localStorage.removeItem('koreAsrCrumb')}catch{}
   if(checkpoint)await saveCheckpoint(key,{...checkpoint,chunks});
  }

  function runWorker(){
   return new Promise((resolve,reject)=>{
    if(signal?.aborted){reject(abortError());return}
    clearTimeout(idle);
    const worker=sharedWorker||new Worker(new URL('./asr-worker.js?v=recovery-4',import.meta.url),{type:'module'});
    sharedWorker=worker;
    let timer,finished=false;
    const finish=(settle,value,destroy=false)=>{
     if(finished)return;
     finished=true;
     clearTimeout(timer);
     signal?.removeEventListener('abort',abort);
     worker.onmessage=worker.onerror=worker.onmessageerror=null;
     if(destroy||lowMemory)disposeWorker();
     else idle=setTimeout(disposeWorker,120000);
     settle(value);
    };
    const abort=()=>finish(reject,abortError(),true);
    const stalled=()=>finish(reject,Error('Il motore dei sottotitoli non risponde più.'),true);
    const watch=()=>{
     clearTimeout(timer);
     timer=setTimeout(stalled,120000);
    };
    signal?.addEventListener('abort',abort,{once:true});
    worker.onerror=event=>{event.preventDefault();stalled()};
    worker.onmessageerror=stalled;
    let lastCrumb=0;
    worker.onmessage=({data})=>{
     if(Date.now()-lastCrumb>700){lastCrumb=Date.now();crumb(data.text||data.type)}
     if(data.type==='checkpoint'){
      chunks.push(...data.result.chunks);
      checkpoint={...data.result,chunks};
      if(performance.now()-lastSavedAt>=5000){
       lastSavedAt=performance.now();
       saveCheckpoint(key,{...checkpoint,chunks:chunks.slice()});
      }
      onPartial(checkpoint);
     }else if(data.type==='progress'){
      progress(data.text);
     }else if(data.type==='result'){
      checkpoint=null;
      finish(resolve,data.result);
      return;
     }else if(data.type==='error'){
      finish(reject,Error(data.text),true);
      return;
     }
     watch();
    };
    watch();
    try{
     worker.postMessage({samples,language,model,wordTimestamps,resume:checkpoint,lowMemory},[samples.buffer]);
    }catch(error){finish(reject,error,true)}
   });
  }
 }finally{pending=false}
}

if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&!pending)disposeWorker();
});
