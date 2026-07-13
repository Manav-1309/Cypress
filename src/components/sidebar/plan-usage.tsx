'use client';

import { MAX_FOLDERS_FREE_PLAN } from '@/lib/constants';
import { useAppState } from '@/lib/providers/state-provider';
import { Subscription } from '@/lib/supabase/supabase.types';
import React, { useEffect, useState } from 'react';
import { Progress } from '../ui/progress';
import CypressDiamondIcon from '../icons/cypressDiamongIcon';
import { Crown } from 'lucide-react';

interface PlanUsageProps {
  foldersLength: number;
  subscription: Subscription | null;
}

const PlanUsage: React.FC<PlanUsageProps> = ({
  foldersLength,
  subscription,
}) => {
  const { workspaceId, state } = useAppState();

  const [usagePercentage, setUsagePercentage] = useState(
    (foldersLength / MAX_FOLDERS_FREE_PLAN) * 100
  );

  const isPro = subscription?.status === 'active';

  useEffect(() => {
    const stateFoldersLength = state.workspaces.find(
      (workspace) => workspace.id === workspaceId
    )?.folders.length;

    if (stateFoldersLength === undefined) return;

    setUsagePercentage(
      (stateFoldersLength / MAX_FOLDERS_FREE_PLAN) * 100
    );
  }, [state, workspaceId]);

  return (
    <article className="mb-4">
      {isPro ? (
        <div
          className="
            rounded-lg
            border
            border-primary/20
            bg-primary/5
            p-3
          "
        >
          <div
            className="
              flex
              items-center
              justify-between
            "
          >
            <div
              className="
                flex
                items-center
                gap-2
              "
            >
              <div
                className="
                  flex
                  h-7
                  w-7
                  items-center
                  justify-center
                  rounded-md
                  bg-primary/10
                "
              >
                <Crown className="h-4 w-4 text-primary" />
              </div>

              <div className="flex flex-col">
                <span className="text-sm font-medium">
                  Pro Plan
                </span>

                <span className="text-xs text-muted-foreground">
                  Unlimited folders
                </span>
              </div>
            </div>

            <span
              className="
                rounded-full
                bg-primary/10
                px-2
                py-1
                text-xs
                font-medium
                text-primary
              "
            >
              Active
            </span>
          </div>
        </div>
      ) : (
        <>
          <div
            className="
              flex
              gap-2
              text-muted-foreground
              mb-2
              items-center
            "
          >
            <div className="h-4 w-4">
              <CypressDiamondIcon />
            </div>

            <div
              className="
                flex
                justify-between
                w-full
                items-center
              "
            >
              <div>Free Plan</div>

              <small>
                {usagePercentage.toFixed(0)}% / 100%
              </small>
            </div>
          </div>

          <Progress
            value={usagePercentage}
            className="h-1"
          />
        </>
      )}
    </article>
  );
};

export default PlanUsage;