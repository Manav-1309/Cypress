'use client';

import { AuthUser } from '@supabase/supabase-js';
import { Subscription } from '../supabase/supabase.types';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { createClient } from '../supabase/client';
import { getUserSubscriptionStatus } from '../supabase/queries';
import { useToast } from '@/components/ui/use-toast';

type SupabaseUserContextType = {
  user: AuthUser | null;
  subscription: Subscription | null;
};

const SupabaseUserContext = createContext<SupabaseUserContextType>({
  user: null,
  subscription: null,
});

export const useSupabaseUser = () => {
  return useContext(SupabaseUserContext);
};

interface SupabaseUserProviderProps {
  children: React.ReactNode;
}

export const SupabaseUserProvider: React.FC<
  SupabaseUserProviderProps
> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [subscription, setSubscription] =
    useState<Subscription | null>(null);

  const { toast } = useToast();

  const supabase = useMemo(
    () => createClient(),
    []
  );

  useEffect(() => {
    let mounted = true;

    const loadSubscription = async (userId: string) => {
      const { data, error } =
        await getUserSubscriptionStatus(userId);

      if (!mounted) return;

      if (data) {
        setSubscription(data);
      } else {
        setSubscription(null);
      }

      if (error) {
        console.error(
          'Subscription fetch error:',
          error
        );

        toast({
          title: 'Unexpected Error',
          description:
            'Oops! An unexpected error happened. Try again later.',
        });
      }
    };

    const loadUser = async () => {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (!mounted) return;

      if (error) {
        console.error('User fetch error:', error);
        setUser(null);
        setSubscription(null);
        return;
      }

      setUser(user);

      if (user) {
        await loadSubscription(user.id);
      } else {
        setSubscription(null);
      }
    };

    loadUser();

    const {
      data: { subscription: authSubscription },
    } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!mounted) return;

        const authUser = session?.user ?? null;

        setUser(authUser);

        if (authUser) {
          await loadSubscription(authUser.id);
        } else {
          setSubscription(null);
        }
      }
    );

    return () => {
      mounted = false;
      authSubscription.unsubscribe();
    };
  }, [supabase, toast]);

  return (
    <SupabaseUserContext.Provider
      value={{ user, subscription }}
    >
      {children}
    </SupabaseUserContext.Provider>
  );
};