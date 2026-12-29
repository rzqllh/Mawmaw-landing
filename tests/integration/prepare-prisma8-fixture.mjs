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
  // Match production's fail-closed RLS state without using production data.
  for (const table of ['Project', 'Article', 'ContactSubmission', 'Service', 'SiteSetting']) {
    await pool.query(`ALTER TABLE public."${table}" ENABLE ROW LEVEL SECURITY`);
  }
  const rls = await pool.query("SELECT count(*)::int AS count FROM pg_class c JOIN pg_namespace n ON c.relnamespace=n.oid WHERE n.nspname='public' AND c.relkind='r' AND c.relrowsecurity");
  const policies = await pool.query("SELECT count(*)::int AS count FROM pg_policies WHERE schemaname='public'");
  if (rls.rows[0].count !== 5 || policies.rows[0].count !== 0) throw Error('Fixture RLS parity not established');
  console.log('Historical Prisma7 migrations plus production-equivalent RLS applied to disposable fixture only');
}finally{await pool.end()}
