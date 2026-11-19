import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models';
import { ApiError, handler, json, readJson, str } from '@/lib/http';
import { hashPassword, publicUser, setSessionCookie, signToken } from '@/lib/auth';
import { geocodeCity } from '@/lib/weather';

export const dynamic = 'force-dynamic';
export const POST = handler(async (req: NextRequest) => {
  const b = await readJson(req);
  const name = str(b.name, 80);
  const email = str(b.email, 200).toLowerCase();
  const password = typeof b.password === 'string' ? b.password : '';
  const city = str(b.city, 120);

  if (!name) throw new ApiError(400, 'Enter your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(400, 'Enter a valid email address.');
  if (password.length < 8) throw new ApiError(400, 'Use a password with at least 8 characters.');
  if (!city) throw new ApiError(400, 'Enter your city so we can give weather-based advice.');

  await connectDB();
  if (await User.exists({ email })) throw new ApiError(409, 'An account with this email already exists. Log in instead.');

  const geo = await geocodeCity(city);
  if (!geo) throw new ApiError(400, "We couldn't find that city. Try the nearest larger city.");

  const user = await User.create({ name, email, passwordHash: await hashPassword(password), role: 'user', location: geo });
  setSessionCookie(await signToken(String(user._id), user.role));
  return json({ user: publicUser(user) }, 201);
});
