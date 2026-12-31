// usage: node cdp.mjs URL OUTDIR < steps (JS module exporting run(page))
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
const B='/media/cyberpunk/LinuxFiles/cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const [,, url, out, steps]=process.argv; mkdirSync(out,{recursive:true});
const p=spawn(B,['--no-sandbox','--remote-debugging-port='+(process.env.CDP||9555)+'','--user-data-dir='+out+'/profile','--window-size=430,900','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let t; for(let i=0;i<50&&!t;i++){await sleep(100);try{t=(await (await fetch('http://127.0.0.1:'+(process.env.CDP||9555)+'/json')).json()).find(x=>x.type==='page')}catch{}}
const ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let id=0; const w=new Map(); ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id){w.get(m.id)(m);w.delete(m.id)} else if(m.method==='Runtime.consoleAPICalled'&&['error','warning'].includes(m.params.type)) console.log('CON',m.params.args.map(a=>a.value??a.description).join(' ').slice(0,260)); else if(m.method==='Runtime.exceptionThrown') console.log('EXC',m.params.exceptionDetails.exception?.description?.slice(0,200))};
const send=(method,params={})=>new Promise(r=>{w.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
const page={sleep,
 eval:async f=>{const r=await send('Runtime.evaluate',{expression:f,awaitPromise:true,returnByValue:true}); return r.result.result?.value ?? r.result.exceptionDetails?.exception?.description},
 shot:async n=>{const r=await send('Page.captureScreenshot',{format:'png'}); writeFileSync(out+'/'+n+'.png',Buffer.from(r.result.data,'base64'))},
 click:async s=>page.eval(`(()=>{const e=[...document.querySelectorAll('button,a,[role=button],input,label')].find(x=>(x.innerText||x.getAttribute('aria-label')||x.value||'').trim().toLowerCase().includes(${JSON.stringify(s.toLowerCase())})&&!x.disabled);if(!e)return 'none: '+${JSON.stringify(s)};e.click();return 'clicked '+(e.innerText||e.getAttribute('aria-label')||'').slice(0,40)})()`),
 goto:async u=>{await send('Page.navigate',{url:u});await sleep(1500)},
 text:async()=>page.eval(`location.href+' | '+document.body.innerText.replace(/\\s+/g,' ').slice(0,700)`),
 waitFor:async(s,ms=20000)=>{for(let i=0;i<ms/200;i++){if((await page.eval('document.body.innerText'))?.toLowerCase().includes(s.toLowerCase()))return true;await sleep(200)}return false}};
await send('Page.enable');await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:430,height:900,deviceScaleFactor:2,mobile:true});
try{ await page.goto(url); await (await import(steps)).run(page,url); }catch(e){console.log('ERR',e)} finally{ws.close();p.kill();}
process.exit(0);
