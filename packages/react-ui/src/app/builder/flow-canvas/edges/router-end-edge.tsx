import { BaseEdge, EdgeProps } from '@xyflow/react';

import { StepLocationRelativeToParent } from '@neotrix/shared';

import { flowUtilConsts } from '../utils/consts';
import { ApRouterEndEdge } from '../utils/types';

import { ApAddButton } from './add-button';

export const ApRouterEndCanvasEdge = ({
  sourceX,
  targetX,
  targetY,
  sourceY,
  data,
  id,
}: EdgeProps & Omit<ApRouterEndEdge, 'position'>) => {
  const horizontalLineLength =
    flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEPS -
    2 * flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEP_AND_LINE;

  const verticalLineLength =
    (Math.abs(targetY - sourceY) - 2 * flowUtilConsts.ARC_LENGTH) *
    (targetY > sourceY ? 1 : -1);

  const distanceBetweenTargetAndSourceY = Math.abs(targetY - sourceY);

  const generatePath = () => {
    // Start point at source node's right side
    let path = `M ${sourceX} ${sourceY}`;

    // Horizontal line from start
    path += `h ${data.horizontalSpaceBetweenLastNodeInBranchAndEndLine}`;

    // Arc or horizontal line based on Y distance
    if (distanceBetweenTargetAndSourceY >= flowUtilConsts.ARC_LENGTH) {
      path +=
        targetY > sourceY
          ? flowUtilConsts.ARC_RIGHT_DOWN // Turn Down (Rightward approach)
          : ' a12,-12 0 0,1 12,-12'; // Turn Up (Rightward approach - custom arc)
    } else {
      path += `h ${
        flowUtilConsts.ARC_LENGTH +
        flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEP_AND_LINE +
        2
      }`;
    }

    // Optional vertical line (merging branches)
    if (data.drawVerticalLine) {
      path += `v ${verticalLineLength} ${
        targetY > sourceY ? flowUtilConsts.ARC_RIGHT : flowUtilConsts.ARC_RIGHT_UP
      }`;
    }

    // Optional ending horizontal line with arrow
    if (data.drawEndingHorizontalLine) {
      path += `h ${horizontalLineLength}`;
      if (!data.isNextStepEmpty) {
        path += flowUtilConsts.ARROW_RIGHT;
      }
    }

    return path;
  };

  const path = generatePath();

  return (
    <>
      <BaseEdge
        path={path}
        style={{ strokeWidth: `${flowUtilConsts.LINE_WIDTH}px` }}
      />

      {data.drawEndingHorizontalLine && (
        <foreignObject
          x={targetX - horizontalLineLength}
          y={
            targetY -
            flowUtilConsts.NT_NODE_SIZE.ADD_BUTTON.height / 2 -
            flowUtilConsts.LINE_WIDTH / 2
          }
          width={flowUtilConsts.NT_NODE_SIZE.ADD_BUTTON.width}
          height={flowUtilConsts.NT_NODE_SIZE.ADD_BUTTON.height}
          className="overflow-visible"
        >
          <ApAddButton
            edgeId={id}
            stepLocationRelativeToParent={StepLocationRelativeToParent.AFTER}
            parentStepName={data.routerOrBranchStepName}
          />
        </foreignObject>
      )}
    </>
  );
};
