// KORE Auto: capisce una richiesta scritta e pianifica i tagli sul ritmo (modulo puro, testabile)
export const STYLE_CATEGORY={sport:'koreSport',dj:'koreDj',street:'koreStreet',cinema:'koreCinema',social:'koreSocial'};
export const STYLE_LABEL={sport:'Sport',dj:'DJ / Party',street:'Street',cinema:'Cinema',social:'Social'};
const RULES=[
 ['sport',/sport|calcio|\bgol\b|goal|palestra|allenament|fitness|corsa|basket|partita|highlight|atleta/],
 ['dj',/\bdj\b|festa|party|disco|\bclub\b|notte|serata|rave|compleanno|concerto/],
 ['street',/street|urban|hip.?hop|\brap\b|skate|strada|graffit|trap|moto|auto\b/],
 ['cinema',/cinema|film|epic|trailer|dramm|viaggio|paesagg|natura|romantic|matrimonio|ricord|vacanz|mare|montagna/],
 ['social',/social|reel|tiktok|trend|vlog|moda|outfit|shopping|storia|prodotto|pubblicit/]
];
const PACE_DEFAULT={sport:'fast',dj:'fast',street:'medium',cinema:'slow',social:'medium'};
export const PACE_RANGE={fast:[.5,1.4],medium:[1,2.6],slow:[2.2,5]};
export function parseRequest(text=''){
 const t=String(text||'').toLowerCase();let style=null;
 for(const [name,re] of RULES)if(re.test(t)){style=name;break}
 let pace=null;
 if(/veloc|energic|dinamic|ritmat|adrenal|frenetic|esplosiv|carica|serrat/.test(t))pace='fast';
 else if(/\blent|calm|dolce|rilass|emozion|nostalg|elegant|soft/.test(t))pace='slow';
 else if(/medi[oa]|normale/.test(t))pace='medium';
 let seconds=null,m=t.match(/(\d+(?:[.,]\d+)?)\s*(?:min\b|minut)/);
 if(m)seconds=Number(m[1].replace(',','.'))*60;
 else if(m=t.match(/(\d+(?:[.,]\d+)?)\s*(?:s\b|sec|second)/))seconds=Number(m[1].replace(',','.'));
 if(seconds!=null)seconds=Math.max(3,Math.min(180,seconds));
 let title=null;const q=String(text||'').match(/["“«]([^"”»]{2,40})["”»]/)||String(text||'').match(/titolo\s*[:=]?\s*([^,.;\n]{2,40})/i);
 if(q)title=q[1].trim();
 const intensity=/senza effett|pulit|minimal|semplic/.test(t)?'low':/tanti effett|molti effett|esplosiv|pazz|folle|estrem/.test(t)?'high':'normal';
 return {style,pace,seconds,title,intensity};
}
export function resolveSettings(req,fallbackStyle='social'){
 const style=req.style||fallbackStyle,pace=req.pace||PACE_DEFAULT[style]||'medium';
 return {...req,style,pace,range:PACE_RANGE[pace]};
}
// beats: istanti (s) dentro [0,total]; energy: valori 0..1 ogni energyStep secondi
export function planCuts({beats=[],total,minLen=1,maxLen=2.6,energy=[],energyStep=.5}){
 total=Math.max(.5,Number(total)||0);const cuts=[0];let cursor=0;const sorted=[...beats].filter(b=>b>0&&b<total).sort((a,b)=>a-b);
 while(total-cursor>maxLen*1.05){
  const next=sorted.find(b=>b>=cursor+minLen&&b<=cursor+maxLen);
  const at=next??Math.min(total,cursor+Math.max(minLen,(minLen+maxLen)/2));
  cuts.push(at);cursor=at;
 }
 if(total-cursor<minLen*.6&&cuts.length>1)cuts.pop();
 const scenes=[];
 for(let i=0;i<cuts.length;i++){
  const start=cuts[i],end=i+1<cuts.length?cuts[i+1]:total;
  const a=Math.floor(start/energyStep),b=Math.max(a+1,Math.ceil(end/energyStep));
  const slice=energy.slice(a,b);const e=slice.length?slice.reduce((s,v)=>s+v,0)/slice.length:.5;
  scenes.push({start,end,seconds:end-start,energy:e,onBeat:sorted.some(x=>Math.abs(x-start)<.06)});
 }
 return scenes;
}
