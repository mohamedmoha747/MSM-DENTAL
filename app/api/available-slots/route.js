import { NextResponse } from 'next/server';
import { safeMessage } from '../../../src/lib/db';
import { getAvailableSlots } from '../../../src/lib/appointments';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const result = await getAvailableSlots({
      date: searchParams.get('date'),
      branch: searchParams.get('branch'),
      doctor: searchParams.get('doctor'),
    });
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    return NextResponse.json({ message: safeMessage(error) }, { status: 500 });
  }
}
