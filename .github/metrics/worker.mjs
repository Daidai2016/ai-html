// Cloudflare module Worker. Bind DB to D1 and set ADMIN_SHA256 to the hex digest of a random access key.
const origin='https://daidai2016.github.io';
const hour=3600000;
let until=0, paths=new Set();
async function known(p){
  if(p==='index.html')return true;
  if(Date.now()>=until){
    const res=await fetch(origin+'/ai-html/links.json',{cf:{cacheTtl:60}});
    if(!res.ok)return false;
    const items=await res.json();
    paths=new Set(items.map(s=>s.split('/').map(v=>encodeURIComponent(decodeURIComponent(v))).join('/')));
    until=Date.now()+60000;
  }
  return paths.has(p);
}
const schema='CREATE TABLE IF NOT EXISTS views(t INTEGER NOT NULL,p TEXT NOT NULL,n INTEGER NOT NULL,PRIMARY KEY(t,p)) WITHOUT ROWID';
const insert='INSERT INTO views(t,p,n) VALUES(?,?,1) ON CONFLICT(t,p) DO UPDATE SET n=n+1';
const report='SELECT t,p,n FROM views WHERE t>=? ORDER BY t DESC';
const purge='DELETE FROM views WHERE t<?';
async function equal(a,b){
  const x=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(a)));
  const y=Uint8Array.from(b.match(/../g),s=>parseInt(s,16));
  let diff=0;
  for(let i=0;i<x.length;i++)diff|=x[i]^y[i];
  return diff===0;
}
export default {
  async fetch(req,env){
    const headers={'Access-Control-Allow-Origin':origin,'Cache-Control':'no-store','Content-Type':'application/json','X-Content-Type-Options':'nosniff'};
    const result=(status,data=null)=>new Response(data===null?null:JSON.stringify(data),{status,headers});
    const route=new URL(req.url).pathname;
    if(req.headers.get('Origin')!==origin)return result(403);
    if(req.method!=='POST'||!['/hit','/report'].includes(route))return result(404);
    if(!env.DB||!/^[0-9a-f]{64}$/.test(env.ADMIN_SHA256))return result(503);
    if(!req.body||!req.headers.get('Content-Type')?.startsWith('text/plain') || Number(req.headers.get('Content-Length'))>4096)return result(400);
    try{
      const reader=req.body.getReader(),decoder=new TextDecoder();
      let body='',size=0;
      while(true){
        const {done,value}=await reader.read();
        if(done)break;
        size+=value.length;
        if(size>4096){await reader.cancel();return result(400)}
        body+=decoder.decode(value,{stream:true});
      }
      body+=decoder.decode();
      if(route==='/report'){
        if(!(await equal(body,env.ADMIN_SHA256)))return result(403);
      }else if(!await known(body))return result(400);
      const now=Math.floor(Date.now()/hour)*hour;
      const cutoff=Math.floor((now+8*hour)/(24*hour))*24*hour-8*hour-89*24*hour;
      const db=env.DB;
      const exec=()=>route==='/hit'
        ?db.prepare(insert).bind(now,body==='index.html'?'':body).run()
        :db.prepare(report).bind(cutoff).all();
      let outcome;
      try{outcome=await exec()}catch(e){
        if(!String(e).includes('no such table'))throw e;
        await db.prepare(schema).run();
        outcome=await exec();
      }
      if(route==='/hit')return result(204);
      await db.prepare(purge).bind(cutoff).run();
      return result(200,outcome.results);
    }catch{return result(503)}
  }
};
