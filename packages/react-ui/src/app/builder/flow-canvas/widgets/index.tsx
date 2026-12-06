import { ViewportPortal } from '@xyflow/react';
import React from 'react';

import FlowEndWidget from '@/app/builder/flow-canvas/widgets/flow-end-widget';
import IncompleteSettingsButton from '@/app/builder/flow-canvas/widgets/incomplete-settings-widget';
import { TestFlowWidget } from '@/app/builder/flow-canvas/widgets/test-flow-widget';
import { Layout } from 'lucide-react';
import { FlowOperationType } from '@neotrix/shared';
import { Button } from '@/components/ui/button';
import { t } from 'i18next';

import { useBuilderStateContext } from '../../builder-hooks';
import { flowUtilConsts } from '../utils/consts';

const AboveFlowWidgets = React.memo(() => {
  const [flowVersion, selectStepByName, readonly, applyOperation] = useBuilderStateContext(
    (state) => [state.flowVersion, state.selectStepByName, state.readonly, state.applyOperation],
  );
  return (
    <ViewportPortal>
      <WidgetWrapper>
        <div
          style={{
            transform: `translate(0px,-${flowUtilConsts.NT_NODE_SIZE.STEP.height}px )`,
            position: 'absolute',
            pointerEvents: 'auto',
          }}
        >
          <div className="justify-center items-center flex w-[260px]">
            <TestFlowWidget></TestFlowWidget>
            {!readonly && (
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    applyOperation({
                      type: FlowOperationType.AUTO_LAYOUT,
                      request: {},
                    })
                  }
                  className="h-[28px] gap-2 ml-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                >
                  <Layout className="w-3.5 h-3.5" />
                  <span className="text-xs">{t('Auto Layout')}</span>
                </Button>
                <IncompleteSettingsButton
                  flowVersion={flowVersion}
                  selectStepByName={selectStepByName}
                ></IncompleteSettingsButton>
              </div>
            )}
          </div>
        </div>
      </WidgetWrapper>
    </ViewportPortal>
  );
});
AboveFlowWidgets.displayName = 'AboveFlowWidgets';
const BelowFlowWidget = React.memo(() => {
  return (
    <ViewportPortal>
      <WidgetWrapper>
        <div
          style={{
            pointerEvents: 'auto',
          }}
        >
          <div
            className="flex items-center justify-center gap-2"
            style={{ width: flowUtilConsts.NT_NODE_SIZE.STEP.width + 'px' }}
          >
            <FlowEndWidget></FlowEndWidget>
          </div>
        </div>
      </WidgetWrapper>
    </ViewportPortal>
  );
});

const WidgetWrapper = ({ children }: { children: React.ReactNode }) => {
  return (
    <div
      style={{ width: flowUtilConsts.NT_NODE_SIZE.STEP.width + 'px' }}
      className="flex items-center justify-center"
    >
      {children}
    </div>
  );
};

BelowFlowWidget.displayName = 'BelowFlowWidget';
export { AboveFlowWidgets, BelowFlowWidget };
