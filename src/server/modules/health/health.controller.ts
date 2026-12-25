import { NextResponse } from "next/server";
import { checkHealth } from "./health.service";

export async function getHealth() {
  const result = await checkHealth();
  const headers = {"Cache-Control":"no-store, no-cache, must-revalidate"};
  return result.healthy
    ? NextResponse.json({status:"ok",timestamp:result.timestamp},{status:200,headers})
    : NextResponse.json({status:"unhealthy"},{status:503,headers});
}
