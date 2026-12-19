import { NextResponse } from 'next/server';

// Never prerender: configuration is read per request.
export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json({
    ok: true,
    service: 'ovh-work',
    aiConfigured: Boolean(process.env.AI_API_KEY),
    supabaseConfigured: Boolean(
      process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
    ),
  });
}
