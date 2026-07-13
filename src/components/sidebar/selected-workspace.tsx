'use client';

import { workspace } from '@/lib/supabase/supabase.types';
import { createClient } from '@/lib/supabase/client';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';

interface SelectedWorkspaceProps {
  workspace: workspace;
  onClick?: (option: workspace) => void;
}

const SelectedWorkspace: React.FC<SelectedWorkspaceProps> = ({
  workspace,
  onClick,
}) => {
  const supabase = createClient();

  const [workspaceLogo, setWorkspaceLogo] = useState(
    '/cypresslogo.svg'
  );

  useEffect(() => {
    if (!workspace.logo) {
      setWorkspaceLogo('/cypresslogo.svg');
      return;
    }

    const { data } = supabase.storage
      .from('workspace-logos')
      .getPublicUrl(workspace.logo);

    if (data?.publicUrl) {
      setWorkspaceLogo(data.publicUrl);
    }
  }, [workspace.logo]);

  return (
    <div
      onClick={(event) => {
        if (onClick) {
          event.stopPropagation();
          onClick(workspace);
        }
      }}
      className="
        flex
        rounded-md
        hover:bg-muted
        transition-all
        flex-row
        p-2
        gap-4
        justify-start
        cursor-pointer
        items-center
        my-2
        w-full
      "
    >
      <Image
        src={workspaceLogo}
        alt="workspace logo"
        width={26}
        height={26}
        className="object-cover rounded-sm"
      />

      <div className="flex flex-col">
        <p
          className="
            text-lg
            w-[170px]
            overflow-hidden
            text-ellipsis
            whitespace-nowrap
          "
        >
          {workspace.title}
        </p>
      </div>
    </div>
  );
};

export default SelectedWorkspace;