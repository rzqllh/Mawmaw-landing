export function isMawmawOwner(user: { id: string } | null, ownerId: string | null): boolean {
  return ownerId !== null && user !== null && user.id.toLowerCase() === ownerId;
}
