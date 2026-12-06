import { cn } from '@/lib/utils';

const LargeWidgetWrapper = ({
  children,
  containerClassName,
}: {
  children: React.ReactNode;
  containerClassName?: string;
}) => {
  return (
    <div className="absolute top-[12px] z-40 w-full px-2 flex justify-center">
      <div
        className={cn(
          'py-2 px-4 border min-h-11.5 border-white/[0.08] bg-slate-950/80 backdrop-blur-xl text-slate-200 z-40 w-full animate animate-fade duration-300 rounded-2xl flex items-center justify-between shadow-[0_8px_32px_-8px_rgba(0,0,0,0.5)] ring-1 ring-white/[0.04]',
          containerClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
};
LargeWidgetWrapper.displayName = 'LargeWidgetWrapper';
export default LargeWidgetWrapper;
