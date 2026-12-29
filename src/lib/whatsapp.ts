export function createWhatsappLink(phone: string, message: string) {
  const normalizedPhone = phone.replace(/[^\d]/g, "");

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

export function normalizeStudioPhone(phone: string): string | null {
  const trimmed = phone.trim();
  if (!/^\+?[\d ()-]+$/.test(trimmed)) return null;
  let digits = trimmed.replace(/\D/g, "");
  if (!trimmed.startsWith("+")) {
    if (digits.startsWith("08")) digits = "62" + digits.slice(1);
    else if (!digits.startsWith("62")) return null;
  }
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
}

export function createStudioWhatsappHref(phone: string, message: string): string | null {
  const normalized = normalizeStudioPhone(phone);
  return normalized ? createWhatsappLink(normalized, message) : null;
}
