'use client';

import { useAppState } from '@/lib/providers/state-provider';
import { workspace } from '@/lib/supabase/supabase.types';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import SelectedWorkspace from './selected-workspace';
import CustomDialogTrigger from '../global/custom-dialog-trigger';
import WorkspaceCreator from '../global/workspace-creator';

interface WorkspaceDropdownProps {
  privateWorkspaces: workspace[] | [];
  sharedWorkspaces: workspace[] | [];
  collaboratingWorkspaces: workspace[] | [];
  defaultValue: workspace | undefined;
}

const WorkspaceDropdown: React.FC<WorkspaceDropdownProps> = ({
  privateWorkspaces,
  collaboratingWorkspaces,
  sharedWorkspaces,
  defaultValue,
}) => {
  const { dispatch, state } = useAppState();
  const router = useRouter();

  const [selectedOption, setSelectedOption] = useState<
    workspace | undefined
  >(defaultValue);

  const [isOpen, setIsOpen] = useState(false);

  const allWorkspaces = [
    ...privateWorkspaces,
    ...sharedWorkspaces,
    ...collaboratingWorkspaces,
  ];

  useEffect(() => {
    dispatch({
      type: 'SET_WORKSPACES',
      payload: {
        workspaces: allWorkspaces.map((item) => {
          const existingWorkspace = state.workspaces.find(
            (workspace) => workspace.id === item.id
          );

          return {
            ...item,
            folders: existingWorkspace?.folders || [],
          };
        }),
      },
    });
  }, [
    privateWorkspaces,
    sharedWorkspaces,
    collaboratingWorkspaces,
  ]);

  useEffect(() => {
    if (!defaultValue) return;

    setSelectedOption(defaultValue);
  }, [defaultValue?.id]);

  const handleSelect = (option: workspace) => {
    setIsOpen(false);

    if (option.id === defaultValue?.id) {
      return;
    }

    router.replace(`/dashboard/${option.id}`);
  };

  return (
    <div className="relative w-full text-left">
      <div
        onClick={() => setIsOpen((previous) => !previous)}
        className="w-full cursor-pointer"
      >
        {selectedOption ? (
          <SelectedWorkspace workspace={selectedOption} />
        ) : (
          <div className="p-2">Select a workspace</div>
        )}
      </div>

      {isOpen && (
        <div
          className="
            absolute
            top-full
            left-0
            mt-1
            w-full
            z-[999]
            rounded-md
            border
            border-muted
            bg-background
            shadow-xl
            overflow-hidden
          "
        >
          <div className="max-h-[220px] overflow-y-auto p-2">
            {!!privateWorkspaces.length && (
              <>
                <p className="px-2 py-1 text-sm text-muted-foreground">
                  Private
                </p>

                {privateWorkspaces.map((option) => (
                  <SelectedWorkspace
                    key={option.id}
                    workspace={option}
                    onClick={handleSelect}
                  />
                ))}
              </>
            )}

            {!!sharedWorkspaces.length && (
              <>
                <p className="px-2 py-1 text-sm text-muted-foreground">
                  Shared
                </p>

                {sharedWorkspaces.map((option) => (
                  <SelectedWorkspace
                    key={option.id}
                    workspace={option}
                    onClick={handleSelect}
                  />
                ))}
              </>
            )}

            {!!collaboratingWorkspaces.length && (
              <>
                <p className="px-2 py-1 text-sm text-muted-foreground">
                  Collaborating
                </p>

                {collaboratingWorkspaces.map((option) => (
                  <SelectedWorkspace
                    key={option.id}
                    workspace={option}
                    onClick={handleSelect}
                  />
                ))}
              </>
            )}
          </div>

          <div
            className="border-t border-muted p-2 bg-background"
            onClick={(event) => event.stopPropagation()}
          >
            <CustomDialogTrigger
              header="Create A Workspace"
              content={<WorkspaceCreator />}
              description="Workspaces give you the power to collaborate with others. You can change your workspace privacy settings after creating the workspace too."
            >
              <div
                className="
                  flex
                  w-full
                  cursor-pointer
                  items-center
                  justify-center
                  gap-2
                  rounded-md
                  p-2
                  transition-all
                  hover:bg-muted
                "
              >
                <span
                  className="
                    flex
                    h-5
                    w-5
                    items-center
                    justify-center
                    rounded-full
                    bg-slate-800
                    text-slate-400
                  "
                >
                  +
                </span>

                <span>Create workspace</span>
              </div>
            </CustomDialogTrigger>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkspaceDropdown;