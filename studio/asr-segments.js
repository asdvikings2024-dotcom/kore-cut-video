import {suspiciousRepetition,hallucinated,hasSpeechActivity} from './asr-quality.js?v=2765088';
import {boostWindow} from './asr-audio.js?v=2765088';
// Analyze independent windows so one bad decoder continuation cannot contaminate the rest.
// With wordTimestamps the model returns one chunk per word (real alignment). A window that the model
// cannot align falls back to phrase timestamps and the result reports estimated timing.
const RATE=16000;
// Pick the quietest 100 ms near the ideal cut so a word is not split between two windows.
export function quietestCut(samples,ideal,total,span=3){
 const lo=Math.max(.5,ideal-span),hi=Math.min(total-.5,ideal+span);if(!(hi>lo))return ideal;
 const frame=Math.round(RATE*.1);let best=ideal,bestScore=Infinity;
 // Measure around the boundary, and prefer a nearby pause when multiple cuts are equally quiet.
 // This also avoids repeatedly choosing the earliest point of a flat (or silent) interval.
 const candidates=[ideal];for(let i=1;i<=Math.ceil(span*10);i++)candidates.push(ideal-i*.1,ideal+i*.1);
 for(const t of candidates){
  if(t<lo||t>hi)continue;
  const a=Math.max(0,Math.round(t*RATE-frame/2)),b=Math.min(samples.length,a+frame);let e=0;
  for(let i=a;i<b;i++)e+=samples[i]*samples[i];
  const rms=Math.sqrt(e/Math.max(1,b-a)),score=rms+.0003*Math.abs(ideal-t)/Math.max(span,.1);
  if(score<bestScore-1e-9){bestScore=score;best=t}
 }
 return best;
}
export async function recognizeSegments(model,samples,{language,wordTimestamps=false,progress=()=>{},checkpoint=()=>{},resume=null,windowSeconds=20,maxTokens=256}={}){
 const total=samples.length/RATE,validResume=resume?.totalSamples===samples.length&&Array.isArray(resume.chunks)&&resume.nextStart>=0&&resume.nextStart<=total,chunks=validResume?resume.chunks.slice():[];
 let estimated=validResume?!!resume.timingEstimated:false,retries=0,wordWindows=validResume?resume.wordWindows||0:0,phraseWindows=validResume?resume.phraseWindows||0:0;
 const base={...(language&&language!=='auto'?{language}:{}),task:'transcribe',chunk_length_s:0,max_new_tokens:maxTokens};
 async function transcribe(audio){
  if(wordTimestamps){try{const r=await model(audio,{...base,return_timestamps:'word'});if(Array.isArray(r.chunks)&&r.chunks.length)return {result:r,word:true}}catch(e){/* retry word alignment on next window */}}
  return {result:await model(audio,{...base,return_timestamps:true}),word:false};
 }
 async function window(from,to,depth=0,boosted=false){
  const left=Math.max(0,from-.8),right=Math.min(total,to+.8);let audio=samples.slice(Math.floor(left*RATE),Math.ceil(right*RATE));if(boosted)audio=boostWindow(audio);
  let energy=0;for(const v of audio)energy+=v*v;if(Math.sqrt(energy/Math.max(1,audio.length))<.003)return;
  let {result,word}=await transcribe(audio);
  if(hallucinated(result.text))result={text:'',chunks:[]};else if(Array.isArray(result.chunks))result={...result,chunks:result.chunks.filter(c=>!hallucinated(c.text))};
  // tratto con voce ma senza testo (rumore, voce lontana): lo riprovo a pezzi più corti e con più volume
  if(!String(result.text||'').trim()&&!(result.chunks||[]).length&&depth<2&&to-from>4&&hasSpeechActivity(audio)){retries++;progress('Voce debole in questo tratto: riprovo con più volume…');const middle=(from+to)/2;await window(from,middle,depth+1,true);await window(middle,to,depth+1,true);return}
  if(suspiciousRepetition(result.text)&&depth<1){retries++;const middle=(from+to)/2;progress('Rianalisi di un tratto ripetuto…');await window(from,middle,depth+1,boosted);await window(middle,to,depth+1,boosted);return}
  if(!Array.isArray(result.chunks)||!result.chunks.length){estimated=true;phraseWindows++;const text=String(result.text||'').trim();if(text)chunks.push({text,timestamp:[from,to]});return}
  const before=chunks.length;for(const part of result.chunks){if(!String(part.text||'').trim())continue;const stamp=part.timestamp||[],a=stamp[0],b=stamp[1];const validA=a!=null&&Number.isFinite(Number(a)),validB=b!=null&&Number.isFinite(Number(b));if(!validA||!validB)estimated=true;const start=validA?Math.max(0,left+Number(a)):from,end=validB?Math.min(total,left+Number(b)):to;if(end<start||(!word&&end===start))continue;const midpoint=(start+end)/2;if(midpoint<from||midpoint>=to)continue;chunks.push({text:String(part.text).trim(),timestamp:word?[start,end]:[Math.max(from,start),Math.min(to,end)]})}
  if(chunks.length===before&&!word&&String(result.text||'').trim()){estimated=true;phraseWindows++;chunks.push({text:String(result.text).trim(),timestamp:[from,to]});return}
  if(chunks.length>before){if(word)wordWindows++;else{phraseWindows++;if(wordTimestamps)estimated=true}}
 }
 let start=validResume?resume.nextStart:0;
 while(start<total-.01){
  const margin=Math.min(2,windowSeconds/4);
  const to=total-start<=windowSeconds+margin?total:Math.min(total,Math.max(start+windowSeconds-margin,quietestCut(samples,start+windowSeconds,total,margin)));
  progress('Trascrizione '+Math.round(start)+'–'+Math.round(to)+' s / '+Math.round(total)+' s');
  await window(start,to);
  checkpoint({chunks:chunks.slice(),timingEstimated:estimated,nextStart:to,totalSamples:samples.length,wordWindows,phraseWindows});
  start=to;
 }
 chunks.sort((a,b)=>a.timestamp[0]-b.timestamp[0]);
 const wordAligned=wordTimestamps&&wordWindows>0;
 return {text:chunks.map(c=>c.text).join(' '),chunks,timingEstimated:estimated,phraseTiming:!wordAligned,wordAligned,retries};
}
