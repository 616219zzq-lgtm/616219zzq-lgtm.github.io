(function(){
 if(window!==parent && location.origin===new URL(document.referrer||location.href).origin){
  try{if(parent.wallVoices){window.wallVoices=parent.wallVoices;return}}catch{}
 }
 const api=window.voiceApi;
 if(!api&&['localhost','127.0.0.1'].includes(location.hostname)){
  const script=document.createElement('script');script.src='/local-sync.js';document.head.appendChild(script);
 }
 const key='xiangyin-public-voices-v1';
 const published=new Set();
 let remote=[],busy=false,reading=false;
 function local(){
  try{return JSON.parse(localStorage.getItem(key)||'[]').filter(v=>v.hasAudio)}
  catch{return []}
 }
 window.wallVoices=function(){
  const rows=new Map();
  for(const v of [...window.voiceSeeds,...remote,...local()])rows.set(v.recordingId||v.id,v);
  return [...rows.values()];
 };
 function notify(){
  window.dispatchEvent(new Event('wallchange'));
  document.getElementById('discGallery')?.contentWindow?.postMessage('voices:updated',location.origin);
 }
 async function refresh(){
  if(!api||reading)return;
  reading=true;
  try{
   const res=await fetch(api,{cache:'no-store',signal:AbortSignal.timeout(10000)});
   if(!res.ok)throw Error('无法读取公共录音');
   const data=await res.json();
   remote=data.voices.map(({id,topic,dialectId})=>({id,topic,dialectId,hasAudio:true,audioUrl:api+'/'+encodeURIComponent(id)+'/audio'}));
   remote.forEach(v=>published.add(v.id));
   notify();
  }catch(e){console.warn(e)}finally{reading=false}
 }
 function load(id){
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open('xiangyin-audio',1);
   req.onerror=()=>reject(req.error);
   req.onsuccess=()=>{
    const db=req.result;
    if(!db.objectStoreNames.contains('recordings')){db.close();reject(Error('录音不存在'));return}
    const read=db.transaction('recordings').objectStore('recordings').get(id);
    read.onsuccess=()=>resolve(read.result);
    read.onerror=()=>reject(read.error);
    db.close();
   };
  });
 }
 async function sync(){
  if(!api||busy)return;
  busy=true;
  try{
   for(const v of local().reverse()){
    if(v.wallConsent!==true||published.has(v.id)||localStorage.getItem('wall-sent:'+v.id))continue;
    try{
     const blob=await load(v.id);
     if(!blob)continue;
     const query=new URLSearchParams({id:v.id,topic:v.topic,dialect:v.dialectId,visibility:'public'});
     const result=await fetch(api+'?'+query,{method:'POST',headers:{'Content-Type':blob.type},body:await blob.arrayBuffer(),signal:AbortSignal.timeout(30000)});
     if(!result.ok|| (await result.json()).id!==v.id)throw Error('上传失败');
     published.add(v.id);
     localStorage.setItem('wall-sent:'+v.id,'1');
     window.dispatchEvent(new CustomEvent('wallstatus',{detail:'已发布到公共声音墙'}));
    }catch(e){
     window.dispatchEvent(new CustomEvent('wallstatus',{detail:'仅保存在本机，尚未上传成功'}));
    }
   }
  }finally{busy=false}
 }
 if(api)window.syncXiangyinBackend=sync;
 window.refreshWall=refresh;
 refresh().then(sync);
 window.addEventListener('online',()=>refresh().then(sync));
 window.addEventListener('focus',refresh);
 setInterval(()=>{if(!document.hidden)refresh().then(sync)},60000);
})();
