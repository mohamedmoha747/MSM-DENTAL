import { NextResponse } from 'next/server';
import { safeMessage } from '../../../src/lib/db';
import { createAppointment, listAppointments } from '../../../src/lib/appointments';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const query = Object.fromEntries(new URL(request.url).searchParams);
    return NextResponse.json(await listAppointments(query));
  } catch (error) {
    return NextResponse.json({ message: safeMessage(error) }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const result = await createAppointment(await request.json());
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    return NextResponse.json({ message: safeMessage(error) }, { status: 500 });
  }
}
