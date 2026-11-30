export async function connect(origin = 'http://localhost:4200') {
 const targets=await(await fetch('http://127.0.0.1:9334/json/list')).json();
 const target=targets.find(t=>t.type==='page');
 const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
 let id=0;const pending=new Map(),listeners=[];
 ws.onmessage=event=>{const data=JSON.parse(event.data);if(data.id){const p=pending.get(data.id);if(p){pending.delete(data.id);data.error?p.reject(Error(JSON.stringify(data.error))):p.resolve(data.result)}}else for(const listener of listeners)listener(data);};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const key=++id;pending.set(key,{resolve,reject});ws.send(JSON.stringify({id:key,method,params}));});
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 const wait=async(expression,label='condition',timeout=15000)=>{const start=Date.now();while(!await evaluate(expression)){if(Date.now()-start>timeout)throw Error('Timed out: '+label);await new Promise(r=>setTimeout(r,75));}await new Promise(r=>setTimeout(r,100));};
 const navigate=async path=>{const loaded=new Promise((resolve,reject)=>{let done=false;const timer=setTimeout(()=>{done=true;reject(Error('Page load timeout '+path));},20000);listeners.push(e=>{if(!done&&e.method==='Page.loadEventFired'){done=true;clearTimeout(timer);resolve();}});});await send('Page.navigate',{url:origin+path});await loaded;await wait('!!document.querySelector("h1")','page heading');await wait('!document.querySelector(".loading-block")','loaded page');};
 const fill=async(selector,value)=>evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('Missing field '+${JSON.stringify(selector)});e.value=${JSON.stringify(value)};e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}));e.dispatchEvent(new Event('blur',{bubbles:true}));})()`);
 const click=async selector=>evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('Missing action '+${JSON.stringify(selector)});e.click();})()`);
 return {send,evaluate,wait,navigate,fill,click,on:fn=>listeners.push(fn),close:()=>ws.close()};
}
