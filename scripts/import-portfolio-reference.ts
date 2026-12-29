import { createHash } from "node:crypto";
import { config } from "dotenv";
import pg from "pg";
import { referenceProjects } from "../src/data/portfolio-reference.ts";

type Existing = { slug: string; id: string; sortOrder: number };

export function planPortfolio(projects: Existing[]) {
  let nextOrder = Math.max(-1, ...projects.map(row => row.sortOrder)) + 1;
  const entries = referenceProjects.map(({ slug, title }) => {
    const prior = projects.find(row => row.slug === slug);
    return {
      kind: "Project",
      slug,
      title,
      action: prior ? "preserve" : "insert",
      status: prior ? "unchanged" : "DRAFT",
      sortOrder: prior?.sortOrder ?? nextOrder++,
    } as const;
  });
  const fingerprint = createHash("sha256")
    .update(JSON.stringify({ entries, referenceProjects }))
    .digest("hex");
  return { entries, fingerprint };
}

async function main() {
  config({ path: ".env.local", quiet: true });
  const args = process.argv.slice(2);
  const apply = args.includes("--apply");
  const fixture = args.includes("--fixture");
  const planIndex = args.indexOf("--plan");
  if (args.some((arg, i) => !["--apply", "--fixture","--plan"].includes(arg) && args[i-1] !== "--plan")) {
    throw new Error("Unsupported argument.");
  }
  const supplied = fixture ? process.env.MAWMAW_FIXTURE_DATABASE_URL : process.env.DATABASE_URL;
  if (!supplied) throw new Error("Database URL not configured.");
  if (fixture) {
    const url = new URL(supplied);
    if (url.hostname !== "127.0.0.1" || url.pathname !== "/mawmaw_fixture" ||
        process.env.MAWMAW_FIXTURE_ACK !== "disposable-only") {
      throw new Error("Refusing non-fixture database.");
    }
  }
  if (apply && !fixture && process.env.MAWMAW_PORTFOLIO_IMPORT_APPROVED !== "insert-only") {
    throw new Error("Explicit approval required to apply production import.");
  }
  const pool = new pg.Pool({ connectionString: supplied });
  const client = await pool.connect();
  try {
    await client.query(apply ? "BEGIN ISOLATION LEVEL SERIALIZABLE" : "BEGIN READ ONLY");
    const projects = await client.query<Existing>('SELECT id,slug,"sortOrder" FROM "Project" ORDER BY slug');
    const plan = planPortfolio(projects.rows);
    console.log(JSON.stringify(plan, null, 2));
    if (!apply) {
      await client.query("ROLLBACK");
      return;
    }
    if (!fixture && (planIndex === -1 || args[planIndex + 1] !== plan.fingerprint)) {
      throw new Error("Plan changed or missing. Run the dry run again.");
    }
    for (const entry of plan.entries) {
      if (entry.action !== "insert") continue;
      const project = referenceProjects.find(item => item.slug === entry.slug);
      if (!project || project.status !== "DRAFT") throw new Error("Expected a project draft.");
      await client.query(
        `INSERT INTO "Project"
          (id,slug,title,category,location,excerpt,description,"coverSrc","coverAlt","coverBlur",
           gallery,featured,year,scope,"sortOrder",status,"updatedAt")
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,'DRAFT',now())`,
        ["reference-" + project.slug, project.slug, project.title, project.category, project.location,
          project.excerpt, project.description, project.coverSrc, project.coverAlt, project.coverBlur,
          JSON.stringify(project.gallery), project.featured, project.year, project.scope, entry.sortOrder],
      );
    }
    await client.query("COMMIT");
    console.log("Insert-only project draft import committed.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

if (process.argv[1]?.endsWith("import-portfolio-reference.ts")) {
  main().catch(() => {
    console.error("Portfolio import failed. Check database access and the reviewed plan.");
    process.exitCode = 1;
  });
}
