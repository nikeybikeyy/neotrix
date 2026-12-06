import { useMutation } from '@tanstack/react-query';
import { t } from 'i18next';
import { ChevronDown, Plus, Upload, Workflow } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { PermissionNeededTooltip } from '@/components/custom/permission-needed-tooltip';
import { useEmbedding } from '@/components/embed-provider';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { foldersApi } from '@/features/folders/lib/folders-api';
import { useAuthorization } from '@/hooks/authorization-hooks';
import { authenticationSession } from '@/lib/authentication-session';
import { cn, NEW_FLOW_QUERY_PARAM } from '@/lib/utils';
import {
  Permission,
  PopulatedFlow,
  UncategorizedFolderId,
} from '@neotrix/shared';

import { ImportFlowDialog } from '../components/import-flow-dialog';
import { SelectFlowTemplateDialog } from '../components/select-flow-template-dialog';

import { flowsApi } from './flows-api';

type CreateFlowDropdownProps = {
  refetch: () => void | null;
  variant?: 'default' | 'small';
  className?: string;
  folderId: string;
};

import { Sparkles } from 'lucide-react';
import { useCopilotStore } from '@/components/ai-copilot/ai-copilot-store';

export const CreateFlowDropdown = ({
  refetch,
  variant = 'default',
  className,
  folderId,
}: CreateFlowDropdownProps) => {
  const { checkAccess } = useAuthorization();
  const doesUserHavePermissionToWriteFlow = checkAccess(Permission.WRITE_FLOW);

  return (
    <PermissionNeededTooltip hasPermission={doesUserHavePermissionToWriteFlow}>
      <Button
        disabled={!doesUserHavePermissionToWriteFlow}
        variant={variant === 'small' ? 'ghost' : 'default'}
        size={variant === 'small' ? 'icon' : 'md'}
        className={cn(
          variant === 'small' ? '!bg-transparent text-violet-400 hover:text-violet-300' : 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-lg shadow-violet-500/25 border-0',
          className
        )}
        onClick={(e) => {
          e.stopPropagation();
          useCopilotStore.getState().setIsOpen(true);
          setTimeout(() => {
            document.getElementById('copilot-chat-input')?.focus();
          }, 300);
        }}
      >
        {variant === 'small' ? (
          <Sparkles className="h-4 w-4" />
        ) : (
          <>
            <Sparkles className="h-4 w-4 mr-2" />
            <span>{t('New Flow')}</span>
          </>
        )}
      </Button>
    </PermissionNeededTooltip>
  );
};
