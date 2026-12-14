export function subtitleSource(project,selected,getMedia,time){
 const usable=clip=>clip&&['video','audio'].includes(getMedia(clip)?.kind)&&getMedia(clip)?.blob;
 if(usable(selected))return selected;
 if(selected?.transcriptSource){
  const source=project.clips.find(clip=>clip.id===selected.transcriptSource);
  if(usable(source))return source;
 }
 const candidates=project.clips.filter(usable);
 const active=candidates.filter(clip=>time>=clip.start&&time<clip.start+(clip.out-clip.in)/(clip.speed||1));
 const videos=active.filter(clip=>getMedia(clip).kind==='video');
 if(videos.length===1)return videos[0];
 if(active.length===1)return active[0];
 if(candidates.length===1)return candidates[0];
 return null;
}
