import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import app from '../dist/server/index.js';
const db=new DatabaseSync(':memory:');for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')))db.exec(readFileSync('drizzle/'+f,'utf8'));
function prepared(sql,args=[]){return {bind(...values){return prepared(sql,values)},async first(){return db.prepare(sql).get(...args)??null},async all(){return {results:db.prepare(sql).all(...args)}},async run(){return db.prepare(sql).run(...args)},sql,args};}
const objects=new Map(),env={DB:{prepare:prepared,async batch(statements){db.exec('BEGIN');try{const out=statements.map(s=>db.prepare(s.sql).run(...s.args));db.exec('COMMIT');return out;}catch(e){db.exec('ROLLBACK');throw e;}}},BUCKET:{async put(key,value,opts){objects.set(key,{value,opts})},async get(key){const o=objects.get(key);return o?{body:o.value,httpMetadata:o.opts.httpMetadata,async text(){return typeof o.value==='string'?o.value:new TextDecoder().decode(o.value)}}:null}}};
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
await call('/clients/'+a+'/imports','POST',{source:'Test export',recordType:'customers',mapping:{},rows:[{id:'1',email:'updated@example.com',first_name:'Ava',last_name:'Buyer',company:'Northfield'},{id:'2',email:'second@example.com',first_name:'Ben',last_name:'Buyer',company:'Northfield'}]},'a');
await call('/clients/'+a+'/imports','POST',{source:'Test export',recordType:'orders',mapping:{},rows:[{id:'o1',customer_id:'1',ordered_at:'2026-11-01',total:'125.50',currency:'USD'},{id:'o2',customer_id:'1',ordered_at:'2026-12-01',total:'74.50',currency:'USD'},{id:'o3',customer_id:'2',ordered_at:'2026-10-01',total:'20.00',currency:'USD'}]},'a');
// Preflight is read-only and tenant scoped. Save repeats the same validation.
const beforePreview=db.prepare('SELECT COUNT(*) n FROM portal_records').get().n;
const previewBody={source:'Test export',recordType:'orders',rows:[{id:'o1',customer_id:'1',ordered_at:'2026-11-01',total:'125.50',currency:'USD'},{id:'new',customer_id:'missing',ordered_at:'2026-12-01',total:'0.10',currency:'EUR'}]};
const preview=(await call('/clients/'+a+'/imports/preview','POST',previewBody,'a')).data;
assert.equal(preview.canImport,true);assert.equal(preview.unchanged,1);assert.equal(preview.newRecords,1);assert.equal(preview.warningCount,1);assert.deepEqual(preview.totalsMinor,{USD:12550,EUR:10});
assert.equal(db.prepare('SELECT COUNT(*) n FROM portal_records').get().n,beforePreview);
assert.equal((await call('/clients/'+a+'/imports/preview','POST',previewBody,'b')).status,403);
const bad={source:'Test export',recordType:'orders',rows:[{id:'bad',customer_id:'1',ordered_at:'2026-02-30',total:'12.345',currency:'USD'},{id:'bad',customer_id:'1',ordered_at:'2026-12-01',total:'4.00',currency:'USD'}]};
const invalid=(await call('/clients/'+a+'/imports/preview','POST',bad,'a')).data;assert.equal(invalid.canImport,false);assert.equal(invalid.errorCount,2);assert.equal((await call('/clients/'+a+'/imports','POST',bad,'a')).status,400);assert.equal(db.prepare('SELECT COUNT(*) n FROM portal_records').get().n,beforePreview);
const customerReview=(await call('/clients/'+a+'/imports/preview','POST',{source:'Test export',recordType:'customers',rows:[{id:'c3',email:'same@example.com'},{id:'c4',email:'SAME@example.com'},{id:'c5',email:''}]},'a')).data;assert.equal(customerReview.warningCount,2);assert.equal(customerReview.canImport,true);
let explorer=(await call('/clients/'+a+'/customer-explorer?minOrders=2&minSpend=150&currency=USD','GET',null,'a')).data;assert.equal(explorer.total,1);assert.equal(explorer.items[0].customer_id,'1');assert.equal(explorer.items[0].selected_spend,200);assert.equal(explorer.sources[0],'Test export');
const segment=(await call('/clients/'+a+'/segments','POST',{name:'Repeat buyers',definition:{minOrders:2,minSpend:150,currency:'USD'}},'a')).data;assert.equal(segment.name,'Repeat buyers');explorer=(await call('/clients/'+a+'/customer-explorer','GET',null,'a')).data;assert.equal(explorer.segments.length,1);
const audience=(await call('/clients/'+a+'/audience-snapshots','POST',{name:'December review',segmentId:segment.id,definition:segment.definition},'a')).data;assert.equal(audience.rowCount,0);assert.equal((await call('/clients/'+a+'/source-health','GET',null,'a')).data.sources.some(s=>s.record_type==='orders'&&s.stored_rows===3),true);
const audienceDownload=await app.fetch(new Request('https://office.test/api/portal/clients/'+a+'/audience-snapshots/'+audience.id+'.csv',{headers:{'oai-authenticated-user-id':'client-a','oai-authenticated-user-email':'alice@example.com'}}),env);assert.equal(audienceDownload.status,200);assert.doesNotMatch(await audienceDownload.text(),/updated@example.com/);assert.equal(audienceDownload.headers.get('Cache-Control'),'private, no-store');
assert.equal((await call('/clients/'+a+'/segments/'+segment.id,'DELETE',null,'a')).status,200);
assert.equal((await call('/clients/'+a+'/billing-portal','POST',{},'a')).status,409);
await call('/profile','PATCH',{firstName:'Alice',lastName:'Client'},'a');assert.equal((await call('/me','GET',null,'b')).data.profile,null);assert.equal((await call('/me','GET',null,'a')).data.profile.first_name,'Alice');assert.ok((await call('/me','GET',null,'a')).data.notifications.length);await call('/notifications/read','POST',{},'a');assert.ok((await call('/me','GET',null,'a')).data.notifications.every(n=>n.read_at));
// Stripe calls are mocked, no real customers or payments are changed.
const originalFetch=globalThis.fetch;let portalBody;globalThis.fetch=async(url,options)=>{const u=String(url);if(u.includes('billing_portal/sessions')){portalBody=String(options.body);return Response.json({url:'https://billing.stripe.com/p/session_test'});}if(u.includes('checkout/sessions')){portalBody=String(options.body);return Response.json({url:'https://checkout.stripe.com/c/pay/test'});}if(u.includes('prices/price_TestPlan'))return Response.json({id:'price_TestPlan',active:true,recurring:{interval:'month'}});if(u.includes('subscriptions?'))return Response.json({data:env._inactive?[]:[{status:'active'}]});if(u.includes('/customers/cus_TestClientA'))return Response.json({id:'cus_TestClientA'});throw Error('Unexpected outbound request: '+u);};env.STRIPE_SECRET_KEY='sk_test_unit_only';assert.equal((await call('/clients/'+a+'/setup','PATCH',{customerId:'cus_TestClientA',billingWaived:false,paperworkWaived:false})).status,200);assert.equal((await call('/clients/'+a,'GET',null,'a')).data.billing.ready,true);assert.equal((await call('/clients/'+a+'/billing-portal','POST',{customer:'cus_Attacker'},'a')).data.url,'https://billing.stripe.com/p/session_test');assert.match(portalBody,/customer=cus_TestClientA/);assert.doesNotMatch(portalBody,/Attacker/);assert.equal((await call('/clients/'+b+'/setup','PATCH',{customerId:'cus_TestClientA'})).status,409);await call('/clients/'+a+'/setup','PATCH',{customerId:'cus_TestClientA',priceId:'price_TestPlan',billingWaived:false,paperworkWaived:false});env._inactive=true;assert.equal((await call('/clients/'+a+'/checkout','POST',{price:'price_Attacker'},'a')).data.url,'https://checkout.stripe.com/c/pay/test');assert.match(portalBody,/price_TestPlan/);assert.doesNotMatch(portalBody,/Attacker/);delete env._inactive;globalThis.fetch=originalFetch;delete env.STRIPE_SECRET_KEY;
// PDF files remain behind the same per-client authorization boundary.
const pdf=new TextEncoder().encode('%PDF-1.4 test only');const upload=await app.fetch(new Request('https://office.test/api/portal/clients/'+a+'/files?title=test.pdf',{method:'POST',headers:{Origin:'https://office.test','Content-Type':'application/pdf','oai-authenticated-user-id':'native-owner','oai-authenticated-user-email':'laurenproctor32@gmail.com'},body:pdf}),env);assert.equal(upload.status,201);const file=(await upload.json()).id;assert.equal((await call('/clients/'+a+'/files/'+file,'GET',null,'b')).status,403);const dl=await app.fetch(new Request('https://office.test/api/portal/clients/'+a+'/files/'+file,{headers:{'oai-authenticated-user-id':'client-a','oai-authenticated-user-email':'alice@example.com'}}),env);assert.equal(dl.status,200);assert.equal(await dl.text(),'%PDF-1.4 test only');assert.equal(dl.headers.get('Cache-Control'),'private, no-store');
const member=db.prepare('SELECT id FROM portal_members WHERE client_id=?').get(a);await call('/clients/'+a+'/remove-member','POST',{id:member.id});assert.equal((await call('/clients/'+a,'GET',null,'a')).status,403);assert.equal((await call('/accept','POST',{token},'a')).status,410);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM portal_records').get().n,5);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM portal_signatures').get().n,1);
const revoked=(await call('/clients/'+b+'/invites','POST',{email:'bob@example.com'})).data;const rt=new URL(revoked.invitationUrl).searchParams.get('invite');const ri=db.prepare('SELECT id FROM portal_invites WHERE client_id=?').get(b);await call('/clients/'+b+'/revoke-invite','POST',{id:ri.id});assert.equal((await call('/accept','POST',{token:rt},'b')).status,410);
const demo=await call('/demo','POST',{});assert.equal(demo.status,200);const demoId=demo.data.id;
assert.equal((await call('/demo','POST',{},'b')).status,403);
// Header sorts must order the full 120-customer dataset across server pages.
for(const sort of ['name_asc','name_desc','spend_asc','spend_desc','orders_asc','orders_desc','last_order_asc','last_order_desc']){
 const pages=[];
 for(const offset of [0,50,100]){
  const response=await call('/clients/'+demoId+'/customer-explorer?sort='+sort+'&offset='+offset+'&limit=50');
  assert.equal(response.status,200);assert.equal(response.data.definition.sort,sort);assert.equal(response.data.total,120);pages.push(...response.data.items);
 }
 assert.equal(pages.length,120);assert.equal(new Set(pages.map(r=>JSON.stringify([r.source,r.customer_id]))).size,120);
 const value=r=>sort.startsWith('name_')?(r.company||r.first_name+' '+r.last_name).toLowerCase():sort.startsWith('spend_')?Number(r.selected_spend):sort.startsWith('orders_')?Number(r.order_count):r.last_order;
 for(let i=1;i<pages.length;i++){
  const a=value(pages[i-1]),b=value(pages[i]);
  if(sort.startsWith('last_order_')&&(!a||!b)){assert(!a?!b:true,'customers with no orders remain last');continue;}
  assert(sort.endsWith('_asc')?a<=b:a>=b,sort+' orders across page boundaries');
 }
}
const unsafeSort=await call('/clients/'+demoId+'/customer-explorer?sort='+encodeURIComponent('name; DROP TABLE portal_records'));
assert.equal(unsafeSort.status,200);assert.equal(unsafeSort.data.definition.sort,'last_order_desc');

