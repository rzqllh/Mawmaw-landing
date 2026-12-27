import { redirect } from "next/navigation";
import { draftMode } from "next/headers";
import { loginSchema } from "./auth.schema";
import { signIn, signOut } from "./auth.service";

export async function login(formData: FormData) {
  if (!(formData instanceof FormData)) return { error: "Email dan password wajib diisi." };
  const parsed = loginSchema.safeParse({email: formData.get("email"), password: formData.get("password")});
  if (!parsed.success) return { error: "Email dan password wajib diisi." };
  if (!await signIn(parsed.data.email, parsed.data.password)) return { error: "Email atau password salah." };
  redirect("/admin");
}

export async function logout() {
  const preview = await draftMode();
  if (preview.isEnabled) preview.disable();
  await signOut();
  redirect("/admin/login");
}
