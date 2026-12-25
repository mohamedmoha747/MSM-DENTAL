import { NextResponse } from 'next/server';
import { safeMessage } from '../../../../src/lib/db';
import { deleteReview, getReview } from '../../../../src/lib/reviews';

export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const review = await getReview(id);
    if (!review) return NextResponse.json({ message: 'Review not found.' }, { status: 404 });
    return NextResponse.json(review);
  } catch (error) {
    return NextResponse.json({ message: safeMessage(error) }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const result = await deleteReview(id);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    return NextResponse.json({ message: safeMessage(error) }, { status: 500 });
  }
}
