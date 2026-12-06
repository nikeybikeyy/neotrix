import { t } from 'i18next';
import { RouteOff } from 'lucide-react';

import { InvalidStepIcon } from '@/components/custom/alert-icon';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import { flowUtilConsts } from '../../utils/consts';

const StepInvalidOrSkippedIcon = ({
  isValid,
  isSkipped,
}: {
  isValid: boolean;
  isSkipped: boolean;
}) => {
  return (
    <div
      className="absolute flex items-center justify-center -left-[30px] bg-slate-900/80 backdrop-blur-sm border border-slate-700 rounded-full w-6 h-6 shadow-sm z-10 top-1/2 -translate-y-1/2"
      style={{ }}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <div>
            {!isValid && !isSkipped && (
              <InvalidStepIcon className="h-4 w-4"></InvalidStepIcon>
            )}
            {isSkipped && (
              <RouteOff className="w-3.5 h-3.5 animate-fade text-muted-foreground"></RouteOff>
            )}
          </div>
        </TooltipTrigger>
        {(!isValid || isSkipped) && (
          <TooltipContent>
            <div>
              {!isValid && !isSkipped && t('Incomplete step')}
              {isSkipped && t('Skipped')}
            </div>
          </TooltipContent>
        )}
      </Tooltip>
    </div>
  );
};

export { StepInvalidOrSkippedIcon };
