// Entirely fictional fixtures. No production tenant IDs, records or network calls.
export const SNAPSHOT={id:'northline-supply-2026-q3-v1',client:'Northline Supply',dataThrough:'2026-09-30',refreshedAt:'2026-10-02T13:15:00Z',metric:'invoiced-net-sales',version:'1.0',currency:'USD',asOf:'2026-10-02'};
export const DEFAULT_QUESTION='Which contractors spent at least $10,000 last quarter and declined at least 20% compared with the same quarter last year?';
export const PRESETS=[
 {id:'decline',label:'Declining accounts',question:DEFAULT_QUESTION},
 {id:'category',label:'Category opportunities',question:'Which contractors bought irrigation but no drainage products last quarter?'},
 {id:'rebate',label:'Near a rebate threshold',question:'Which contractors are within $4,000 of a $50,000 rebate threshold?'},
];
export const ORGANIZATIONS=[
 {id:'stonebridge',name:'Stonebridge Landscape',type:'Contractor'},
 {id:'meadow',name:'Meadow & Field',type:'Contractor'},
 {id:'cedar',name:'Cedar Works',type:'Contractor'},
 {id:'harbor',name:'Harbor Siteworks',type:'Contractor'},
 {id:'summit',name:'Summit Grounds',type:'Contractor'},
 {id:'ridgeview',name:'Ridgeview Outdoor',type:'Contractor'},
 {id:'atlas',name:'Atlas Facilities',type:'Commercial'},
 {id:'westfield',name:'Westfield Landscapes',type:'Contractor'},
 {id:'maple',name:'Maple Garden Co.',type:'Contractor'},
];
// Materialized branch snapshot, separately authored from the raw source file below.
export const BRANCHES=[
 {id:'stone-main',org:'stonebridge',name:'Main',current:600000,prior:800000,categories:{Irrigation:600000}},
 {id:'stone-east',org:'stonebridge',name:'East',current:900000,prior:1200000,categories:{Irrigation:850000,Drainage:50000}},
 {id:'meadow-main',org:'meadow',name:'Main',current:1200000,prior:1800000,categories:{Irrigation:1200000}},
 {id:'cedar-main',org:'cedar',name:'Main',current:800000,prior:1600000,categories:{Irrigation:800000}},
 {id:'harbor-main',org:'harbor',name:'Main',current:1850000,prior:2000000,categories:{Drainage:1850000}},
 {id:'summit-main',org:'summit',name:'Main',current:3000000,prior:2800000,categories:{Irrigation:3000000}},
 {id:'summit-north',org:'summit',name:'North',current:1650000,prior:1400000,categories:{Drainage:1650000}},
 {id:'ridge-main',org:'ridgeview',name:'Main',current:2200000,prior:2500000,categories:{Irrigation:2200000}},
 {id:'atlas-main',org:'atlas',name:'Main',current:1600000,prior:1600000,categories:{Drainage:1600000}},
 {id:'west-main',org:'westfield',name:'Main',current:1200000,prior:1800000,categories:{Irrigation:1200000}},
 {id:'west-south',org:'westfield',name:'South',current:800000,prior:1200000,categories:{Drainage:800000}},
 {id:'maple-main',org:'maple',name:'Main',current:900000,prior:800000,categories:{Irrigation:900000}},
];
export const CONTACTS=[
 ['c01','stone-main','Jordan Ellis','subscribed'],['c02','stone-main','Sam Wu','subscribed'],['c03','stone-east','Avery Cole','unknown'],
 ['c04','meadow-main','Morgan Reed','suppressed'],['c05','meadow-main','Casey Lane','unsubscribed'],
 ['c06','cedar-main','Robin Park','subscribed'],['c07','harbor-main','Taylor Brooks','subscribed'],
 ['c08','summit-main','Jamie Ross','subscribed'],['c09','summit-north','Drew Blake','subscribed'],
 ['c10','ridge-main','Alex Chen','subscribed'],['c11','ridge-main','Lee Patel','unknown'],
 ['c12','atlas-main','Quinn Hayes','subscribed'],['c13','west-main','Riley Shaw','subscribed'],
 ['c14','west-south','Cameron Gray','subscribed'],['c15','maple-main','Hayden Bell','subscribed'],['c16','maple-main','Skyler Fox','suppressed'],
].map(([id,branch,name,permission])=>({id,branch,name,permission,email:id+'@northline-demo.example.invalid'}));
// Mock independent invoice/return/adjustment file. Amounts are exact decimal strings.
const SOURCE_FILE=[
 ['stone-main','26','I1','Invoice','6500.00','Irrigation'],['stone-main','26','R1','Return','-500.00','Irrigation'],
 ['stone-main','25','I1','Invoice','8500.00','Irrigation'],['stone-main','25','R1','Return','-500.00','Irrigation'],
 ['stone-east','26','I1','Invoice','8500.00','Irrigation'],['stone-east','26','A1','Adjustment','500.00','Drainage'],['stone-east','25','I1','Invoice','12000.00','Irrigation'],
 ['meadow-main','26','I1','Invoice','12500.00','Irrigation'],['meadow-main','26','R1','Return','-500.00','Irrigation'],['meadow-main','25','I1','Invoice','18000.00','Irrigation'],
 ['cedar-main','26','I1','Invoice','8200.00','Irrigation'],['cedar-main','26','R1','Return','-200.00','Irrigation'],['cedar-main','25','I1','Invoice','16000.00','Irrigation'],
 ['harbor-main','26','I1','Invoice','18500.00','Drainage'],['harbor-main','25','I1','Invoice','20000.00','Drainage'],
 ['summit-main','26','I1','Invoice','30000.00','Irrigation'],['summit-main','25','I1','Invoice','28000.00','Irrigation'],
 ['summit-north','26','I1','Invoice','16500.00','Drainage'],['summit-north','25','I1','Invoice','14000.00','Drainage'],
 ['ridge-main','26','I1','Invoice','22000.00','Irrigation'],['ridge-main','25','I1','Invoice','25000.00','Irrigation'],
 ['atlas-main','26','I1','Invoice','16000.00','Drainage'],['atlas-main','25','I1','Invoice','16000.00','Drainage'],
 ['west-main','26','I1','Invoice','12000.00','Irrigation'],['west-main','25','I1','Invoice','18000.00','Irrigation'],
 ['west-south','26','I1','Invoice','8000.00','Drainage'],['west-south','25','I1','Invoice','12000.00','Drainage'],
 ['maple-main','26','I1','Invoice','9000.00','Irrigation'],['maple-main','25','I1','Invoice','8000.00','Irrigation'],
];
export const SOURCE_RECORDS=SOURCE_FILE.map(([branch,year,suffix,type,amount,category])=>({id:'NL-'+branch+'-'+year+'-'+suffix,branch,date:'20'+year+'-09-'+(type==='Invoice'?'10':type==='Return'?'18':'24'),type,amount,category,currency:'USD',source:'Sample ERP invoice archive'}));
// Mock ERP controls arrive separately from both the materialized view and raw file.
export const ERP_CONTROLS={
 'stone-main':[600000,800000],'stone-east':[900000,1200000],'meadow-main':[1200000,1800000],
 'cedar-main':[800000,1600000],'harbor-main':[1850000,2000000],'summit-main':[3000000,2800000],
 'summit-north':[1650000,1400000],'ridge-main':[2200000,2500000],'atlas-main':[1600000,1600000],
 'west-main':[1200000,1800000],'west-south':[800000,1200000],'maple-main':[900000,800000],
};
export const ADJUSTMENT={id:'NL-ADJ-250',branch:'stone-east',date:'2026-09-25',type:'Adjustment',amount:'250.00',category:'Irrigation',currency:'USD',source:'Sample ERP adjustment file'};
export function planFor(id){return {preset:id,type:'Contractor',currentStart:'2026-07-01',currentEnd:'2026-10-01',priorStart:'2025-07-01',priorEnd:'2025-10-01',metric:SNAPSHOT.metric,currency:'USD',grain:'organization',minSales:id==='decline'?10000:0,minDecline:id==='decline'?20:0,category:id==='category'?'irrigation-only':'any',maxRebateGap:id==='rebate'?4000:null,email:'all'};}
export function interpret(text){const n=s=>s.toLowerCase().replace(/[?.]/g,'').replace(/\s+/g,' ').trim();return PRESETS.find(p=>n(p.question)===n(text)||n(p.label)===n(text))||null;}
export function validatePlan(p){
 const ranges=[['2026-07-01','2026-10-01'],['2026-09-01','2026-10-01']];
 const i=ranges.findIndex(([a,b])=>p.currentStart===a&&p.currentEnd===b);
 if(i<0||p.priorStart!==ranges[i][0].replace('2026','2025')||p.priorEnd!==ranges[i][1].replace('2026','2025'))return 'Sample evidence covers Q3 2026 or September 2026, compared with the same period in 2025. Use those boundaries (end date exclusive).';
 if(p.currency!=='USD'||p.metric!==SNAPSHOT.metric)return 'The sample supports invoiced net sales in USD only.';
 if(!['organization','branch'].includes(p.grain)||!['Contractor','Commercial','all'].includes(p.type)||!['any','irrigation-only'].includes(p.category)||!['all','eligible','suppressed'].includes(p.email))return 'Choose one of the supported sample filters.';
 if(!Number.isFinite(p.minSales)||p.minSales<0||p.minSales>1000000||!Number.isFinite(p.minDecline)||p.minDecline<0||p.minDecline>100||p.maxRebateGap!==null&&(!Number.isFinite(p.maxRebateGap)||p.maxRebateGap<0))return 'Use non-negative amounts and a decline between 0 and 100 percent.';
 return '';
}
export function rowsFor(p){
 if(validatePlan(p))return [];
 const groups=p.grain==='organization'?ORGANIZATIONS.map(o=>({org:o,branches:BRANCHES.filter(b=>b.org===o.id)})):BRANCHES.map(b=>({org:ORGANIZATIONS.find(o=>o.id===b.org),branches:[b]}));
 return groups.map(({org,branches})=>{
  const current=branches.reduce((s,b)=>s+b.current,0),prior=branches.reduce((s,b)=>s+b.prior,0),change=prior?(current-prior)/prior*100:null;
  const contacts=CONTACTS.filter(c=>branches.some(b=>b.id===c.branch)),eligible=contacts.filter(c=>c.permission==='subscribed'&&c.email),categories={};
  for(const branch of branches)for(const [name,cents] of Object.entries(branch.categories))categories[name]=(categories[name]||0)+cents;
  return {id:p.grain==='organization'?org.id:branches[0].id,orgId:org.id,organization:org.name,type:org.type,branch:p.grain==='organization'?branches.length+' branch'+(branches.length===1?'':'es'):branches[0].name,branchIds:branches.map(b=>b.id),current,prior,change,contacts,eligible,categories,rebateThreshold:5000000,rebateGap:5000000-current};
 }).filter(r=>(p.type==='all'||r.type===p.type)&&r.current>=Math.round(p.minSales*100)&&(p.minDecline===0||r.change!==null&&r.change<=-p.minDecline)&&(p.category==='any'||r.categories.Irrigation>0&&!(r.categories.Drainage>0))&&(p.maxRebateGap===null||r.rebateGap>=0&&r.rebateGap<=Math.round(p.maxRebateGap*100))&&(p.email==='all'||p.email==='eligible'&&r.eligible.length>0||p.email==='suppressed'&&r.eligible.length===0));
}
export function recordsFor(row,plan,discrepancy=false){const all=discrepancy?[...SOURCE_RECORDS,ADJUSTMENT]:SOURCE_RECORDS;return all.filter(r=>row.branchIds.includes(r.branch)&&((r.date>=plan.currentStart&&r.date<plan.currentEnd)||(r.date>=plan.priorStart&&r.date<plan.priorEnd)));}
export function parseMoney(value){if(!/^-?\d+\.\d{2}$/.test(value))throw Error('Invalid source amount');const negative=value[0]==='-',parts=value.replace('-','').split('.');return(BigInt(parts[0])*100n+BigInt(parts[1]))*(negative?-1n:1n);}
export function verify(row,plan,discrepancy=false){
 const records=recordsFor(row,plan,discrepancy);
 const current=Number(records.filter(r=>r.date>=plan.currentStart&&r.date<plan.currentEnd).reduce((sum,r)=>sum+parseMoney(r.amount),0n));
 const prior=Number(records.filter(r=>r.date>=plan.priorStart&&r.date<plan.priorEnd).reduce((sum,r)=>sum+parseMoney(r.amount),0n));
 const controls=row.branchIds.reduce((s,id)=>[s[0]+ERP_CONTROLS[id][0],s[1]+ERP_CONTROLS[id][1]],[0,0]);
 const delta=current-row.current,sourceChange=prior?(current-prior)/prior*100:null;
 const checks=[
  {label:'Source record IDs are unique',pass:new Set(records.map(r=>r.id)).size===records.length,detail:records.length+' separate invoice, return and adjustment records.'},
  {label:'Currency and branch scope',pass:records.every(r=>r.currency===plan.currency&&row.branchIds.includes(r.branch)),detail:'Only USD records from the selected sample organization or branch.'},
  {label:'Current source total equals calculated result',pass:current===row.current,detail:'Exact decimal source amounts are summed with integer arithmetic.'},
  {label:'Prior-period source total equals calculated result',pass:prior===row.prior,detail:'Prior invoices and returns are recomputed separately.'},
  {label:'Source file matches mock ERP controls',pass:current===controls[0]&&prior===controls[1],detail:'Separate fixed mock ERP balances; this is not a live independent data source.'},
  {label:'Percentage change reconciles',pass:sourceChange===null?row.change===null:Math.abs(sourceChange-row.change)<0.000001,detail:'Uses the source-file current and prior totals, not the displayed percentage.'},
 ];
 return {passed:checks.every(c=>c.pass),current,prior,delta,controls,checks,affected:delta&&discrepancy&&row.branchIds.includes(ADJUSTMENT.branch)?ADJUSTMENT.id:null};
}
export function counts(rows){const orgs=new Set(rows.map(r=>r.orgId)),contacts=new Map(rows.flatMap(r=>r.contacts).map(c=>[c.id,c])),eligible=[...contacts.values()].filter(c=>c.permission==='subscribed'&&c.email);return {organizations:orgs.size,branches:new Set(rows.flatMap(r=>r.branchIds)).size,contacts:contacts.size,eligible:eligible.length};}
export function queryFor(plan){
 const group=plan.grain==='organization'?'organization_id':'organization_id, branch_id';
 return {snapshot:SNAPSHOT.id,metric:SNAPSHOT.metric+'@'+SNAPSHOT.version,grain:plan.grain,filters:{customer_type:plan.type,min_current_net_sales:plan.minSales,min_decline_percent:plan.minDecline,category:plan.category,max_rebate_gap:plan.maxRebateGap,email_eligibility:plan.email},dateBounds:{current:[plan.currentStart,plan.currentEnd],prior:[plan.priorStart,plan.priorEnd],endExclusive:true},tenantScope:'Authenticated server-side membership. Never from question text or a trusted browser tenant ID.',sql:`-- Illustrative only; this demonstration does not execute SQL.\nWITH totals AS (\n SELECT ${group},\n  SUM(CASE WHEN posted_at >= :current_start AND posted_at < :current_end THEN net_amount_minor ELSE 0 END) AS current_sales,\n  SUM(CASE WHEN posted_at >= :prior_start AND posted_at < :prior_end THEN net_amount_minor ELSE 0 END) AS prior_sales,\n  SUM(CASE WHEN category = 'Irrigation' AND posted_at >= :current_start AND posted_at < :current_end THEN net_amount_minor ELSE 0 END) AS irrigation_sales,\n  SUM(CASE WHEN category = 'Drainage' AND posted_at >= :current_start AND posted_at < :current_end THEN net_amount_minor ELSE 0 END) AS drainage_sales\n FROM invoice_postings\n WHERE tenant_id = :membership_tenant_id\n  AND snapshot_id = :snapshot_id AND currency = :currency\n  AND (:customer_type = 'all' OR customer_type = :customer_type)\n GROUP BY ${group}\n)\nSELECT * FROM totals\nWHERE current_sales >= :min_current_minor\n AND (:decline_pct = 0 OR (prior_sales > 0 AND 100.0 * (current_sales-prior_sales)/prior_sales <= -:decline_pct))\n AND (:category_filter = 'any' OR (irrigation_sales > 0 AND drainage_sales <= 0))\n AND (:max_rebate_gap_minor IS NULL OR :rebate_threshold_minor-current_sales BETWEEN 0 AND :max_rebate_gap_minor)\n -- Email eligibility is evaluated against contact permissions\n -- with a tenant-scoped EXISTS/NOT EXISTS contact query.\n AND (:email_filter = 'all'\n  OR (:email_filter = 'eligible' AND EXISTS (SELECT 1 FROM contacts c WHERE c.tenant_id=:membership_tenant_id AND c.organization_id=totals.organization_id${plan.grain==='branch'?' AND c.branch_id=totals.branch_id':''} AND c.permission='subscribed' AND c.suppressed=FALSE AND c.email IS NOT NULL))\n  OR (:email_filter = 'suppressed' AND NOT EXISTS (SELECT 1 FROM contacts c WHERE c.tenant_id=:membership_tenant_id AND c.organization_id=totals.organization_id${plan.grain==='branch'?' AND c.branch_id=totals.branch_id':''} AND c.permission='subscribed' AND c.suppressed=FALSE AND c.email IS NOT NULL)));`,parameters:{membership_tenant_id:'<supplied by authenticated membership on the server>',snapshot_id:SNAPSHOT.id,currency:plan.currency,current_start:plan.currentStart,current_end:plan.currentEnd,prior_start:plan.priorStart,prior_end:plan.priorEnd,customer_type:plan.type,min_current_minor:Math.round(plan.minSales*100),decline_pct:plan.minDecline,category_filter:plan.category,max_rebate_gap_minor:plan.maxRebateGap===null?null:Math.round(plan.maxRebateGap*100),rebate_threshold_minor:5000000,email_filter:plan.email}};
}
