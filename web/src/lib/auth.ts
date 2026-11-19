import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { connectDB } from './db';
import { User } from './models';
import { ApiError } from './http';

export const COOKIE = 'ig_token';
const MAX_AGE = 60 * 60 * 24 * 7;

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s && process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET is not set');
  return new TextEncoder().encode(s || 'dev-only-secret-change-me');
}

export const hashPassword = (p: string) => bcrypt.hash(p, 12);
export const checkPassword = (p: string, hash: string) => bcrypt.compare(p, hash);

export async function signToken(id: string, role: string) {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(id)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
}

export function setSessionCookie(token: string) {
  cookies().set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    path: '/',
    maxAge: MAX_AGE,
  });
}

export function clearSessionCookie() {
  cookies().delete(COOKIE);
}

export async function getSession(): Promise<{ id: string; role: string } | null> {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    return { id: payload.sub, role: String(payload.role || 'user') };
  } catch {
    return null;
  }
}

// Loads the signed-in user from the database; throws 401 if there is none.
export async function requireUser() {
  const session = await getSession();
  if (!session) throw new ApiError(401, 'Please log in to continue.');
  await connectDB();
  const user = await User.findById(session.id);
  if (!user) throw new ApiError(401, 'Your account no longer exists. Please register again.');
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== 'admin') throw new ApiError(403, 'This area is for administrators only.');
  return user;
}

export function publicUser(u: any) {
  return { id: String(u._id), name: u.name, email: u.email, role: u.role, location: u.location };
}
