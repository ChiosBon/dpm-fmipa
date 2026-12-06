import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function buatRedirectDenganCookie(
  tujuan: string,
  request: NextRequest,
  sumberRespons: NextResponse,
): NextResponse {
  const responsRedirect = NextResponse.redirect(new URL(tujuan, request.url));
  sumberRespons.cookies.getAll().forEach((cookie) => {
    responsRedirect.cookies.set(cookie);
  });
  return responsRedirect;
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const adalahHalamanLogin =
    pathname === "/admin/login" || pathname === "/admin/login/";

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const kunciPublik = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  // Jika konfigurasi belum lengkap, biarkan /admin/login tampil tanpa crash dan tolak rute admin lain.
  if (!url || !kunciPublik) {
    if (adalahHalamanLogin) {
      return NextResponse.next({ request });
    }
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  let respons = NextResponse.next({ request });

  try {
    const supabase = createServerClient(url, kunciPublik, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          respons = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            respons.cookies.set(name, value, options);
          });
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user && !adalahHalamanLogin) {
      return buatRedirectDenganCookie("/admin/login", request, respons);
    }

    if (user && adalahHalamanLogin) {
      return buatRedirectDenganCookie("/admin", request, respons);
    }

    return respons;
  } catch {
    if (adalahHalamanLogin) {
      return respons;
    }
    return buatRedirectDenganCookie("/admin/login", request, respons);
  }
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
