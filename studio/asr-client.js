import {enhanceSpeech} from './asr-audio.js?v=aud-1';
import {readCheckpoint,saveCheckpoint,clearCheckpoint} from './asr-checkpoint.js?v=nav-22';

export function prepareSpeech(samples){
 let energy=0;
 for(const value of samples)energy+=value*value;
 if(Math.sqrt(energy/Math.max(1,samples.length))<.0001){
  throw Error('Segnale audio troppo debole. Prova Dal file o importa una traccia audio separata.');
 }
 return enhanceSpeech(samples);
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
  if(lowMemory&&model==='small')model='base';
  const hash=await crypto.subtle.digest('SHA-256',samples);
  const digest=Array.from(new Uint8Array(hash),value=>value.toString(16).padStart(2,'0')).join('');
  const key=['precision-2',language,model,wordTimestamps,digest].join(':');
  if(signal?.aborted)throw abortError();
  if(results.has(key)){
   progress('Trascrizione già disponibile · riutilizzo risultato');
   return structuredClone(results.get(key));
  }
  const resume=await readCheckpoint(key);
  if(signal?.aborted)throw abortError();
  if(resume)progress('Riprendo l’analisi da '+Math.round(resume.nextStart)+' secondi');
  return await new Promise((resolve,reject)=>{
   clearTimeout(idle);
   const worker=sharedWorker||new Worker(new URL('./asr-worker.js?v=precision-2',import.meta.url),{type:'module'});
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
   const stalled=()=>finish(reject,Error('Il motore AI si è fermato. Premi Riprova per riprendere dall’ultimo avanzamento salvato.'),true);
   const watch=()=>{
    clearTimeout(timer);
    timer=setTimeout(stalled,180000);
   };
   signal?.addEventListener('abort',abort,{once:true});
   worker.onerror=worker.onmessageerror=stalled;
   worker.onmessage=({data})=>{
    watch();
    if(data.type==='checkpoint'){
     saveCheckpoint(key,data.result);
     onPartial(data.result);
    }else if(data.type==='progress'){
     progress(data.text);
    }else if(data.type==='result'){
     clearCheckpoint(key);
     results.set(key,structuredClone(data.result));
     while(results.size>3)results.delete(results.keys().next().value);
     finish(resolve,data.result);
    }else if(data.type==='error')finish(reject,Error(data.text),true);
   };
   if(signal?.aborted){abort();return}
   watch();
   try{worker.postMessage({samples,language,model,wordTimestamps,resume,lowMemory},[samples.buffer])}
   catch(error){finish(reject,error,true)}
  });
 }finally{pending=false}
}

if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&!pending)disposeWorker();
});
