import { getPublicSupabaseEnv } from "../../../config/public-env.ts";
import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getConfiguredOwnerId } from "../../../config/env.ts";
import { isMawmawOwner } from "../../modules/auth/owner-policy.ts";

type CookiesToSet = Parameters<SetAllCookies>[0];
type ResponseHeaders = Parameters<SetAllCookies>[1];

function applySupabaseResponseState(
  response: NextResponse,
  cookiesToSet: CookiesToSet,
  headers: ResponseHeaders
) {
  cookiesToSet.forEach(({ name, value, options }) =>
    response.cookies.set(name, value, options)
  );
  Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));

  return response;
}

export function createSupabaseResponse(
  request: NextRequest,
  cookiesToSet: CookiesToSet,
  headers: ResponseHeaders
) {
  cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));

  const response = NextResponse.next({ request });

  return applySupabaseResponseState(response, cookiesToSet, headers);
}

export function createAuthRedirectResponse(
  request: NextRequest,
  isAdmin: boolean,
  cookiesToSet: CookiesToSet,
  headers: ResponseHeaders
) {
  const url = request.nextUrl.clone();

  if (
    !isAdmin &&
    (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) &&
    url.pathname !== "/admin/login"
  ) {
    url.pathname = "/admin/login";
  } else if (isAdmin && url.pathname === "/admin/login") {
    url.pathname = "/admin";
  } else {
    return null;
  }

  return applySupabaseResponseState(
    NextResponse.redirect(url),
    cookiesToSet,
    headers
  );
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });
  let latestCookiesToSet: CookiesToSet = [];
  let latestResponseHeaders: ResponseHeaders = {};

  const config = getPublicSupabaseEnv();
  const supabase = createServerClient(
    config.url,
    config.key,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          latestCookiesToSet = cookiesToSet;
          latestResponseHeaders = headers;
          supabaseResponse = createSupabaseResponse(request, cookiesToSet, headers);
        },
      },
    }
  );

  const ownerId = getConfiguredOwnerId();
  let isAdmin = false;
  if (ownerId) {
    const { data: { user }, error } = await supabase.auth.getUser();
    isAdmin = !error && isMawmawOwner(user, ownerId);
  }

  const authRedirectResponse = createAuthRedirectResponse(
    request,
    isAdmin,
    latestCookiesToSet,
    latestResponseHeaders
  );
  if (authRedirectResponse) return authRedirectResponse;

  return supabaseResponse;
}
