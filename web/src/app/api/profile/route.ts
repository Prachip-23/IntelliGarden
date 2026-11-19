import { NextRequest } from 'next/server';
import { ApiError, handler, json, readJson, str } from '@/lib/http';
import { checkPassword, hashPassword, publicUser, requireUser } from '@/lib/auth';
import { geocodeCity } from '@/lib/weather';

export const dynamic = 'force-dynamic';
export const GET = handler(async () => json({ user: publicUser(await requireUser()) }));

export const PUT = handler(async (req: NextRequest) => {
  const user = await requireUser();
  const b = await readJson(req);

  const name = str(b.name, 80);
  if (name) user.name = name;

  const city = str(b.city, 120);
  if (city && city.toLowerCase() !== String(user.location?.city || '').toLowerCase()) {
    const geo = await geocodeCity(city);
    if (!geo) throw new ApiError(400, "We couldn't find that city. Try the nearest larger city.");
    user.location = geo;
  }

  if (b.newPassword) {
    if (typeof b.newPassword !== 'string' || b.newPassword.length < 8) throw new ApiError(400, 'Use a new password with at least 8 characters.');
    if (typeof b.currentPassword !== 'string' || !(await checkPassword(b.currentPassword, user.passwordHash))) {
      throw new ApiError(400, 'Your current password is incorrect.');
    }
    user.passwordHash = await hashPassword(b.newPassword);
  }

  await user.save();
  return json({ user: publicUser(user) });
});
