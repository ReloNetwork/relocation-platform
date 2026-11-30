import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
export function GET() { return NextResponse.json({ ready: false, reason: 'included-in-land-ready', next: '/land-ready#home-life-map' }, { headers: { 'Cache-Control': 'no-store' } }); }
