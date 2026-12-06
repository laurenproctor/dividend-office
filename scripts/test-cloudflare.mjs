import assert from 'node:assert/strict';
import app from '../.cloudflare-build/worker.js';
const env={DB:{},ASSETS:{fetch:async()=>new Response('static asset')}};
const spoof={'oai-authenticated-user-id':'native-owner','oai-authenticated-user-email':'laurenproctor32@gmail.com','x-office-bound-owner':'true','x-office-email-verified':'true'};
for(const path of ['/account/','/admin/requests/']){
 const r=await app.fetch(new Request('https://office.test'+path,{headers:spoof}),env);
 assert.equal(r.status,302);assert.equal(r.headers.get('Location'),'https://office.test/signin/');
}
const api=await app.fetch(new Request('https://office.test/api/portal/me',{headers:spoof}),env);assert.equal(api.status,401);
const admin=await app.fetch(new Request('https://office.test/api/admin/review-requests',{headers:spoof}),env);assert.equal(admin.status,401);
assert.equal((await app.fetch(new Request('https://office.test/mcp',{method:'POST'}),env)).status,503);
assert.equal((await app.fetch(new Request('https://office.test/api/review-requests',{method:'POST',headers:{Origin:'https://office.test','Content-Type':'application/json'},body:'{}'}),env)).status,503,'do not accept requests into an unmigrated notification queue');
assert.equal(await (await app.fetch(new Request('https://office.test/'),env)).text(),'static asset');
console.log('Direct Cloudflare checks passed: caller identity spoofing rejected, private pages protected, public assets served, pending notification endpoint closed.');
