import React from 'react';
import { redirect } from 'next/navigation';

import db from '@/lib/supabase/db';
import { createClient } from '@/lib/supabase/server';
import DashboardSetup from '@/components/dashboard-setup/dashboard-setup';
import { getUserSubscriptionStatus } from '@/lib/supabase/queries';

const DashboardPage = async () => {
  const supabase = createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.error('Dashboard user error:', userError);

    redirect('/login');
  }

  const workspace = await db.query.workspaces.findFirst({
    where: (workspace, { eq }) =>
      eq(workspace.workspaceOwner, user.id),
  });

  const {
    data: subscription,
    error: subscriptionError,
  } = await getUserSubscriptionStatus(user.id);

  if (subscriptionError) {
    console.error(
      'Dashboard subscription error:',
      subscriptionError
    );
  }

  if (!workspace) {
    return (
      <div
        className="
          bg-background
          h-screen
          w-screen
          flex
          justify-center
          items-center
        "
      >
        <DashboardSetup
          user={user}
          subscription={subscription}
        />
      </div>
    );
  }

  redirect(`/dashboard/${workspace.id}`);
};

export default DashboardPage;