import { NextResponse } from 'next/server';
import { safeMessage } from '../../../../../src/lib/db';
import { updateAppointmentStatus } from '../../../../../src/lib/appointments';

export const dynamic = 'force-dynamic';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const { status } = await request.json();
    const result = await updateAppointmentStatus(id, status);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    return NextResponse.json({ message: safeMessage(error) }, { status: 500 });
  }
}
