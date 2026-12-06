import { useDraggable } from '@dnd-kit/core';
import { Handle, NodeProps, Position } from '@xyflow/react';
import React, { useMemo } from 'react';
import { Sparkles } from 'lucide-react';

import { useCopilotStore } from '@/components/ai-copilot/ai-copilot-store';

import { useBuilderStateContext } from '@/app/builder/builder-hooks';
import { PieceSelector } from '@/app/builder/pieces-selector';
import { LoopIterationInput } from '@/app/builder/run-details/loop-iteration-input';
import { stepsHooks } from '@/features/pieces/lib/steps-hooks';
import { cn } from '@/lib/utils';
import {
  FlowOperationType,
  Step,
  FlowTriggerType,
  flowStructureUtil,
} from '@neotrix/shared';

import {
  flowUtilConsts,
  STEP_CONTEXT_MENU_ATTRIBUTE,
} from '../../utils/consts';
import { flowCanvasUtils } from '../../utils/flow-canvas-utils';
import { ApStepNode } from '../../utils/types';

import { StepInvalidOrSkippedIcon } from './step-invalid-or-skipped-icon';
import { StepNodeChevron } from './step-node-chevron';
import { StepNodeDisplayName } from './step-node-display-name';
import { StepNodeLogo } from './step-node-logo';
import { StepNodeName } from './step-node-name';
import { ApStepNodeStatus } from './step-node-status';
import { TriggerWidget } from './trigger-widget';

