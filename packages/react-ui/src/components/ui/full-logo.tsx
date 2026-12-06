import { t } from 'i18next';

import { flagsHooks } from '@/hooks/flags-hooks';

const FullLogo = () => {
  return (
     <div className="flex items-center gap-2 h-[60px] px-2">
       <div className="text-2xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-purple-500 via-pink-500 to-fuchsia-500 drop-shadow-sm">
         NeoTrix
       </div>
    </div>
  );
};
FullLogo.displayName = 'FullLogo';
export { FullLogo };
