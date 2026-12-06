import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const hashes=JSON.parse(readFileSync('scripts/deployed-migration-hashes.json'));
const db=new DatabaseSync(':memory:');db.exec('PRAGMA foreign_keys=ON');
for(const [file,sha] of Object.entries(hashes)){const sql=readFileSync('drizzle/'+file);assert.equal(createHash('sha256').update(sql).digest('hex'),sha,'Deployed SQL changed: '+file);db.exec(sql.toString());}
db.prepare('INSERT INTO portal_clients (id,name,created_at) VALUES (?,?,?)').run('synthetic-upgrade','Preserved synthetic account','2026-12-05');
const before=db.prepare('SELECT * FROM portal_clients').all();
for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')&&!Object.hasOwn(hashes,f)).sort())db.exec(readFileSync('drizzle/'+f,'utf8'));
assert.deepEqual(db.prepare('SELECT * FROM portal_clients').all(),before);
assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
assert.equal(db.prepare("SELECT count(*) n FROM sqlite_master WHERE type='table' AND name LIKE 'office_%'").get().n,4);
console.log('Passed: deployed migration hashes unchanged, populated baseline upgrade preserved client rows, additive commercial tables and foreign keys. Local only.');
