import { createClient } from "@/server/integrations/supabase/server";

export async function currentUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function requireAuth() {
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");
  return user;
}

export async function signIn(email: string, password: string) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return !error;
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}
