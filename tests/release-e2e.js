const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const {createServer}=require('node:http');
const {mkdtempSync,readFileSync,rmSync,writeFileSync}=require('node:fs');
const {tmpdir}=require('node:os');
const {join,extname}=require('node:path');
const {execFileSync}=require('node:child_process');

const project=join(__dirname,'..');
const temp=mkdtempSync(join(tmpdir(),'kore-release-'));
const build='28ab123';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg'};
const server=createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const path=join(temp,pathname,pathname.endsWith('/')?'index.html':'');
 try{const content=readFileSync(path);res.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'});res.end(content)}
 catch{res.writeHead(404);res.end()}
});

function tone(seconds){
 const hz=16000,length=hz*seconds,buffer=Buffer.alloc(44+2*length);
 buffer.write('RIFF');buffer.writeUInt32LE(buffer.length-8,4);buffer.write('WAVEfmt ',8);
 buffer.writeUInt32LE(16,16);buffer.writeUInt16LE(1,20);buffer.writeUInt16LE(1,22);
 buffer.writeUInt32LE(hz,24);buffer.writeUInt32LE(2*hz,28);buffer.writeUInt16LE(2,32);
 buffer.writeUInt16LE(16,34);buffer.write('data',36);buffer.writeUInt32LE(2*length,40);
 for(let i=0;i<length;i++)buffer.writeInt16LE(Math.round(6000*Math.sin(i/hz*2*Math.PI*440)),44+2*i);
 return {name:'tone.wav',mimeType:'audio/wav',buffer};
}

