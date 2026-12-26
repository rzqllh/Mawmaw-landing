import { getPublicSupabaseEnv } from "../../config/public-env.ts";
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const config = getPublicSupabaseEnv();
  return createBrowserClient(
    config.url,
    config.key
  );
}
