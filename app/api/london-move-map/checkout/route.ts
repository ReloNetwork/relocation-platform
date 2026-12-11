import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST() {
  return NextResponse.json(
    {
      error: 'The London Home & Life Map is now included in Land Ready and is no longer sold separately.',
    },
    { status: 410 },
  );
}
