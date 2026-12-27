import { requireAdmin } from "@/server/modules/auth";
import { getOverview } from "./dashboard.service";
export async function getAdminOverview() { await requireAdmin(); return getOverview(); }
