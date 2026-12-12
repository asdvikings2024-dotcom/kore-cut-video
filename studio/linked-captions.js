// Source times stay in the original file's coordinate system.
export function syncLinkedCaptions(project,previous){
 for(const caption of project.clips){
  if(!caption.transcriptSource||!Array.isArray(caption.transcriptCues))continue;
  const source=project.clips.find(clip=>clip.id===caption.transcriptSource);
  const old=previous.get(caption.transcriptSource);
  if(!source||!old)continue;
  caption.start+=source.start-old.start;
  if(source.in!==old.in)caption.in=source.in;
  if(source.out!==old.out)caption.out=source.out;
  if(source.speed!==old.speed)caption.speed=source.speed||1;
 }
}
