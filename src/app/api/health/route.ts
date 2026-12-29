import { getHealth } from "@/server/modules/health";
export const dynamic = "force-dynamic";
export async function GET() { return getHealth(); }
