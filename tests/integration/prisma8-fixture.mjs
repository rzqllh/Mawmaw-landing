// Explicit fixture test, never executed by the regular unit runner or against a deployed DB.
import assert from 'node:assert/strict';
import pg from 'pg';
import { registerHooks } from 'node:module';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const supplied = process.env.MAWMAW_FIXTURE_DATABASE_URL;
const fixture = supplied && new URL(supplied);
if (!fixture || fixture.hostname !== '127.0.0.1' || !['/mawmaw_fixture', '/postgres'].includes(fixture.pathname) || !fixture.port || process.env.MAWMAW_FIXTURE_ACK !== 'disposable-only') {
  throw Error('A disposable loopback PostgreSQL fixture is required');
}
process.env.DATABASE_URL = supplied;
process.env.DIRECT_URL = supplied;
const root = fileURLToPath(new URL('../../', import.meta.url));
registerHooks({ resolve(specifier, context, next) {
  if (specifier.startsWith('@/')) {
    const base = resolve(root, 'src', specifier.slice(2));
    for (const path of [base + '.ts', base + '.tsx', resolve(base, 'index.ts')]) {
      if (existsSync(path)) return next(pathToFileURL(path).href, context);
    }
  }
  if (specifier.startsWith('./') || specifier.startsWith('../')) {
    if (context.parentURL?.startsWith('file:') && context.parentURL.includes('/src/') && !specifier.match(/\.[a-z]+$/i)) {
      const base = fileURLToPath(new URL(specifier, context.parentURL));
      for (const path of [base + '.ts', resolve(base, 'index.ts')]) {
        if (existsSync(path)) return next(pathToFileURL(path).href, context);
      }
    }
  }
  return next(specifier, context);
}});
const { db } = await import('../../src/server/db/index.ts');
const projects = await import('../../src/server/modules/projects/projects.repository.ts');
const articles = await import('../../src/server/modules/articles/articles.repository.ts');
const services = await import('../../src/server/modules/services/services.repository.ts');
const inbox = await import('../../src/server/modules/inbox/inbox.repository.ts');
const catalog = await import('../../src/server/modules/catalog/catalog.repository.ts');
const { createContactSubmission } = await import('../../src/server/modules/contact/contact.repository.ts');
const { getDashboardData } = await import('../../src/server/modules/dashboard/dashboard.repository.ts');
const { saveOrder } = await import('../../src/server/modules/ordering/ordering.repository.ts');
const { probeDatabase } = await import('../../src/server/modules/health/health.repository.ts');
const { isUniqueConstraintError } = await import('../../src/server/common/database-errors.ts');
const { writeSettings } = await import('../../src/server/modules/settings/settings.repository.ts');
const client = db();
try {
  await probeDatabase();
  const common = { title: 'Fixture project', slug: 'fixture-project', category: 'Interior', location: 'Fixture studio', year: '2026', excerpt: 'Sample excerpt', description: 'Sample description', coverSrc: '/fixture.png', coverAlt: 'Sample cover', featured: true, status: 'PUBLISHED', gallery: [{ src: '/fixture.png', alt: 'Sample image', width: 1200, height: 800 }], scope: ['Design', 'Build'] };
  const p = await projects.insertProject(common);
  assert.ok(p.id);
  assert.deepEqual(p.scope, ['Design','Build']);
  assert.ok(p.createdAt instanceof Date);
  assert.ok(p.updatedAt instanceof Date);
  assert.equal((await projects.readProject(p.id)).slug, common.slug);
  assert.equal((await projects.findProjectSlug(common.slug)).slug, common.slug);
  assert.equal((await catalog.readProjectRow(common.slug)).id, p.id);
  assert.equal((await catalog.listProjectRows({status:'PUBLISHED',featured:true})).some(row=>row.id===p.id),true);
  assert.equal((await catalog.listProjectRows({status:'DRAFT'})).some(row=>row.id===p.id),false);
  try { await projects.insertProject(common); assert.fail('Duplicate slug accepted'); }
  catch (error) { assert.equal(isUniqueConstraintError(error), true, 'Duplicate error must retain unique constraint semantics'); }
  const {scope, ...update} = common;
  await projects.replaceProject(p.id, {...update, title:'Fixture updated',gallery:[{src:'/fixture.png',alt:'Updated image'}]});
  assert.deepEqual((await projects.readProject(p.id)).scope, scope, 'Project update must preserve scope');
  assert.equal((await projects.listAdminProjects()).find(row=>row.id===p.id).title,'Fixture updated');
  await assert.rejects(projects.replaceProject('fixture-missing', update));
  const a = await articles.insertArticle({title:'Fixture article',slug:'fixture-article',category:'Interior',excerpt:'Fixture',coverSrc:'/fixture.png',coverAlt:'Fixture',featured:false,status:'DRAFT',publishedAt:new Date('2026-01-01T00:00:00Z'),content:['Original text']});
  assert.equal((await articles.findArticleSlug(a.slug)).slug,a.slug);
  assert.equal((await catalog.readArticleRow(a.slug)).id,a.id);
  assert.equal((await catalog.listArticleRows({status:'PUBLISHED'})).some(row=>row.id===a.id),false);
  await articles.replaceArticle(a.id,{title:'Fixture article revised',slug:a.slug,category:'Interior',excerpt:'Fixture',coverSrc:'/fixture.png',coverAlt:'Fixture',featured:false,status:'PUBLISHED',publishedAt:new Date('2026-01-01T00:00:00Z'),content:['Revised text']});
  assert.deepEqual((await articles.readArticle(a.id)).content,['Revised text']);
  assert.equal((await articles.listAdminArticles()).find(row=>row.id===a.id).status,'PUBLISHED');
  const s = await services.insertService({title:'Fixture service',slug:'fixture-service',description:'Service',icon:'House',sortOrder:2});
  const s2 = await services.insertService({title:'Fixture service 2',slug:'fixture-service-2',description:'Service',icon:'House',sortOrder:3});
  await services.replaceService(s.id,{title:'Fixture service changed',slug:s.slug,description:'Service',icon:'House',sortOrder:2});
  assert.equal((await services.readService(s.id)).title,'Fixture service changed');
  await saveOrder([{id:s.id,sortOrder:8},{id:s2.id,sortOrder:1}], 'Service');
  assert.equal((await services.listServices()).find(row=>row.id===s.id).sortOrder,8);
  await assert.rejects(saveOrder([{id:s.id,sortOrder:9},{id:'fixture-missing',sortOrder:0}], 'Service'));
  assert.equal((await services.readService(s.id)).sortOrder,8,'Reorder must roll back atomically');
  assert.equal((await catalog.listServiceRows()).some(row=>row.id===s2.id),true);
  await saveOrder([{id:p.id,sortOrder:4}], 'Project');
  assert.equal((await projects.readProject(p.id)).sortOrder,4);
  await createContactSubmission({name:'Fixture visitor',email:'fixture@example.invalid',projectType:'Interior',location:'Fixture location',message:'Synthetic fixture inquiry',style:null,estimatedArea:null});
  const submission = (await inbox.listSubmissions(10)).find(row=>row.email==='fixture@example.invalid');
  assert.ok(submission);
  assert.equal(submission.status,'NEW');
  await inbox.setSubmissionStatus(submission.id,'READ');
  assert.equal((await inbox.findSubmission(submission.id)).status,'READ');
  const stats=await getDashboardData();
  assert.equal(typeof stats[0],'number');
  assert.equal(stats[3].some(row=>row.id===p.id),true);
  const settings = {siteName:'Fixture site',siteDescription:'Fixture description',email:'fixture@example.invalid',phone:'',address:'',heroTitle:'Fixture hero',heroDescription:'Fixture hero description',heroImageSrc:'/fixture.png',heroImageAlt:'Fixture',aboutLabel:'About',aboutTitle:'Fixture about',aboutDescription:'Fixture description',aboutImageSrc:'/fixture.png',aboutImageAlt:'Fixture',aboutBadgeTitle:null,aboutBadgeDesc:null,servicesLabel:'Services',servicesTitle:'Fixture services',servicesDesc:'Fixture description',projectsLabel:'Projects',projectsTitle:'Fixture projects',projectsDesc:'Fixture description',articlesLabel:'Articles',articlesTitle:'Fixture articles',articlesDesc:'Fixture description',contactTitle:'Contact',contactDesc:'Fixture description',footerHeadline:'Footer',footerSummary:'Fixture summary',copyright:'Fixture',socialsJson:'{}',heroStatCardsJson:'[]',aboutValuesJson:'[]'};
  const settingsRow = {...settings};
  for (const key of ["socialsJson", "heroStatCardsJson", "aboutValuesJson"]) delete settingsRow[key];
  await client.orm.public.SiteSetting.create({...settingsRow,id:'global',socials:{},heroStatCards:[],aboutValues:[]});
  await writeSettings({...settings,siteName:'Changed fixture site'},{instagram:'https://example.invalid'},[{label:'Fixture',value:'1'}],[{title:'Fixture',description:'Value'}]);
  assert.equal((await catalog.readSettingsRow()).siteName,'Changed fixture site');
  assert.deepEqual((await catalog.readSettingsRow()).socials,{instagram:'https://example.invalid'});
  // A non-owner role with explicit CRUD grants must still see no rows and
  // be unable to insert because the five application tables have no policies.
  const rlsPool = new pg.Pool({ connectionString: supplied });
  const rlsClient = await rlsPool.connect();
  try {
    await rlsClient.query('BEGIN');
    await rlsClient.query('CREATE ROLE fixture_member NOLOGIN');
    await rlsClient.query('GRANT USAGE ON SCHEMA public TO fixture_member');
    for (const table of ['Project', 'Article', 'ContactSubmission', 'Service', 'SiteSetting']) {
      await rlsClient.query(`GRANT SELECT, INSERT, UPDATE, DELETE ON public."${table}" TO fixture_member`);
    }
    await rlsClient.query('SET LOCAL ROLE fixture_member');
    for (const table of ['Project', 'Article', 'ContactSubmission', 'Service', 'SiteSetting']) {
      const result = await rlsClient.query(`SELECT count(*)::int AS count FROM public."${table}"`);
      assert.equal(result.rows[0].count, 0, `${table} must deny non-owner SELECT`);
      const update = await rlsClient.query(`UPDATE public."${table}" SET id=id`);
      assert.equal(update.rowCount, 0, `${table} must deny non-owner UPDATE`);
      const deletion = await rlsClient.query(`DELETE FROM public."${table}"`);
      assert.equal(deletion.rowCount, 0, `${table} must deny non-owner DELETE`);
    }
    await assert.rejects(rlsClient.query(`INSERT INTO public."Service" (id,slug,title,description,icon,"sortOrder") VALUES ('rls-test','rls-test','Synthetic','Synthetic','House',0)`), error => error.code === '42501');
    console.log('PASS RLS non-owner deny SELECT/UPDATE/DELETE and INSERT');
  } finally {
    await rlsClient.query('ROLLBACK');
    rlsClient.release();
    await rlsPool.end();
  }
  await inbox.removeSubmission(submission.id);
  await services.removeService(s.id);
  await services.removeService(s2.id);
  await articles.removeArticle(a.id);
  await projects.removeProject(p.id);
  assert.equal(await projects.readProject(p.id),null);
  console.log('PASS Prisma8 actual fixture: all repository CRUD, ordering rollback, unique constraint errors, typed dates/JSON/arrays, status and dashboard parity');
} finally {
  // runtime disposal is asynchronous; process owns the disposable fixture connection.
  if (typeof client.close === 'function') await client.close();
  else if (typeof client.disconnect === 'function') await client.disconnect();
}
