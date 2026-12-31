export const list=p=>p.eval(`location.href+' | '+[...document.querySelectorAll('button,a')].map(b=>(b.innerText||b.getAttribute('aria-label')||'').trim().replace(/\\s+/g,' ').slice(0,25)).join(' | ').slice(0,700)`);
export const go=async(p,h)=>{await p.eval(`location.hash='#${h}'`); await p.sleep(2500)};
export async function wallet(p){ await p.waitFor('Create Wallet'); await p.click('Create Wallet'); await p.sleep(2500);
 await p.click('Chipnet'); await p.sleep(1000);
 await p.eval(`document.querySelectorAll('input[type=checkbox]').forEach(x=>{if(!x.checked)x.click()})`);
 for(let i=0;i<14;i++){ await p.sleep(1200); const r=await p.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^(create|creating)/i.test(x.innerText.trim()));if(!b)return 'no button';if(b.disabled)return 'disabled';b.click();return 'clicked'})()`); const u=await p.eval('location.hash'); if(!u.includes('createwallet')){console.log('at',u);break} if(i%4===0)console.log(r,u); }
 await p.sleep(2500); }
