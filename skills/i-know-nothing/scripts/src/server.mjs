import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,dirname} from 'node:path';
import {randomBytes} from 'node:crypto';
import {getUser,identity,initAuth,createStaff} from './auth.mjs';
import {orders} from './orders.mjs';

const here=dirname(fileURLToPath(import.meta.url));
const files=['index.html','main.js','base.css','ledger.js','ledger.css','landing.js','landing.css','hero.svg','mark.svg'];
const mime={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml'};
const fail=(error,status)=>Response.json({error},{status});
function adapter(db){
 return {prepare:sql=>({bind:(...values)=>{
  const stmt=db.prepare(sql);
  return {first:()=>stmt.get(...values)??null,all:()=>({results:stmt.all(...values)}),run:()=>({meta:stmt.run(...values)})};
 }})};
}
export function createApp({dbPath,config}){
 const db=new DatabaseSync(dbPath);
 db.exec("PRAGMA busy_timeout=3000; PRAGMA journal_mode=WAL;");
 initAuth(db);
 db.exec(readFileSync(join(here,'schema.sql'),'utf8'));
 const data=adapter(db);
 const service=async request=>{
  const url=new URL(request.url),path=url.pathname;
  if(!['GET','POST'].includes(request.method))return fail('invalid',405);
  if(request.method==='POST'){
   if(request.headers.get('origin')!==url.origin||request.headers.get('X-IKN')!=='1'||!/^application\/json(?:;|$)/i.test(request.headers.get('content-type')||''))return fail('denied',403);
   if(Number(request.headers.get('content-length'))>32768)return fail('invalid',413);
  }
  if(path.startsWith('/api/')){
   const route=path.slice(5);
   if(route==='orders'||route.startsWith('orders/'))return orders(request,data,'local',await getUser(db,request),config,route);
   return identity(db,request,route);
  }
  if(request.method!=='GET')return fail('invalid',405);
  if(path==='/config.json')return Response.json({...config,hosted:false,other:''});
  const name=path.slice(1)||'index.html';
  if(!files.includes(name))return fail('missing',404);
  const body=readFileSync(join(here,name));
  return new Response(body,{headers:{'Content-Type':mime[name.split('.').pop()]+'; charset=utf-8'}});
 };
 return {db,close:()=>db.close(),async handle(req){
  let res;
  try{res=await service(req)}catch(err){console.error('Request failed:',err.code||err.name);res=fail('network',503)}
  res.headers.set('Content-Security-Policy',"default-src 'self'; base-uri 'none'; form-action 'self'; object-src 'none'; frame-ancestors 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:");
  res.headers.set('Cache-Control','no-store');
  res.headers.set('X-Content-Type-Options','nosniff');
  res.headers.set('Referrer-Policy','no-referrer');
  return res;
 }};
}
async function run(){
 const cfg=JSON.parse(readFileSync(join(here,'config.json'),'utf8'));
 const directory=join(here,'data');
 mkdirSync(directory,{recursive:true,mode:0o700});
 const app=createApp({dbPath:join(directory,'shop.sqlite'),config:cfg});
 if(process.argv[2]==='staff'){
  const username=process.argv[3]||'mhudumu', name=process.argv[4]||'Mhudumu';
  const password=randomBytes(18).toString('base64url');
  try{await createStaff(app.db,{username,name,password});
   console.log('Akaunti ya mhudumu / Staff account:',username,'\nNenosiri / Password:',password,'\nHifadhi nenosiri hili kwa usalama. Save it privately now.');
  }catch(e){console.error(e.code==='duplicate'?'Akaunti ipo / username taken':'Invalid staff name or username');process.exitCode=1}
  finally{app.close()}
  return;
 }
 const port=Number(process.env.PORT||process.argv[2]||3030);
 if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Use a port between 1024 and 65535');
 const server=createServer(async(req,res)=>{
  try{
   const host=req.headers.host;
   if(!['127.0.0.1:'+port,'localhost:'+port].includes(host)||!/^\/(?!\/)/.test(req.url)){
    res.writeHead(400);res.end();return;
   }
   const parts=[];let length=0;
   for await(const chunk of req){
    length+=chunk.length;
    if(length>32768){res.writeHead(413);res.end();return}
    parts.push(chunk);
   }
   const request=new Request('http://'+host+req.url,{method:req.method,headers:req.headers,body:length?Buffer.concat(parts):undefined});
   const out=await app.handle(request);
   res.writeHead(out.status,Object.fromEntries(out.headers));
   res.end(Buffer.from(await out.arrayBuffer()));
  }catch{res.writeHead(400);res.end()}
 });
 server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await run();
