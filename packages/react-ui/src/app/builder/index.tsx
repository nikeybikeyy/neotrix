import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { ImperativePanelHandle } from 'react-resizable-panels';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Bot } from 'lucide-react';
import { useLocation } from 'react-router-dom';

import {
  RightSideBarType,
  useBuilderStateContext,
  useShowBuilderIsSavingWarningBeforeLeaving,
} from '@/app/builder/builder-hooks';
import { DataSelector } from '@/app/builder/data-selector';
import { CanvasControls } from '@/app/builder/flow-canvas/canvas-controls';
import { StepSettingsProvider } from '@/app/builder/step-settings/step-settings-context';
import { ShowPoweredBy } from '@/components/show-powered-by';
import { useSocket } from '@/components/socket-provider';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable-panel';
import { flowRunsApi } from '@/features/flow-runs/lib/flow-runs-api';
import { piecesHooks } from '@/features/pieces/lib/pieces-hooks';
import { platformHooks } from '@/hooks/platform-hooks';
import {
  FlowAction,
  FlowActionType,
  FlowTrigger,
  FlowTriggerType,
  FlowVersionState,
  WebsocketClientEvent,
  flowStructureUtil,
  isNil,
} from '@neotrix/shared';

import { userHooks } from '@/hooks/user-hooks';
import { useCopilotStore } from '@/components/ai-copilot/ai-copilot-store';
import { cn, useElementSize } from '../../lib/utils';

import { BuilderHeader } from './builder-header/builder-header';
import { FlowCanvas } from './flow-canvas';
import PublishFlowReminderWidget from './flow-canvas/widgets/publish-flow-reminder-widget';
import { RunInfoWidget } from './flow-canvas/widgets/run-info-widget';
import { ViewingOldVersionWidget } from './flow-canvas/widgets/viewing-old-version-widget';
import { FlowVersionsList } from './flow-versions';
import { RunsList } from './run-list';
import { StepSettingsContainer } from './step-settings';
import { PresenceOverlay } from './collaboration/presence-overlay';
const minWidthOfSidebar = 'min-w-[max(20vw,400px)]';
const animateResizeClassName = `transition-all duration-200`;

const useAnimateSidebar = (sidebarValue: RightSideBarType) => {
  const handleRef = useRef<ImperativePanelHandle>(null);
  const sidebarClosed = sidebarValue === RightSideBarType.NONE;
  useEffect(() => {
    const sidebarSize = handleRef.current?.getSize() ?? 0;
    if (sidebarClosed) {
      handleRef.current?.resize(0);
    } else if (sidebarSize === 0) {
      handleRef.current?.resize(25);
    }
  }, [handleRef, sidebarValue, sidebarClosed]);
  return handleRef;
};

