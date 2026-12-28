const STORAGE_TIMEOUT=2000;
let database,queue=Promise.resolve();
function open(){
 if(database)return database;
 const result=new Promise(resolve=>{
  let settled=false,timer;
  const finish=db=>{if(settled){db?.close();return}settled=true;clearTimeout(timer);resolve(db)};
  timer=setTimeout(()=>finish(null),STORAGE_TIMEOUT);
  try{
   const request=indexedDB.open('kore-asr-progress',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('jobs');
   request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>{db.close();if(database===result)database=null};finish(db)};
   request.onerror=request.onblocked=()=>finish(null);
  }catch{finish(null)}
 });
 database=result;
 result.then(db=>{if(!db&&database===result)database=null});
 return result;
}
async function transaction(mode,action){
 const db=await open();
 if(!db)return null;
 return new Promise(resolve=>{
  let tx,timer,value;
  const finish=result=>{clearTimeout(timer);resolve(result)};
  try{
   tx=db.transaction('jobs',mode);
   const request=action(tx.objectStore('jobs'));
   request.onsuccess=()=>{value=request.result};
   tx.oncomplete=()=>finish(value??true);
   tx.onerror=tx.onabort=()=>finish(null);
   timer=setTimeout(()=>{try{tx.abort()}catch{}finish(null)},STORAGE_TIMEOUT);
  }catch{finish(null)}
 });
}
export const readCheckpoint=key=>transaction('readonly',s=>s.get(key)).then(v=>v&&Date.now()-v.updatedAt<7*86400000?v:null);
export function saveCheckpoint(key,value){queue=queue.then(()=>transaction('readwrite',s=>s.put({...value,updatedAt:Date.now()},key)));return queue}
export function clearCheckpoint(key){queue=queue.then(()=>transaction('readwrite',s=>s.delete(key)));return queue}
