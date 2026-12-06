import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {webcrypto} from 'node:crypto';
import {JSDOM,VirtualConsole} from 'jsdom';
assert.equal(spawnSync(process.execPath,['scripts/build-agreement-preview.mjs'],{stdio:'inherit'}).status,0);
const errors=[],console=new VirtualConsole();console.on('jsdomError',e=>errors.push(e));
const dom=new JSDOM(readFileSync('.preview/dividend-office-agreement-preview.html','utf8'),{url:'https://preview.test/',runScripts:'dangerously',virtualConsole:console,beforeParse(w){w.Response=Response;w.TextEncoder=TextEncoder;Object.defineProperty(w,'crypto',{value:webcrypto});w.HTMLElement.prototype.scrollIntoView=function(){};}});
const w=dom.window,doc=w.document;
async function until(check){for(let i=0;i<100;i++){if(check())return;await new Promise(r=>setTimeout(r,5));}assert.fail('Preview did not reach expected state: '+doc.getElementById('portal-status').textContent);}
const click=label=>{const button=[...doc.querySelectorAll('button')].find(b=>b.textContent===label);assert.ok(button,label);button.click();};
try{
 await until(()=>doc.getElementById('full-agreement'));
 click('Fill with sample terms');click('Preview complete agreement');
 assert.equal((doc.getElementById('agreement-preview-text').textContent.match(/^### \d+\./gm)||[]).length,29);
 click('Save draft');await until(()=>doc.querySelector('#agreement-register details'));
 click('Edit draft');doc.getElementById('agreement-service1').value='Revised sample scope';click('Save new draft revision');
 await until(()=>doc.getElementById('agreement-register').textContent.includes('Version 2'));
 click('Request internal review');await until(()=>doc.getElementById('agreement-register').textContent.includes('internal_review'));
 assert.ok(doc.getElementById('agreement-register').textContent.includes('Version 3'));
 assert.equal(doc.querySelectorAll('script[src],link[href]').length,0);
 assert.equal(errors.length,0,errors.map(e=>e.message).join('\n'));
}finally{w.close();}
globalThis.console.log('Passed: self-contained preview fills sample terms, renders 29 sections, saves, edits, preserves revisions and requests internal review. DOM only.');
