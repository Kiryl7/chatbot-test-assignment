import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { nanoid } from 'nanoid';
import { ANON_COOKIE } from '@/lib/server/auth';

export async function GET() {
  const cookieStore = cookies();
  let anonId = cookieStore.get(ANON_COOKIE)?.value;
  if (!anonId) {
    anonId = nanoid();
    cookieStore.set(ANON_COOKIE, anonId, { httpOnly: true, sameSite: 'lax', path: '/' });
  }

  return NextResponse.json({ anonId });
}
