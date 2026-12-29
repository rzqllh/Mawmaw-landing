import assert from "node:assert/strict";
import pg from "pg";

const supplied = process.env.MAWMAW_FIXTURE_DATABASE_URL;
const fixture = supplied && new URL(supplied);
assert.ok(fixture && fixture.hostname === "127.0.0.1" && fixture.pathname === "/mawmaw_fixture" &&
  process.env.MAWMAW_FIXTURE_ACK === "disposable-only", "Refusing non-fixture database");
const pool = new pg.Pool({connectionString:supplied});
const image = "/brand/mawmaw-logo-ori.png";
try {
  const row = await pool.query("select count(*)::int as count from \"SiteSetting\" where id='global'");
  assert.equal(row.rows[0].count,1,"Expected historical integration-test settings fixture");
  await pool.query('UPDATE "SiteSetting" SET "heroTitle"=$1,"heroDescription"=$2,"heroImageSrc"=$3,"heroImageAlt"=$4,"aboutImageSrc"=$3,"aboutImageAlt"=$4,"phone"=$5 WHERE "id"=\'global\'',["Ruang yang mengerti cara Anda hidup","Desain interior yang personal dan fungsional.","/images/portfolio/kitchen.webp","Foto ilustrasi interior","6281234567890"]);
  for (const [n,title,description,icon] of [[1,"Desain interior fixture","Layanan sintetis untuk pengujian.","House"],[2,"Furnitur custom fixture","Deskripsi panjang untuk menguji tata letak responsif. ".repeat(8),"Chair"]]) {
    await pool.query('INSERT INTO "Service" ("id","slug","title","description","icon","imageSrc","imageAlt","sortOrder") VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',[`ui-fixture-service-${n}`,`ui-fixture-service-${n}`,title,description,icon,n===1?"/images/portfolio/office.webp":"/images/portfolio/kitchen.webp","Foto ilustrasi fixture",n]);
  }
  await pool.query('INSERT INTO "Project" ("id","slug","title","category","location","excerpt","description","coverSrc","coverAlt","gallery","featured","year","scope","updatedAt","status") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true,$11,$12,now(),\'PUBLISHED\')',["ui-fixture-project","ui-fixture-project","Proyek fixture","Residential","Jakarta","Contoh data uji, bukan proyek pelanggan.","Deskripsi proyek sintetis.",image,"Media fixture",JSON.stringify([{src:image,alt:"Media fixture",width:800,height:600},{src:"/brand/mawmaw-icon.png",alt:"Media fixture kedua",width:800,height:600},{src:"/images/portfolio/kitchen.webp",alt:"Dapur ilustrasi fixture",width:1400,height:933},{src:"/images/portfolio/office.webp",alt:"Kantor ilustrasi fixture",width:1400,height:933,attribution:{source:"Unsplash",photographer:"Pyx Photography",sourceUrl:"https://unsplash.com/photos/a-conference-room-with-a-table-and-chairs-M3rcCL17_1w",illustrative:true}}]),"2026",["Desain interior"]]);
  await pool.query('INSERT INTO "Article" ("id","slug","title","excerpt","coverSrc","coverAlt","category","featured","publishedAt","content","updatedAt","status") VALUES ($1,$2,$3,$4,$5,$6,$7,true,now(),$8,now(),\'PUBLISHED\')',["ui-fixture-article","ui-fixture-article","Artikel fixture","Catatan sintetis untuk pengujian.",image,"Media fixture","Inspirasi",JSON.stringify(["Paragraf pertama untuk pengujian.","Paragraf kedua untuk uji progres baca."])]);
  await pool.query('INSERT INTO "Project" ("id","slug","title","category","location","excerpt","description","coverSrc","coverAlt","gallery","featured","year","scope","updatedAt","status") VALUES ($1,$1,$2,$3,$4,$5,$5,$6,$7,$8,false,$9,$10,now(),\'PUBLISHED\')',["ui-fixture-project-secondary","Ruang usaha fixture","Komersial","","Data sintetis untuk kategori kedua.", "/images/portfolio/office.webp","Foto ilustrasi fixture",JSON.stringify([{src:"/images/portfolio/office.webp",alt:"Foto ilustrasi fixture",width:1400,height:933,portfolioConcept:true}]),"",[]]);
  await pool.query('INSERT INTO "Article" ("id","slug","title","excerpt","coverSrc","coverAlt","category","featured","publishedAt","content","updatedAt","status") VALUES ($1,$1,$2,$3,$4,$5,$6,false,now(),$7,now(),\'PUBLISHED\')',["ui-fixture-article-secondary","Artikel kategori kedua fixture","Catatan sintetis untuk pengujian.","/images/portfolio/kitchen.webp","Foto ilustrasi fixture","Material",JSON.stringify(["Data sintetis untuk kategori kedua."])]);
  console.log("PASS synthetic UI fixture ready");
} finally { await pool.end(); }
