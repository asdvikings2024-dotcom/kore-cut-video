import {recognizeSegments} from './asr-segments.js?v=precision-1';
import {suspiciousRepetition} from './asr-quality.js?v=speed-13';
let model=null,modelKey=null;
self.onmessage=async({data})=>{try{
 const send=text=>self.postMessage({type:'progress',text});
 send('Preparazione del motore AI…');
 const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/+esm');env.allowLocalModels=false;env.backends.onnx.wasm.numThreads=1;
 async function load(key){if(model&&modelKey===key){send('AI già pronta · riutilizzo del modello');return}await model?.dispose();model=null;send('Caricamento AI sul dispositivo…');model=await pipeline('automatic-speech-recognition',key,{device:'wasm',dtype:'q8',progress_callback:e=>{if(e.status==='progress')send('Download '+(e.file||'modello')+' · '+Math.round(e.progress||0)+'%')}});modelKey=key}
 const MODELS={tiny:'Xenova/whisper-tiny',base:'Xenova/whisper-base',small:'Xenova/whisper-small'};const tiny=data.model==='tiny',words=!!data.wordTimestamps;
 const want=data.lowMemory?(data.model==='tiny'?MODELS.tiny:data.model==='small'?MODELS.small:MODELS.base):Object.values(MODELS).includes(data.resume?.modelKey)?data.resume.modelKey:MODELS[data.model]||MODELS.base;
 const chain=data.lowMemory?(want===MODELS.small?[MODELS.small,MODELS.base]:[want]):want===MODELS.small?[MODELS.small,MODELS.base,MODELS.tiny]:want===MODELS.base?[MODELS.base,MODELS.tiny]:[MODELS.tiny];
 let lastCheckpoint=data.resume,sentChunks=data.resume?.chunks?.length||0;
 const checkpoint=result=>{
  lastCheckpoint={...result,modelKey};
  self.postMessage({type:'checkpoint',result:{...lastCheckpoint,chunks:result.chunks.slice(sentChunks)}});
  sentChunks=result.chunks.length;
 };
 let result=null,lastErr=null;
 for(let n=0;n<chain.length&&!result;n++){
  const key=chain[n],resume=lastCheckpoint;
  try{await load(key);result=await recognizeSegments(model,data.samples,{language:data.language,wordTimestamps:words,progress:send,resume,checkpoint,windowSeconds:data.lowMemory?(key===MODELS.tiny?12:18):20,maxTokens:data.lowMemory?(key===MODELS.tiny?140:180):256})}
  catch(err){lastErr=err;try{await model?.dispose()}catch{}model=null;modelKey=null;if(n+1<chain.length)send('Questo dispositivo non regge il modello '+key.split('-')[1]+' ('+String(err?.message||err).slice(0,80)+'): provo quello più leggero…')}
 }
 if(!result)throw lastErr||new Error('Trascrizione non riuscita');
 if(tiny&&!data.lowMemory&&suspiciousRepetition(result.text)){send('Risultato ripetuto: riprovo automaticamente con il modello accurato');await load('Xenova/whisper-base');result=await recognizeSegments(model,data.samples,{language:data.language,wordTimestamps:words,progress:send});result.upgradedModel=true}
 self.postMessage({type:'result',result})
}catch(e){self.postMessage({type:'error',text:e.message||String(e)})}};
