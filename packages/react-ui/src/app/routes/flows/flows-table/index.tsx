import { useQuery } from '@tanstack/react-query';
import { t } from 'i18next';
import { CheckIcon, Link2, MoreVertical, Play, Search, Workflow, Clock, LayoutGrid, List as ListIcon, Trash2, Layers } from 'lucide-react';
import { useMemo, useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';

import { useEmbedding } from '@/components/embed-provider';
import { Button } from '@/components/ui/button';
import { appConnectionsQueries } from '@/features/connections/lib/app-connections-hooks';
import { flowsApi } from '@/features/flows/lib/flows-api';
import { CreateFlowDropdown } from '@/features/flows/lib/create-flow-dropdown';
import { useFlowsBulkActions } from '@/features/flows/lib/use-flows-bulk-actions';
import { flowHooks } from '@/features/flows/lib/flow-hooks';
import { useCopilotStore } from '@/components/ai-copilot/ai-copilot-store';
import {
  FolderFilterList,
  folderIdParamName,
} from '@/features/folders/component/folder-filter-list';
import { authenticationSession } from '@/lib/authentication-session';
import { useNewWindow } from '@/lib/navigation-utils';
import { cn, formatUtils } from '@/lib/utils';
import {
  FlowStatus,
  PopulatedFlow,
  UncategorizedFolderId,
  flowStructureUtil,
} from '@neotrix/shared';

import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from 'date-fns';

type FlowsTableProps = {
  refetch?: () => void;
};

const FlowCard = ({ flow, onClick, onAction }: { flow: PopulatedFlow, onClick: (newWindow: boolean) => void, onAction: (action: string) => void }) => {
    return (
        <div 
            onClick={(e) => { 
                if(!(e.target as HTMLElement).closest('button')) onClick(e.ctrlKey || e.metaKey); 
            }}
            className="group relative flex flex-col justify-between p-5 rounded-3xl border border-white/5 bg-slate-900/40 hover:bg-slate-800/60 backdrop-blur-xl transition-all duration-300 hover:shadow-[0_0_30px_-10px_rgba(168,85,247,0.15)] hover:-translate-y-1 cursor-pointer overflow-hidden"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            
            <div className="flex justify-between items-start mb-4 relative z-10">
                <div className={cn(
                    "flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br shadow-inner",
                    flow.status === FlowStatus.ENABLED ? "from-emerald-500/20 to-emerald-600/20 text-emerald-400 border border-emerald-500/30" : "from-slate-700/30 to-slate-800/30 text-slate-400 border border-white/5"
                )}>
                    <Workflow className="w-5 h-5" />
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-white hover:bg-white/10 rounded-full">
                            <MoreVertical className="w-4 h-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40 bg-slate-900 border-white/10 text-slate-200">
                        <DropdownMenuItem onClick={() => onAction('delete')} className="text-red-400 focus:text-red-400 focus:bg-red-500/10">
                            <Trash2 className="mr-2 h-4 w-4" />
                            {t('Delete')}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <div className="mb-6 relative z-10">
                <h3 className="font-semibold text-lg text-white mb-2 line-clamp-1 group-hover:text-purple-300 transition-colors">
                    {flow.version.displayName || 'Untitled Flow'}
                </h3>
                <div className="flex flex-col gap-2">
                    <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                       <Clock className="w-3 h-3" />
                       {t('Edited')} {formatDistanceToNow(new Date(flow.updated), { addSuffix: true })}
                    </p>
                    <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1.5 text-xs font-medium bg-slate-800/80 px-2 py-1 rounded-md text-slate-300 border border-white/5">
                            <Workflow className="w-3 h-3" />
                            {flow.version.trigger ? flowStructureUtil.getAllSteps(flow.version.trigger).length : 0} nodes
                        </span>
                        {flow.version.trigger && flowStructureUtil.getAllSteps(flow.version.trigger).slice(0, 3).map((step, idx) => (
                             <div key={idx} className="w-5 h-5 rounded-md bg-slate-800 flex items-center justify-center border border-white/5 opacity-80" 
                                  title={step.settings.pieceName || step.type}>
                                 <Layers className="w-3 h-3 text-slate-400" />
                             </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5 relative z-10">
                <div className="flex items-center gap-2">
                    <div className={cn("w-2 h-2 rounded-full", flow.status === FlowStatus.ENABLED ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-600")} />
                    <span className="text-xs font-medium text-slate-400">
                        {flow.status === FlowStatus.ENABLED ? t('Active') : t('Draft')}
                    </span>
                </div>
                <Button variant="ghost" size="sm" className="h-7 px-0 text-purple-400 hover:text-purple-300 hover:bg-transparent font-medium text-xs opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
                    {t('Open Builder')} <Play className="ml-1 w-3 h-3 fill-current" />
                </Button>
            </div>
        </div>
    )
}

export const FlowsTable = ({ refetch: parentRefetch }: FlowsTableProps) => {
  const { embedState } = useEmbedding();
  const openNewWindow = useNewWindow();
  const [searchParams, setSearchParams] = useSearchParams();
  const projectId = authenticationSession.getProjectId()!;
  const currentFolderId = searchParams.get(folderIdParamName) ?? UncategorizedFolderId;

  const navigate = useNavigate();
  const location = useLocation();
  const [refresh, setRefresh] = useState(0);
  const [selectedRows, setSelectedRows] = useState<Array<PopulatedFlow>>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  
  const hasTriggeredAutoCreate = useRef(false);
  const { mutate: createFlow, isPending: isCreatingAuto } = flowHooks.useCreateFlow();

  useEffect(() => {
    const state = location.state as { autoCreate?: boolean; prompt?: string };
    if (state?.autoCreate && !hasTriggeredAutoCreate.current) {
      hasTriggeredAutoCreate.current = true;
      
      // Prepare the AI Copilot for building
      const copilot = useCopilotStore.getState();
      copilot.setIsOpen(true);
      copilot.clearConversation();
      copilot.addMessage({ 
        role: 'user', 
        content: state.prompt || t('Build a new workflow') 
      });
      copilot.setIsBuilding(true, t('Starting autonomous build...'));
      
      createFlow({ displayName: state.prompt });
    }
  }, [location.state, createFlow]);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['flow-table', searchParams.toString(), projectId, refresh],
    staleTime: 0,
    queryFn: () => {
      const status = searchParams.getAll('status') as FlowStatus[];
      const cursor = searchParams.get('cursor');
      const limit = 50; // Load more for grid view
      const folderId = searchParams.get(folderIdParamName) ?? undefined;
      const connectionExternalId = searchParams.getAll('connectionExternalId') ?? undefined;

      return flowsApi.list({
        projectId,
        cursor: cursor ?? undefined,
        limit,
        name: searchQuery || undefined,
        status,
        folderId,
        connectionExternalIds: connectionExternalId,
      });
    },
  });

  const handleRefetch = () => {
    refetch();
    if (parentRefetch) {
      parentRefetch();
    }
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(e.target.value);
      setTimeout(() => setRefresh(r => r + 1), 500);
  }

  const flows = data?.data || [];
  const skeletonItems = Array.from({ length: 9 });

  return (
    <div className="flex flex-col md:flex-row h-full min-h-[calc(100vh-100px)] gap-8 bg-slate-950/0">
      {!embedState.hideFolders && (
        <div className="w-full md:w-64 flex-shrink-0 lg:block pr-6 md:border-r border-white/5">
             <div className="sticky top-0">
                <FolderFilterList key="folder-filter" refresh={refresh} />
             </div>
        </div>
      )}
      
      <div className="flex-1 flex flex-col min-w-0">
          {/* Dashboard Header */}
          <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 mb-8">
              <div>
                 <h1 className="text-3xl font-black tracking-tight text-white mb-1">
                    {t('My Workflows')}
                 </h1>
                 <p className="text-slate-400">{t('Manage and monitor your automation flows')}</p>
              </div>
              <div className="flex items-center gap-2 w-full xl:w-auto">
                  <div className="relative group w-full xl:w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-hover:text-purple-400 transition-colors" />
                      <Input 
                        placeholder={t('Search flows...')} 
                        className="pl-9 bg-slate-900/50 border-white/10 text-white placeholder:text-slate-600 focus:bg-slate-900 focus:border-purple-500/50 rounded-xl transition-all"
                        value={searchQuery}
                        onChange={handleSearch}
                      />
                   </div>
                   <CreateFlowDropdown
                     refetch={handleRefetch}
                     folderId={currentFolderId}
                     className=""
                   />
                   <div className="flex bg-slate-900/50 p-1 rounded-xl border border-white/5">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => setViewMode('grid')}
                        className={cn("h-8 w-8 p-0 rounded-lg", viewMode === 'grid' ? "bg-white/10 text-white" : "text-slate-500 hover:text-white")}
                      >
                          <LayoutGrid className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => setViewMode('list')}
                        className={cn("h-8 w-8 p-0 rounded-lg", viewMode === 'list' ? "bg-white/10 text-white" : "text-slate-500 hover:text-white")}
                      >
                          <ListIcon className="w-4 h-4" />
                      </Button>
                  </div>
              </div>
          </div>

          {/* Flows Grid */}
          {isLoading ? (
             <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                 {skeletonItems.map((_, i) => (
                     <div key={i} className="h-48 rounded-3xl bg-slate-900/40 border border-white/5 p-6 flex flex-col justify-between">
                         <div className="flex justify-between">
                             <Skeleton className="w-10 h-10 rounded-xl bg-slate-800" />
                             <Skeleton className="w-8 h-8 rounded-full bg-slate-800" />
                         </div>
                         <div className="space-y-2">
                             <Skeleton className="h-6 w-3/4 bg-slate-800" />
                             <Skeleton className="h-4 w-1/2 bg-slate-800" />
                         </div>
                     </div>
                 ))}
             </div>
          ) : flows.length > 0 ? (
             <div className={cn(
                 "grid gap-6 animate-in fade-in duration-500", 
                 viewMode === 'grid' ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"
             )}>
                 {flows.map(flow => (
                     <FlowCard 
                        key={flow.id} 
                        flow={flow} 
                        onClick={(newWindow) => {
                             if (newWindow) {
                                  openNewWindow(authenticationSession.appendProjectRoutePrefix(`/flows/${flow.id}`));
                                } else {
                                  navigate(authenticationSession.appendProjectRoutePrefix(`/flows/${flow.id}`));
                                }
                        }}
                        onAction={() => {}} 
                     />
                 ))}
             </div>
          ) : (
             <div className="flex flex-col items-center justify-center py-20 bg-slate-900/20 border border-dashed border-white/10 rounded-3xl">
                 <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mb-6">
                     <Workflow className="w-10 h-10 text-slate-600" />
                 </div>
                 <h2 className="text-xl font-bold text-white mb-2">{t('No workflows found')}</h2>
                 <p className="text-slate-500 max-w-md text-center mb-8">{t('Get started by creating your first automation workflow. Use AI or build from scratch.')}</p>
                 <CreateFlowDropdown
                   refetch={handleRefetch}
                   folderId={currentFolderId}
                 />
             </div>
          )}
      </div>
    </div>
  );
};
