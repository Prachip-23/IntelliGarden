import { NextRequest } from 'next/server';
import { Reminder, isId } from '@/lib/models';
import { ApiError, handler, json, readJson, str } from '@/lib/http';
import { requireUser } from '@/lib/auth';

async function owned(userId: any, id: string) {
  if (!isId(id)) throw new ApiError(400, 'Invalid id.');
  const r = await Reminder.findOne({ _id: id, user: userId });
  if (!r) throw new ApiError(404, 'We could not find that reminder.');
  return r;
}

export const dynamic = 'force-dynamic';

export const PATCH = handler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const user = await requireUser();
  const r = await owned(user._id, params.id);
  const b = await readJson(req);

  if (typeof b.title === 'string' && b.title.trim()) r.title = str(b.title, 120);
  if (typeof b.notes === 'string') r.notes = str(b.notes, 500);

  if (b.dueDate) {
    const d = new Date(b.dueDate);
    if (Number.isNaN(d.getTime())) throw new ApiError(400, 'The due date is not valid.');
    r.dueDate = d;
  }

  const previousStatus = r.status;
  if (['pending', 'done', 'skipped'].includes(b.status)) r.status = b.status;

  // Save the completed reminder before creating its next occurrence.
  await r.save();

  let next = null;

  // Create the next occurrence only when a pending reminder is completed or skipped.
  if (
    previousStatus === 'pending' &&
    r.status !== 'pending' &&
    r.repeatEveryDays > 0
  ) {
    // Keep the recurring schedule anchored to the original due date.
    const intervalMs = r.repeatEveryDays * 24 * 60 * 60 * 1000;
    let nextDueDate = new Date(r.dueDate.getTime() + intervalMs);
    const now = new Date();

    // If the reminder was handled late, skip past dates and schedule the next future occurrence.
    while (nextDueDate <= now) {
      nextDueDate = new Date(nextDueDate.getTime() + intervalMs);
    }

    next = await Reminder.create({
      user: r.user,
      garden: r.garden,
      type: r.type,
      title: r.title,
      notes: r.notes,
      repeatEveryDays: r.repeatEveryDays,
      dueDate: nextDueDate,
    });
  }

  return json({ item: r, next });
});

export const DELETE = handler(async (_req: Request, { params }: { params: { id: string } }) => {
  const user = await requireUser();
  const r = await owned(user._id, params.id);
  await r.deleteOne();
  return json({ ok: true });
});