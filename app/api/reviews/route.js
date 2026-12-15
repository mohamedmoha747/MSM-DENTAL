import { NextResponse } from 'next/server';
import { safeDetail, safeMessage } from '../../../src/lib/db';
import { createReview, listReviews } from '../../../src/lib/reviews';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json(await listReviews());
  } catch (error) {
    return NextResponse.json(
      { message: safeMessage(error), detail: safeDetail(error) },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const result = await createReview(await request.json());
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    return NextResponse.json({ message: safeMessage(error) }, { status: 500 });
  }
}
