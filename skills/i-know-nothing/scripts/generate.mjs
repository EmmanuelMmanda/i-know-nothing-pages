// Offline, deterministic service-order generator. No dependency installs or network access.
import {readFileSync,writeFileSync,mkdirSync,existsSync,renameSync,mkdtempSync,rmSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,dirname,join} from 'node:path';

const assets=['index.html','main.js','base.css','ledger.js','ledger.css','landing.js','landing.css','mark.svg','server.mjs','schema.sql','auth.mjs','orders.mjs','journeys.test.mjs'];
const source=dirname(fileURLToPath(import.meta.url));
const sample={
 laundry:[['shati','Shati','Shirt',1500],['suruali','Suruali','Trousers',2500],['gauni','Gauni','Dress',3500],['koti','Koti','Jacket',4500],['shuka','Shuka','Sheet',3000],['blanketi','Blanketi','Blanket',8000]],
 shop:[['daftari','Daftari','Notebook',2500],['kalamu','Kalamu','Pen',500],['karatasi','Karatasi','Paper',5000],['bahasha','Bahasha','Envelope',300],['penseli','Penseli','Pencil',400],['rula','Rula','Ruler',800]]
};
export function interpret(brief,overrides={}){
 const kind=overrides.kind||(/\b(laundry|kufua|kuosha nguo|nguo|dobi|fulia|dry cleaning|wash|shati|shirts?)\b/i.test(brief)?'laundry':
  /\b(shop|stationery|store|orders?|oda|duka|bidhaa|orderbook|order book|mauzo)\b/i.test(brief)?'shop':null);
 if(!Object.hasOwn(sample,kind))throw Error('Eleza biashara ya oda au huduma ya kufua. This generator handles shop orders and laundry. Build a different workflow for this request.');
 const prices=[];
 const detected=sample[kind].map(([id,sw,en,price])=>{
  const match=brief.match(new RegExp('\\b(?:'+sw+'|'+en+'s?)\\b\\s*(?:ni|costs?|at|=|:)?\\s*(?:(?:tsh|tzs|sh)\\.?\\s*)?([0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)(?![\\d,.]\\d)','i'));
  if(match){prices.push(id);price=Number(match[1].replaceAll(',',''))}
  return {id,sw,en,price};
 });
 const items=overrides.items??(prices.length?detected.filter(item=>prices.includes(item.id)):detected);
 if(!Array.isArray(items)||!items.length||items.length>80||new Set(items.map(i=>i.id)).size!==items.length)throw Error('Provide 1–80 unique products.');
 for(const i of items){
  if(typeof i.id!=='string'||! /^(?!constructor$|prototype$)[a-z][a-z0-9-]{0,49}$/.test(i.id)||!Number.isSafeInteger(i.price)||i.price<=0||i.price>1e10||[i.sw,i.en].some(v=>typeof v!=='string'||!v.trim()||v.length>70))throw Error('Check item identifiers, names and prices.');
 }
 const name=overrides.name||brief.match(/(?:named|called|iitwayo|linaloitwa|inaitwa|linaitwa)\s+["“]?([\p{L}\d&' -]{2,40})/iu)?.[1]?.trim()||(kind==='laundry'?'Povu':'Duka');
 const city=overrides.city||brief.match(/\b(Dar es Salaam|Mwanza|Arusha|Dodoma|Morogoro|Moshi|Tanga|Zanzibar|Mbeya)\b/i)?.[1]||'Dar es Salaam';
 if([name,city].some(v=>typeof v!=='string'||!v.trim()||v.length>60))throw Error('Invalid name or city');
 return {kind,name,city,items,samplePrices:!overrides.items&&!prices.length};
}
export function generate(brief,{out='site',variant,...overrides}={}){
 if(!brief?.trim()||brief.length>3000)throw Error('Write one short idea in Kiswahili or English.');
 const cfg=interpret(brief,overrides);
 let n=1,dir=resolve(out);
 while(existsSync(dir)){dir=resolve(out+'-'+(++n))}
 const theme=variant||(n%2?'coast':'press');
 if(!['coast','press'].includes(theme))throw Error('Choose coast or press.');
 mkdirSync(dirname(dir),{recursive:true});
 const tmp=mkdtempSync(join(dirname(dir),'.ikn-'));
 try{
  for(const f of assets)writeFileSync(join(tmp,f),readFileSync(join(source,'src',f)));
  writeFileSync(join(tmp,'hero.svg'),readFileSync(join(source,'src',(cfg.kind==='shop'?'shop':theme)+'.svg')));
  writeFileSync(join(tmp,'config.json'),JSON.stringify({...cfg,variant:theme,hosted:false,other:''},null,2)+'\n');
  writeFileSync(join(tmp,'package.json'),JSON.stringify({name:'ikn-orders',private:true,type:'module',scripts:{start:'node server.mjs',test:'node --test journeys.test.mjs',staff:'node server.mjs staff'},engines:{node:'>=24'}},null,2)+'\n');
  writeFileSync(join(tmp,'.gitignore'),'data/\n.env*\n*.sqlite*\n');
  writeFileSync(join(tmp,'README.md'),readFileSync(join(source,'RUN.md')));
  renameSync(tmp,dir);
 }catch(e){rmSync(tmp,{force:true,recursive:true});throw e}
 return {dir,theme,samplePrices:cfg.samplePrices};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{
  const [brief,...args]=process.argv.slice(2);let options={};
  for(let i=0;i<args.length;i+=2){
   const k=args[i],v=args[i+1];
   if(!v||!['--out','--name','--kind','--variant','--city','--catalog'].includes(k))throw Error('Check --out, --name, --city, --variant, --kind or --catalog.');
   if(k==='--catalog')options.items=JSON.parse(readFileSync(v,'utf8'));else options[k.slice(2)]=v;
  }
  const result=generate(brief,options);
  console.log(result.dir,'·',result.theme);
  if(result.samplePrices)console.log('Bei za mfano / Example catalog. Edit config.json.');
  console.log('Hakiki config.json. Open the folder and run: node --test journeys.test.mjs, then node server.mjs');
 }catch(e){console.error(e.message);process.exitCode=1}
}
