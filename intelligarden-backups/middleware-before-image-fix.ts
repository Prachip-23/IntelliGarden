import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const PUBLIC = ['/login', '/register'];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get('ig_token')?.value;
  let role: string | null = null;

  if (token) {
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'dev-only-secret-change-me');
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

// API routes check the session themselves and return JSON errors.
export const config = { matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'] };
