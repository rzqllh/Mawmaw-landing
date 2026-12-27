import { createClient } from "@/server/integrations/supabase/server";
import { getConfiguredOwnerId } from "../../../config/env.ts";
import { isMawmawOwner } from "./owner-policy.ts";

export async function currentAdmin() {
  const ownerId = getConfiguredOwnerId();
  if (!ownerId) return null;
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  return !error && isMawmawOwner(user, ownerId) ? user : null;
}

export async function requireAdmin() {
  const user = await currentAdmin();
  if (!user) throw new Error("Unauthorized");
  return user;
}

export async function signIn(email: string, password: string) {
  const ownerId = getConfiguredOwnerId();
  if (!ownerId) return false;
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return false;
  if (isMawmawOwner(user, ownerId)) return true;
  await supabase.auth.signOut({ scope: "local" });
  return false;
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}
