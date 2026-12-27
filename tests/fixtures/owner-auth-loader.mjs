// Test-only module seams isolate the provider and privileged repositories.
export function resolve(specifier, context, nextResolve) {
  if (specifier === "@/server/integrations/supabase/server" || specifier === "@supabase/ssr" ||
      specifier === "next/navigation" || specifier === "next/cache" || specifier === "next/headers" ||
      specifier === "./dashboard.service" || specifier === "./settings.service" || specifier === "./catalog.service") {
    return { shortCircuit: true, url: new URL("./owner-auth.ts", import.meta.url).href };
  }
  if (specifier === "next/server") return nextResolve("next/server.js", context);
  const local = {
    "@/server/modules/auth": "../../src/server/modules/auth/index.ts",
    "@/server/modules/draft": "../../src/server/modules/draft/index.ts",
    "@/config/env": "../../src/config/env.ts",
    "@/shared/content": "../../src/shared/content/index.ts",
  }[specifier];
  if (local) return { shortCircuit: true, url: new URL(local, import.meta.url).href };
  if (specifier.startsWith("./") && !/\.(?:ts|tsx|js|mjs)$/.test(specifier) &&
      (context.parentURL?.includes("/src/server/modules/") || context.parentURL?.includes("/src/shared/content/"))) {
    return nextResolve(`${specifier}.ts`, context);
  }
  return nextResolve(specifier, context);
}
