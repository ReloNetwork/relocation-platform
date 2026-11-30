import { NextRequest, NextResponse } from 'next/server';
export async function POST(_request: NextRequest) {
  return NextResponse.json({ error: 'The London Home & Life Map is now included in Land Ready.', next: '/land-ready#home-life-map' }, { status: 410 });
}
