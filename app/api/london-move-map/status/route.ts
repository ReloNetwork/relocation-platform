import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
export async function GET() {
  return NextResponse.json(
    { ready: false, reason: 'included-in-land-ready', mode: 'unavailable' },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
