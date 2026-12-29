// Driver errors may be wrapped by Prisma's execution layer. Do not inspect or expose SQL text.
export function isUniqueConstraintError(error: unknown): boolean {
  const seen = new Set<object>();
  let current = error;
  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    const item = current as { code?: unknown; sqlState?: unknown; cause?: unknown };
    if (item.code === "23505" || item.sqlState === "23505" || item.code === "P2002") return true;
    current = item.cause;
  }
  return false;
}
