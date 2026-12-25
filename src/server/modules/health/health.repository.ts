import { db } from "@/server/db";
export async function probeDatabase() { await db.$queryRaw`SELECT 1`; }
