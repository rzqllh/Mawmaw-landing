import assert from "node:assert/strict";
import { register } from "node:module";
import { beforeEach, after, test } from "node:test";
import { NextRequest } from "next/server.js";
import { fixture, resetFixture, OWNER, OTHER } from "./fixtures/owner-auth.ts";

register("./fixtures/owner-auth-loader.mjs", import.meta.url);
const envKeys = ["MAWMAW_ADMIN_USER_ID", "NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "PREVIEW_SECRET"] as const;
const originalEnv = Object.fromEntries(envKeys.map(key => [key, process.env[key]]));
beforeEach(() => {
  resetFixture();
  process.env.MAWMAW_ADMIN_USER_ID = OWNER;
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://fixture.invalid";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "synthetic-public-key";
  process.env.PREVIEW_SECRET = "synthetic-preview-secret";
});
after(() => {
  for (const key of envKeys) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
});
const credentials = () => {
  const form = new FormData();
  form.set("email", "fixture@example.invalid");
  form.set("password", "synthetic-password");
  return form;
};

test("successful provider authentication is rejected and signed out for a different account", async () => {
  fixture.loginUser = { id: OTHER, user_metadata: { role: "owner" } };
  const { login } = await import("../src/server/modules/auth/auth.controller.ts");
  const result = await login(credentials());
  assert.ok(result.error);
  assert.equal(fixture.calls.login, 1);
  assert.equal(fixture.calls.logout, 1);
  assert.deepEqual(fixture.signOutScopes, ["local"]);
  assert.equal(fixture.user, null);
});

test("the explicitly configured owner can sign in and out", async () => {
  fixture.loginUser = { id: OWNER };
  const { login, logout } = await import("../src/server/modules/auth/auth.controller.ts");
  await assert.rejects(() => login(credentials()), /redirect:\/admin$/);
  assert.equal(fixture.calls.logout, 0);
  assert.equal(fixture.user?.id, OWNER);
  await assert.rejects(() => logout(), /redirect:\/admin\/login$/);
  assert.equal(fixture.user, null);
});

test("missing or invalid owner configuration prevents login and admin access", async () => {
  const { login } = await import("../src/server/modules/auth/auth.controller.ts");
  const { getAdminOverview } = await import("../src/server/modules/dashboard/dashboard.controller.ts");
  fixture.loginUser = fixture.user = { id: OWNER };
  for (const config of [undefined, "", "not-a-uuid"]) {
    if (config === undefined) delete process.env.MAWMAW_ADMIN_USER_ID;
    else process.env.MAWMAW_ADMIN_USER_ID = config;
    assert.ok((await login(credentials())).error);
    await assert.rejects(() => getAdminOverview(), /Unauthorized/);
  }
  assert.equal(fixture.calls.login, 0);
  assert.equal(fixture.calls.dashboard, 0);
});

test("private server entrypoints require owner membership even without the admin layout", async () => {
  const { getAdminOverview } = await import("../src/server/modules/dashboard/dashboard.controller.ts");
  const { updateSiteSettings } = await import("../src/server/modules/settings/settings.controller.ts");
  for (const identity of [null, { id: OTHER, user_metadata: { role: "owner" } }]) {
    fixture.user = identity;
    await assert.rejects(() => getAdminOverview(), /Unauthorized/);
    assert.deepEqual(await updateSiteSettings(new FormData()), { error: "Unauthorized" });
  }
  fixture.user = { id: OWNER };
  fixture.authError = new Error("session invalid");
  await assert.rejects(() => getAdminOverview(), /Unauthorized/);
  assert.deepEqual(await updateSiteSettings(new FormData()), { error: "Unauthorized" });
  assert.equal(fixture.calls.dashboard, 0);
  assert.equal(fixture.calls.settings, 0);
  fixture.authError = null;
  assert.deepEqual(await getAdminOverview(), { fixture: true });
  process.env.MAWMAW_ADMIN_USER_ID = OTHER;
  await assert.rejects(() => getAdminOverview(), /Unauthorized/);
  assert.equal(fixture.calls.dashboard, 1);
});

test("proxy rejects authenticated non-owners without a login redirect loop; owner can enter", async () => {
  const { updateSession } = await import("../src/server/integrations/supabase/middleware.ts");
  const visit = (path: string) => updateSession(new NextRequest(`https://fixture.invalid${path}`));
  fixture.user = { id: OTHER };
  assert.equal((await visit("/admin/settings")).headers.get("Location"), "https://fixture.invalid/admin/login");
  assert.equal((await visit("/admin/login")).headers.get("Location"), null);
  assert.equal((await visit("/")).headers.get("Location"), null);
  fixture.user = { id: OWNER };
  assert.equal((await visit("/admin/settings")).headers.get("Location"), null);
  assert.equal((await visit("/admin/login")).headers.get("Location"), "https://fixture.invalid/admin");
  delete process.env.MAWMAW_ADMIN_USER_ID;
  assert.equal((await visit("/admin/settings")).headers.get("Location"), "https://fixture.invalid/admin/login");
});


test("owner settings validate the optional WhatsApp channel and invalidate cached settings after save", async () => {
  fixture.user = { id: OWNER };
  const { updateSiteSettings } = await import("../src/server/modules/settings/settings.controller.ts");
  const settings = (phone: string) => {
    const form = new FormData();
    for (const key of ["siteName", "siteDescription", "address", "heroTitle", "heroDescription", "heroImageAlt", "aboutLabel",
      "aboutTitle", "aboutDescription", "aboutImageAlt", "servicesLabel", "servicesTitle", "servicesDesc", "projectsLabel",
      "projectsTitle", "projectsDesc", "articlesLabel", "articlesTitle", "articlesDesc", "contactTitle", "contactDesc",
      "footerHeadline", "footerSummary", "copyright"]) form.set(key, "Fixture");
    form.set("email", "fixture@example.invalid");
    form.set("phone", phone);
    form.set("socialsJson", "{}");
    form.set("heroImageSrc", "/images/portfolio/office.webp");
    form.set("aboutImageSrc", "/images/portfolio/office.webp");
    form.set("heroStatCardsJson", "[]");
    form.set("aboutValuesJson", "[]");
    return form;
  };
  assert.equal((await updateSiteSettings(settings("invalid"))).error, "Data tidak valid");
  assert.equal(fixture.calls.settings, 0);
  assert.deepEqual(await updateSiteSettings(settings("081234567890")), { success: true });
  assert.deepEqual(await updateSiteSettings(settings("")), { success: true });
  assert.deepEqual(fixture.phones, ["081234567890", ""]);
  assert.deepEqual(fixture.tags, ["site-settings", "site-settings"]);
});


test("preview entry requires the configured owner and the legacy preview token", async () => {
  const { enableDraft } = await import("../src/server/modules/draft/draft.controller.ts");
  const request = new Request("https://fixture.invalid/api/draft?secret=synthetic-preview-secret&type=project&slug=fixture-project");
  for (const identity of [null, { id: OTHER }]) {
    fixture.user = identity;
    assert.equal((await enableDraft(request)).status, 401);
    assert.equal(fixture.preview, false);
  }
  fixture.user = { id: OWNER };
  delete process.env.MAWMAW_ADMIN_USER_ID;
  assert.equal((await enableDraft(request)).status, 401);
  assert.equal(fixture.preview, false);
  process.env.MAWMAW_ADMIN_USER_ID = OWNER;
  const wrongToken = new Request("https://fixture.invalid/api/draft?secret=wrong-fixture-token&type=project&slug=fixture-project");
  assert.equal((await enableDraft(wrongToken)).status, 401);
  assert.equal(fixture.preview, false);
  await assert.rejects(() => enableDraft(request), /redirect:\/projects\/fixture-project$/);
  assert.equal(fixture.preview, true);
});

test("all public catalog paths ignore an old draft cookie unless the current user is the owner", async () => {
  const catalog = await import("../src/server/modules/catalog/catalog.controller.ts");
  const values = async () => [
    ...(await catalog.getProjects()), ...(await catalog.getFeaturedProjects()),
    await catalog.getProjectBySlug("fixture-project"),
    ...(await catalog.getArticles()), await catalog.getArticleBySlug("fixture-article"),
    ...(await catalog.getRecentArticles()), ...(await catalog.getRelatedProjects("fixture-project", "fixture")),
    ...(await catalog.getRelatedArticles("fixture-article", "fixture")),
  ];
  fixture.preview = true;
  fixture.user = { id: OWNER };
  assert.deepEqual(await values(), Array(8).fill("private-draft-fixture"));
  assert.deepEqual(await catalog.getPublishedProjects(), ["published-fixture"]);
  assert.deepEqual(await catalog.getPublishedArticles(), ["published-fixture"]);
  for (const identity of [null, { id: OTHER }]) {
    fixture.user = identity;
    assert.deepEqual(await values(), Array(8).fill("published-fixture"));
  }
  fixture.user = { id: OWNER };
  delete process.env.MAWMAW_ADMIN_USER_ID;
  assert.deepEqual(await values(), Array(8).fill("published-fixture"));
  process.env.MAWMAW_ADMIN_USER_ID = OWNER;
  fixture.authError = new Error("invalid session");
  assert.deepEqual(await values(), Array(8).fill("published-fixture"));
  fixture.preview = false;
  const readsBefore = fixture.calls.read;
  assert.deepEqual(await values(), Array(8).fill("published-fixture"));
  assert.equal(fixture.calls.read, readsBefore, "ordinary published browsing requires no owner lookup");
});

test("logout clears the existing draft cookie", async () => {
  const { logout } = await import("../src/server/modules/auth/auth.controller.ts");
  fixture.user = { id: OWNER };
  fixture.preview = true;
  await assert.rejects(() => logout(), /redirect:\/admin\/login$/);
  assert.equal(fixture.preview, false);
  assert.equal(fixture.previewDisabled, 1);
  assert.equal(fixture.user, null);
});
