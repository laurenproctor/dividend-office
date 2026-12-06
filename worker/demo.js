function officeDemoData(){
 const customers=[],orders=[],products=[{id:'controller',name:'Seasonal controller',sku:'DEMO-001'}],order_lines=[];
 for(let i=1;i<=120;i++){
  const id='demo-'+String(i).padStart(3,'0');
  customers.push({id,email:i%11===0?'':id+'@example.invalid',first_name:'Sample',last_name:'Buyer '+i,company:'Sample contractor '+Math.ceil(i/3),company_id:'company-'+Math.ceil(i/3),branch_id:'branch-'+Math.ceil(i/6),permission:i%5===0?'unsubscribed':i%3===0?'unknown':'subscribed',is_test:true});
  for(let year=2025;year<=2026;year++)for(let month=1;month<=12;month++){
   if(year===2026&&(month===12||(i<=40&&month>8)))continue;
   const orderId=id+'-'+year+'-'+month,total=((100+i)/10).toFixed(2);
   orders.push({id:orderId,customer_id:id,ordered_at:year+'-'+String(month).padStart(2,'0')+'-01',total,currency:'USD'});
   order_lines.push({id:orderId+'-line',order_id:orderId,product_id:'controller',quantity:'1',unit_price:total,currency:'USD'});
  }
 }
 return {customers,orders,products,order_lines};
}
