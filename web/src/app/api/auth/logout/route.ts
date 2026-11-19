import { handler, json } from '@/lib/http';
import { clearSessionCookie } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const POST = handler(async () => {
  clearSessionCookie();
  return json({ ok: true });
});
