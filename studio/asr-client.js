import {enhanceSpeech} from './asr-audio.js?v=aud-1';
import {readCheckpoint,saveCheckpoint,clearCheckpoint} from './asr-checkpoint.js?v=nav-22';

const speechSources=new WeakMap();

export function prepareSpeech(samples){
 let energy=0;
 for(const value of samples)energy+=value*value;
 if(Math.sqrt(energy/Math.max(1,samples.length))<.0001){
  throw Error('Segnale audio troppo debole. Prova Dal file o importa una traccia audio separata.');
 }
 const prepared=enhanceSpeech(samples);
 speechSources.set(prepared,samples);
 return prepared;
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
  let checkpoint=await readCheckpoint(key);
  if(signal?.aborted)throw abortError();
  const original=speechSources.get(samples);
  let recovery=lowMemory&&checkpoint?.inferenceActive===true;
  if(checkpoint?.nextStart>0)progress('Riprendo l’analisi da '+Math.round(checkpoint.nextStart)+' secondi');
  if(recovery)progress('Preparazione della modalità Compatibilità dopo l’interruzione.');
  try{
   while(true){
    try{
     const result=await runWorker(samples,recovery);
     await clearCheckpoint(key);
     results.set(key,structuredClone(result));
     while(results.size>3)results.delete(results.keys().next().value);
     return result;
    }catch(error){
     if(signal?.aborted||!lowMemory||recovery||!original||!error.retryable)throw error;
     recovery=true;
     progress('Preparazione della modalità Compatibilità. Riprendo dall’ultimo segmento salvato.');
     samples=enhanceSpeech(original);
    }
   }
  }finally{
   // A cancellation or a handled error leaves the checkpoint available for a normal retry.
   if(checkpoint?.inferenceActive)await saveCheckpoint(key,{...checkpoint,inferenceActive:false});
  }

  function runWorker(input,compatible){
   return new Promise((resolve,reject)=>{
    if(signal?.aborted){reject(abortError());return}
    clearTimeout(idle);
    const worker=sharedWorker||new Worker(new URL('./asr-worker.js?v=recovery-1',import.meta.url),{type:'module'});
    sharedWorker=worker;
    let timer,finished=false,inference=false;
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
    const stalled=()=>{
     const error=Error('Il motore AI si è fermato. L’avanzamento è salvato. Premi Riprova per riprendere.');
     error.retryable=true;
     finish(reject,error,true);
    };
    const watch=()=>{
     clearTimeout(timer);
     timer=setTimeout(stalled,lowMemory&&inference?65000:120000);
    };
    signal?.addEventListener('abort',abort,{once:true});
    worker.onerror=event=>{event.preventDefault();stalled()};
    worker.onmessageerror=stalled;
    worker.onmessage=({data})=>{
     if(data.type==='checkpoint'){
      checkpoint={...data.result,inferenceActive:lowMemory};
      saveCheckpoint(key,checkpoint);
      onPartial(data.result);
     }else if(data.type==='progress'){
      if(lowMemory&&!inference&&/^Trascrizione \d/.test(data.text)){
       inference=true;
       checkpoint={...checkpoint,inferenceActive:true};
       saveCheckpoint(key,checkpoint);
      }
      progress(data.text);
     }else if(data.type==='result'){
      checkpoint=null;
      finish(resolve,data.result);
      return;
     }else if(data.type==='error'){
      const error=Error(data.text);
      error.retryable=inference;
      finish(reject,error,true);
      return;
     }
     watch();
    };
    watch();
    try{
     worker.postMessage({samples:input,language,model:compatible?'tiny':model,wordTimestamps,resume:checkpoint,lowMemory,compatible},[input.buffer]);
    }catch(error){finish(reject,error,true)}
   });
  }
 }finally{pending=false}
}

if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&!pending)disposeWorker();
});
