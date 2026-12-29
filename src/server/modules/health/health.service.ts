import { probeDatabase } from "./health.repository";
import { logServerError } from "@/server/common/server-log";

export async function checkHealth() {
  try { await probeDatabase(); return {healthy:true,timestamp:new Date().toISOString()} as const; }
  catch (error) { logServerError("health.check_failed",error); return {healthy:false} as const; }
}
