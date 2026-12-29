import { getDatabaseUrl, isProduction } from "../../config/env.ts";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "../../shared/db-contract/contract.d.ts";
import contractJson from "../../shared/db-contract/contract.json" with { type: "json" };
import { config } from "dotenv";

function createClient() {
  let url = getDatabaseUrl();
  if (!url) {
    config({ path: ".env.local" });
    url = getDatabaseUrl();
  }
  if (!url) throw new Error("Database URL is not configured");
  return postgres({ contract: contractFromJson<Contract>(contractJson), url });
}

const globalForDb = globalThis as typeof globalThis & { mawmawDb?: ReturnType<typeof createClient> };
let client: ReturnType<typeof createClient> | undefined;

export function db() {
  if (client) return client;
  client = globalForDb.mawmawDb ?? createClient();
  if (!isProduction()) globalForDb.mawmawDb = client;
  return client;
}

export async function requireRow<T>(result: Promise<T | null>): Promise<T> {
  const row = await result;
  if (row === null) throw new Error("Database record not found");
  return row;
}
