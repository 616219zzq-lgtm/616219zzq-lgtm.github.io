import catalog from '../record-catalog.json';
const origin='https://616219zzq-lgtm.github.io';
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','X-Content-Type-Options':'nosniff'};
const reply=(body,status=200)=>Response.json(body,{headers,status});
const maxBytes=1800000;
export default {
 async fetch(request,{DB,UPLOADS}){
  const url=new URL(request.url);
  if(request.method==='OPTIONS')return new Response(null,{headers,status:204});
  const audio=url.pathname.match(/^\/api\/voices\/(new-[a-z0-9-]{10,70})\/audio$/);
  if(audio&&request.method==='GET'){
   const row=await DB.prepare('SELECT audio,mime FROM recordings WHERE id=?').bind(audio[1]).first();
   return row?new Response(new Uint8Array(row.audio),{headers:{...headers,'Content-Type':row.mime,'Cache-Control':'public, max-age=600'}}):reply({},404);
  }
  if(url.pathname!=='/api/voices')return reply({},404);
  if(request.method==='GET'){
   const {results}=await DB.prepare('SELECT id,dialect AS dialectId,topic FROM recordings ORDER BY rowid').all();
   return reply({voices:results});
  }
  if(request.method!=='POST'||request.headers.get('Origin')!==origin)return reply({},403);
  if(!(await UPLOADS.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'})).success)return reply({},429);
  const id=url.searchParams.get('id')||'', dialect=url.searchParams.get('dialect'), topic=url.searchParams.get('topic');
  if(url.searchParams.get('visibility')!=='public'||!/^new-[a-z0-9-]{10,70}$/.test(id)||!catalog.dialects.some(d=>d.id===dialect)||!catalog.topics.some(t=>t.name===topic))return reply({},400);
  const size=Number(request.headers.get('Content-Length'));
  if(!size||size>maxBytes)return reply({},413);
  const mime=request.headers.get('Content-Type')?.split(';')[0];
  const bytes=await request.arrayBuffer(), magic=new Uint8Array(bytes,0,Math.min(12,bytes.byteLength));
  if(bytes.byteLength!==size||size<128)return reply({},400);
  const prefix=String.fromCharCode(...magic);
  const valid={'audio/webm':prefix.startsWith('\x1aE\xdf\xa3'),'audio/ogg':prefix.startsWith('OggS'),'audio/mp4':prefix.slice(4,8)==='ftyp','audio/wav':prefix.startsWith('RIFF')&&prefix.endsWith('WAVE')};
  if(!Object.hasOwn(valid,mime)||!valid[mime])return reply({},415);
  const result=await DB.prepare('INSERT OR IGNORE INTO recordings(id,dialect,topic,mime,audio) SELECT ?,?,?,?,? WHERE (SELECT count(*) FROM recordings WHERE created>=unixepoch()-86400)<500').bind(id,dialect,topic,mime,bytes).run();
  if(!result.meta.changes){
   const same=await DB.prepare('SELECT id FROM recordings WHERE id=? AND audio=?').bind(id,bytes).first();
   if(!same)return reply({},429);
  }
  return reply({id});
 }
};
