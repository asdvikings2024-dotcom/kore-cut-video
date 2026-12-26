// Icone premium: set SVG duotone con gradiente e bagliore, al posto dei simboli testuali.
(()=>{
const G={pink:['#ff9ad0','#ff3d9a'],mint:['#9af5e0','#18c9a8'],amber:['#ffe0a0','#ff9d4a'],sky:['#a8e0ff','#4d8dff'],violet:['#d6b8ff','#8a5cff'],fuchsia:['#ffa8f0','#d63bff']};
const P=(d,o='')=>`<path d="${d}" ${o}/>`;
const I={
 upload:['pink',P('M12 16V5M7.5 9.5L12 5l4.5 4.5')+P('M5 15v2a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-2')],
 home:['pink',P('M4 11l8-7 8 7v8a1.5 1.5 0 0 1-1.5 1.5H15v-5h-6v5H5.5A1.5 1.5 0 0 1 4 19z','class=f')],
 bolt:['pink',P('M13.5 2L5 13.5h6L10 22l9-12h-6.5z','class=f')],
 folder:['fuchsia',P('M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z','class=f')],
 grid:['mint','<rect x="4" y="4" width="7" height="7" rx="2" class="f"/><rect x="13" y="4" width="7" height="7" rx="2" class="f"/><rect x="4" y="13" width="7" height="7" rx="2" class="f"/><rect x="13" y="13" width="7" height="7" rx="2" class="f"/>'],
 image:['sky','<rect x="3.5" y="4.5" width="17" height="15" rx="3" class="f"/><circle cx="9" cy="10" r="1.6" fill="#fff" stroke="none"/>'+P('M5 18l5-5 3 3 2-2 4 4','stroke="#fff"')],
 history:['fuchsia',P('M4.5 12a7.5 7.5 0 1 0 2.4-5.5')+P('M4 4.5V8h3.5')+P('M12 8v4.2l3 1.8')],
 magic2:['violet',P('M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9z','class=f')],
 plusbox:['pink',P('M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z','class=f')+P('M12 9v6M9 12h6','stroke="#fff"')],
 media:['pink',P('M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z','class=f')+P('M12 9v6M9 12h6','stroke="#fff"')],
 audio:['mint',P('M9 17.5V6.5l9-2v11','class=f')+'<circle cx="6.8" cy="17.6" r="2.4" class="f"/><circle cx="15.8" cy="15.6" r="2.4" class="f"/>'],
 overlay:['amber',P('M4 9a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z','class=f')+P('M9 6V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-1')],
 text:['sky',P('M5 6V5h14v1M12 5v14M9 19h6','')+P('M5 5h14v3H5z','class=f')],
 fx:['violet',P('M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9z','class=f')+P('M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z')],
 more:['fuchsia','<circle cx="5.5" cy="12" r="2" class="f"/><circle cx="12" cy="12" r="2" class="f"/><circle cx="18.5" cy="12" r="2" class="f"/>'],
 play:['pink',P('M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5z','class=f')],
 undo:['pink',P('M9 8L4.5 12.5 9 17')+P('M5 12.5h8a6 6 0 0 1 0 12','transform="translate(0 -6)"')],
 redo:['pink',P('M15 8l4.5 4.5L15 17')+P('M19 12.5h-8a6 6 0 0 0 0 12','transform="translate(0 -6)"')],
 split:['sky','<circle cx="6" cy="7" r="2.6" class="f"/><circle cx="6" cy="17" r="2.6" class="f"/>'+P('M8.2 8.4L20 17M8.2 15.6L20 7')],
 del:['pink',P('M5 7h14M9.5 7V5h5v2M7 7l.8 12h8.4L17 7','')+P('M7 7h10l-.8 12H7.8z','class=f')],
 tr:['violet',P('M4 9h13l-3-3M20 15H7l3 3')],
 format:['amber','<rect x="5" y="4" width="14" height="16" rx="3" class="f"/>'+P('M9 8h6M9 16h6')],
 timeline:['mint','<rect x="3.5" y="6" width="17" height="4" rx="1.6" class="f"/><rect x="3.5" y="14" width="10" height="4" rx="1.6" class="f"/>'],
 magic:['fuchsia',P('M5 19L16 8l2 2L7 21z','class=f')+P('M15 4l.7 1.8L17.5 6.5l-1.8.7L15 9l-.7-1.8L12.5 6.5l1.8-.7zM20 11l.5 1.2 1.2.5-1.2.5L20 14.5l-.5-1.3-1.2-.5 1.2-.5z')],
 caps:['amber','<rect x="3.5" y="5" width="17" height="14" rx="3" class="f"/>'+P('M7 12h5M7 15.5h9')],
 edit:['sky',P('M4 20l1-4L16.5 4.5a2 2 0 0 1 2.8 0l.2.2a2 2 0 0 1 0 2.8L8 19z','class=f')],
 theme:['violet',P('M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z','class=f')],
 lib:['violet','<rect x="4" y="4" width="16" height="16" rx="3.5" class="f"/>'+P('M8 15l3-3 2 2 3-4')],
 prop:['amber',P('M5 7h9M18 7h1M5 12h2M11 12h8M5 17h7M16 17h3')+'<circle cx="16" cy="7" r="2" class="f"/><circle cx="9" cy="12" r="2" class="f"/><circle cx="14" cy="17" r="2" class="f"/>'],
 exp:['pink',P('M12 15V4M7.5 8.5L12 4l4.5 4.5')+P('M5 14v3a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-3','class=f')],
 full:['sky',P('M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4')],
 logo:['amber',P('M4 9a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z','class=f')+P('M9 6V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-1')]
};
const MAP=[[/audio|musica/,'audio'],[/^(riproduci|pausa|play)/,'play'],[/tema/,'theme'],[/^(media|foto e video|aggiungi|importa)/,'media'],[/^audio|musica/,'audio'],[/^(overlay|sovrappon|logo)/,'overlay'],[/^dividi|^taglia$/,'split'],[/^elimina|cestino/,'del'],[/^testo/,'text'],[/^(effetti)/,'fx'],[/^transizion/,'tr'],[/^(altro|più)/,'more'],[/^annulla/,'undo'],[/^ripeti/,'redo'],[/^libreria/,'lib'],[/^modelli/,'magic2'],[/^propriet/,'prop'],[/^(esporta)/,'exp'],[/^schermo intero|^anteprima/,'full'],[/^formato/,'format'],[/^timeline/,'timeline'],[/^magia/,'magic'],[/^(sottotitoli|parole)/,'caps'],[/^modifica/,'edit'],[/^tema/,'theme'],[/^home$/,'home'],[/^foto$/,'image'],[/^progetti$/,'folder']];
function defs(){if(document.getElementById('kpiDefs'))return;const d=document.createElementNS('http://www.w3.org/2000/svg','svg');d.id='kpiDefs';d.setAttribute('width','0');d.setAttribute('height','0');d.style.cssText='position:absolute;width:0;height:0';
 d.innerHTML='<defs>'+Object.entries(G).map(([k,[a,b]])=>`<linearGradient id="kpi-${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')+'</defs>';document.body.append(d)}
function svg(key){const [g,body]=I[key];return `<svg class="kpi" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="url(#kpi-${g})" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="--g:${G[g][1]}">${body.replace(/class="?f"?/g,`fill="url(#kpi-${g})" fill-opacity=".92"`)}</svg>`}
window.koreIcon=svg;const SEL='#phoneHomeNav button,#mobileEditorBar>*,#koreRail button,#kDock button,.kc-tools button,#kc-play,.kc-trans button,#kRail button,.k-rail button,#phoneUndo,#phoneRedo,.kcta';
function run(){if(!document.body)return;defs();home();
 document.querySelectorAll(SEL).forEach(el=>{
  const gl=[...el.querySelectorAll('span,i')].find(n=>!n.querySelector('svg')&&n.textContent.trim().length>0&&n.textContent.trim().length<=3&&!/[a-zà-ù]{3}/i.test(n.textContent));
  if(!gl||gl.dataset.kpi)return;
  const lab=(el.getAttribute('aria-label')||el.textContent.replace(gl.textContent,'')).trim().toLowerCase();
  const m=MAP.find(([r])=>r.test(lab));if(!m)return;
  gl.dataset.kpi=m[1];gl.innerHTML=svg(m[1]);gl.classList.add('kpi-wrap')});
 document.querySelectorAll('.kc-play').forEach(el=>{if(el.dataset.kpi)return;const t=el.querySelector('span')||el;if(t.querySelector('svg')&&t.dataset.kpi)return})}
const HOME={mobileStartModels:'magic2',desktopStartModels:'magic2',mobilePhotoEditor:'image',mobileHighlights:'bolt',mobileStartEditor:'grid',mobileStartImport:'upload',desktopEntryImport:'upload'};
function home(){document.querySelectorAll('.entry-card,.k-newvideo').forEach(c=>{const ic=c.querySelector('.entry-icon');if(!ic||ic.dataset.kpi)return;let key=HOME[c.id];const t=c.textContent;if(!key){if(c.classList.contains('k-newvideo'))key='plusbox';else if(/I tuoi progetti/i.test(t))key='folder';else if(/Riprendi/i.test(t))key='history';else if(/Modifica foto/i.test(t))key='image';else if(/Momenti/i.test(t))key='bolt';else if(/Apri editor/i.test(t))key='grid';else if(/Modelli/i.test(t))key='magic2'}
 if(!key||!I[key])return;ic.dataset.kpi=key;ic.innerHTML=svg(key).replace('class="kpi"','class="kpi w"')})}
let t=0;const kick=()=>{clearTimeout(t);t=setTimeout(run,120)};
new MutationObserver(kick).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
setInterval(run,1500);addEventListener('DOMContentLoaded',run);run();
})();
