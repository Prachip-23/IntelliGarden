import { NextResponse } from 'next/server';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

// Wraps a route handler so thrown errors become clean JSON responses.
export function handler<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (e: any) {
      if (e instanceof ApiError) return json({ error: e.message }, e.status);
      if (e?.code === 11000) return json({ error: 'That value is already in use.' }, 409);
      if (e?.name === 'ValidationError') return json({ error: 'Some fields are missing or invalid.' }, 400);
      if (e?.name === 'CastError') return json({ error: 'Invalid id.' }, 400);
      if (e?.name === 'MongooseServerSelectionError' || e?.name === 'MongoServerSelectionError') {
        console.error(e);
        return json({ error: 'The database is not reachable. Check that MongoDB is running.' }, 503);
      }
      console.error(e);
      return json({ error: 'Something went wrong on our side. Try again in a moment.' }, 500);
    }
  };
}

export async function readJson<T = Record<string, any>>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new ApiError(400, 'The request body must be valid JSON.');
  }
}

export const str = (v: unknown, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
