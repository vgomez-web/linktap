// All external requests are blocked or mocked. No live order or email is sent.
const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
(async()=>{
const root=process.cwd(), server=http.createServer((req,res)=>{
 let rel=decodeURIComponent(new URL(req.url,'http://local').pathname);
 if(rel.endsWith('/'))rel+='index.html';
 const file=path.resolve(root,'.'+rel);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);return res.end();}
 const type=path.extname(file);
 res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.css':'text/css'})[type]||'application/octet-stream');
 fs.createReadStream(file).pipe(res);
});
await new Promise(r=>server.listen(8765,'127.0.0.1',r));
const browser=await chromium.launch({headless:true});
fs.mkdirSync('test-results',{recursive:true});
async function scenario(label,fn){
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const p=await ctx.newPage();const errors=[],requests=[];let fail=false;
 p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.dismiss());
 await ctx.route('**/*',async route=>{
   const req=route.request(),url=req.url();
   if(url.startsWith('http://127.0.0.1:8765/'))return route.continue();
   if(req.method()==='OPTIONS'&&/\/api\//.test(url))return route.fulfill({status:204,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'content-type'}});
   if(req.method()==='POST'&&/\/api\/(solicitudes|nfc-orders|nfc-diseno)$/.test(url)){
     requests.push(req.postDataJSON());
     return route.fulfill({status:fail?500:200,headers:{'Access-Control-Allow-Origin':'*'},contentType:'application/json',body:JSON.stringify(fail?{ok:false,error:'Error simulado'}:{ok:true,id:'LT-TEST-NFC',codigo:'LT-TEST-PERFIL',notification:'sent'})});
   }
   return route.abort();
 });
 try{
 await fn(p,requests,v=>{fail=v});
 assert.deepEqual(errors,[],label+' browser errors');
 await p.screenshot({path:'test-results/'+label+'.png',fullPage:true});
 console.log('PASS '+label);
 }finally{await ctx.close();}
}
try{
await scenario('reviews-calculator',async p=>{
 await p.goto('http://127.0.0.1:8765/resenas-google/');
 assert.equal(await p.locator('#calcTotal').innerText(),'$19.990');
 await p.locator('#calcPlus').click();
 assert.equal(await p.locator('#calcTotal').innerText(),'$37.982');
 await p.locator('#calcPlus').click();await p.locator('#calcPlus').click();
 assert.equal(await p.locator('#calcTotal').innerText(),'$71.964');
 assert.match(await p.locator('#calcLink').getAttribute('href'),/cantidad=4/);
});
await scenario('profile-validation-retry-success',async(p,requests,setFail)=>{
 await p.goto('http://127.0.0.1:8765/perfil-digital/');
 await p.locator('#review').click();assert.equal(requests.length,0);
 assert.equal(await p.locator('#form-error').isVisible(),true);
 await p.locator('#contact').fill('PRUEBA AUTOMATIZADA');
 await p.locator('#email').fill('test@example.invalid');
 await p.locator('#agree').check();
 await p.locator('#review').click();
 assert.equal(await p.locator('#send').isDisabled(),true);
 setFail(true);await p.evaluate(()=>window.linktapVerified('MOCK-NOT-A-REAL-TOKEN'));
 await p.locator('#send').click();
 await p.waitForFunction(()=>document.getElementById('send-status').textContent.includes('No se pudo'));
 assert.equal(await p.locator('#success-box').isVisible(),false);
 setFail(false);await p.evaluate(()=>window.linktapVerified('MOCK-NOT-A-REAL-TOKEN'));
 await p.locator('#send').click();
 await p.waitForFunction(()=>document.getElementById('success-code').textContent==='LT-TEST-PERFIL');
 assert.equal(requests.length,2);
 assert.equal(requests[1].plan,'pro');
 assert.equal(requests[1].correo_contacto,'test@example.invalid');
 assert.equal(await p.locator('#send').isDisabled(),true);
});
for(const reviews of [false,true])await scenario(reviews?'nfc-reviews':'nfc-standard',async(p,requests,setFail)=>{
 await p.goto('http://127.0.0.1:8765/solicitud/'+(reviews?'?producto=resenas-google&cantidad=4':''));
 if(!reviews)await p.locator('[data-unit="3"][data-change="1"]').click();
 assert.equal(await p.locator('#total').innerText(),reviews?'$71.964':'$54.990');
 await p.locator('#next').click();await p.locator('#later').check();await p.locator('#next').click();
 await p.locator('#name').fill('PRUEBA AUTOMATIZADA');
 await p.locator('#email').fill('test@example.invalid');
 await p.locator('#phone').fill('+56900000000');
 await p.locator('#next').click();await p.locator('#consent').check();
 await p.evaluate(()=>{const i=document.createElement('input');i.type='hidden';i.name='cf-turnstile-response';i.value='MOCK-NOT-A-REAL-TOKEN';document.getElementById('orderForm').append(i)});
 setFail(true);await p.locator('#submit').click();
 await p.waitForFunction(()=>document.body.textContent.includes('No se pudo confirmar el envío'));
 assert.equal(await p.locator('#success').isVisible(),false);
 setFail(false);await p.locator('#submit').click();
 await p.waitForFunction(()=>document.getElementById('successCode').textContent==='LT-TEST-NFC');
 assert.equal(requests.length,2);
 assert.equal(requests[1].email,'test@example.invalid');
 if(reviews)assert.equal(requests[1].promotionalSubtotal,71964);
 else assert.deepEqual(requests[1].items,[{pack:3,quantity:1}]);
});
await scenario('design-validation-success',async(p,requests)=>{
 await p.goto('http://127.0.0.1:8765/personalizador/');
 await p.locator('#request').click();assert.equal(requests.length,0);
 await p.locator('#customerName').fill('PRUEBA AUTOMATIZADA');
 await p.locator('#customerEmail').fill('test@example.invalid');
 await p.locator('#brandName').fill('Marca de prueba');
 await p.locator('#request').click();assert.equal(requests.length,0);
 await p.evaluate(()=>{window.linktapTurnstileToken='MOCK-NOT-A-REAL-TOKEN'});
 await p.locator('#request').click();
 await p.waitForFunction(()=>document.getElementById('notice').textContent.includes('Preferencias recibidas'));
 assert.equal(requests.length,1);
 assert.equal(requests[0].marca,'Marca de prueba');
});
}finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exit(1)});
