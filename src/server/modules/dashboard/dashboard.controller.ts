import { requireAuth } from "@/server/modules/auth";
import { getOverview } from "./dashboard.service";
export async function getAdminOverview() { await requireAuth(); return getOverview(); }
