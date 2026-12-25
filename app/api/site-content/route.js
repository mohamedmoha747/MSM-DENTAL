import { NextResponse } from 'next/server';
import { safeMessage } from '../../../src/lib/db';
import { createSiteItem, listSiteItems } from '../../../src/lib/siteContent';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const section = new URL(request.url).searchParams.get('section') || '';
    return NextResponse.json(await listSiteItems(section));
  } catch (error) {
    return NextResponse.json({ message: safeMessage(error) }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const result = await createSiteItem(await request.json());
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    return NextResponse.json({ message: safeMessage(error) }, { status: 500 });
  }
}
