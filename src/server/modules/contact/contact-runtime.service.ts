import { logServerError } from "@/server/common/server-log";
import { ratelimit } from "@/server/integrations/contact-rate-limit";
import { createContactSubmission } from "./contact.repository";
import { persistContactSubmission } from "./contact.service";
import { sendContactNotification } from "@/server/integrations/contact-notification";
import type { ContactSubmissionInput } from "@/shared/contact";

export function contactRateLimitEnabled() { return Boolean(ratelimit); }

export async function submitContact(data: ContactSubmissionInput, ip: string | undefined) {
  const limiter = ratelimit;
  return persistContactSubmission(data, {
    limit: limiter ? async () => (await limiter.limit(ip ?? "127.0.0.1")).success : undefined,
    persist: createContactSubmission,
    notify: sendContactNotification,
    logError: logServerError,
  });
}
