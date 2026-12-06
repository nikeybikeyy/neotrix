import { BaseEdge, EdgeProps } from '@xyflow/react';

import { StepLocationRelativeToParent } from '@neotrix/shared';

import { flowUtilConsts } from '../utils/consts';
import { ApStraightLineEdge } from '../utils/types';

import { ApAddButton } from './add-button';

export const ApStraightLineCanvasEdge = ({
  sourceX,
  sourceY,
  targetX,
  data,
  id,
  source,
}: EdgeProps & ApStraightLineEdge) => {
  const lineStartX = sourceX;
  const lineStartY = sourceY;
  const lineLength = targetX - sourceX;
  const path = `M ${lineStartX} ${lineStartY} h${lineLength}
   ${data.drawArrowHead ? flowUtilConsts.ARROW_RIGHT : ''}`;
  const showDebugForLineEndPoint = false;

  return (
    <>
      <BaseEdge
        path={path}
        style={{ strokeWidth: `${flowUtilConsts.LINE_WIDTH}px` }}
      />
      {!data.hideAddButton && (
        <foreignObject
          x={
            lineStartX +
            (targetX - sourceX) / 2 -
            flowUtilConsts.NT_NODE_SIZE.ADD_BUTTON.width / 2
          }
          y={lineStartY - flowUtilConsts.NT_NODE_SIZE.ADD_BUTTON.height / 2}
          width={flowUtilConsts.NT_NODE_SIZE.ADD_BUTTON.width}
          height={flowUtilConsts.NT_NODE_SIZE.ADD_BUTTON.height}
          className="overflow-visible cursor-default"
        >
          <ApAddButton
            edgeId={id}
            parentStepName={source}
            stepLocationRelativeToParent={StepLocationRelativeToParent.AFTER}
          ></ApAddButton>
        </foreignObject>
      )}

      {showDebugForLineEndPoint && (
        <foreignObject
          x={lineStartX}
          y={lineStartY}
          className="w-[20px] h-[20px] rounded-full bg-[red] flex items-center justify-center absolute"
        >
          <div className=" w-[20px] h-[20px] rounded-full bg-[red] flex items-center justify-center"></div>
        </foreignObject>
      )}
    </>
  );
};
