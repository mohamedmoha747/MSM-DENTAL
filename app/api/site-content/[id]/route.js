import { NextResponse } from 'next/server';
import { safeMessage } from '../../../../src/lib/db';
import { deleteSiteItem, updateSiteItem } from '../../../../src/lib/siteContent';

export const dynamic = 'force-dynamic';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const result = await updateSiteItem(id, await request.json());
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    return NextResponse.json({ message: safeMessage(error) }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const result = await deleteSiteItem(id);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    return NextResponse.json({ message: safeMessage(error) }, { status: 500 });
  }
}
