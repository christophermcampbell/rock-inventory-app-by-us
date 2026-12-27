// Runs the real worker with a pretend Claude and a pretend counter store, so tests are free
import http from 'node:http';import worker,{Counter} from '../worker.js';
export const ANSWER={guesses:[{name:'Rose quartz',type:'Mineral / crystal',sure:70,why:'Pink and glassy.',hardness:'7',tumbling:'Polishes well.'},{name:'Pink calcite',type:'Mineral / crystal',sure:15,why:'Similar color.',hardness:'3',tumbling:'Too soft.'},{name:'Rhodonite',type:'Mineral / crystal',sure:10,why:'Pink.',hardness:'6',tumbling:'Fine.'}],tests:[{do:'Try to scratch it with a steel knife.',results:[{name:'Rose quartz',expect:'No scratch'}]}],count:1,color:'Pink',size:'',calipers:null,note:''};
export async function rig(vars={}){
  const seen=[],next={stop:'end_turn',status:200};
  const claude=http.createServer((q,r)=>{let t='';q.on('data',d=>t+=d);q.on('end',()=>{seen.push(JSON.parse(t));const b=seen.at(-1);r.writeHead(next.status,{'content-type':'application/json'});
    r.end(JSON.stringify(next.status>299?{type:'error',error:{type:'x',message:'x'}}:{id:'m',type:'message',role:'assistant',model:b.model,stop_reason:next.stop,content:[{type:'text',text:JSON.stringify(next.answer?next.answer:b.output_config.format.schema.properties.changed?{...ANSWER,changed:'The hardness fits.'}:ANSWER)}],usage:{input_tokens:1,output_tokens:1}}))})});
  await new Promise(ok=>claude.listen(0,ok));
  const m=new Map(),store={get:async k=>m.get(k),put:async(k,v)=>void m.set(k,v),delete:async ks=>[ks].flat().forEach(k=>m.delete(k)),list:async({prefix,end})=>new Map([...m].filter(([k])=>k.startsWith(prefix)&&k<end)),transaction(f){return this.q=(this.q||Promise.resolve()).then(()=>f(this))}};
  const c=new Counter({storage:store}),env={ANTHROPIC_API_KEY:'pretend',ANTHROPIC_BASE_URL:`http://localhost:${claude.address().port}`,MODEL:'claude-opus-5-6',PER_PHONE:'3',EVERYONE:'5',COUNTER:{idFromName:n=>n,get:()=>({fetch:(u,o)=>c.fetch(new Request(u,o))})},...vars};
  return{env,seen,next,m,close:()=>claude.close(),call:(body,o={})=>worker.fetch(new Request('https://x'+(o.path||'/name'),{method:o.method||'POST',headers:{origin:o.origin??'capacitor://localhost'},body:o.method?undefined:typeof body==='string'?body:JSON.stringify(body)}),env)};
}
