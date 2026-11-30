import { NextResponse } from 'next/server';
import { getLandReadyConfig } from '@/lib/land-ready-server';
export const dynamic = 'force-dynamic';
export function GET() {
  return NextResponse.json({ workshopAt: getLandReadyConfig().workshopAt }, { headers: { 'Cache-Control': 'no-store' } });
}
