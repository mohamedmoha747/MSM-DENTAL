import { NextResponse } from 'next/server';
import { safeMessage } from '../../../src/lib/db';
import { createAward, listAwards } from '../../../src/lib/awards';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json(await listAwards());
  } catch (error) {
    return NextResponse.json({ message: safeMessage(error) }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const result = await createAward(await request.json());
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    return NextResponse.json({ message: safeMessage(error) }, { status: 500 });
  }
}
