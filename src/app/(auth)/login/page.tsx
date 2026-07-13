'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';

import Logo from '../../../../public/cypresslogo.svg';

import { Button } from '@/components/ui/button';
import Loader from '@/components/global/Loader';

import { createClient } from '@/lib/supabase/client';

const LoginPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true);
      setSubmitError('');

      const supabase = createClient();

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/api/auth/callback`,
        },
      });

      if (error) {
        console.error('Google login error:', error);
        setSubmitError(error.message);
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Unexpected login error:', error);

      setSubmitError(
        'Something went wrong while signing in. Please try again.'
      );

      setIsLoading(false);
    }
  };

  return (
    <div className="w-full sm:w-[400px] space-y-6 flex flex-col sm:justify-center">
      <Link
        href="/"
        className="w-full flex justify-start items-center"
      >
        <Image
          src={Logo}
          alt="Cypress Logo"
          width={50}
          height={50}
        />

        <span className="font-semibold dark:text-white text-4xl ml-2">
          cypress.
        </span>
      </Link>

      <p className="text-sm text-foreground/60">
        An all-In-One Collaboration and Productivity Platform
      </p>

      {submitError && (
        <p className="text-sm text-destructive">
          {submitError}
        </p>
      )}

      <Button
        type="button"
        variant="outline"
        className="w-full p-6 flex items-center justify-center gap-3"
        size="lg"
        disabled={isLoading}
        onClick={handleGoogleLogin}
      >
        {isLoading ? (
          <Loader />
        ) : (
          <>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                fill="#4285F4"
                d="M21.35 11.1H12v3.8h5.35c-.23 1.22-.93 2.25-1.98 2.94v2.44h3.2c1.87-1.72 2.95-4.25 2.95-7.22 0-.68-.06-1.34-.17-1.96Z"
              />
              <path
                fill="#34A853"
                d="M12 21.5c2.67 0 4.91-.88 6.55-2.39l-3.2-2.44c-.89.6-2.03.96-3.35.96-2.58 0-4.77-1.74-5.55-4.08H3.14v2.52A9.9 9.9 0 0 0 12 21.5Z"
              />
              <path
                fill="#FBBC05"
                d="M6.45 13.55A5.96 5.96 0 0 1 6.14 12c0-.54.11-1.06.31-1.55V7.93H3.14A9.91 9.91 0 0 0 2.1 12c0 1.47.35 2.86 1.04 4.07l3.31-2.52Z"
              />
              <path
                fill="#EA4335"
                d="M12 6.37c1.45 0 2.75.5 3.77 1.47l2.83-2.83C16.9 3.43 14.67 2.5 12 2.5a9.9 9.9 0 0 0-8.86 5.43l3.31 2.52C7.23 8.11 9.42 6.37 12 6.37Z"
              />
            </svg>

            Continue with Google
          </>
        )}
      </Button>

      <p className="text-sm text-center text-foreground/60">
        Sign in securely using your Google account
      </p>
    </div>
  );
};

export default LoginPage;