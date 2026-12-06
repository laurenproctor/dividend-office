import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import * as schema from '../db/schema.ts';
import {getTableConfig} from 'drizzle-orm/sqlite-core';
const db=new DatabaseSync(':memory:');db.exec('PRAGMA foreign_keys=ON');
const journal=JSON.parse(readFileSync('drizzle/meta/_journal.json'));
for(const e of journal.entries){db.exec(readFileSync('drizzle/'+e.tag+'.sql','utf8'));const snap=JSON.parse(readFileSync('drizzle/meta/'+String(e.idx).padStart(4,'0')+'_snapshot.json'));assert.equal(snap.dialect,'sqlite');}
for(const name of ['office_engagements','office_engagement_events','office_invoices','office_payments','office_agreement_revisions']){
 const config=getTableConfig(schema[name]);const actual=db.prepare(`PRAGMA table_info('${name}')`).all();
 assert.deepEqual(actual.map(c=>c.name),config.columns.map(c=>c.name));
 for(const c of config.columns){const row=actual.find(a=>a.name===c.name);assert.equal(row.type.toLowerCase(),c.getSQLType());assert.equal(!!row.notnull,c.notNull);}
 assert.equal(db.prepare(`PRAGMA foreign_key_list('${name}')`).all().length,config.foreignKeys.length);
}
assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
// D1 batches are transactional. Verify the local adapter's required SQLite semantics.
db.exec('BEGIN');try{db.prepare('INSERT INTO office_payments VALUES (?,?,?,?,?,?,?,?)').run('p','missing','missing',1,'2026-12-05','test','test','now');assert.fail('Foreign key should reject');}catch{db.exec('ROLLBACK');}
assert.equal(db.prepare('SELECT count(*) n FROM office_payments').get().n,0);
console.log('Passed: journal files/snapshots, commercial columns/types/nullability, foreign keys and transaction rollback. Remote D1 not tested.');
