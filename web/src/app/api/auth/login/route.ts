import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models';
import { ApiError, handler, json, readJson, str } from '@/lib/http';
import { checkPassword, publicUser, setSessionCookie, signToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const POST = handler(async (req: NextRequest) => {
  const b = await readJson(req);
  const email = str(b.email, 200).toLowerCase();
  const password = typeof b.password === 'string' ? b.password : '';
  if (!email || !password) throw new ApiError(400, 'Enter your email and password.');
  await connectDB();
  const user = await User.findOne({ email });
  if (!user || !(await checkPassword(password, user.passwordHash))) {
    throw new ApiError(401, 'Email or password is incorrect.');
  }
  setSessionCookie(await signToken(String(user._id), user.role));
  return json({ user: publicUser(user) });
});
