import { db } from "@/server/db";
export async function probeDatabase() {
  const client = db();
  await client.query(client.raw.sql`SELECT 1 AS ok`.returnsRow({ ok: "pg/int4@1" }).build());
}
