import { z } from "zod";

const optionalText = z.string().min(1).optional();
const notificationSchema = z.object({
  RESEND_API_KEY: optionalText,
  ADMIN_NOTIFICATION_EMAIL: z.string().email().optional(),
  FROM_EMAIL: optionalText,
});

export function getContactNotificationConfig(env: Record<string, string | undefined> = process.env) {
  // Empty optional assignments in .env.example mean the integration is disabled.
  if (!env.RESEND_API_KEY || !env.ADMIN_NOTIFICATION_EMAIL) return null;
  const parsed = notificationSchema.safeParse({
    RESEND_API_KEY: env.RESEND_API_KEY || undefined,
    ADMIN_NOTIFICATION_EMAIL: env.ADMIN_NOTIFICATION_EMAIL || undefined,
    FROM_EMAIL: env.FROM_EMAIL || undefined,
  });
  if (!parsed.success) throw new Error("Invalid contact notification environment");
  return {
    apiKey: parsed.data.RESEND_API_KEY!,
    recipient: parsed.data.ADMIN_NOTIFICATION_EMAIL!,
    fromEmail: parsed.data.FROM_EMAIL,
  };
}

const rateLimitSchema = z.object({
  UPSTASH_REDIS_REST_URL: z.url({ protocol: /^https?$/ }).optional(),
  UPSTASH_REDIS_REST_TOKEN: optionalText,
});

export function getContactRateLimitConfig(env: Record<string, string | undefined> = process.env) {
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) return null;
  const parsed = rateLimitSchema.safeParse({
    UPSTASH_REDIS_REST_URL: env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: env.UPSTASH_REDIS_REST_TOKEN,
  });
  if (!parsed.success) throw new Error("Invalid contact rate-limit environment");
  return {
    url: parsed.data.UPSTASH_REDIS_REST_URL!,
    token: parsed.data.UPSTASH_REDIS_REST_TOKEN!,
  };
}

const databaseUrlSchema = z.url({protocol:/^(postgres|postgresql)$/}).optional();
export function getDatabaseUrl(env: Record<string,string|undefined> = process.env) {
  const parsed = databaseUrlSchema.safeParse(env.DATABASE_URL || undefined);
  if (!parsed.success) throw new Error("Invalid DATABASE_URL");
  return parsed.data;
}
export function getDirectDatabaseUrl(env: Record<string,string|undefined> = process.env) {
  const parsed = databaseUrlSchema.safeParse(env.DIRECT_URL || undefined);
  if (!parsed.success) throw new Error("Invalid DIRECT_URL");
  return parsed.data;
}
export function getPreviewSecret(env: Record<string,string|undefined> = process.env) {
  const parsed = optionalText.safeParse(env.PREVIEW_SECRET || undefined);
  if (!parsed.success) throw new Error("Invalid PREVIEW_SECRET");
  return parsed.data;
}
export function isProduction(env: Record<string,string|undefined> = process.env) {
  const parsed = z.enum(["development","test","production"]).optional().safeParse(env.NODE_ENV);
  if (!parsed.success) throw new Error("Invalid NODE_ENV");
  return parsed.data === "production";
}

const ownerIdSchema = z.uuid();
export function getConfiguredOwnerId(env: Record<string, string | undefined> = process.env): string | null {
  const parsed = ownerIdSchema.safeParse(env.MAWMAW_ADMIN_USER_ID?.trim());
  return parsed.success ? parsed.data.toLowerCase() : null;
}
