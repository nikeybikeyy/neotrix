import { t } from 'i18next';

const FlowEndWidget = () => {
  return (
    <div
      className="text-center w-[52px] bg-transparent text-foreground/70 animate-fade -ml-[20px]"
      key={'flow-end-button'}
      id="flow-end-button"
    >
      <div className="w-full text-center text-[11px] font-semibold tracking-wider uppercase h-full bg-slate-800/60 backdrop-blur-sm text-slate-400 py-1.5 px-2 rounded-full border border-white/[0.06] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.3)]">
        {t('End')}
      </div>
    </div>
  );
};

FlowEndWidget.displayName = 'FlowEndWidget';
export default FlowEndWidget;
