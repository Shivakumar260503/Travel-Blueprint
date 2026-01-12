import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const cookieStore = cookies();
  const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  const { id: guideId } = params;

  const { data: guide, error } = await supabase
    .from('guides')
    .select('pdf_url, is_free')
    .eq('id', guideId)
    .single();

  if (error || !guide) {
    return new NextResponse('Guide not found', { status: 404 });
  }

  // For now, we only allow downloading free guides.
  // In Phase 2, we would also check the 'purchases' table.
  if (!guide.is_free) {
    return new NextResponse('This guide is not free.', { status: 403 });
  }
  
  // The URL is not signed, but the endpoint is protected.
  // This is a trade-off for simplicity in this MVP.
  return NextResponse.redirect(guide.pdf_url!);
}