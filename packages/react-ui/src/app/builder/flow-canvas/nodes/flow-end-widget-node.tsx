import { Handle, Position } from '@xyflow/react';

import { flowUtilConsts } from '../utils/consts';
import { ApGraphEndNode } from '../utils/types';
import FlowEndWidget from '../widgets/flow-end-widget';

const ApGraphEndWidgetNode = ({ data }: Omit<ApGraphEndNode, 'position'>) => {
  return (
    <>
      <div className="h-px w-px relative ">
        {data.showWidget && <FlowEndWidget></FlowEndWidget>}
      </div>

      <Handle
        type="target"
        position={Position.Left}
        style={flowUtilConsts.HANDLE_STYLING}
      />
    </>
  );
};

ApGraphEndWidgetNode.displayName = 'ApGraphEndWidgetNode';
export default ApGraphEndWidgetNode;
