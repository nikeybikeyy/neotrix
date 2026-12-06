import { t } from 'i18next';
import { X } from 'lucide-react';

import { Button } from '@/components/ui/button';

type SidebarHeaderProps = {
  children: React.ReactNode;
  onClose: () => void;
};
const SidebarHeader = ({ children, onClose }: SidebarHeaderProps) => {
  return (
    <div className="flex p-5 w-full gap-3 text-lg items-center border-b border-white/5 bg-transparent text-white font-medium tracking-tight">
      {children}
      <div className="grow"></div>
      <Button
        variant="ghost"
        size={'icon'}
        className="h-8 w-8 text-slate-400 hover:text-slate-600 hover:bg-slate-100/50 rounded-full"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label={t('Close')}
      >
        <X size={16} />
      </Button>
    </div>
  );
};

export { SidebarHeader };
