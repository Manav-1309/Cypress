'use client';

import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';
import React, { useState } from 'react';

import Logo from '../../../../public/cypresslogo.svg';
import { createClient } from '@/lib/supabase/client';

const Signup = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const handleGoogleSignup = async () => {
    try {
      setIsLoading(true);
      setAuthError('');

      const supabase = createClient();

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        console.error('Google signup error:', error);
        setAuthError(error.message);
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Unexpected signup error:', error);

      setAuthError(
        'Unable to continue with Google. Please try again.'
      );

      setIsLoading(false);
    }
  };

  return (
    <div
      className="
        w-full
        sm:w-[400px]
        flex
        flex-col
        space-y-6
        sm:justify-center
      "
    >
      <Link
        href="/"
        className="
          w-full
          flex
          justify-start
          items-center
          gap-2
        "
      >
        <Image
          src={Logo}
          alt="Cypress Logo"
          width={50}
          height={50}
        />

        <span
          className="
            font-semibold
            dark:text-white
            text-4xl
          "
        >
          cypress.
        </span>
      </Link>

      <p className="text-foreground/60">
        An all-In-One Collaboration and Productivity Platform
      </p>

      <div className="space-y-3">
        <h1 className="text-2xl font-semibold">
          Create your account
        </h1>

        <p className="text-sm text-muted-foreground">
          Get started securely using your Google account.
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        className="
          w-full
          h-12
          flex
          items-center
          justify-center
          gap-3
        "
        onClick={handleGoogleSignup}
        disabled={isLoading}
      >
        {isLoading ? (
          <span>Connecting...</span>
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
                d="M21.35 12.23c0-.71-.06-1.4-.18-2.07H12v3.91h5.24a4.48 4.48 0 0 1-1.94 2.94v2.54h3.14c1.84-1.69 2.91-4.18 2.91-7.32Z"
              />

              <path
                fill="#34A853"
                d="M12 21.75c2.63 0 4.84-.87 6.45-2.36l-3.14-2.54c-.87.58-1.98.93-3.31.93-2.54 0-4.69-1.72-5.46-4.03H3.3v2.62A9.75 9.75 0 0 0 12 21.75Z"
              />

              <path
                fill="#FBBC05"
                d="M6.54 13.75A5.86 5.86 0 0 1 6.23 12c0-.61.11-1.2.31-1.75V7.63H3.3A9.75 9.75 0 0 0 2.25 12c0 1.57.38 3.06 1.05 4.37l3.24-2.62Z"
              />

              <path
                fill="#EA4335"
                d="M12 6.22c1.43 0 2.71.49 3.72 1.45l2.79-2.79A9.35 9.35 0 0 0 12 2.25 9.75 9.75 0 0 0 3.3 7.63l3.24 2.62C7.31 7.94 9.46 6.22 12 6.22Z"
              />
            </svg>

            <span>Continue with Google</span>
          </>
        )}
      </Button>

      {authError && (
        <p
          className="
            text-sm
            text-red-500
            text-center
          "
        >
          {authError}
        </p>
      )}

      <p
        className="
          text-sm
          text-muted-foreground
          text-center
        "
      >
        By continuing, you agree to use Cypress with your Google
        account.
      </p>

      <p className="text-sm text-center">
        Already have an account?{' '}
        <Link
          href="/login"
          className="
            text-primary
            hover:underline
          "
        >
          Login
        </Link>
      </p>
    </div>
  );
};

export default Signup;