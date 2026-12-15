import { NextResponse } from 'next/server';
import { safeMessage } from '../../../../../src/lib/db';
import { getDashboardStats } from '../../../../../src/lib/appointments';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json(await getDashboardStats());
  } catch (error) {
    return NextResponse.json({ message: safeMessage(error) }, { status: 500 });
  }
}
