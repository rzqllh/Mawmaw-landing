import { Resend } from "resend";
import { escapeHtml, type ContactSubmissionInput } from "@/shared/contact";
import { getContactNotificationConfig } from "@/config/env";

export async function sendContactNotification(data: ContactSubmissionInput) {
  const config = getContactNotificationConfig();
  if (!config) return;
  const resend = new Resend(config.apiKey);
  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email || "Tidak diberikan");
  const safeProjectType = escapeHtml(data.projectType);
  const safeStyle = data.style ? escapeHtml(data.style) : "";
  const safeEstimatedArea = data.estimatedArea ? escapeHtml(data.estimatedArea) : "";
  const safeLocation = escapeHtml(data.location);
  const safeMessage = escapeHtml(data.message).replace(/\n/g, "<br>");

  const { error } = await resend.emails.send({
    from: config.fromEmail || "onboarding@resend.dev",
    to: config.recipient,
    subject: `New Lead: ${data.name.replace(/[\r\n]/g, " ")} - ${data.projectType.replace(/[\r\n]/g, " ")}`,
    html: `
      <h2>Pesan Baru dari Mawmaw Interior</h2>
      <p><strong>Nama:</strong> ${safeName}</p>
      <p><strong>Email:</strong> ${safeEmail}</p>
      <p><strong>Jenis Proyek:</strong> ${safeProjectType}</p>
      ${safeStyle ? `<p><strong>Style Favorit:</strong> ${safeStyle}</p>` : ""}
      ${safeEstimatedArea ? `<p><strong>Estimasi Luas:</strong> ${safeEstimatedArea}</p>` : ""}
      <p><strong>Lokasi:</strong> ${safeLocation}</p>
      <p><strong>Pesan:</strong></p>
      <p>${safeMessage}</p>
    `,
  });

  if (error) throw error;
}
