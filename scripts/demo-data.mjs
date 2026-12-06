// Deterministic synthetic fixture. All addresses use the reserved .invalid domain.
export const asOf = '2026-12-05';
export function demoData() {
 const customers=[],orders=[],products=[{id:'controller',name:'Seasonal controller',sku:'DEMO-001'}],order_lines=[];
 for(let i=1;i<=120;i++) {
  const id='demo-'+String(i).padStart(3,'0'),permission=i%5===0?'unsubscribed':i%3===0?'unknown':'subscribed';
  customers.push({id,email:i%11===0?'':id+'@example.invalid',first_name:'Sample',last_name:'Buyer '+i,company:'Sample contractor '+Math.ceil(i/3),company_id:'company-'+Math.ceil(i/3),branch_id:'branch-'+Math.ceil(i/6),permission,is_test:true});
  for(let year=2025;year<=2026;year++) for(let month=1;month<=12;month++) {
   if(year===2026 && (month===12 || (i<=40 && month>8)))continue;
   const orderId=id+'-'+year+'-'+month,total=(100+i)*10;
   orders.push({id:orderId,customer_id:id,ordered_at:year+'-'+String(month).padStart(2,'0')+'-01',total:(total/100).toFixed(2),currency:'USD'});
   order_lines.push({id:orderId+'-line',order_id:orderId,product_id:'controller',quantity:'1',unit_price:(total/100).toFixed(2),currency:'USD'});
  }
 }
 const eligible=customers.filter(c=>Number(c.id.slice(5))<=40&&c.email&&c.permission==='subscribed');
 return {is_demo:true,asOf,external_sends_enabled:false,source:'Synthetic office fixture v1',customers,orders,products,order_lines,expected:{customers:120,companies:40,orders:2640,order_lines:2640,dormant_repeat_buyers:40,permission_eligible_dormant_buyers:eligible.length,revenue_cents:orders.reduce((n,o)=>n+Math.round(Number(o.total)*100),0)},sampleEmail:{subject:'Your seasonal controller check',body:'Your next seasonal schedule check is due. Review the controllers at each site before placing another order. This is a synthetic demonstration.'}};
}
if(import.meta.url===new URL(process.argv[1],'file:').href)process.stdout.write(JSON.stringify(demoData(),null,2)+'\n');
