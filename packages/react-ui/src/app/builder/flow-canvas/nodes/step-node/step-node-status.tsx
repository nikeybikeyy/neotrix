import { useMemo } from 'react';

import { StepStatusIcon } from '@/features/flow-runs/components/step-status-icon';
import { flowRunUtils } from '@/features/flow-runs/lib/flow-run-utils';
import { cn } from '@/lib/utils';

import { useBuilderStateContext } from '../../../builder-hooks';
import { flowCanvasUtils } from '../../utils/flow-canvas-utils';

const ApStepNodeStatus = ({ stepName }: { stepName: string }) => {
  const [run, loopIndexes, flowVersion] = useBuilderStateContext((state) => [
    state.run,
    state.loopsIndexes,
    state.flowVersion,
  ]);
  const stepStatusInRun = useMemo(() => {
    return flowCanvasUtils.getStepStatus(
      stepName,
      run,
      loopIndexes,
      flowVersion,
    );
  }, [stepName, run, loopIndexes, flowVersion]);
  if (!stepStatusInRun) {
    return null;
  }
  const { variant, text } = flowRunUtils.getStatusIconForStep(stepStatusInRun);
  return (
    <div className="absolute left-0 right-0 mx-auto w-max -top-10 z-20">
      <div
        className={cn(
          'flex gap-1.5 animate-in fade-in slide-in-from-bottom-2 duration-300 items-center justify-center px-2.5 py-1 rounded-full shadow-lg border backdrop-blur-md',
          flowRunUtils.getStatusContainerClassName(variant),
          // Override potential flat colors with glass style if possible, or just keep it distinct
          'bg-slate-900/90 border-slate-700 text-xs font-medium'
        )}
      >
        <StepStatusIcon
          status={stepStatusInRun}
          size="3"
          hideTooltip={true}
        />
        <span className="text-[10px] uppercase tracking-wide font-bold">{text}</span>
      </div>
    </div>
  );
};
ApStepNodeStatus.displayName = 'ApStepNodeStatus';

export { ApStepNodeStatus };
