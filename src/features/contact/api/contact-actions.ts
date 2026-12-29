"use server";

import { submitDirectContact, submitWizardContact } from "@/server/modules/contact";
import { createWizardWhatsappHref, wizardContactFormSchema, type WizardContactFormData } from "@/shared/contact";
import { getSiteSettings } from "@/server/modules/catalog";
import { normalizeStudioPhone } from "@/lib/whatsapp";

export async function submitContactForm(data: FormData) {
  return submitDirectContact(data);
}

export async function submitWizardContactForm(data: WizardContactFormData) {
  const result = await submitWizardContact(data);
  if (!result.success) return result;
  // A successful enquiry remains successful even if the optional channel is unavailable.
  try {
    const parsed = wizardContactFormSchema.safeParse(data);
    const settings = await getSiteSettings();
    const phone = normalizeStudioPhone(settings.phone);
    return { ...result, whatsappHref: phone && parsed.success ? createWizardWhatsappHref(parsed.data, phone) : null };
  } catch {
    return { ...result, whatsappHref: null };
  }
}
