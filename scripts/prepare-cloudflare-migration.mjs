// Offline only. Accept complete Sites table pages on hidden stdin, validate them
// against the checked-in schema, and write a private, checksummed migration pack.
// No network requests, production writes, credentials or deployment actions.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
const digest=value=>createHash('sha256').update(value).digest('hex');
const ident=value=>'"'+String(value).replaceAll('"','""')+'"';
const literal=value=>value===null?'NULL':typeof value==='number'&&Number.isFinite(value)?String(value):typeof value==='string'?"'"+value.replaceAll("'","''")+"'":(()=>{throw Error('Unsupported database value');})();
if(process.stdin.isTTY)process.stdin.setRawMode(true);
console.log('Ready for complete migration snapshot JSON on stdin (input is hidden).');
let input='';
process.stdin.on('data',chunk=>{
 input+=chunk.toString();if(!input.includes('\n'))return;process.stdin.pause();
 try{prepare(JSON.parse(input.trim()));}catch(e){console.error('Migration preparation failed: '+e.message);process.exitCode=1;}
});
function prepare(snapshot){
 if(snapshot.project_id!=='appgprj_6b135f28666081919ecd8cbbf77a3a60'||!Array.isArray(snapshot.tables))throw Error('Wrong source project or missing tables');
 const db=new DatabaseSync(':memory:');
 try{
  db.exec('PRAGMA foreign_keys=ON');
  const migrations=fs.readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort();
  for(const name of migrations)db.exec(fs.readFileSync(path.join('drizzle',name),'utf8'));
  const names=db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all().map(r=>r.name);
  if(JSON.stringify(names)!==JSON.stringify(snapshot.tables.map(t=>t.table_name).sort()))throw Error('Table inventory differs from schema');
  const statements=[],counts={},hashes={};
  db.exec('BEGIN; PRAGMA defer_foreign_keys=ON');
  for(const table of snapshot.tables){
   const p=table.model_projection;
   if(!p||p.truncated||p.truncated_values||p.omitted_rows||p.omitted_columns||p.next_offset!==null||table.has_more||table.offset!==0)throw Error('Incomplete source table: '+table.table_name);
   const columns=db.prepare('PRAGMA table_info('+ident(table.table_name)+')').all().map(c=>c.name);
   if([...table.columns].sort().join('|')!==[...columns].sort().join('|'))throw Error('Column mismatch: '+table.table_name);
   for(const row of table.rows){
    if(Object.keys(row).length!==columns.length||columns.some(c=>!(c in row)))throw Error('Incomplete row');
    const sql='INSERT INTO '+ident(table.table_name)+' ('+columns.map(ident).join(',')+') VALUES ('+columns.map(c=>literal(row[c])).join(',')+');';
    db.exec(sql);statements.push(sql);
   }
   counts[table.table_name]=table.rows.length;
   hashes[table.table_name]=digest(JSON.stringify(table.rows.map(row=>columns.map(c=>row[c])).map(row=>JSON.stringify(row)).sort()));
   const restored=db.prepare('SELECT * FROM '+ident(table.table_name)).all();
   const actual=digest(JSON.stringify(restored.map(row=>columns.map(c=>row[c])).map(row=>JSON.stringify(row)).sort()));
   if(actual!==hashes[table.table_name])throw Error('Restore comparison failed');
  }
  if(db.prepare('PRAGMA foreign_key_check').all().length)throw Error('Foreign key mismatch');
  db.exec('COMMIT');
  const dir=path.resolve('.migration');fs.mkdirSync(dir,{recursive:true,mode:0o700});fs.chmodSync(dir,0o700);
  const dataSQL='PRAGMA defer_foreign_keys=ON;\n'+statements.join('\n')+'\n';
  const summary={capturedAt:snapshot.capturedAt,project_id:snapshot.project_id,counts,tableHashes:hashes,dataSha256:digest(dataSQL),migrations:migrations.map(name=>({name,sha256:digest(fs.readFileSync(path.join('drizzle',name)))})),localRestoreVerified:true,productionMigrated:false,objectsCopied:false};
  for(const [name,contents] of [['source.json',JSON.stringify(snapshot)],['data.sql',dataSQL],['manifest.json',JSON.stringify(summary,null,2)]])fs.writeFileSync(path.join(dir,name),contents,{mode:0o600});
  console.log(JSON.stringify({tables:names.length,rows:Object.values(counts).reduce((a,b)=>a+b,0),localRestoreVerified:true,dataSha256:summary.dataSha256,productionMigrated:false}));
 }finally{db.close();}
}