assert.equal((await call('/clients/'+demoId+'/customer-explorer?minOrders=2&inactiveDays=90')).data.total,40);
assert.equal((await call('/clients/'+demoId+'/customer-explorer?minOrders=2&inactiveDays=90&contactable=subscribed')).data.total,19);
const demoAudience=await call('/clients/'+demoId+'/audience-snapshots','POST',{name:'Test demo audience',definition:{minOrders:2,inactiveDays:90}});assert.equal(demoAudience.data.rowCount,19);
assert.equal((await call('/clients/'+demoId+'/invites','POST',{email:'test@example.com'})).status,403);
assert.equal((await call('/clients/'+demoId+'/billing-customer','POST',{email:'test@example.com'})).status,403);
assert.equal((await call('/clients/'+demoId+'/customer-explorer','GET',null,'b')).status,403);
await call('/demo','POST',{});assert.equal((await call('/clients/'+demoId+'/customer-explorer')).data.total,120);
// Members can invite only within their current accounts; invitees inherit no owner rights.
assert.equal((await call('/clients/'+a+'/invites','POST',{email:'new@example.com'},'a')).status,403,'removed members cannot invite');
assert.equal((await call('/clients/'+b+'/invites','POST',{email:'new@example.com'},'a')).status,403,'nonmembers cannot invite');
const team=(await call('/clients','POST',{name:'Invitation test account'})).data.id;
const firstInvite=(await call('/clients/'+team+'/invites','POST',{email:'alice@example.com'})).data;
assert.equal((await call('/accept','POST',{token:new URL(firstInvite.invitationUrl).searchParams.get('invite')},'a')).status,200);
assert.equal((await call('/clients/'+team+'/invites','POST',{email:'alice@example.com'},'a')).status,409,'existing members do not receive another invitation');
const teammate=await call('/clients/'+team+'/invites','POST',{email:'BOB@example.com',clientId:b,role:'owner'},'a');
assert.equal(teammate.status,201);assert.equal(teammate.data.clientId,team);assert.equal(teammate.data.email,'bob@example.com');
const ownTeam=(await call('/clients/'+team,'GET',null,'a')).data;assert.equal(ownTeam.members.length,1);assert.equal(ownTeam.invites.length,2);assert.equal(ownTeam.audit.length,0);assert.ok(!('token_hash' in ownTeam.invites[0]));
const teamInviteId=db.prepare('SELECT id FROM portal_invites WHERE client_id=? AND email=?').get(team,'bob@example.com').id;
assert.equal((await call('/clients/'+team+'/revoke-invite','POST',{id:teamInviteId},'a')).status,403);
assert.equal((await call('/clients/'+team+'/remove-member','POST',{id:ownTeam.members[0].id},'a')).status,403);
const teammateToken=new URL(teammate.data.invitationUrl).searchParams.get('invite');
assert.equal((await call('/accept','POST',{token:teammateToken},'a')).status,403,'invite is bound to recipient email');
assert.equal((await call('/accept','POST',{token:teammateToken},'b')).status,200);
assert.equal((await call('/clients/'+team,'GET',null,'b')).status,200);
assert.equal((await call('/clients/'+a,'GET',null,'b')).status,403,'accepting one invitation does not unlock another account');
assert.equal((await call('/clients','POST',{name:'Escalation'},'b')).status,403);
assert.equal((await call('/clients/'+team+'/setup','PATCH',{billingWaived:true},'b')).status,403);
assert.ok(db.prepare("SELECT id FROM portal_audit WHERE client_id=? AND user_id=? AND action='invitation.created'").get(team,'client-a'));
console.log('Portal checks passed, including member invitations, recipient-bound acceptance, removal/owner protections, tenant isolation, demo counts and external-action blocks.');