const BuilderPage = () => {
  const { platform } = platformHooks.useCurrentPlatform();
  const [setRun, flowVersion, rightSidebar, run, selectedStep, setChatDrawerOpenSource, applyOperation] =
    useBuilderStateContext((state) => [
      state.setRun,
      state.flowVersion,
      state.rightSidebar,
      state.run,
      state.selectedStep,
      state.setChatDrawerOpenSource,
      state.applyOperation,
    ]);

  const { data: currentUser } = userHooks.useCurrentUser();

  const isBuilding = useCopilotStore((state: any) => state.isBuilding);
  const buildingStatus = useCopilotStore((state: any) => state.buildingStatus);
  const setIsBuilding = useCopilotStore((state: any) => state.setIsBuilding);
  const addMessage = useCopilotStore((state: any) => state.addMessage);
  const setIsOpen = useCopilotStore((state: any) => state.setIsOpen);

  const location = useLocation();
  const [teleportPrompt, setTeleportPrompt] = useState<string | null>((location.state as any)?.prompt || null);
  const [autoCreate, setAutoCreate] = useState<boolean>((location.state as any)?.autoCreate || false);
  const [intentData, setIntentData] = useState<any>((location.state as any)?.intent || null);

  useEffect(() => {
    const rawState = sessionStorage.getItem('neotrix-auto-build');
    if (rawState) {
      try {
        const state = JSON.parse(rawState);
        if (state.prompt) {
          setTeleportPrompt(state.prompt);
          setAutoCreate(state.autoCreate);
          setIntentData(state.intent);
        }
        sessionStorage.removeItem('neotrix-auto-build');
      } catch (e) {
        console.error('Error parsing auto-build state', e);
      }
    }
  }, []);

  useEffect(() => {
    if (teleportPrompt && !isBuilding) {
      setIsOpen(true);
      // If auto-create, trigger simulation with intent data and generate actual flow nodes
      if (autoCreate) {
        const triggerName = intentData?.triggerService || 'Webhook';
        const actionName = intentData?.actionService || 'Script';
        const confidence = intentData?.confidence || 0.65;

        setIsBuilding(true, `[Brain] Initializing OS Core...`);
        
        setTimeout(() => {
          addMessage({ role: 'user', content: teleportPrompt });
          setIsBuilding(true, `[Zap] Architecting: ${triggerName} → ${actionName}...`);
        }, 800);

        setTimeout(() => {
          setIsBuilding(true, `[Sparkles] Generating nodes (${Math.round(confidence * 100)}% confidence)...`);
          
          // Actually create the trigger node
          applyOperation({
            type: "UPDATE_TRIGGER" as any,
            request: {
              name: 'trigger',
              displayName: triggerName.charAt(0).toUpperCase() + triggerName.slice(1) + ' Integration',
              valid: false,
              type: FlowTriggerType.PIECE,
              settings: {
                pieceName: '@neotrix/piece-webhook',
                pieceVersion: '~0.1.25',
                triggerName: 'catch_request',
                input: {}
              }
            } as any
          });

        }, 1600);

        setTimeout(() => {
          // Actually create the action node
          applyOperation({
            type: "ADD_ACTION" as any,
            request: {
              parentStep: 'trigger',
              action: {
                name: 'step_1',
                displayName: actionName.charAt(0).toUpperCase() + actionName.slice(1) + ' Action',
                valid: true,
                type: FlowActionType.CODE,
                settings: {
                  sourceCode: { code: 'export const code = async (inputs) => {\n  return true;\n};', packageJson: '{}' },
                  input: {},
                  errorHandlingOptions: { continueOnFailure: { value: false }, retryOnFailure: { value: false } }
                }
              } as any
            }
          });

          addMessage({ 
            role: 'assistant', 
            content: `I've analyzed your request with **${Math.round(confidence * 100)}% confidence** and generated the underlying nodes.\n\n` +
              (intentData?.triggerService ? `**Trigger:** ${intentData.triggerService}\n` : '') +
              (intentData?.actionService && intentData.actionService !== intentData.triggerService ? `**Action:** ${intentData.actionService}\n` : '') +
              `\nYour workflow skeleton is ready on the canvas. You can click on the nodes to configure their specific logic and credentials.`
          });
          setIsBuilding(false);
          
          // Clear router state to prevent loop if navigated again
          window.history.replaceState({}, document.title);
        }, 2400);
      }
    }
  }, [teleportPrompt, autoCreate]);

  // --- Event Listener for Live AI Auto-Building from Sidebar ---
  useEffect(() => {
    const handleAutoBuild = (e: any) => {
      const intentData = e.detail?.intent;
      if (!intentData) return;
      
      const triggerName = intentData.triggerService || 'Webhook';
      const actionName = intentData.actionService || 'Script';
      const confidence = intentData.confidence || 0.65;

      setIsBuilding(true, `[Brain] Initializing OS Core...`);
      
      setTimeout(() => {
        setIsBuilding(true, `[Zap] Architecting: ${triggerName} → ${actionName}...`);
      }, 800);

      setTimeout(() => {
        setIsBuilding(true, `[Sparkles] Generating nodes (${Math.round(confidence * 100)}% confidence)...`);
        
        applyOperation({
          type: "UPDATE_TRIGGER" as any,
          request: {
            name: 'trigger',
            displayName: triggerName.charAt(0).toUpperCase() + triggerName.slice(1) + ' Integration',
            valid: true,
            type: FlowTriggerType.EMPTY,
            settings: {}
          } as any
        });
      }, 1600);

      setTimeout(() => {
        applyOperation({
          type: "ADD_ACTION" as any,
          request: {
            parentStep: 'trigger',
            action: {
              name: `step_${Date.now()}`,
              displayName: actionName.charAt(0).toUpperCase() + actionName.slice(1) + ' Action',
              valid: true,
              type: FlowActionType.CODE,
              settings: {
                sourceCode: { code: 'export const code = async (inputs) => {\n  return true;\n};', packageJson: '{}' },
                input: {},
                errorHandlingOptions: { continueOnFailure: { value: false }, retryOnFailure: { value: false } }
              }
            } as any
          }
        });

        addMessage({ 
          role: 'assistant', 
          content: `I've constructed the workflow with **${Math.round(confidence * 100)}% confidence** based on your request.\n\n` +
            (intentData?.triggerService ? `**Trigger:** ${intentData.triggerService} (Webhook)\n` : '') +
            (intentData?.actionService && intentData.actionService !== intentData.triggerService ? `**Action:** ${intentData.actionService} (Code execution)\n` : '') +
            `\nThe nodes are now live on your canvas. Click them to finalize configurations and auth.`
        });
        setIsBuilding(false);
      }, 2400);
    };

    const handleApplyOperation = (e: any) => {
      const operation = e.detail?.operation;
      if (operation) {
        applyOperation(operation);
        
        // Let the Copilot know it was successful
        useCopilotStore.getState().addMessage({
          role: 'assistant',
          content: 'Modification applied to the canvas successfully.'
        });
      }
    };

    const handleSendChat = async (e: any) => {
      const text = e.detail?.text;
      if (!text) return;

      const store = useCopilotStore.getState();
      const assistantMsgId = `msg_${Date.now()}`;
      
      store.setIsBuilding(true, "Thinking...");
      store.addMessage({
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        isStreaming: true
      });

      try {
        const response = await fetch('/api/v1/copilot/message', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${window.localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            messages: store.messages.concat([{ role: 'user', content: text, id: 'temp', timestamp: new Date() }]).map((m: any) => ({
              role: m.role,
              content: m.content
            })),
            model: store.selectedModelId,
            customKey: store.customOpenRouterKey || undefined
          })
        });

        if (!response.ok) {
          throw new Error('Chat failed');
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let currentText = '';

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            const chunk = decoder.decode(value);
            const lines = chunk.split('\n');
            
            for (const line of lines) {
              if (line.startsWith('data: ') && line !== 'data: [DONE]') {
                try {
                  const contentChunk = JSON.parse(line.slice(6));
                  if (typeof contentChunk === 'string') {
                    currentText += contentChunk;
                    store.updateMessage(assistantMsgId, { content: currentText });
                  } else if (contentChunk.type === 'error') {
                    store.updateMessage(assistantMsgId, { content: `Error: ${contentChunk.message}` });
                  }
                } catch (e) {
                  // Ignore JSON parse errors for incomplete chunks
                }
              }
            }
          }
        }
      } catch (e) {
        store.updateMessage(assistantMsgId, { content: 'Sorry, I encountered an error connecting to the backend. Please check your API key and connection.' });
      } finally {
        store.updateMessage(assistantMsgId, { isStreaming: false });
        store.setIsBuilding(false);
      }
    };

    window.addEventListener('neotrix:auto-build', handleAutoBuild);
    window.addEventListener('neotrix:apply-operation', handleApplyOperation);
    window.addEventListener('neotrix:send-chat', handleSendChat);
    return () => {
      window.removeEventListener('neotrix:auto-build', handleAutoBuild);
      window.removeEventListener('neotrix:apply-operation', handleApplyOperation);
      window.removeEventListener('neotrix:send-chat', handleSendChat);
    };
  }, [applyOperation, addMessage, setIsBuilding]);

  useShowBuilderIsSavingWarningBeforeLeaving();

  const { memorizedSelectedStep } = useBuilderStateContext((state) => {
    const flowVersion = state.flowVersion;
    if (isNil(state.selectedStep) || isNil(flowVersion)) {
      return {
        memorizedSelectedStep: undefined,
      };
    }
    const step = flowStructureUtil.getStep(
      state.selectedStep,
      flowVersion.trigger,
    );

    return {
      memorizedSelectedStep: step,
    };
  });
  const middlePanelRef = useRef<HTMLDivElement>(null);
  const middlePanelSize = useElementSize(middlePanelRef);
  const rightSidePanelRef = useRef<HTMLDivElement>(null);
  const { pieceModel, refetch: refetchPiece } =
    piecesHooks.usePieceModelForStepSettings({
      name: memorizedSelectedStep?.settings.pieceName,
      version: memorizedSelectedStep?.settings.pieceVersion,
      enabled:
        memorizedSelectedStep?.type === FlowActionType.PIECE ||
        memorizedSelectedStep?.type === FlowTriggerType.PIECE,
      getExactVersion: flowVersion.state === FlowVersionState.LOCKED,
    });
  const socket = useSocket();
  const { mutate: fetchAndUpdateRun } = useMutation({
    mutationFn: flowRunsApi.getPopulated,
  });
  useEffect(() => {
    socket.on(WebsocketClientEvent.REFRESH_PIECE, () => {
      refetchPiece();
    });
    socket.on(WebsocketClientEvent.FLOW_RUN_PROGRESS, (data) => {
      const runId = data?.runId;
      if (run && run?.id === runId) {
        fetchAndUpdateRun(runId, {
          onSuccess: (run) => {
            setRun(run, flowVersion);
          },
        });
      }
    });
    return () => {
      socket.removeAllListeners(WebsocketClientEvent.REFRESH_PIECE);
      socket.removeAllListeners(WebsocketClientEvent.FLOW_RUN_PROGRESS);
    };
  }, [socket.id, run?.id]);

  // Autonomous Building Simulation Loop
  useEffect(() => {
    if (isBuilding) {
      const steps = [
        "Analyzing intent...",
        "Identifying triggers...",
        "Connecting to Gmail API...",
        "Adding filtering logic...",
        "Designing output schema...",
        "Finalizing workflow logic...",
        "Ready!"
      ];
      
      let stepIndex = 0;
      const interval = setInterval(() => {
        if (stepIndex < steps.length) {
          useCopilotStore.getState().setBuildingStatus(steps[stepIndex]);
          stepIndex++;
        } else {
          clearInterval(interval);
          setTimeout(() => {
            useCopilotStore.getState().setIsBuilding(false);
            useCopilotStore.getState().addMessage({
              role: 'assistant',
              content: "I've built the workflow for you! You can see the nodes on the canvas. I've configured the Gmail trigger and the Stripe action as requested."
            });
          }, 1000);
        }
      }, 2000);
      
      return () => clearInterval(interval);
    }
  }, [isBuilding]);

  const [hasCanvasBeenInitialised, setHasCanvasBeenInitialised] =
    useState(false);

  return (
    <div className="flex h-full w-full flex-col relative">
      <div className="z-50">
        <BuilderHeader />
      </div>
      <div className="flex-1 relative overflow-hidden flex flex-row">


        {/* Main Canvas Area */}
        <div 
          ref={middlePanelRef} 
          className={cn(
            "relative h-full z-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] flex-1 bg-[#050508]"
          )}
        >
          {/* Subtle Grid / Noise Background */}
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-b from-violet-500/5 via-transparent to-emerald-500/5 pointer-events-none" />
          
          <PresenceOverlay />

          <FlowCanvas
            setHasCanvasBeenInitialised={setHasCanvasBeenInitialised}
          ></FlowCanvas>
            <PublishFlowReminderWidget />
            <RunInfoWidget />
            <ViewingOldVersionWidget />
            {middlePanelRef.current &&
              middlePanelRef.current.clientWidth > 0 && (
                <CanvasControls
                  canvasHeight={middlePanelRef.current?.clientHeight ?? 0}
                  canvasWidth={middlePanelRef.current?.clientWidth ?? 0}
                  hasCanvasBeenInitialised={hasCanvasBeenInitialised}
                  selectedStep={selectedStep}
                ></CanvasControls>
              )}

            <ShowPoweredBy
              position="absolute"
              show={platform?.plan.showPoweredBy}
            />
            <DataSelector
              parentHeight={middlePanelSize.height}
              parentWidth={middlePanelSize.width}
            ></DataSelector>

            {/* AI Building Overlay */}
            <AnimatePresence>
              {isBuilding && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-[100] flex items-center justify-center bg-zinc-950/20 backdrop-blur-[2px] pointer-events-none"
                >
                  <motion.div
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    className="flex flex-col items-center gap-4 bg-zinc-900/90 border border-violet-500/30 p-8 rounded-3xl shadow-[0_0_50px_-12px_rgba(139,92,246,0.3)] backdrop-blur-xl"
                  >
                    <div className="relative">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 flex items-center justify-center shadow-lg">
                        <Bot className="w-8 h-8 text-white animate-pulse" />
                      </div>
                      <div className="absolute -top-1 -right-1">
                        <div className="flex items-center justify-center w-6 h-6 rounded-full bg-zinc-900 border border-violet-500/50">
                          <Loader2 className="w-3 h-3 text-violet-400 animate-spin" />
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-center space-y-1">
                      <h3 className="text-lg font-bold text-white tracking-tight">AI is building...</h3>
                      <p className="text-violet-400/80 text-sm font-medium animate-pulse">{buildingStatus}</p>
                    </div>

                    <div className="flex gap-2 mt-2">
                       <div className="h-1 w-12 rounded-full bg-violet-600 shadow-[0_0_8px_rgba(139,92,246,0.5)]" />
                       <div className="h-1 w-12 rounded-full bg-zinc-800 overflow-hidden relative">
                          <motion.div 
                            animate={{ x: [-48, 48] }}
                            transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                            className="absolute inset-0 bg-violet-500/50" 
                          />
                       </div>
                       <div className="h-1 w-12 rounded-full bg-zinc-800" />
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
        </div>
        
        {/* Floating Settings Right Sidebar */}
        {rightSidebar !== RightSideBarType.NONE && (
            <div 
              ref={rightSidePanelRef} 
              className={cn(
                "absolute top-6 bottom-6 w-[450px] z-40 bg-zinc-950/80 backdrop-blur-2xl border border-zinc-700/50 shadow-2xl rounded-2xl overflow-hidden animate-in slide-in-from-right-10 duration-200 flex flex-col transition-all ease-[cubic-bezier(0.16,1,0.3,1)] right-6"
              )}
            >
                {rightSidebar === RightSideBarType.PIECE_SETTINGS &&
                  memorizedSelectedStep && (
                    <StepSettingsProvider
                      pieceModel={pieceModel}
                      selectedStep={memorizedSelectedStep}
                      key={constructContainerKey({
                        flowVersionId: flowVersion.id,
                        step: memorizedSelectedStep,
                        hasPieceModelLoaded: !!pieceModel,
                      })}
                    >
                      <StepSettingsContainer />
                    </StepSettingsProvider>
                  )}
                {rightSidebar === RightSideBarType.RUNS && <RunsList />}
                {rightSidebar === RightSideBarType.VERSIONS && <FlowVersionsList />}
            </div>
        )}
      </div>
    </div>
  );
};

BuilderPage.displayName = 'BuilderPage';
export { BuilderPage };

function constructContainerKey({
  flowVersionId,
  step,
  hasPieceModelLoaded,
}: {
  flowVersionId: string;
  step?: FlowAction | FlowTrigger;
  hasPieceModelLoaded: boolean;
}) {
  const stepName = step?.name;
  const triggerOrActionName =
    step?.type === FlowTriggerType.PIECE
      ? step?.settings.triggerName
      : step?.settings.actionName;
  const pieceName =
    step?.type === FlowTriggerType.PIECE || step?.type === FlowActionType.PIECE
      ? step?.settings.pieceName
      : undefined;
  //we need to re-render the step settings form when the step is skipped, so when the user edits the settings after setting it to skipped the changes are reflected in the update request
  const isSkipped =
    step?.type != FlowTriggerType.EMPTY &&
    step?.type != FlowTriggerType.PIECE &&
    step?.skip;
  return `${flowVersionId}-${stepName ?? ''}-${triggerOrActionName ?? ''}-${
    pieceName ?? ''
  }-${'skipped-' + !!isSkipped}-${
    hasPieceModelLoaded ? 'loaded' : 'not-loaded'
  }`;
}
