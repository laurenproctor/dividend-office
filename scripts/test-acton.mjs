import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import app from '../dist/server/index.js';
const db=new DatabaseSync(':memory:');for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')))db.exec(readFileSync('drizzle/'+f,'utf8'));
function prepared(sql,args=[]){return {bind(...values){return prepared(sql,values)},async first(){return db.prepare(sql).get(...args)??null},async all(){return {results:db.prepare(sql).all(...args)}},async run(){return db.prepare(sql).run(...args)},sql,args};}
const objects=new Map(),env={DB:{prepare:prepared,async batch(statements){db.exec('BEGIN');try{const out=statements.map(s=>db.prepare(s.sql).run(...s.args));db.exec('COMMIT');return out;}catch(e){db.exec('ROLLBACK');throw e;}}},BUCKET:{async put(key,value,opts){objects.set(key,{value,opts})},async get(key){const o=objects.get(key);return o?{body:o.value,httpMetadata:o.opts.httpMetadata}:null}}};
const identities={owner:['native-owner','laurenproctor32@gmail.com'],a:['client-a','alice@example.com'],b:['client-b','bob@example.com'],pretend:['neon:unverified','laurenproctor32@gmail.com']};
async function call(path,method='GET',body,who='owner',origin='https://office.test'){const i=identities[who],r=await app.fetch(new Request('https://office.test/api/portal'+path,{method,headers:{...(i?{'oai-authenticated-user-id':i[0],'oai-authenticated-user-email':i[1]}:{}),Origin:origin,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})}),env);return {status:r.status,data:await r.json()};}

import {randomBytes} from 'node:crypto';
env.CONNECTION_ENCRYPTION_KEY=randomBytes(32).toString('base64url');
const client=(await call('/clients','POST',{name:'Act-On Test A'})).data.id,other=(await call('/clients','POST',{name:'Act-On Test B'})).data.id;
await call('/clients/'+client+'/setup','PATCH',{billingWaived:true,paperworkWaived:true});
await call('/clients/'+other+'/setup','PATCH',{billingWaived:true,paperworkWaived:true});
const invitation=(await call('/clients/'+client+'/invites','POST',{email:'alice@example.com'})).data;await call('/accept','POST',{token:new URL(invitation.invitationUrl).searchParams.get('invite')},'a');
const originalFetch=globalThis.fetch;let tokenValid=true,calls=0;
globalThis.fetch=async(url,opts)=>{calls++;assert.equal(String(url),'https://api.actonsoftware.com/api/1/account');assert.equal(opts.redirect,'error');assert.equal(opts.headers.Authorization,'Bearer synthetic-token-for-test-only');if(!tokenValid)return Response.json({error:'invalid'}, {status:401});return Response.json({account_id:12345,account_name:'Sample Act-On account',user_email:'api@example.com',user_name:'Test integration'});};
const path='/clients/'+client+'/acton/';
assert.equal((await call('/clients/'+other+'/acton/verify','POST',{accessToken:'synthetic-token-for-test-only',region:'us'},'a')).status,403);assert.equal(calls,0);
assert.equal((await call(path+'verify','POST',{accessToken:'synthetic-token-for-test-only',region:'https://evil.test'},'a')).status,400);assert.equal(calls,0);
assert.equal((await call(path+'verify','POST',{accessToken:'synthetic-token-for-test-only',region:'us'},'a','https://evil.test')).status,403);assert.equal(calls,0);
const verified=await call(path+'verify','POST',{accessToken:'synthetic-token-for-test-only',region:'us'},'a');assert.equal(verified.status,200);assert.equal(verified.data.accountId,'12345');assert.ok(!JSON.stringify(verified.data).includes('synthetic-token'));
let pending=db.prepare('SELECT * FROM acton_pending WHERE id=?').get(verified.data.verificationId);assert.ok(pending.secret.startsWith('v1.'));assert.ok(!pending.secret.includes('synthetic-token'));
assert.equal((await call(path+'connect','POST',{verificationId:pending.id,accountId:'12345',confirm:false},'a')).status,400);
assert.equal((await call(path+'connect','POST',{verificationId:pending.id,accountId:'other-account',confirm:true},'a')).status,400);
const connected=await call(path+'connect','POST',{verificationId:pending.id,accountId:'12345',confirm:true},'a');assert.equal(connected.status,201);assert.equal(connected.data.connection.status,'connected');assert.ok(!JSON.stringify(connected.data).includes('secret'));
assert.equal((await call(path+'connect','POST',{verificationId:pending.id,accountId:'12345',confirm:true},'a')).status,410);
assert.equal((await call(path+'test','POST',{},'a')).status,200);
let detail=(await call('/clients/'+client,'GET',null,'a')).data;assert.equal(detail.acton.account_id,'12345');assert.equal(detail.connections.find(c=>c.provider==='Act-On').status,'connected');assert.ok(!JSON.stringify(detail).includes('synthetic-token'));assert.ok(!JSON.stringify(detail).includes('v1.'));
assert.equal((await call('/clients/'+other+'/acton/verify','POST',{accessToken:'synthetic-token-for-test-only',region:'us'})).status,409);
tokenValid=false;assert.equal((await call(path+'test','POST',{},'a')).status,401);assert.equal((await call(path+'status','GET',null,'a')).data.connection.status,'needs_reconnect');tokenValid=true;
const expire=(await call(path+'verify','POST',{accessToken:'synthetic-token-for-test-only',region:'us'},'a')).data;db.prepare('UPDATE acton_pending SET expires_at=? WHERE id=?').run('2000-01-01T00:00:00Z',expire.verificationId);assert.equal((await call(path+'connect','POST',{verificationId:expire.verificationId,accountId:'12345',confirm:true},'a')).status,410);
assert.equal((await call(path+'disconnect','POST',{},'b')).status,403);assert.equal((await call(path+'disconnect','POST',{},'a')).data.disconnected,true);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM acton_credentials').get().n,0);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM acton_pending').get().n,0);
for(const provider of ['HubSpot','Salesforce','Mailchimp','Klaviyo','ActiveCampaign','Shopify','WooCommerce','Magento'])assert.equal((await call('/clients/'+client+'/connections','POST',{provider},'a')).status,201);
assert.equal((await call('/clients/'+client+'/connections','POST',{provider:'Prelude'},'a')).status,400);
assert.equal((await call('/clients/'+client+'/connections','POST',{provider:'Custom request'},'a')).status,400);await call('/clients/'+client+'/connections','POST',{provider:'Custom request',service:'Legacy ERP',note:'Need order records'},'a');detail=(await call('/clients/'+client,'GET',null,'a')).data;assert.equal(JSON.parse(detail.connections.find(c=>c.provider==='Custom request').details).service,'Legacy ERP');
globalThis.fetch=originalFetch;
console.log('Passed: Act-On tenant isolation, CSRF, allowlisted regions, encrypted tokens, verified account confirmation, replay/expiry protection, duplicate account guard, test/reconnect/disconnect, secret redaction, categorized connector requests and custom request persistence. Provider calls mocked; no live Act-On account connected.');
