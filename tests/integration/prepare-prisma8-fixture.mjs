import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import pg from 'pg';
const supplied=process.env.MAWMAW_FIXTURE_DATABASE_URL;
const fixture=supplied && new URL(supplied);
if(!fixture || fixture.hostname!=='127.0.0.1' || fixture.pathname!=='/mawmaw_fixture' || process.env.MAWMAW_FIXTURE_ACK!=='disposable-only') throw Error('Refusing non-fixture database');
const migrations=fileURLToPath(new URL('../../prisma/migrations/',import.meta.url));
const pool=new pg.Pool({connectionString:supplied});
try {
  const existing=await pool.query("SELECT count(*)::int AS count FROM information_schema.tables WHERE table_schema='public'");
  if(existing.rows[0].count!==0) throw Error('Expected a new empty fixture database');
  for(const dir of readdirSync(migrations,{withFileTypes:true}).filter(entry=>entry.isDirectory()).map(entry=>entry.name).sort()){
    await pool.query(readFileSync(resolve(migrations,dir,'migration.sql'),'utf8'));
  }
  console.log('Historical Prisma7 migration files applied to disposable fixture only');
}finally{await pool.end()}
