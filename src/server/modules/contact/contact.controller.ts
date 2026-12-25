import { headers } from "next/headers";
import { logServerError } from "@/lib/server-log";
import { ratelimit } from "@/lib/rate-limit";
import {
  contactFormSchema, wizardContactFormSchema, toWizardContactSubmission,
  type ContactSubmissionInput,
} from "@/shared/contact";
import { createContactSubmission } from "./contact.repository";
import { persistContactSubmission } from "./contact.service";
import { sendContactNotification } from "@/server/integrations/contact-notification";

async function persist(data: ContactSubmissionInput) {
  const limiter = ratelimit;
  return persistContactSubmission(data, {
    limit: limiter ? async () => {
      const headersList = await headers();
      const ip = headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "127.0.0.1";
      const result = await limiter.limit(ip);
      return result.success;
    } : undefined,
    persist: createContactSubmission,
    notify: sendContactNotification,
    logError: logServerError,
  });
}

export async function submitDirectContact(formData: FormData) {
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
