// All identities and responses in this fixture are synthetic; no provider or DB calls.
export const OWNER = "11111111-1111-4111-8111-111111111111";
export const OTHER = "22222222-2222-4222-8222-222222222222";
export type FixtureUser = { id: string; email?: string; user_metadata?: Record<string, unknown> };
export const fixture = {
  user: null as FixtureUser | null,
  preview: false,
  previewDisabled: 0,
  cache: new Map<string, unknown>(),
  loginUser: null as FixtureUser | null,
  authError: null as Error | null,
  loginError: null as Error | null,
  calls: { read: 0, login: 0, logout: 0, dashboard: 0, settings: 0 },
  tags: [] as string[],
  phones: [] as string[],
  signOutScopes: [] as (string | undefined)[],
};
export function resetFixture() {
  Object.assign(fixture, { user: null, preview: false, previewDisabled: 0, cache: new Map<string, unknown>(), loginUser: null, authError: null, loginError: null,
    calls: { read: 0, login: 0, logout: 0, dashboard: 0, settings: 0 }, tags: [], phones: [], signOutScopes: [] });
}
const auth = {
  async getUser() { fixture.calls.read++; return { data: { user: fixture.user }, error: fixture.authError }; },
  async signInWithPassword() {
    fixture.calls.login++;
    fixture.user = fixture.loginUser;
    return { data: { user: fixture.loginUser }, error: fixture.loginError };
  },
  async signOut(options?: { scope: string }) { fixture.calls.logout++; fixture.signOutScopes.push(options?.scope); fixture.user = null; return { error: null }; },
};
export async function createClient() { return { auth }; }
export function createServerClient() { return { auth }; }
export function redirect(path: string): never { throw new Error(`redirect:${path}`); }
export function revalidatePath() {}
export function updateTag(tag: string) { fixture.tags.push(tag); }
export async function getOverview() { fixture.calls.dashboard++; return { fixture: true }; }
export async function saveSettings(data: { phone: string }) { fixture.calls.settings++; fixture.phones.push(data.phone); }

export async function draftMode() {
  return {
    isEnabled: fixture.preview,
    enable() { fixture.preview = true; },
    disable() { fixture.preview = false; fixture.previewDisabled++; },
  };
}
export function unstable_cache<T>(read: () => Promise<T>, key: string[]) {
  return async () => {
    const cacheKey = JSON.stringify(key);
    if (!fixture.cache.has(cacheKey)) fixture.cache.set(cacheKey, await read());
    return fixture.cache.get(cacheKey) as T;
  };
}
const catalogValue = (draft: boolean) => draft ? "private-draft-fixture" : "published-fixture";
export async function projects(draft: boolean) { return [catalogValue(draft)]; }
export async function project(_slug: string, draft: boolean) { return catalogValue(draft); }
export async function articles(draft: boolean) { return [catalogValue(draft)]; }
export async function article(_slug: string, draft: boolean) { return catalogValue(draft); }
export async function relatedProjects(_slug: string, _category: string, draft: boolean) { return [catalogValue(draft)]; }
export async function relatedArticles(_slug: string, _category: string, draft: boolean) { return [catalogValue(draft)]; }
export async function services() { return []; }
export async function settings() { return {}; }
export function getDefaultSiteSettings() { return {}; }
