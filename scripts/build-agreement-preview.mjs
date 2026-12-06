// Disposable, self-contained UI preview. Never loaded by the production application.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {officeAgreementFields,renderOfficeAgreement} from '../shared/agreement-template.js';
const terms=Object.fromEntries(officeAgreementFields.map(f=>[f.key,f.key.endsWith('Date')||f.key.startsWith('milestone')?'2027-01-04':f.key.endsWith('Fee')||f.key==='initialTotal'?'0.00':'Not applicable to this sample engagement.']));
Object.assign(terms,{clientLegalName:'Sample Supply Company',service1:'Analyze customer purchasing patterns.',service2:'Build agreed customer segments.',service3:'Prepare monthly account performance reports.',deliverable1:'Customer segmentation report.',deliverable2:'Monthly account review.',reportingFrequency:'Monthly',officeAccess:'Private client account',reviewSessions:'One monthly review',setupFee:'2500.00',projectFee:'0.00',monthlyFee:'5000.00',initialTotal:'7500.00',invoiceSchedule:'Setup and project fees at commencement; monthly services invoiced monthly. NET 30.',dataSubjects:'Business customers and contacts',dataCategories:'Contact information and purchasing history',sensitiveInformation:'None authorized',processingLocations:'United States',retentionSchedule:'Sample only. Agree actual retention periods before processing.',authorizedSubprocessors:'Sample only. Confirm actual service providers before issue.',ownerRepresentative:'Sample Storyworlding representative',ownerTitle:'Managing Director',clientRepresentative:'Sample client representative',clientTitle:'Director'});
const seed={id:'00000000-0000-4000-8000-000000000123',terms,body:renderOfficeAgreement(terms).body};
function mockPreview(seed){
 const client={id:seed.id,name:'Sample Supply Company',billing_waived:'1',paperwork_waived:'0'};
 let engagements=[],draftRevisions=[];
 const response=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});
 const hash=async body=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body))),b=>b.toString(16).padStart(2,'0')).join('');
 window.fetch=async(url,options={})=>{
  const path=String(url).replace('/api/portal',''),method=options.method||'GET',b=options.body?JSON.parse(options.body):{};
  if(path==='/me')return response({owner:true,email:'owner@example.test',profile:null,clients:[client],notifications:[]});
  if(path==='/clients/'+seed.id)return response({client,documents:[],files:[],billing:{ready:true,status:'waived'}});
  const root='/clients/'+seed.id+'/engagements';
  if(path===root&&method==='GET')return response({engagements,draftRevisions:[...draftRevisions].reverse()});
  if(method==='POST'&&(path===root||path.startsWith(root+'/'))){
   const match=/\/engagements\/([^/]+)\/(draft|review)$/.exec(path);
   let e=match?engagements.find(e=>e.id===match[1]):null;
   if(match&&(!e||b.expectedHash!==e.draft_hash))return response({error:'The draft changed. Reload before editing.'},409);
   const previous=e?draftRevisions.filter(r=>r.engagement_id===e.id).at(-1):null;
   const rendered=window.officeAgreement.render(match?.[2]==='review'?JSON.parse(previous.terms_json):b.terms);
   if(!e){e={id:crypto.randomUUID(),name:b.name,state:'draft',signer_email:b.signerEmail};engagements.push(e);}
   e.draft_body=rendered.body;e.draft_hash=await hash(rendered.body);
   const status=match?.[2]==='review'?'internal_review':'draft';
   draftRevisions.push({engagement_id:e.id,version:(previous?.version||0)+1,status,terms_json:JSON.stringify(rendered.terms),body:rendered.body,body_hash:e.draft_hash,created_at:new Date().toISOString()});
   return response({id:e.id,saved:true,status},match?200:201);
  }
  return response({error:'Only agreement drafting is available in this sample preview.'},409);
 };
 // Prevent file:// history restrictions. Production history behavior is unchanged.
 history.replaceState=()=>{};
 document.getElementById('sample-fields').onclick=()=>{const f=document.getElementById('full-agreement');if(!f)return;for(const [key,value] of Object.entries(seed.terms))f.elements[key].value=value;f.elements.signerEmail.value='signer@example.test';for(const choice of f.querySelectorAll('[name=selectedServices]'))choice.checked=['segmentation','intelligence','office'].includes(choice.value);f.dispatchEvent(new Event('input',{bubbles:true}));};
}
let html=readFileSync('public/account/index.html','utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/<link\b[^>]*>/g,'');
html=html.replace(/<header[\s\S]*?<\/header>/,'<header class="site-header"><strong>The Dividend Office · Agreement preview</strong></header>').replace(/<footer[\s\S]*?<\/footer>/,'').replace(/<button id="lamp-toggle"[\s\S]*?<\/button>/,'');
html=html.replace('<main id="main">','<main id="main"><section class="portal-section"><h1>Edit a sample client contract</h1><p>Sample data only. Drafts last until you close or reload this page. No client messages, signatures or payments.</p><button id="sample-fields" class="portal-button">Fill with sample terms</button></section>');
html=html.replace(/<a [^>]*data-tab="(?!paperwork)[^"]+"[^>]*>[\s\S]*?<\/a>/g,match=>match.replace('<a ','<a style="display:none" ')).replace(/<a data-email-signout[\s\S]*?<\/a>/,'');
const css=['public/style.css','public/portal.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const script=s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>';
html=html.replace('</head>','<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; connect-src \'none\'">'+'<style>'+css+'</style></head>');
const portal=readFileSync('public/portal.js','utf8').replace("tab=new URLSearchParams(location.search).get('tab')||'overview'","tab='paperwork'");
html=html.replace('</body>',script('('+mockPreview.toString()+')('+JSON.stringify(seed)+');')+script(readFileSync('public/agreement-builder.js','utf8'))+script(portal)+'</body>');
mkdirSync('.preview',{recursive:true});writeFileSync('.preview/dividend-office-agreement-preview.html',html);
console.log('Built .preview/dividend-office-agreement-preview.html with production UI scripts and isolated, in-memory sample APIs.');
