import type { ContactSubmissionInput } from "../../../shared/contact/index.ts";

type ContactDependencies = {
  limit?: () => Promise<boolean>;
  persist: (data: ContactSubmissionInput) => Promise<void>;
  notify: (data: ContactSubmissionInput) => Promise<void>;
  logError: (event: "contact.persistence_failed" | "contact.notification_failed" | "contact.rate_limit_failed", error: unknown) => void;
};

export async function persistContactSubmission(
  data: ContactSubmissionInput,
  dependencies: ContactDependencies,
) {
  try {
    if (dependencies.limit && !await dependencies.limit()) {
      return { success: false, error: "Terlalu banyak permintaan. Silakan coba lagi nanti." };
    }
  } catch (error) {
    dependencies.logError("contact.rate_limit_failed",error);
    return {success:false,error:"Layanan konsultasi sementara belum tersedia. Silakan coba lagi atau hubungi kami melalui WhatsApp."};
  }

  try {
    await dependencies.persist(data);
  } catch (error) {
    dependencies.logError("contact.persistence_failed", error);
    return {
      success: false,
      error: "Permintaan belum tersimpan. Silakan coba lagi atau hubungi kami lewat WhatsApp.",
    };
  }

  try {
    await dependencies.notify(data);
  } catch (error) {
    dependencies.logError("contact.notification_failed", error);
  }

  return { success: true };
}