const ApStepCanvasNode = React.memo(
  ({ data: { step } }: NodeProps & Omit<ApStepNode, 'position'>) => {
    const [
      selectStepByName,
      isSelected,
      isDragging,
      readonly,
      flowVersion,
      setSelectedBranchIndex,
      isPieceSelectorOpened,
      setOpenedPieceSelectorStepNameOrAddButtonId,
      isStepValid,
      flowErrors,
    ] = useBuilderStateContext((state) => [
      state.selectStepByName,
      state.selectedStep === step.name,
      state.activeDraggingStep === step.name,
      state.readonly,
      state.flowVersion,
      state.setSelectedBranchIndex,
      state.openedPieceSelectorStepNameOrAddButtonId === step.name,
      state.setOpenedPieceSelectorStepNameOrAddButtonId,
      flowStructureUtil.getStep(step.name, state.flowVersion.trigger)?.valid,
      state.flowErrors,
    ]);
    const { stepMetadata } = stepsHooks.useStepMetadata({
      step,
    });
    const stepIndex = useMemo(() => {
      const steps = flowStructureUtil.getAllSteps(flowVersion.trigger);
      return steps.findIndex((s) => s.name === step.name) + 1;
    }, [step, flowVersion]);
    const isTrigger = flowStructureUtil.isTrigger(step.type);
    const isSkipped = flowCanvasUtils.isSkipped(step.name, flowVersion.trigger);

    const { attributes, listeners, setNodeRef } = useDraggable({
      id: step.name,
      disabled: isTrigger || readonly,
      data: {
        type: flowUtilConsts.DRAGGED_STEP_TAG,
      },
    });

    const handleStepClick = (
      e: React.MouseEvent<HTMLDivElement, MouseEvent>,
    ) => {
      selectStepByName(step.name);
      setSelectedBranchIndex(null);
      if (step.type === FlowTriggerType.EMPTY) {
        setOpenedPieceSelectorStepNameOrAddButtonId(step.name);
      }
      e.preventDefault();
      e.stopPropagation();
    };
    const stepNodeDivAttributes = isPieceSelectorOpened ? {} : attributes;
    const stepNodeDivListeners = isPieceSelectorOpened ? {} : listeners;
    return (
      <div
        {...{ [`data-${STEP_CONTEXT_MENU_ATTRIBUTE}`]: step.name }}
        style={{
          height: `${flowUtilConsts.NT_NODE_SIZE.STEP.height}px`,
          width: `${flowUtilConsts.NT_NODE_SIZE.STEP.width}px`,
          maxWidth: `${flowUtilConsts.NT_NODE_SIZE.STEP.width}px`,
        }}
        className={cn(
          'transition-all duration-300 border-box rounded-3xl border relative overflow-visible group z-10',
          {
            'border-purple-500/50 shadow-[0_0_40px_-5px_rgba(168,85,247,0.25)] bg-slate-900/90': isSelected,
            'bg-slate-950/40 hover:bg-slate-900/60 hover:shadow-[0_0_20px_-5px_rgba(255,255,255,0.05)] hover:-translate-y-1 hover:border-white/20 backdrop-blur-md': !isDragging && !isSelected,
            'border-white/5': !isSelected && !isDragging,
            'border-dashed border-slate-600/30 opacity-70 cursor-grabbing shadow-none bg-slate-900/20': isDragging,
            'bg-slate-900/20': isSkipped && !isSelected,
            'rounded-t-none': isTrigger, 
          },
        )}
        onClick={(e) => handleStepClick(e)}
        key={step.name}
        ref={isPieceSelectorOpened ? null : setNodeRef}
        {...stepNodeDivAttributes}
        {...stepNodeDivListeners}
      >
        {/* Connection Ports - Floating & Invisible until hover */}
        {!isDragging && (
           <>
              <Handle
                type="target"
                style={{ ...flowUtilConsts.HANDLE_STYLING, left: -8, width: 8, height: 8, background: 'hsl(var(--foreground))', borderRadius: '100%', border: '2px solid hsl(var(--card))' }}
                position={Position.Left}
                className="opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              />
              <Handle
                type="source"
                style={{ ...flowUtilConsts.HANDLE_STYLING, right: -8, width: 8, height: 8, background: 'hsl(var(--foreground))', borderRadius: '100%', border: '2px solid hsl(var(--card))' }}
                position={Position.Right}
                className="opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              />
           </>
        )}

        {isTrigger && <TriggerWidget isSelected={isSelected} />}
        
        <div className="absolute -left-3 top-1/2 -translate-y-1/2 z-20">
             <StepInvalidOrSkippedIcon isValid={isStepValid !== false} isSkipped={isSkipped} />
        </div>
        
        {isStepValid === false && (
             <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-background shadow-sm z-10 animate-pulse" />
        )}
        
        {/* Contextual Ask AI Button (Appears on Hover) */}
        {!isDragging && (
           <button
             onClick={(e) => {
               e.stopPropagation();
               const setIsOpen = useCopilotStore.getState().setIsOpen;
               const addMessage = useCopilotStore.getState().addMessage;
               setIsOpen(true);
               // Prefill the chat input with the node context. We simulate a user typing but wait for them to hit send.
               // Since there is no input state exposed globally, we'll just push a system message indicating context.
               addMessage({ 
                 role: 'assistant', 
                 content: `I'm zeroed in on the \`${step.displayName}\` block. Do you want me to configure it or change its logic?` 
               });
             }}
             className={cn(
               "absolute -top-3 -right-3 z-30 opacity-0 group-hover:opacity-100 transition-all duration-200",
               "w-7 h-7 bg-violet-600 hover:bg-violet-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-violet-900/40 hover:scale-110 active:scale-95"
             )}
           >
             <Sparkles className="w-3.5 h-3.5" />
           </button>
        )}
        
        <div className="h-full w-full overflow-hidden rounded-2xl flex flex-row items-center px-4 gap-3 bg-card/50 backdrop-blur-sm">
          {!isDragging && (
            <PieceSelector
              operation={{
                type: getPieceSelectorOperationType(step),
                stepName: step.name,
              }}
              id={step.name}
              openSelectorOnClick={false}
              stepToReplacePieceDisplayName={stepMetadata?.displayName}
            >
              <div
                className="flex flex-row items-center h-full w-full gap-3"
                onClick={(e) => {
                  if (!isPieceSelectorOpened) {
                    handleStepClick(e);
                  }
                }}
              >
                  {/* Logo Container */}
                  <div className={cn(
                      "w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110",
                      isSkipped ? "grayscale opacity-50 bg-muted" : "bg-gradient-to-br from-muted/50 to-muted border border-border/50 shadow-sm"
                  )}>
                     <StepNodeLogo
                        isSkipped={isSkipped}
                        logoUrl={stepMetadata?.logoUrl ?? ''}
                        displayName={stepMetadata?.displayName ?? ''}
                      />
                  </div>

                  {/* Text Content */}
                  <div className="flex flex-col min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                          <span className={cn(
                              "text-sm font-semibold truncate leading-tight text-card-foreground font-inter",
                              isSkipped && "text-muted-foreground line-through decoration-muted-foreground"
                          )}>
                             {step.displayName}
                          </span>
                      </div>
                      <span className="text-[10px] text-muted-foreground font-medium truncate leading-tight mt-0.5">
                          {stepMetadata?.displayName || "Select Action..."}
                      </span>
                  </div>

                  {/* Action/Chevron */}
                  {!readonly && (
                      <div className="text-muted-foreground/30 group-hover:text-muted-foreground transition-colors">
                        <StepNodeChevron />
                      </div>
                  )}
              </div>
            </PieceSelector>
          )}
        </div>
        
        {/* Loop Iteration Badge Overhang */}
        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 z-20">
            <LoopIterationInput stepName={step.name} />
        </div>
      </div>
    );
  },
);

ApStepCanvasNode.displayName = 'ApStepCanvasNode';
export { ApStepCanvasNode };

function getPieceSelectorOperationType(step: Step) {
  if (flowStructureUtil.isTrigger(step.type)) {
    return FlowOperationType.UPDATE_TRIGGER;
  }
  return FlowOperationType.UPDATE_ACTION;
}
