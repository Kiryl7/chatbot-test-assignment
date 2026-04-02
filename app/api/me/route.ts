import { NextResponse } from 'next/server';
import { getRequestIdentity } from '@/lib/server/auth';

export async function GET() {
  const identity = await getRequestIdentity();
  return NextResponse.json(identity);
}
