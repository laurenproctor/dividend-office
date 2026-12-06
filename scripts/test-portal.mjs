import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import app from '../dist/server/index.js';
const db=new DatabaseSync(':memory:');db.exec('PRAGMA foreign_keys=ON');for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')))db.exec(readFileSync('drizzle/'+f,'utf8'));
function prepared(sql,args=[]){return {bind(...values){return prepared(sql,values)},async first(){return db.prepare(sql).get(...args)??null},async all(){return {results:db.prepare(sql).all(...args)}},async run(){return db.prepare(sql).run(...args)},sql,args};}
const objects=new Map(),env={COMMERCIAL_WRITES_ENABLED:'1',COMMERCIAL_LEGAL_APPROVED:'1',DB:{prepare:prepared,async batch(statements){db.exec('BEGIN');try{const out=statements.map(s=>({meta:db.prepare(s.sql).run(...s.args)}));db.exec('COMMIT');return out;}catch(e){db.exec('ROLLBACK');throw e;}}},BUCKET:{async put(key,value,opts){objects.set(key,{value,opts})},async get(key){const o=objects.get(key);return o?{body:o.value,httpMetadata:o.opts.httpMetadata}:null}}};
const identities={owner:['native-owner','laurenproctor32@gmail.com'],a:['client-a','alice@example.com'],b:['client-b','bob@example.com'],pretend:['neon:unverified','laurenproctor32@gmail.com']};
async function call(path,method='GET',body,who='owner',origin='https://office.test'){const i=identities[who],r=await app.fetch(new Request('https://office.test/api/portal'+path,{method,headers:{...(i?{'oai-authenticated-user-id':i[0],'oai-authenticated-user-email':i[1]}:{}),Origin:origin,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})}),env);return {status:r.status,data:await r.json()};}
assert.equal((await call('/me','GET',null,'anon')).status,401);
assert.equal((await call('/clients','POST',{name:'Forbidden'},'a')).status,403);
assert.equal((await call('/clients','POST',{name:'Unverified owner'},'pretend')).status,403);
assert.equal((await call('/clients','POST',{name:'CSRF'},'owner','https://evil.test')).status,403);
const a=(await call('/clients','POST',{name:'Test client A'})).data.id,b=(await call('/clients','POST',{name:'Test client B'})).data.id;
const invite=(await call('/clients/'+a+'/invites','POST',{email:'alice@example.com'})).data;assert.equal(invite.clientId,a);assert.equal(invite.company,'Test client A');assert.equal(invite.delivery.includes('No email'),true);const token=new URL(invite.invitationUrl).searchParams.get('invite');assert.equal((await call('/invitation?token='+token,'GET',null,'anon')).data.company,'Test client A');assert.equal((await call('/signup-check','POST',{token,email:'bob@example.com'},'anon')).status,403);assert.equal((await call('/signup-check','POST',{token,email:'alice@example.com'},'anon')).status,200);assert.equal((await call('/accept','POST',{token},'b')).status,403);assert.equal((await call('/accept','POST',{token},'a')).status,200);
assert.equal((await call('/clients/'+a,'GET',null,'a')).status,200);assert.equal((await call('/clients/'+b,'GET',null,'a')).status,403);assert.equal((await call('/clients/'+a+'/records','GET',null,'b')).status,403);
assert.equal((await call('/clients/'+a+'/imports','POST',{source:'CSV'},'a')).status,409);
await call('/clients/'+a+'/setup','PATCH',{customerId:'',billingWaived:true,paperworkWaived:false});
const doc=(await call('/clients/'+a+'/documents','POST',{title:'Test SOW',kind:'SOW',body:'The exact sample agreement.',required:true})).data.id;
let info=(await call('/clients/'+a,'GET',null,'a')).data;assert.equal(info.canConnect,false);assert.equal((await call('/clients/'+b+'/sign','POST',{documentId:doc,signerName:'Alice',consent:true,bodyHash:info.documents[0].body_hash},'a')).status,403);
assert.equal((await call('/clients/'+a+'/sign','POST',{documentId:doc,signerName:'Alice',consent:true,bodyHash:'changed'},'a')).status,409);
assert.equal((await call('/clients/'+a+'/sign','POST',{documentId:doc,signerName:'Alice',consent:false,bodyHash:info.documents[0].body_hash},'a')).status,400);
await call('/clients/'+a+'/sign','POST',{documentId:doc,signerName:'Alice',consent:true,bodyHash:info.documents[0].body_hash},'a');await call('/clients/'+a+'/sign','POST',{documentId:doc,signerName:'Changed',consent:true,bodyHash:info.documents[0].body_hash},'a');info=(await call('/clients/'+a,'GET',null,'a')).data;assert.equal(info.documents[0].signer_name,'Alice');assert.equal(info.canConnect,true);
assert.equal((await call('/clients/'+a+'/connections','POST',{provider:'Shopify'},'a')).data.requested,true);
let result=await call('/clients/'+a+'/imports','POST',{source:'Test export',recordType:'customers',mapping:{id:'0',email:'1'},rows:[{id:'1',email:'bad'},{id:'2',email:'good@example.com'}]},'a');assert.equal(result.status,400);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM portal_records').get().n,0);
const payload={source:'Test export',recordType:'customers',mapping:{id:'0',email:'1'},rows:[{id:'1',email:'one@example.com',first_name:'<script>alert(1)</script>'}]};assert.equal((await call('/clients/'+a+'/imports','POST',payload,'a')).status,201);payload.rows[0].email='updated@example.com';await call('/clients/'+a+'/imports','POST',payload,'a');const records=(await call('/clients/'+a+'/records','GET',null,'a')).data.records;assert.equal(records.length,1);assert.equal(JSON.parse(records[0].payload).email,'updated@example.com');assert.equal((await call('/clients/'+b+'/records','GET',null,'owner')).data.records.length,0);
assert.equal((await call('/clients/'+a+'/billing-portal','POST',{},'a')).status,409);
await call('/profile','PATCH',{firstName:'Alice',lastName:'Client'},'a');assert.equal((await call('/me','GET',null,'b')).data.profile,null);assert.equal((await call('/me','GET',null,'a')).data.profile.first_name,'Alice');assert.ok((await call('/me','GET',null,'a')).data.notifications.length);await call('/notifications/read','POST',{},'a');assert.ok((await call('/me','GET',null,'a')).data.notifications.every(n=>n.read_at));
// Stripe calls are mocked, no real customers or payments are changed.
const originalFetch=globalThis.fetch;let portalBody;globalThis.fetch=async(url,options)=>{const u=String(url);if(u.includes('billing_portal/sessions')){portalBody=String(options.body);return Response.json({url:'https://billing.stripe.com/p/session_test'});}if(u.includes('checkout/sessions')){portalBody=String(options.body);return Response.json({url:'https://checkout.stripe.com/c/pay/test'});}if(u.includes('prices/price_TestPlan'))return Response.json({id:'price_TestPlan',active:true,recurring:{interval:'month'}});if(u.includes('subscriptions?'))return Response.json({data:env._inactive?[]:[{status:'active'}]});if(u.includes('/customers/cus_TestClientA'))return Response.json({id:'cus_TestClientA'});throw Error('Unexpected outbound request: '+u);};env.STRIPE_SECRET_KEY='sk_test_unit_only';assert.equal((await call('/clients/'+a+'/setup','PATCH',{customerId:'cus_TestClientA',billingWaived:false,paperworkWaived:false})).status,200);assert.equal((await call('/clients/'+a,'GET',null,'a')).data.billing.ready,true);assert.equal((await call('/clients/'+a+'/billing-portal','POST',{customer:'cus_Attacker'},'a')).data.url,'https://billing.stripe.com/p/session_test');assert.match(portalBody,/customer=cus_TestClientA/);assert.doesNotMatch(portalBody,/Attacker/);assert.equal((await call('/clients/'+b+'/setup','PATCH',{customerId:'cus_TestClientA'})).status,409);await call('/clients/'+a+'/setup','PATCH',{customerId:'cus_TestClientA',priceId:'price_TestPlan',billingWaived:false,paperworkWaived:false});env._inactive=true;assert.equal((await call('/clients/'+a+'/checkout','POST',{price:'price_Attacker'},'a')).data.url,'https://checkout.stripe.com/c/pay/test');assert.match(portalBody,/price_TestPlan/);assert.doesNotMatch(portalBody,/Attacker/);delete env._inactive;globalThis.fetch=originalFetch;delete env.STRIPE_SECRET_KEY;
// PDF files remain behind the same per-client authorization boundary.
const pdf=new TextEncoder().encode('%PDF-1.4 test only');const upload=await app.fetch(new Request('https://office.test/api/portal/clients/'+a+'/files?title=test.pdf',{method:'POST',headers:{Origin:'https://office.test','Content-Type':'application/pdf','oai-authenticated-user-id':'native-owner','oai-authenticated-user-email':'laurenproctor32@gmail.com'},body:pdf}),env);assert.equal(upload.status,201);const file=(await upload.json()).id;assert.equal((await call('/clients/'+a+'/files/'+file,'GET',null,'b')).status,403);const dl=await app.fetch(new Request('https://office.test/api/portal/clients/'+a+'/files/'+file,{headers:{'oai-authenticated-user-id':'client-a','oai-authenticated-user-email':'alice@example.com'}}),env);assert.equal(dl.status,200);assert.equal(await dl.text(),'%PDF-1.4 test only');assert.equal(dl.headers.get('Cache-Control'),'private, no-store');
const member=db.prepare('SELECT id FROM portal_members WHERE client_id=?').get(a);await call('/clients/'+a+'/remove-member','POST',{id:member.id});assert.equal((await call('/clients/'+a,'GET',null,'a')).status,403);assert.equal((await call('/accept','POST',{token},'a')).status,410);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM portal_records').get().n,1);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM portal_signatures').get().n,1);
const revoked=(await call('/clients/'+b+'/invites','POST',{email:'bob@example.com'})).data;const rt=new URL(revoked.invitationUrl).searchParams.get('invite');const ri=db.prepare('SELECT id FROM portal_invites WHERE client_id=?').get(b);await call('/clients/'+b+'/revoke-invite','POST',{id:ri.id});assert.equal((await call('/accept','POST',{token:rt},'b')).status,410);
console.log('Passed: owner-only creation/invites, unverified-owner rejection, CSRF, invitation email binding, tenant isolation, onboarding gates, immutable signatures, all-or-nothing validation, import deduplication, profile privacy, notifications, revoked invites, removed access and preserved records.');

 // Restore membership through a fresh invitation after the earlier removal test.
 const restored=(await call('/clients/'+a+'/invites','POST',{email:'alice@example.com'})).data;
 assert.equal((await call('/accept','POST',{token:new URL(restored.invitationUrl).searchParams.get('invite')},'a')).status,200);
 // Integrated engagement regression tests. No payment provider calls.
 env.STRIPE_SECRET_KEY='';
 await call('/clients/'+a+'/setup','PATCH',{customerId:'',priceId:'',billingWaived:true,paperworkWaived:false});
 const base='/clients/'+a, draft={name:'Integrated test',body:'Exact reviewed terms',start:'2020-01-01',signerEmail:'alice@example.com',setupCents:10000,projectCents:0,monthlyCents:50000};
 assert.equal((await call(base+'/engagements','POST',draft,'a')).status,403);
 const created=await call(base+'/engagements','POST',draft);assert.equal(created.status,201);
 const eid=created.data.id;
 assert.equal((await call(base+'/engagements','GET',null,'a')).data.engagements.length,0);
 assert.equal((await call(base+'/engagements','GET',null,'b')).status,403);
 const review=(await call(base+'/engagements')).data.engagements.find(e=>e.id===eid);
 assert.equal((await call(base+'/engagements/'+eid+'/issue','POST',{signerName:'Owner',consent:true,bodyHash:'stale'})).status,409);
 const issued=await call(base+'/engagements/'+eid+'/issue','POST',{signerName:'Owner',consent:true,bodyHash:review.draft_hash});
 assert.equal(issued.status,200);
 const sign={documentId:issued.data.documentId,bodyHash:review.draft_hash,signerName:'Alice',consent:true};
 assert.equal((await call(base+'/sign','POST',sign,'owner')).status,403);
 assert.equal((await call(base+'/sign','POST',sign,'b')).status,403);
 assert.equal((await call(base+'/sign','POST',sign,'a')).status,200);
 assert.equal((await call(base+'/sign','POST',sign,'a')).status,403);
 assert.equal((await call(base+'/engagements/'+eid+'/transition','POST',{state:'active',ready:true})).status,409);
 assert.equal((await call(base+'/engagements/'+eid+'/transition','POST',{state:'onboarding'})).status,200);
 assert.equal((await call(base+'/engagements/'+eid+'/transition','POST',{state:'active',ready:false})).status,400);
 assert.equal((await call(base+'/engagements/'+eid+'/transition','POST',{state:'active',ready:true})).status,200);
 console.log('Integrated engagement regression checks passed');
