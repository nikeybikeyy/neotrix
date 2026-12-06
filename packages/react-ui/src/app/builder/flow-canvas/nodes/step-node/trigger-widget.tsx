import { t } from 'i18next';
import { Goal } from 'lucide-react';

import { cn } from '@/lib/utils';

const TriggerWidget = ({ isSelected }: { isSelected: boolean }) => {
  return (
    <div
      className={cn(
        'flex items-center absolute transition-all -translate-y-7 left-0 right-0 mx-auto w-max font-medium tracking-wide justify-center gap-1.5 rounded-full bg-slate-900 text-slate-400 text-[9px] uppercase py-0.5 px-2.5 border border-slate-800 z-0 group-hover:-translate-y-8 duration-300',
        {
          'bg-purple-500/10 border-purple-500/20 text-purple-300 shadow-[0_0_15px_-3px_rgba(168,85,247,0.3)]': isSelected,
        },
      )}
    >
      <Goal className="w-2.5 h-2.5" /> {t('Trigger')}
    </div>
  );
};

export { TriggerWidget };
