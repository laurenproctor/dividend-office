import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import app from '../dist/server/index.js';

const db = new DatabaseSync(':memory:');
for (const file of readdirSync('drizzle').filter(file => file.endsWith('.sql')).sort()) {
 db.exec(readFileSync('drizzle/' + file, 'utf8'));
}

function prepare(sql, args = []) {
 return {
  sql, args, bind: (...values) => prepare(sql, values),
  async first() { return db.prepare(sql).get(...args) ?? null; },
  async all() { return {results:db.prepare(sql).all(...args)}; },
  async run() { return db.prepare(sql).run(...args); },
 };
}
const env = {
 CONNECTION_ENCRYPTION_KEY:randomBytes(32).toString('base64url'),
 DB:{prepare, async batch(statements) {
  db.exec('BEGIN');
  try {
   const result = statements.map(({sql,args}) => ({meta:{changes:db.prepare(sql).run(...args).changes}}));
   db.exec('COMMIT');
   return result;
  } catch (error) {
   db.exec('ROLLBACK');
   throw error;
  }
 }},
};

const origin = 'https://office.test';
const identities = {owner:['owner','laurenproctor32@gmail.com'], client:['client','person@example.test']};
async function request(path, method = 'GET', body, who = 'owner', requestOrigin = origin) {
 const identity = identities[who];
 const response = await app.fetch(new Request(origin + '/api/portal' + path, {
  method,
  headers:{
   ...(identity ? {'oai-authenticated-user-id':identity[0], 'oai-authenticated-user-email':identity[1]} : {}),
   Origin:requestOrigin, 'Content-Type':'application/json',
  },
  ...(body ? {body:JSON.stringify(body)} : {}),
 }), env);
 return {status:response.status, body:await response.json()};
}

async function createClient(name, ready = true) {
 const result = await request('/clients', 'POST', {name});
 assert.equal(result.status, 201);
 const path = '/clients/' + result.body.id;
 if (ready) assert.equal((await request(path + '/setup','PATCH',{billingWaived:true,paperworkWaived:true})).status, 200);
 return path;
}

const client = await createClient('Test client');
const other = await createClient('Second client');
const blocked = await createClient('Setup required', false);
const invitation = await request(client + '/invites','POST',{email:identities.client[1]});
const token = new URL(invitation.body.invitationUrl).searchParams.get('invite');
assert.equal((await request('/accept','POST',{token},'client')).status, 200);
assert.equal((await request(client + '/connections','POST',{provider:'Klaviyo'})).status, 201);

const apiKey = 'pk_' + 'a'.repeat(40);
const replacementKey = 'pk_' + 'b'.repeat(40);
const credentials = {apiKey};
const originalFetch = globalThis.fetch;
let calls = 0;
let providerStatus = 200;
let providerId = 'AB12cd';
let deferredTest;

globalThis.fetch = async (url, options) => {
 calls++;
 const requestUrl = new URL(url);
 assert.equal(requestUrl.origin + requestUrl.pathname, 'https://a.klaviyo.com/api/accounts');
 assert.equal(requestUrl.searchParams.get('fields[account]'), 'contact_information.organization_name,timezone,preferred_currency,test_account');
 assert.equal(options.headers.revision, '2026-10-15');
 assert.equal(options.redirect, 'error');
 assert.ok([apiKey, replacementKey].some(key => options.headers.Authorization === 'Klaviyo-API-Key ' + key));
 if (deferredTest && options.headers.Authorization.endsWith(apiKey)) {
  const {started, release} = deferredTest;
  started();
  await release;
  return Response.json({}, {status:401});
 }
 return providerStatus === 200 ? Response.json({data:[{
  type:'account', id:providerId,
  attributes:{contact_information:{organization_name:'Test Klaviyo'},timezone:'US/Eastern',preferred_currency:'USD',test_account:true},
 }]}) : Response.json({errors:[{detail:apiKey}]}, {status:providerStatus});
};

