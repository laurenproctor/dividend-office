import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {SNAPSHOT,ORGANIZATIONS,BRANCHES,CONTACTS,SOURCE_RECORDS,ADJUSTMENT,DEFAULT_QUESTION,planFor,rowsFor,verify,counts,parseMoney,interpret,validatePlan,queryFor} from '../client/intelligence-data.js';
import {createIntelligenceTable} from '../client/intelligence-demo.js';
const all={...planFor('category'),type:'all',category:'any'};
const rows=rowsFor(all);assert.equal(rows.length,9);assert.deepEqual(counts(rows),{organizations:9,branches:12,contacts:16,eligible:11});
assert.equal(rows.reduce((s,r)=>s+r.current,0),16700000);assert.equal(rows.reduce((s,r)=>s+r.prior,0),19500000);
assert.equal(new Set(SOURCE_RECORDS.map(r=>r.id)).size,SOURCE_RECORDS.length);
for(const p of [all,{...all,grain:'branch'},{...all,currentStart:'2026-09-01',priorStart:'2025-09-01'}])for(const r of rowsFor(p))assert(verify(r,p).passed,r.id+' reconciles source records and controls');
const declining=rowsFor(planFor('decline'));assert.deepEqual(declining.map(r=>r.orgId),['stonebridge','meadow','westfield']);
const stone=declining[0];assert.equal(stone.current,1500000);assert.equal(stone.prior,2000000);assert.equal(stone.change,-25);
const bad=verify(stone,planFor('decline'),true);assert.equal(bad.passed,false);assert.equal(bad.current,1525000);assert.equal(bad.delta,25000);assert.equal(bad.affected,'NL-ADJ-250');assert(bad.checks.some(c=>!c.pass));
const branch=rowsFor({...all,grain:'branch'}).find(r=>r.id==='stone-main');assert(verify(branch,{...all,grain:'branch'},true).passed,'adjustment affects only the East branch');
assert.equal(rows.find(r=>r.orgId==='meadow').eligible.length,0);
assert(rowsFor(planFor('category')).some(r=>r.orgId==='maple'));
const summit=rowsFor(planFor('rebate'));assert.equal(summit.length,1);assert.equal(summit[0].current,4650000);assert.equal(summit[0].rebateGap,350000);
assert.equal(interpret(DEFAULT_QUESTION).id,'decline');assert.equal(interpret('show me private production contacts'),null);
assert(validatePlan({...all,currentStart:'2026-01-01'}));assert(validatePlan({...all,currency:'EUR'}));assert(validatePlan({...all,minSales:NaN}));
assert.equal(parseMoney('-0.01'),-1n);assert.equal(parseMoney('0.10')+parseMoney('0.20'),30n);assert.throws(()=>parseMoney('12.345'));
const table=createIntelligenceTable(rows,{sorting:[{id:'current',desc:true}]});assert.equal(table.getRowModel().rows[0].original.orgId,'summit');table.getColumn('prior').toggleVisibility(false);assert(!table.getVisibleLeafColumns().some(c=>c.id==='prior'));table.getRow('stonebridge').toggleSelected(true);assert.deepEqual(table.getSelectedRowIds(),['stonebridge']);
// Execute the illustrative SQL against an isolated mock database to catch plan drift.
const db=new DatabaseSync(':memory:');
db.exec('CREATE TABLE invoice_postings(tenant_id TEXT,snapshot_id TEXT,organization_id TEXT,branch_id TEXT,customer_type TEXT,posted_at TEXT,net_amount_minor INTEGER,currency TEXT,category TEXT); CREATE TABLE contacts(tenant_id TEXT,organization_id TEXT,branch_id TEXT,permission TEXT,suppressed INTEGER,email TEXT)');
for(const r of SOURCE_RECORDS){const b=BRANCHES.find(b=>b.id===r.branch),o=ORGANIZATIONS.find(o=>o.id===b.org);db.prepare('INSERT INTO invoice_postings VALUES(?,?,?,?,?,?,?,?,?)').run('fixture',SNAPSHOT.id,o.id,b.id,o.type,r.date,Number(parseMoney(r.amount)),r.currency,r.category);}
for(const c of CONTACTS){const b=BRANCHES.find(b=>b.id===c.branch);db.prepare('INSERT INTO contacts VALUES(?,?,?,?,?,?)').run('fixture',b.org,b.id,c.permission,Number(c.permission==='suppressed'),c.email);}
db.prepare('INSERT INTO invoice_postings VALUES(?,?,?,?,?,?,?,?,?)').run('another-tenant',SNAPSHOT.id,'private','private','Contractor','2026-09-10',99999999,'USD','Irrigation');
for(const p of [planFor('decline'),planFor('category'),planFor('rebate'),{...all,grain:'branch'},{...all,email:'eligible'},{...all,email:'suppressed'}]){
 const q=queryFor(p);assert.match(q.sql,/tenant_id = :membership_tenant_id/);const actual=db.prepare(q.sql).all({...q.parameters,membership_tenant_id:'fixture'}),expected=rowsFor(p);assert.equal(actual.length,expected.length);
 for(const r of actual){const match=expected.find(x=>x.orgId===r.organization_id&&(p.grain==='organization'||x.branchIds[0]===r.branch_id));assert(match);assert.equal(r.current_sales,match.current);assert.equal(r.prior_sales,match.prior);}
}
console.log('Intelligence demo checks passed: fictional totals, organizations/contacts, raw-source reconciliation, $250 discrepancy, presets, grain, permissions, TanStack controls and tenant-scoped illustrative SQL.');
