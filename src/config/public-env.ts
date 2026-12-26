import { z } from "zod";
const publicEnvSchema = z.object({NEXT_PUBLIC_SUPABASE_URL:z.url({protocol:/^https?$/}),NEXT_PUBLIC_SUPABASE_ANON_KEY:z.string().min(1)});

// Static references allow Next.js to inline only the explicitly public variables.
export function getPublicSupabaseEnv(input: unknown = {
  NEXT_PUBLIC_SUPABASE_URL:process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY:process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
}) {
  const parsed = publicEnvSchema.safeParse(input);
  if (!parsed.success) throw new Error("Invalid Supabase public configuration");
  return {url:parsed.data.NEXT_PUBLIC_SUPABASE_URL,key:parsed.data.NEXT_PUBLIC_SUPABASE_ANON_KEY};
}
