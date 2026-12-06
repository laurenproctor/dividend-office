import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {officeAgreementFields,renderOfficeAgreement} from '../shared/agreement-template.js';
const id='00000000-0000-4000-8000-000000000123';
async function setup(owner){const dom=new JSDOM(readFileSync('public/account/index.html','utf8'),{url:'https://office.test/account/?client='+id+'&tab=paperwork',runScripts:'outside-only'});const w=dom.window;const writes=[];
 w.fetch=async(url,opts={})=>{const path=String(url);if(opts.method==='POST'){assert.equal(path,'/api/portal/clients/'+id+'/engagements');const data=JSON.parse(opts.body);renderOfficeAgreement(data.terms);writes.push(data);return Response.json({id:'synthetic-draft'});}
 if(path.endsWith('/me'))return Response.json({owner,email:'owner@example.com',profile:null,clients:[{id,name:'Synthetic client'}],notifications:[]});
 if(path.endsWith('/engagements'))return Response.json({engagements:[],draftRevisions:[]});
 if(path.endsWith('/clients/'+id))return Response.json({client:{id,name:'Synthetic client',billing_waived:'1'},documents:[],files:[]});throw Error('Unexpected UI request '+path);};
 w.HTMLElement.prototype.scrollIntoView=function(){};w.eval(readFileSync('public/agreement-builder.js','utf8'));w.eval(readFileSync('public/portal.js','utf8'));
 for(let i=0;i<30&&!w.document.querySelector(owner?'#full-agreement':'#portal-content h3');i++)await new Promise(r=>setImmediate(r));
 return {dom,w,writes};}
const {w,writes,dom}=await setup(true),form=w.document.getElementById('full-agreement');assert.ok(form,w.document.getElementById('portal-status').textContent);
w.document.getElementById('contract-next').click();assert.equal(w.document.activeElement.name,'issueDate');
const hostile=w.document.createElement('div');hostile.innerHTML=w.officeAgreement.documentMarkup({ownerRepresentative:'</textarea><script>window.bad=true</script>'});assert.equal(hostile.querySelector('script'),null);
form.elements.signerEmail.value='signer@example.com';
for(const f of officeAgreementFields){const input=form.elements[f.key];assert.ok(w.document.querySelector('label[for="'+input.id+'"]'));input.value=f.key.endsWith('Date')||f.key.startsWith('milestone')?'2026-12-05':f.key.endsWith('Fee')||f.key==='initialTotal'?'100.00':'Synthetic <script> content';}
assert.equal(form.querySelectorAll('.contract-entry').length,officeAgreementFields.length);
assert.equal(form.querySelectorAll('[data-contract-review]').length,8);
w.document.getElementById('contract-next').click();assert.ok(w.document.activeElement.hasAttribute('data-contract-review'));
form.dispatchEvent(new w.Event('input',{bubbles:true}));
assert.ok(w.document.getElementById('contract-progress').textContent.includes('0 fields need attention'));
const review=form.querySelector('[data-contract-review]');review.click();assert.ok(w.document.getElementById('contract-progress').textContent.includes('7 clauses to review'));
w.document.getElementById('agreement-preview').click();const preview=w.document.getElementById('agreement-preview-text');assert.equal(preview.hidden,false);assert.equal(preview.querySelector('script'),null);assert.equal((preview.textContent.match(/^### \d+\./gm)||[]).length,29);
form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));for(let i=0;i<30&&!writes.length;i++)await new Promise(r=>setImmediate(r));assert.equal(writes.length,1);assert.equal(writes[0].terms.selectedServices,undefined);assert.ok(form.querySelector('.contract-document'));assert.ok(!w.document.querySelector('[data-issue]'));
dom.window.close();const client=await setup(false);assert.equal(client.w.document.getElementById('full-agreement'),null);client.dom.window.close();
console.log('Passed: owner builder renders, fields labelled, 29-section preview escapes markup, draft submits, client cannot see builder. DOM tests, not visual/mobile acceptance.');
