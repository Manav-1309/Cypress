import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get('code');

  if (code) {
    const supabase = createClient();

    const { error } =
      await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      if (!error) {
        return NextResponse.redirect(
          `${origin}/`
        );
      }
    }

    console.error('OAuth callback error:', error);
  }

  return NextResponse.redirect(
    `${origin}/login?error=oauth_callback_error`
  );
}