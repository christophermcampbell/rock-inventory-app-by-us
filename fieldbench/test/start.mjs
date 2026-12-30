// Starts the real server on this computer, with an empty throwaway database and a pretend Claude. No cost, no real rocks.
import{spawn}from'node:child_process';import{createServer}from'node:http';import{mkdtempSync,rmSync}from'node:fs';import{tmpdir}from'node:os';import{join}from'node:path';
export async function start(port,vars={}){
  const seen=[];let mode='ok';
  const answer={guesses:[{name:'Rose quartz',type:'Mineral / crystal',sure:82,why:'Pink and glassy.'},{name:'Pink calcite',type:'Mineral / crystal',sure:12,why:'Similar color.'},{name:'Cinnabar',type:'Mineral / crystal',sure:11,why:'<img src=x onerror=window.bad=1>'}],test:'Hold it to the light.',color:'Pink',count:1,keep:'keep',reason:'Good color.',care:'',note:''};
  const fake=createServer((q,s)=>{let b='';q.on('data',d=>b+=d).on('end',()=>{const j=JSON.parse(b||'{}');seen.push(j);s.setHeader('content-type','application/json');if(mode==='down'){s.statusCode=400;return s.end('{"type":"error","error":{"type":"invalid_request_error","message":"no"}}')}s.end(JSON.stringify({id:'m',type:'message',role:'assistant',model:j.model,content:[{type:'text',text:JSON.stringify(answer)}],stop_reason:'end_turn',stop_sequence:null,usage:{input_tokens:1,output_tokens:1}}))})});
  await new Promise(r=>fake.listen(port+1,'127.0.0.1',r));
  const dir=mkdtempSync(join(tmpdir(),'fb-')),v={PASSCODE:'test-one',PASSCODE_2:'test-two',ANTHROPIC_API_KEY:'fake',ANTHROPIC_BASE_URL:`http://127.0.0.1:${port+1}`,...vars};
  const p=spawn('npx',['wrangler','dev','--local','--ip','127.0.0.1','--port',port,'--inspector-port',port+2,'--persist-to',dir,...Object.entries(v).flatMap(([k,x])=>['--var',`${k}:${x}`])],{detached:true,env:{...process.env,CI:'1',WRANGLER_SEND_METRICS:'false'}});
  let log='';p.stdout.on('data',d=>log+=d);p.stderr.on('data',d=>log+=d);
  const at=`http://localhost:${port}`;let up=false;for(let i=0;i<80&&!up;i++){await new Promise(r=>setTimeout(r,500));up=await fetch(at+'/').then(()=>true,()=>false)}
  const stop=()=>{try{process.kill(-p.pid)}catch{}fake.close();rmSync(dir,{recursive:true,force:true})};
  if(!up){stop();throw new Error('The server never started:\n'+log)}
  return{at,seen,setMode:m=>mode=m,stop,log:()=>log};
}
let bad=0,n=0;export const ok=(t,x,more='')=>{n++;if(!x)bad++;console.log((x?'ok   ':'FAIL ')+t+(x?'':' '+more))};export const done=()=>{console.log(`${n-bad} of ${n} passed`);process.exitCode=bad?1:0};
