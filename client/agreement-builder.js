import {officeAgreementFields,renderOfficeAgreement,officeServiceOptions,officeAgreementTemplate} from '../shared/agreement-template.js';
window.officeAgreement={fields:officeAgreementFields,render:renderOfficeAgreement,services:officeServiceOptions};

function contractEditorMarkup(values={}){
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const tokens=[];
 const control=key=>{const f=officeAgreementFields.find(f=>f.key===key),label=f.label,type=key.endsWith('Date')||key.startsWith('milestone')?'date':key.endsWith('Fee')||key==='initialTotal'?'number':'text';const html='<span class="contract-entry"><label for="agreement-'+key+'">'+esc(label)+'</label>'+(type==='text'?'<textarea rows="1" maxlength="4000"':'<input type="'+type+'" '+(type==='number'?'min="0" step="0.01"':''))+' id="agreement-'+key+'" name="'+key+'" required '+(type==='text'?'placeholder="Enter '+esc(label.toLowerCase())+'">'+esc(values[key]||'')+'</textarea>':'value="'+esc(values[key]||'')+'">')+'</span>';tokens.push(html);return 'CONTRACTFIELD'+(tokens.length-1)+'TOKEN';};
 let index=0,text=officeAgreementTemplate.replace(/\[[^\]]+\]/g,()=>control(officeAgreementFields[index++].key));
 text=text.replace('### 22. Security incidents','Authorized subprocessors for this engagement:\n\n'+control('authorizedSubprocessors')+'\n\n### 22. Security incidents');
 text=text.replace('Authorized representative: ______________________','Authorized representative: '+control('ownerRepresentative')).replace('Title: ______________________','Title: '+control('ownerTitle'));
 text=text.replace('Legal entity: ______________________','Legal entity: See client legal name above.').replace('Authorized representative: ______________________','Authorized representative: '+control('clientRepresentative')).replace('Title: ______________________','Title: '+control('clientTitle'));
 const reviewSections=new Set([6,8,10,12,18,21,24,25]);
 let html='',inTable=false;
 for(const line of text.split('\n')){
  if(line.startsWith('|')){if(!inTable){html+='<div class="contract-table" role="table">';inTable=true;}if(/^\|[- :|]+\|$/.test(line))continue;html+='<div class="contract-table-row" role="row">'+line.slice(1,-1).split('|').map(cell=>'<div role="cell">'+esc(cell.trim())+'</div>').join('')+'</div>';continue;}
  if(inTable){html+='</div>';inTable=false;}
  const heading=/^(#{1,3}) (.*)$/.exec(line);
  if(heading){const n=Number(heading[2].match(/^(\d+)\./)?.[1]);html+='<h'+(heading[1].length+1)+'>'+esc(heading[2])+'</h'+(heading[1].length+1)+'>';if(n===2&&values.selectedServices?.length)html+='<p class="portal-note">Existing selected services: '+values.selectedServices.map(id=>esc(officeServiceOptions.find(s=>s.id===id)?.label||id)).join(', ')+'. These selections are retained with the scope details below.</p>';if(reviewSections.has(n))html+='<label class="contract-review"><input type="checkbox" data-contract-review="'+n+'">Review this clause for this engagement <span>(this session)</span></label>';}
  else if(line)html+='<p>'+esc(line).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')+'</p>';
 }
 if(inTable)html+='</div>';
 return html.replace(/CONTRACTFIELD(\d+)TOKEN/g,(_,i)=>tokens[Number(i)]);
}
window.officeAgreement.documentMarkup=contractEditorMarkup;
