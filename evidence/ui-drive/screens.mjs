import {wallet,go} from './wallet.mjs';
const close=p=>p.eval("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='OK');if(b){b.click();return 'closed'}return 'none'})()");
const rect=(p,js)=>p.eval("(()=>{const r=("+js+").getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round).join(' ')})()");
export async function run(p){ await wallet(p); await p.sleep(3000); await close(p); await p.sleep(500);
 await p.eval("(async()=>{const m=performance.getEntriesByType('resource').map(r=>r.name);const s=await import(m.find(x=>x.includes('/src/state/store.ts')));const st=s.store||s.default; st.dispatch({type:'priceFeed/upsertPrices',payload:{'BTC-USD':{price:98000,ts:Date.now(),source:'optnlabs'},'BCH-USD':{price:512.34,ts:Date.now(),source:'optnlabs'},'ETH-USD':{price:3400,ts:Date.now(),source:'optnlabs'}}})})()");
 await p.eval("(()=>{const s=document.createElement('style');s.textContent='.react-multiple-carousel__arrow{display:none!important}';document.head.append(s);document.querySelector('.price-feed-carousel').scrollIntoView({block:'center'})})()");
 for(let i=0;i<8;i++){const v=await p.eval("(document.querySelector('.react-multi-carousel-item--active')||{}).innerText"); if(/BCH/.test(v||''))break; await p.eval("document.querySelector('[aria-label=\"Go to next slide\"]').click()"); await p.sleep(900)} await p.sleep(700);
 console.log('price',await rect(p,"document.querySelector('.price-feed-carousel')")); await p.shot('price');
 await go(p,'/actions'); await close(p); console.log('tokens',await rect(p,"[...document.querySelectorAll('button')].find(b=>b.innerText.trim().startsWith('CashTokens'))")); await p.shot('actions');
 await go(p,'/apps'); await close(p); await p.click('Merchant Pay'); await p.sleep(3000); await close(p); await p.click('Optional conversion'); await p.sleep(800); await p.shot('merchant'); }
