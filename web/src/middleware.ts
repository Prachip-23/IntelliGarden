import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const PUBLIC = ['/login', '/register'];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Public assets should never require authentication.
  if (
    pathname.startsWith('/_next/') ||
    pathname === '/favicon.ico' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    /\.[^/]+$/.test(pathname)
  ) {
    return NextResponse.next();
  }

  const token = req.cookies.get('ig_token')?.value;
  let role: string | null = null;

  if (token) {
    try {
      const secret = new TextEncoder().encode(
        process.env.JWT_SECRET || 'dev-only-secret-change-me'
      );
      const { payload } = await jwtVerify(token, secret);
      role = String(payload.role || 'user');
    } catch {
      role = null;
    }
  }

  const isPublic = PUBLIC.some((p) => pathname === p);

  if (!role && !isPublic) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  if (role && isPublic) {
    const url = req.nextUrl.clone();
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith('/admin') && role !== 'admin') {
    const url = req.nextUrl.clone();
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

// Exclude Next.js assets, API routes, and files with extensions.
export const config = {
  matcher: ['/((?!api|_next/|favicon.ico|.*\\.[^/]+$).*)'],
};
