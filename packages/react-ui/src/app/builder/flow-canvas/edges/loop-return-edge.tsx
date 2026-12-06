import { BaseEdge, EdgeProps } from '@xyflow/react';

import { StepLocationRelativeToParent } from '@neotrix/shared';

import { flowUtilConsts } from '../utils/consts';
import { ApLoopReturnEdge } from '../utils/types';

import { ApAddButton } from './add-button';

export const ApLoopReturnLineCanvasEdge = ({
  sourceX,
  sourceY,
  targetX,
  targetY,
  data,
  id,
}: EdgeProps & ApLoopReturnEdge) => {
  const horizontalLineLength = data.horizontalSpaceBetweenReturnNodeStartAndEnd;
  const ARROW_RIGHT = flowUtilConsts.ARROW_RIGHT;
  const endLineLength =
    flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEPS -
    2 * flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEP_AND_LINE +
    8;
  const path = `
  M ${sourceX} ${sourceY}
  h 1
  ${flowUtilConsts.ARC_RIGHT} v ${horizontalLineLength / 2}
  ${flowUtilConsts.ARC_LEFT_UP} h -${horizontalLineLength}
  a15,15 0 0,1 -15,-15
  
  v -${horizontalLineLength / 2 - 2 * flowUtilConsts.ARC_LENGTH}
   ${ARROW_RIGHT}
 
  M ${sourceX + flowUtilConsts.ARC_LENGTH + horizontalLineLength / 2} ${
    sourceY
  }
   h${endLineLength} ${
    data.drawArrowHeadAfterEnd ? flowUtilConsts.ARROW_RIGHT : ''
  } 
   `;
  const buttonPosition = {
    x: sourceX + endLineLength / 2,
    y:
      sourceY -
      flowUtilConsts.NT_NODE_SIZE.ADD_BUTTON.height / 2 +
      flowUtilConsts.ARC_LENGTH +
      horizontalLineLength / 2,
  };
  const showDebugForLineEndPoint = false;
  return (
    <>
      <BaseEdge
        path={path}
        style={{ strokeWidth: `${flowUtilConsts.LINE_WIDTH}px` }}
        className="relative"
      ></BaseEdge>
      {showDebugForLineEndPoint && (
        <foreignObject
          x={targetX}
          y={targetY}
          className="w-[20px] h-[20px] rounded-full bg-[red] flex items-center justify-center absolute"
        >
          <div className=" w-[20px] h-[20px] rounded-full bg-[red] flex items-center justify-center"></div>
        </foreignObject>
      )}

      {
        <foreignObject
          x={buttonPosition.x}
          y={buttonPosition.y}
          width={flowUtilConsts.NT_NODE_SIZE.ADD_BUTTON.width}
          height={flowUtilConsts.NT_NODE_SIZE.ADD_BUTTON.height}
          className="overflow-visible"
        >
          <ApAddButton
            edgeId={id}
            stepLocationRelativeToParent={StepLocationRelativeToParent.AFTER}
            parentStepName={data.parentStepName}
          ></ApAddButton>
        </foreignObject>
      }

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