async function run(){
 execFileSync(process.execPath,['scripts/prepare-pages.mjs',join(temp,'kore-cut-video'),'kore-cut-video',build,'feature/test'],{cwd:project});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port+'/kore-cut-video/studio/';
 const browser=await (process.env.KORE_BROWSER==='webkit'?webkit:chromium).launch();
 try{
  const {defaultBrowserType,...phone}=devices['iPhone 13'];
  const context=await browser.newContext({...phone,acceptDownloads:true});
  await context.route('**/*',route=>route.request().url().startsWith(base)||route.request().url().startsWith('blob:')?route.continue():route.abort());
  const page=await context.newPage();
  const errors=[],unversioned=[];
  page.on('pageerror',error=>{
   if(error.message!=='Arresto simulato del worker')errors.push(error.message);
  });
  page.on('request',request=>{
   if(request.url().startsWith(base)&&/\.(?:css|js)$/.test(new URL(request.url()).pathname)&&new URL(request.url()).searchParams.get('v')!==build)unversioned.push(request.url());
  });
  let workers=0;
  await context.route('**/asr-worker.js?*',route=>{
   workers++;
   return route.fulfill({contentType:'text/javascript',body:`
    self.onmessage=({data})=>{
     if(!['base','tiny'].includes(data.model)||!data.lowMemory||!data.wordTimestamps)throw Error('Profilo iOS errato');
     if(data.samples.length>64000){
      self.postMessage({type:'result',result:{text:'una frase',phraseTiming:false,timingEstimated:true,
       chunks:[{text:'una',timestamp:[0,.4]},{text:'frase',timestamp:[.4,1]}]}});
      return;
     }
     self.postMessage({type:'progress',text:'Trascrizione 0–1 s / 2 s'});
     self.postMessage({type:'checkpoint',result:{nextStart:1,totalSamples:data.samples.length,chunks:[{text:'prima'}]}});
     if(data.language==='italian'){
      self.postMessage({type:'checkpoint',result:{nextStart:2,totalSamples:data.samples.length,chunks:[{text:'seconda'}]}});
      self.postMessage({type:'result',result:{text:'prima seconda'}});
     }else setTimeout(()=>{throw Error('Arresto simulato del worker')},20);
    };
   `});
  });
  const click=id=>page.evaluate(id=>document.getElementById(id).click(),id);
  await page.goto(base+'index.html?v=17b0341');
  assert.equal(await page.locator('html').getAttribute('data-kore-build'),build);
  await page.waitForFunction(()=>window.koreCap&&window.koreOpenFormats);
  const transcription=await page.evaluate(async version=>{
   const module=await import('./asr-client.js?v='+version);
   const original=Float32Array.from({length:32000},(_,i)=>.1*Math.sin(i/9));
   const partial=[];
   const run=language=>module.transcribeInWorker(module.prepareSpeech(original),
    {language,model:'base',wordTimestamps:true,onPartial:r=>partial.push(r.chunks.map(c=>c.text))});
   const result=await run('italian');
   let failure='';
   try{await run('english')}catch(error){failure=error.message}
   return {result,partial,failure};
  },build);
  assert.equal(transcription.result.text,'prima seconda');
  assert.deepEqual(transcription.partial,[['prima'],['prima','seconda'],['prima']]);
  assert.match(transcription.failure,/non risponde/);
  assert.equal(workers,2);
  console.log('Sottotitoli iOS: un worker per analisi, allineamento per parola e avanzamento incrementale');
  await click('mobileStartEditor');
  const start=Date.now();
  await page.setInputFiles('#import',join(__dirname,'fixtures','photo.jpg'));
  await page.waitForFunction(()=>koreCap.rows()[0]?.clips.some(clip=>clip.kind==='image'));
  console.log('Importazione foto pronta in '+(Date.now()-start)+' ms');
  await page.evaluate(()=>{
   const id=koreCap.rows()[0].clips[0].id;
   koreCap.select(id);
   koreHandles.begin();
   koreHandles.set(id,{x:.2,y:.1,keyframes:[{at:0,x:.2,y:.1},{at:3,x:.3,y:.1}]});
   koreHandles.end();
   koreTouchEdit(id);
  });
  await page.locator('#koreTouchEditor [data-center=x]').click();
  await page.locator('#koreTouchEditor [data-center=y]').click();
  assert.equal(await page.evaluate(()=>koreHandles.box(koreCap.selected()).cx),.5);
  assert.equal(await page.evaluate(()=>koreHandles.box(koreCap.selected()).cy),.5);
  await page.locator('#koreTouchEditor [data-words]').count();
  await page.getByRole('button',{name:'Chiudi modifica touch',exact:true}).click();
  await page.evaluate(()=>document.getElementById('undo').click());
  await page.evaluate(()=>koreTouchEdit(koreCap.rows()[0].clips[0].id));
  await page.locator('#koreTouchEditor [data-center=y]').click();
  assert.equal(await page.evaluate(()=>koreHandles.box(koreCap.selected()).cy),.5);
  await page.getByRole('button',{name:'Chiudi modifica touch',exact:true}).click();
  console.log('Centratura foto animata e centratura dopo Annulla verificate');
  await page.setInputFiles('#import',tone(5));
  await page.waitForFunction(()=>koreCap.rows().some(row=>row.clips.some(clip=>clip.kind==='audio')));
  await page.evaluate(()=>{
   koreCap.seek(0);
   koreCap.select(koreCap.rows()[0].clips[0].id);
  });
  await page.getByRole('button',{name:'Fino a fine audio',exact:true}).click();
  assert.equal(await page.evaluate(()=>koreCap.rows()[0].clips[0].dur),5);
  console.log('Foto estesa da 3 a 5 secondi, fino alla fine della traccia');

  await page.locator('#koreCap').getByRole('button',{name:'Formato',exact:true}).click();
  await page.getByRole('button',{name:/Storia Instagram/}).click();
  await page.getByRole('button',{name:/Applica formato/}).click();
  assert.equal(await page.locator('#ratio').inputValue(),'9:16');
  assert.equal(await page.locator('#storyCap').inputValue(),'60');
  await page.locator('#koreCap').getByRole('button',{name:'Formato',exact:true}).click();
  await page.getByRole('button',{name:/YouTube · orizzontale/}).click();
  await page.getByRole('button',{name:/Applica formato/}).click();
  assert.equal(await page.locator('#ratio').inputValue(),'16:9');
  assert.equal(await page.locator('#storyCap').inputValue(),'0');
  console.log('Formato nella barra inferiore e selezione delle proporzioni');

  await page.evaluate(()=>{
   const row=koreCap.rows().find(row=>row.clips.some(clip=>clip.kind==='audio'));
   koreCap.select(row.clips[0].id);
  });
  await click('videoTranscribe');
  assert.equal(await page.getByRole('combobox',{name:'Precisione riconoscimento'}).inputValue(),'base');
  assert.equal(await page.getByRole('option',{name:/Accurata/}).count(),1);
  await page.locator('#koreVideoAsrDialog button').filter({hasText:/^Chiudi$/}).first().click();

  await click('addCaptions');
  await page.locator('#koreCaptionText').fill('ciao l’amico');
  await click('koreCaptionCreate');
  await page.locator('#koreRail').getByRole('button',{name:'Sottotitoli',exact:true}).click();
  await page.getByRole('button',{name:'Modifica parole e frasi',exact:true}).click();
  await page.locator('#kSE button.alt').click();
  const editor=page.locator('#koreTranscriptEditor');
  await editor.getByRole('button',{name:'ciao',exact:true}).click();
  await editor.locator('.kt-in').fill('salve');
  await editor.locator('.kt-in').press('Enter');
  await editor.getByRole('button',{name:'＋ Aggiungi frase',exact:true}).click();
  await editor.getByRole('textbox',{name:'Testo della frase'}).fill('nuova frase');
  await editor.getByRole('button',{name:'Conferma frase',exact:true}).click();
  await editor.getByRole('button',{name:/Applica/}).click();
  assert.deepEqual(await page.evaluate(()=>koreTranscript.find().cues.map(c=>c.text)),["salve l'amico",'nuova frase']);
  await page.locator('#koreCap').getByRole('button',{name:'Parole',exact:true}).click();
  if(await page.locator('#kSE button.alt').count())await page.locator('#kSE button.alt').click();
  assert.equal(await page.locator('#koreTranscriptEditor').evaluate(el=>el.open),true);
  await editor.getByRole('button',{name:'Modifica tutta la frase',exact:true}).last().click();
  await editor.getByRole('textbox',{name:'Testo della frase'}).fill('frase corretta');
  await editor.getByRole('button',{name:'Conferma frase',exact:true}).click();
  await editor.getByRole('button',{name:'Elimina tutta la frase',exact:true}).first().click();
  await editor.getByRole('button',{name:/Applica/}).click();
  assert.deepEqual(await page.evaluate(()=>koreTranscript.find().cues.map(c=>c.text)),['frase corretta']);
  console.log('Sottotitoli: accesso, parola modificata, frase aggiunta, modificata e rimossa');

  for(const id of ['kinetic','studio','sport']){
   assert.equal(await page.evaluate(id=>koreStyles.apply(id,true),id),1);
   const style=await page.evaluate(()=>koreStyles.info().style);
   assert.equal(style,id);
  }
  console.log('Correzione parole accessibile sopra gli stili e tre stili animati applicati');
  async function checkExport(seconds,width,height){
   await click('export');
   await page.waitForFunction(()=>/Il tuo video è pronto|Esportazione da riprovare/.test(document.querySelector('#koreExportTitle')?.textContent||''),null,{timeout:90000});
   assert.equal(await page.locator('#koreExportTitle').textContent(),'Il tuo video è pronto',await page.locator('#exportDetail').textContent());
   const video=await page.locator('#exportResultVideo').evaluate(async el=>{
    const blob=await (await fetch(el.src)).blob();
    const data=await new Promise((resolve,reject)=>{
     const reader=new FileReader();
     reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;
     reader.readAsDataURL(blob);
    });
    return {type:blob.type,data};
   });
   const bytes=Buffer.from(video.data,'base64');
   assert(bytes.length>1024);
   const output=join(temp,'output.'+(video.type.includes('mp4')?'mp4':'webm'));
   writeFileSync(output,bytes);
   const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_format','-show_streams','-of','json',output]));
   const image=probe.streams.find(stream=>stream.codec_type==='video');
   assert.equal(image.width,width);assert.equal(image.height,height);
   assert(probe.streams.some(stream=>stream.codec_type==='audio'));
   assert(Math.abs(Number(probe.format.duration)-seconds)<.2,probe.format.duration);
   execFileSync('ffmpeg',['-v','error','-xerror','-i',output,'-fps_mode','passthrough','-f','null','-']);
   console.log('Export '+video.type+' decodificato: '+width+'×'+height+', traccia audio e durata '+probe.format.duration+' s');
   await click('exportBack');
  }
  await checkExport(5,1920,1080);
  await page.evaluate(()=>{
   const cap=document.getElementById('storyCap');
   cap.add(new Option('Limite di test', '2'));cap.value='2';
   cap.dispatchEvent(new Event('change'));
  });
  await checkExport(2,1920,1080);
  assert.equal(await page.evaluate(()=>koreCap.end()),5);
  console.log('Il limite accorcia l’export e conserva la timeline');

  await page.setViewportSize({width:1100,height:850});
  await page.locator('#kDock [data-k=format]').click();
  assert(await page.getByRole('dialog',{name:'Formato video'}).isVisible());
  console.log('Formato raggiungibile anche dalla barra desktop');
  await page.getByRole('button',{name:'✕ Annulla',exact:true}).click();
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{
   const caption=koreCap.rows().flatMap(row=>row.clips).find(clip=>clip.kind==='title');
   koreCap.select(caption.id);
  });
  await click('videoTranscribe');
  assert(await page.locator('#koreVideoAsrDialog').isVisible());
  await page.evaluate(()=>{
   const status=document.querySelector('#koreVideoAsrDialog .kore-speech-status');
   window.asrStates=[];
   new MutationObserver(()=>window.asrStates.push(status.textContent)).observe(status,{childList:true});
  });
  await page.getByRole('button',{name:'✦ Genera sottotitoli',exact:true}).click();
  const confirmTiming=page.getByRole('button',{name:'Usa tempi stimati (da verificare)',exact:true});
  await confirmTiming.click();
  await page.waitForFunction(()=>document.querySelector('#koreVideoAsrDialog .kore-speech-status')?.textContent.startsWith('✓'));
  assert.equal(await page.evaluate(()=>window.asrStates.filter(s=>s.startsWith('Decodifica')).length),1);
  assert.equal(workers,3);
  console.log('Conferma tempi stimati: riusa il testo e aggiunge i sottotitoli senza una seconda decodifica');
  assert.deepEqual(errors,[]);
  assert.deepEqual(unversioned,[]);
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1}).finally(()=>{server.close();rmSync(temp,{recursive:true,force:true})});
