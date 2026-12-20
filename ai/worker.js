/* V4 AI worker: turns short sentences into meaning vectors with a small multilingual model,
   fully on the device. No network to any AI service: files come from this app's own folder
   (ai/), kept in Cache Storage ("sba-ai-2"; "sba-ai-1" held the older, larger model) after the one-time download. */
import {pipeline,env} from './transformers.min.js';
const BASE=new URL('./',self.location.href).href;let CN='sba-ai-2';
/* Security (V4.1): this worker may only read files from the app's own site. Any other address is refused,
   so a setting or a library change can never send a note or load a model from somewhere else. */
const _fetch=self.fetch.bind(self);self.fetch=(u,o)=>{let x;try{x=new URL(u&&u.url?u.url:String(u),BASE)}catch(e){return Promise.reject(e)}
 if(x.origin!==self.location.origin&&x.protocol!=='blob:'&&x.protocol!=='data:')return Promise.reject(new Error('Diblokir: hanya file dari aplikasi ini'));return _fetch(u,o)};
env.allowRemoteModels=false;env.allowLocalModels=true;env.localModelPath=BASE+'models/';
env.useBrowserCache=false;env.useFSCache=false;
env.backends.onnx.wasm.wasmPaths=BASE;env.backends.onnx.wasm.numThreads=1;
/* The old, larger model file was stored in two parts (hosting limit of 100 MB per file); join them here.
   The small model (4.2) is one file. */
async function get(u){let r=null;try{const c=await caches.open(CN);r=await c.match(u)}catch(e){}if(!r){r=await fetch(u);if(!r.ok)return undefined}return r}
env.useCustomCache=true;
env.customCache={async match(name){const u=new URL(String(name),BASE).href;
  if(/multilingual-e5-small\/onnx\/model_quantized\.onnx$/.test(u)){const a=await get(u+'.part0'),b=await get(u+'.part1');if(!a||!b)return undefined;
   return new Response(new Blob([await a.blob(),await b.blob()]),{headers:{'Content-Type':'application/octet-stream'}})}
  return get(u)},
 async put(){}};
let ext=null;
self.onmessage=async e=>{const m=e.data||{};
 if(m.type==='init'){if(/^sba-ai-\d+$/.test(m.cn||''))CN=m.cn;try{ext=await pipeline('feature-extraction',m.model,{dtype:'q8',device:'wasm'});await ext(['query: halo'],{pooling:'mean',normalize:true});self.postMessage({type:'ready'})}
  catch(err){self.postMessage({type:'error',error:String(err&&err.message||err)})}return}
 if(m.type==='embed'){try{if(!ext)throw new Error('model belum dimuat');const out=await ext(m.texts,{pooling:'mean',normalize:true});const d=out.dims[1],v=[];
   for(let i=0;i<m.texts.length;i++)v.push(Array.from(out.data.subarray(i*d,(i+1)*d)));self.postMessage({id:m.id,ok:true,vecs:v})}
  catch(err){self.postMessage({id:m.id,ok:false,error:String(err&&err.message||err)})}}};
