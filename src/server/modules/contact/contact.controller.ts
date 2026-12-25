import { headers } from "next/headers";
import {
  contactFormSchema, wizardContactFormSchema, toWizardContactSubmission,
  type ContactSubmissionInput,
} from "@/shared/contact";
import { contactRateLimitEnabled, submitContact } from "./contact-runtime.service";

async function persist(data: ContactSubmissionInput) {
  const ip = contactRateLimitEnabled()
    ? (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "127.0.0.1"
    : undefined;
  return submitContact(data, ip);
}

export async function submitDirectContact(formData: FormData) {
  if (!(formData instanceof FormData)) return {success:false,error:"Data form tidak valid. Silakan periksa kembali."};
  const validatedFields = contactFormSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    projectType: formData.get("projectType"),
    style: formData.get("style") || undefined,
    estimatedArea: formData.get("estimatedArea") || undefined,
    location: formData.get("location"),
    message: formData.get("message"),
  });
  if (!validatedFields.success) {
    return { success: false, error: "Data form tidak valid. Silakan periksa kembali." };
  }
  return persist(validatedFields.data);
}

export async function submitWizardContact(data: unknown) {
  const validatedFields = wizardContactFormSchema.safeParse(data);
  if (!validatedFields.success) {
    return { success: false, error: "Data form tidak valid. Silakan periksa kembali." };
  }
  return persist(toWizardContactSubmission(validatedFields.data));
}
