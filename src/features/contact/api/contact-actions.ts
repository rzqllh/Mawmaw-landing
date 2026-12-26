"use server";

import { submitDirectContact, submitWizardContact } from "@/server/modules/contact";
import type { WizardContactFormData } from "@/shared/contact";

export async function submitContactForm(data: FormData) {
  return submitDirectContact(data);
}

export async function submitWizardContactForm(data: WizardContactFormData) {
  return submitWizardContact(data);
}
