const { chromium } = require('playwright');
const { readFileSync } = require('fs');
const path = require('path');
const assert = require('node:assert/strict');
const {test, before, after} = require('node:test');
const root = path.resolve(__dirname,'..');
let browser;
before(async()=> {browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH || undefined,headless:true,args:['--no-sandbox']})});
after(async()=>browser?.close());
async function run(mode, fn) {
 const context = await browser.newContext();
 const page = await context.newPage();
 try {
 await page.route('**/*', async route => {
   const url = new URL(route.request().url());
   if(url.hostname === 'rsvp.local') {
     const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
     if(file === 'firebase-config.js' && mode !== 'demo') return route.fulfill({contentType:'text/javascript',body:'window.RSVP_FIREBASE_CONFIG={projectId:"demo-local",databaseURL:"https://demo.invalid"};'});
     const type = file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html';
     return route.fulfill({contentType:type,body:readFileSync(path.join(root,file))});
   }
   if(url.pathname.endsWith('firebase-app-compat.js')) return route.fulfill({contentType:'text/javascript',body:'window.firebase={initializeApp(){},database(){return {ref(path){return {push(name){window.writes=(window.writes||[]).concat({path,name}); return '+(mode==='failure'?'Promise.reject(new Error("simulated"))':'Promise.resolve()')+'; }}}}}};'});
   if(url.pathname.endsWith('firebase-database-compat.js')) return route.fulfill({contentType:'text/javascript',body:''});
   return route.abort();
 });
 await page.goto('http://rsvp.local/');
 assert.equal(await page.locator('#list-container').count(),0);
 await fn(page);
 } finally {await context.close();}
}
async function submit(page,name='Pessoa fictícia') {
 await page.locator('#guest-name').fill(name);
 await page.locator('button[type=submit]').click();
}
test('demo: envio local, aviso claro e nenhuma escrita remota',()=>run('demo',async page=>{
 assert.match(await page.locator('#rsvp-mode').textContent(),/demonstração/);
 await submit(page);
 await page.locator('#already-responded').waitFor({state:'visible'});
 assert.match(await page.locator('#thanks-message').textContent(),/Nenhum dado/);
 assert.equal(await page.evaluate(()=>window.writes),undefined);
 await page.reload();
 await page.locator('#already-responded').waitFor({state:'visible'});
}));
test('configuração simulada: confirmação usa apenas criação',()=>run('success',async page=>{
 await submit(page);
 await page.locator('#already-responded').waitFor({state:'visible'});
 assert.deepEqual(await page.evaluate(()=>window.writes),[{path:'convidados',name:'Pessoa fictícia'}]);
}));
test('falha simulada: permanece no formulário sem confirmar',()=>run('failure',async page=>{
 await submit(page);
 await page.getByText('Não foi possível confirmar. Tente novamente.').waitFor();
 assert.equal(await page.locator('#already-responded').isVisible(),false);
 assert.equal(await page.locator('button[type=submit]').isEnabled(),true);
}));
test('validação: nome apenas espaços não é enviado',()=>run('success',async page=>{
 await submit(page,'   ');
 await page.getByText('Informe um nome válido (2 a 100 caracteres).').waitFor();
 assert.equal(await page.evaluate(()=>window.writes),undefined);
}));
