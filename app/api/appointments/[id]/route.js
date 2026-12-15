import { NextResponse } from 'next/server';
import { safeMessage } from '../../../../src/lib/db';
import { deleteAppointment } from '../../../../src/lib/appointments';

export const dynamic = 'force-dynamic';

export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const result = await deleteAppointment(id);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    return NextResponse.json({ message: safeMessage(error) }, { status: 500 });
  }
}
