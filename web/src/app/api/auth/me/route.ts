import { handler, json } from '@/lib/http';
import { publicUser, requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const GET = handler(async () => json({ user: publicUser(await requireUser()) }));
