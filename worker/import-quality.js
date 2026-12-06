// Read-only preflight. The import endpoint repeats this check before saving.
async function importQuality(db,clientId,b){
 const fields={customers:['id','email','first_name','last_name','company'],orders:['id','customer_id','ordered_at','total','currency'],products:['id','name','sku'],order_lines:['id','order_id','product_id','quantity','unit_price','currency']};
 if(!fields[b.recordType]||!Array.isArray(b.rows)||!b.rows.length||b.rows.length>500||!short(b.source,100))return null;
 const source=short(b.source,100),type=b.recordType,issues=[],seen=new Set(),emails=new Map(),totals={},ready=[],existing=new Map();
 const ids=b.rows.map(r=>short(r?.id,250));
 for(const r of await rows(db,'SELECT external_id,payload FROM portal_records WHERE client_id=? AND source=? AND record_type=? AND external_id IN (SELECT value FROM json_each(?))',clientId,source,type,JSON.stringify(ids)))existing.set(r.external_id,r.payload);
 const parents=new Set();if(type==='orders')for(const r of await rows(db,"SELECT external_id FROM portal_records WHERE client_id=? AND source=? AND record_type='customers' AND external_id IN (SELECT value FROM json_each(?))",clientId,source,JSON.stringify(b.rows.map(r=>short(r?.customer_id,250)))))parents.add(r.external_id);
 const issue=(row,severity,message)=>issues.push({row,severity,message});let updates=0,unchanged=0;
 for(let i=0;i<b.rows.length;i++){
  const original=b.rows[i],n=i+1,start=issues.length;
  if(!original||typeof original!=='object'||Array.isArray(original)){issue(n,'error','Invalid row.');continue;}
  const r=Object.fromEntries(fields[type].map(k=>[k,short(original[k],k==='email'?254:250)]));
  if(!r.id)issue(n,'error','Missing source ID.');else if(seen.has(r.id))issue(n,'error','Duplicate source ID in this file.');seen.add(r.id);
  if(type==='customers'){
   if(r.email&&!validEmail(r.email))issue(n,'error','Invalid email address.');
   if(!r.email)issue(n,'warning','No email address. This customer cannot receive an email.');
   if(r.email){const email=r.email.toLowerCase();if(emails.has(email))issue(n,'warning','Email also appears on row '+emails.get(email)+'. Review identity before merging.');else emails.set(email,n);}
  }
  if(type==='orders'){
   if(!r.customer_id)issue(n,'error','Missing customer ID.');
   const day=r.ordered_at.slice(0,10),parsed=Date.parse(r.ordered_at);
   if(!/^\d{4}-\d{2}-\d{2}(T.*)?$/.test(r.ordered_at)||!Number.isFinite(parsed)||new Date(day+'T00:00:00Z').toISOString().slice(0,10)!==day)issue(n,'error','Use a real ISO calendar date.');
   if(r.customer_id&&!parents.has(r.customer_id))issue(n,'warning','Customer not found under this source. Import customers with the same source name first.');
  }
  if(type==='orders'||type==='order_lines'){
   const amount=type==='orders'?r.total:r.unit_price;
   if(!/^\d+(\.\d{1,2})?$/.test(amount)||!Number.isSafeInteger(Math.round(Number(amount)*100)))issue(n,'error','Use a non-negative decimal amount with at most two places.');
   if(!['USD','EUR','GBP','CAD','AUD'].includes(r.currency))issue(n,'error','Choose USD, EUR, GBP, CAD or AUD.');
  }
  if(type==='products'&&!r.name)issue(n,'error','Missing product name.');
  if(type==='order_lines'&&(!r.order_id||!r.product_id||!/^\d+(\.\d+)?$/.test(r.quantity)||!Number.isFinite(Number(r.quantity))||Number(r.quantity)<=0))issue(n,'error','Check order ID, product ID and positive quantity.');
  if(issues.slice(start).some(x=>x.severity==='error'))continue;
  ready.push(n);
  if(existing.has(r.id)){if(existing.get(r.id)===JSON.stringify(r))unchanged++;else updates++;}
  if(type==='orders'){const cents=Math.round(Number(r.total)*100),sum=(totals[r.currency]||0)+cents;if(!Number.isSafeInteger(sum))issue(n,'error','Currency total exceeds the supported range.');else totals[r.currency]=sum;}
 }
 const errorRows=new Set(issues.filter(x=>x.severity==='error').map(x=>x.row)),warningRows=new Set(issues.filter(x=>x.severity==='warning').map(x=>x.row));
 return {rowCount:b.rows.length,readyCount:ready.filter(n=>!errorRows.has(n)).length,errorCount:errorRows.size,warningCount:warningRows.size,updates,unchanged,newRecords:ready.length-updates-unchanged,totalsMinor:totals,issues,canImport:errorRows.size===0};
}
