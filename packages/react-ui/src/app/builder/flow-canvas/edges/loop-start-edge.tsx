import { BaseEdge, EdgeProps } from '@xyflow/react';

import { StepLocationRelativeToParent } from '@neotrix/shared';

import { flowUtilConsts } from '../utils/consts';
import { ApLoopStartEdge } from '../utils/types';

import { ApAddButton } from './add-button';

export const ApLoopStartLineCanvasEdge = ({
  sourceX,
  sourceY,
  targetX,
  targetY,
  data,
  source,
  id,
}: EdgeProps & ApLoopStartEdge) => {
  const horizontalSpaceBetweenNodeAndLine = 7;
  const horizontalLineLength =
     flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEPS -
     2 * horizontalSpaceBetweenNodeAndLine;

  const verticalLineLength =
    Math.abs(targetY - sourceY) - 2 * flowUtilConsts.ARC_LENGTH;
  
  const path = `M ${sourceX} ${sourceY} h${horizontalLineLength / 2}
  ${flowUtilConsts.ARC_RIGHT} v${verticalLineLength}
  ${flowUtilConsts.ARC_LEFT} h${horizontalLineLength}
   ${!data.isLoopEmpty ? flowUtilConsts.ARROW_RIGHT : ''}`;

  const showDebugForLineEndPoint = false;
  const buttonPosition = {
    x: sourceX + horizontalLineLength + flowUtilConsts.ARC_LENGTH,
    y:
      sourceY -
      flowUtilConsts.NT_NODE_SIZE.ADD_BUTTON.height / 2 +
      verticalLineLength +
      flowUtilConsts.ARC_LENGTH * 2,
  };

  return (
    <>
      <BaseEdge
        path={path}
        style={{ strokeWidth: `${flowUtilConsts.LINE_WIDTH}px` }}
        className="relative"
      ></BaseEdge>
      {!data.isLoopEmpty && (
        <foreignObject
          x={buttonPosition.x}
          y={buttonPosition.y}
          width={flowUtilConsts.NT_NODE_SIZE.ADD_BUTTON.width}
          height={flowUtilConsts.NT_NODE_SIZE.ADD_BUTTON.height}
          className="overflow-visible cursor-default"
        >
          <ApAddButton
            edgeId={id}
            stepLocationRelativeToParent={
              StepLocationRelativeToParent.INSIDE_LOOP
            }
            parentStepName={source}
          ></ApAddButton>
        </foreignObject>
      )}

      {showDebugForLineEndPoint && (
        <foreignObject
          x={sourceX}
          y={sourceY}
          className="w-[20px] h-[20px] rounded-full bg-[red] flex items-center justify-center absolute"
        >
          <div className=" w-[20px] h-[20px] rounded-full bg-[red] flex items-center justify-center"></div>
        </foreignObject>
      )}
    </>
  );
};