const path = client + '/klaviyo/';
for (const result of [
 await request(path + 'verify','POST',credentials,'anonymous'),
 await request(other + '/klaviyo/verify','POST',credentials,'client'),
 await request(path + 'verify','POST',credentials,'client','https://example.test'),
 await request(blocked + '/klaviyo/verify','POST',credentials),
 await request(path + 'verify','POST',{apiKey:'abc123'},'client'),
]) assert.ok([400,401,403,409].includes(result.status));
assert.equal(calls, 0);

const verified = await request(path + 'verify','POST',credentials,'client');
assert.equal(verified.status, 200);
assert.equal(verified.body.accountId, providerId);
assert.equal(verified.body.accountName, 'Test Klaviyo');
assert.equal(verified.body.testAccount, '1');
assert.ok(!JSON.stringify(verified.body).includes(apiKey));
assert.match(db.prepare('SELECT secret FROM klaviyo_pending').get().secret, /^v1\./);
assert.equal((await request(path + 'connect','POST',{verificationId:verified.body.verificationId,accountId:providerId,confirm:true})).status, 410);
assert.equal((await request(path + 'connect','POST',{verificationId:verified.body.verificationId,accountId:'wrong',confirm:true},'client')).status, 400);

const approval = {verificationId:verified.body.verificationId,accountId:providerId,confirm:true};
const duplicateClicks = await Promise.all([request(path + 'connect','POST',approval,'client'), request(path + 'connect','POST',approval,'client')]);
assert.deepEqual(duplicateClicks.map(result => result.status).sort(), [201,410]);
const summary = await request(client,'GET',undefined,'client');
assert.equal(summary.body.klaviyo.status,'connected');
assert.equal(summary.body.connections.filter(connection => connection.provider==='Klaviyo').length,1);
assert.ok(!JSON.stringify(summary).includes('secret'));
assert.ok(!JSON.stringify(summary).includes(apiKey));
assert.equal((await request(other + '/klaviyo/verify','POST',credentials)).status,409);
assert.equal((await request(path + 'test','POST',{},'client')).status,200);

providerStatus = 429;
assert.equal((await request(path + 'test','POST',{},'client')).status,429);
assert.equal((await request(path + 'status')).body.connection.status,'connected');
providerStatus = 403;
const revoked = await request(path + 'test','POST',{},'client');
assert.equal(revoked.status,403);
assert.ok(!JSON.stringify(revoked.body).includes(apiKey));
assert.equal((await request(path + 'status')).body.connection.status,'needs_reconnect');
providerStatus = 200;
providerId = 'XY98zz';
assert.equal((await request(path + 'test','POST',{},'client')).status,409);
providerId = 'AB12cd';

const replacement = await request(path + 'verify','POST',{apiKey:replacementKey},'client');
const olderTestStarted = new Promise(started => { deferredTest = {started}; });
let release;
deferredTest.release = new Promise(resolve => { release = resolve; });
const olderTest = request(path + 'test','POST',{},'client');
await olderTestStarted;
assert.equal((await request(path + 'connect','POST',{
 verificationId:replacement.body.verificationId,accountId:providerId,confirm:true,
},'client')).status,201);
release();
assert.equal((await olderTest).status,409);
deferredTest = undefined;
assert.equal((await request(path + 'status')).body.connection.status,'connected');

const stale = await request(path + 'verify','POST',credentials,'client');
assert.equal((await request(path + 'disconnect','POST',{},'client')).status,200);
assert.equal((await request(path + 'connect','POST',{verificationId:stale.body.verificationId,accountId:providerId,confirm:true},'client')).status,410);
assert.equal((await request(path + 'status')).body.connection,null);
assert.equal(db.prepare('SELECT COUNT(*) AS count FROM klaviyo_pending').get().count,0);
globalThis.fetch = originalFetch;
console.log('Klaviyo verification, account isolation, encrypted keys, replay protection, key replacement, and disconnect passed with simulated API responses.');
