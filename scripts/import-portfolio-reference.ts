import { createHash } from "node:crypto";
import { config } from "dotenv";
import pg from "pg";
import { referenceProjects,referenceServices } from "../src/data/portfolio-reference.ts";

type Existing = {slug:string;id:string;sortOrder:number};
type PlanEntry = {kind:"Project"|"Service";slug:string;title:string;action:"insert"|"preserve";sortOrder:number};
export function planPortfolio(projects:Existing[],services:Existing[]) {
  const entries:PlanEntry[]=[];
  for(const [kind,items,existing] of [["Project",referenceProjects,projects],["Service",referenceServices,services]] as const){
    let order=Math.max(-1,...existing.map(row=>row.sortOrder))+1;
    for(const item of items){
      const prior=existing.find(row=>row.slug===item.slug);
      entries.push({kind,slug:item.slug,title:item.title,action:prior?"preserve":"insert",sortOrder:prior?.sortOrder??order});
      if(!prior)order++;
    }
  }
  const fingerprint=createHash("sha256").update(JSON.stringify({entries,referenceProjects,referenceServices})).digest("hex");
  return {entries,fingerprint};
}

async function main(){
  config({path:".env.local",quiet:true});
  const args=process.argv.slice(2);
  const apply=args.includes("--apply");
  const fixture=args.includes("--fixture");
  if(args.some((arg,i)=>!["--apply","--fixture","--plan"].includes(arg)&&args[i-1]!=="--plan"))throw new Error("Unsupported argument.");
  const supplied=fixture?process.env.MAWMAW_FIXTURE_DATABASE_URL:process.env.DATABASE_URL;
  if(!supplied)throw new Error("Database URL not configured.");
  if(fixture){
    const url=new URL(supplied);
    if(url.hostname!=="127.0.0.1"||url.pathname!=="/mawmaw_fixture"||process.env.MAWMAW_FIXTURE_ACK!=="disposable-only")throw new Error("Refusing non-fixture database.");
  }
  if(apply&&!fixture&&process.env.MAWMAW_PORTFOLIO_IMPORT_APPROVED!=="insert-only")throw new Error("Explicit approval required to apply production import.");
  const pool=new pg.Pool({connectionString:supplied});
  const client=await pool.connect();
  try{
    await client.query(apply?"BEGIN ISOLATION LEVEL SERIALIZABLE":"BEGIN READ ONLY");
    const p=await client.query('SELECT id,slug,"sortOrder" FROM "Project" ORDER BY slug');
    const s=await client.query('SELECT id,slug,"sortOrder" FROM "Service" ORDER BY slug');
    const plan=planPortfolio(p.rows,s.rows);
    console.log(JSON.stringify(plan,null,2));
    if(!apply){await client.query("ROLLBACK");return;}
    if(!fixture&&args[args.indexOf("--plan")+1]!==plan.fingerprint)throw new Error("Plan changed or missing; run dry-run again.");
    for(const entry of plan.entries.filter(item=>item.action==="insert")){
      if(entry.kind==="Project"){
        const r=referenceProjects.find(item=>item.slug===entry.slug)!;
        await client.query('INSERT INTO "Project" (id,slug,title,category,location,excerpt,description,"coverSrc","coverAlt","coverBlur",gallery,featured,year,scope,"sortOrder",status,"updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,now())',["reference-"+r.slug,r.slug,r.title,r.category,r.location,r.excerpt,r.description,r.coverSrc,r.coverAlt,r.coverBlur,JSON.stringify(r.gallery),r.featured,r.year,r.scope,entry.sortOrder,r.status]);
      }else{
        const r=referenceServices.find(item=>item.slug===entry.slug)!;
        await client.query('INSERT INTO "Service" (id,slug,title,description,icon,"imageSrc","imageAlt","sortOrder") VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',["reference-"+r.slug,r.slug,r.title,r.description,r.icon,r.imageSrc,r.imageAlt,entry.sortOrder]);
      }
    }
    await client.query("COMMIT");
    console.log("Insert-only portfolio import committed.");
  }catch(err){await client.query("ROLLBACK");throw err;}
  finally{client.release();await pool.end();}
}
if(process.argv[1]?.endsWith("import-portfolio-reference.ts"))main().catch(()=>{console.error("Portfolio import failed. No changes committed; inspect database access and reviewed plan.");process.exitCode=1;});