// Financial mutation regression tests use only the disposable SQLite database.
const invoiceBody={engagementId:eid,kind:'setup',confirm:true};
delete env.COMMERCIAL_WRITES_ENABLED;
assert.equal((await call(base+'/financial-ledger/invoices','POST',invoiceBody)).status,503);
env.COMMERCIAL_WRITES_ENABLED='1';
assert.equal((await call(base+'/financial-ledger/invoices','POST',invoiceBody,'a')).status,403);
const invoice=await call(base+'/financial-ledger/invoices','POST',invoiceBody);assert.equal(invoice.status,201,JSON.stringify(invoice.data));
assert.equal((await call(base+'/financial-ledger/invoices','POST',invoiceBody)).status,409);
let ledger=(await call(base+'/financial-ledger')).data;const issuedInvoice=ledger.invoices[0];
assert.equal(issuedInvoice.amount_cents,10000);assert.equal(issuedInvoice.balance_cents,10000);
assert.equal((Date.parse(issuedInvoice.due_on)-Date.parse(issuedInvoice.issued_on))/86400000,30);
const payment={invoiceId:invoice.data.id,amountCents:4000,receivedOn:issuedInvoice.issued_on,reference:'synthetic-bank-1'};
assert.equal((await call(base+'/financial-ledger/payments','POST',payment)).status,201);
assert.equal((await call(base+'/financial-ledger/payments','POST',payment)).status,409);
assert.equal((await call(base+'/financial-ledger/payments','POST',{...payment,reference:'overpay',amountCents:6001})).status,409);
assert.equal((await call(base+'/financial-ledger/payments','POST',{...payment,reference:'cross-tenant'},'b')).status,403);
ledger=(await call(base+'/financial-ledger')).data;assert.equal(ledger.invoices[0].balance_cents,6000);
// Stored-body corruption must prevent a signature, even when the supplied hash matches metadata.
const corrupt=(await call(base+'/documents','POST',{title:'Synthetic corruption test',kind:'SOW',body:'original',required:false})).data.id;
const corruptDoc=db.prepare('SELECT * FROM portal_documents WHERE id=?').get(corrupt);
db.prepare('UPDATE portal_documents SET body=? WHERE id=?').run('tampered',corrupt);
assert.equal((await call(base+'/sign','POST',{documentId:corrupt,bodyHash:corruptDoc.body_hash,signerName:'Alice',consent:true},'a')).status,409);
assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
console.log('Passed: disabled commercial writes, invoice binding/duplicates, NET30, partial payments, duplicate payments, overpayments, tenant isolation and signature body-integrity checks.');
