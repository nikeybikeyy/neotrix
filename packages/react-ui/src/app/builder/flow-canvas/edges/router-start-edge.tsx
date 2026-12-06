import { BaseEdge, EdgeProps } from '@xyflow/react';

import { StepLocationRelativeToParent } from '@neotrix/shared';

import { flowUtilConsts } from '../utils/consts';
import { ApRouterStartEdge } from '../utils/types';

import { ApAddButton } from './add-button';
import { BranchLabel } from './branch-label';

export const ApRouterStartCanvasEdge = ({
  sourceX,
  sourceY,
  targetX,
  targetY,
  data,
  source,
  target,
  id,
}: EdgeProps & Omit<ApRouterStartEdge, 'position'>) => {
  const horizontalLineLength =
    flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEPS -
    flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEP_AND_LINE +
    flowUtilConsts.LABEL_HEIGHT;

  const distanceBetweenSourceAndTargetY = Math.abs(targetY - sourceY);
  const generatePath = () => {
    // Start point at target node's left side
    let path = `M ${
      targetX - flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEP_AND_LINE
    } ${targetY}`;

    // Add arrow if branch is not empty
    if (!data.isBranchEmpty) {
      path += flowUtilConsts.ARROW_RIGHT;
    }

    // Horizontal line left
    path += `h -${horizontalLineLength}`;

    // Arc or horizontal line based on Y distance
    if (distanceBetweenSourceAndTargetY >= flowUtilConsts.ARC_LENGTH) {
      // Add appropriate arc based on source Y position
      path +=
        sourceY > targetY ? ' a12,12 0 0,1 -12,12' : ' a-12,-12 0 0,0 -12,-12';

      if (data.drawVerticalLine) {
        // Calculate vertical line length
        const verticalLength =
          (Math.abs(targetY - sourceY) + 3 - 2 * flowUtilConsts.ARC_LENGTH) *
          (sourceY > targetY ? 1 : -1);

        // Add vertical line and arc
        path += `v ${verticalLength}`;
        path +=
          sourceY > targetY
            ? flowUtilConsts.ARC_RIGHT_UP // Turn Right (Upward approach)
            : flowUtilConsts.ARC_RIGHT; // Turn Right (Downward approach)
      }

      if (data.drawStartingHorizontalLine) {
        // Add final horizontal line
        const finalHorizontalLength =
          flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEPS / 2 -
          2 * flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEP_AND_LINE;
        path += `h -${finalHorizontalLength}`;
      }
    } else {
      // If Y distance is small, just draw horizontal line
      path += `h -${
        flowUtilConsts.ARC_LENGTH +
        flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEP_AND_LINE
      }`;
    }

    return path;
  };

  const path = generatePath();

  const branchLabelProps =
    data.stepLocationRelativeToParent ===
    StepLocationRelativeToParent.INSIDE_BRANCH
      ? {
          label: data.label,
          sourceNodeName: source,
          targetNodeName: target,
          stepLocationRelativeToParent: data.stepLocationRelativeToParent,
          branchIndex: data.branchIndex,
        }
      : {
          label: data.label,
          sourceNodeName: source,
          targetNodeName: target,
          stepLocationRelativeToParent: data.stepLocationRelativeToParent,
        };

  return (
    <>
      <BaseEdge
        path={path}
        style={{ strokeWidth: `${flowUtilConsts.LINE_WIDTH}px` }}
      ></BaseEdge>
      {!data.isBranchEmpty && (
        <foreignObject
          x={targetX - horizontalLineLength / 2}
          y={targetY - flowUtilConsts.NT_NODE_SIZE.ADD_BUTTON.height / 2}
          width={flowUtilConsts.NT_NODE_SIZE.ADD_BUTTON.width}
          height={flowUtilConsts.NT_NODE_SIZE.ADD_BUTTON.height}
          className="overflow-visible"
        >
          {data.stepLocationRelativeToParent !==
            StepLocationRelativeToParent.INSIDE_BRANCH && (
            <ApAddButton
              edgeId={id}
              stepLocationRelativeToParent={data.stepLocationRelativeToParent}
              parentStepName={source}
            ></ApAddButton>
          )}

          {data.stepLocationRelativeToParent ===
            StepLocationRelativeToParent.INSIDE_BRANCH && (
            <ApAddButton
              edgeId={id}
              stepLocationRelativeToParent={data.stepLocationRelativeToParent}
              parentStepName={source}
              branchIndex={data.branchIndex}
            ></ApAddButton>
          )}
        </foreignObject>
      )}

      <foreignObject
        width={flowUtilConsts.NT_NODE_SIZE.STEP.width - 10 + 'px'}
        height={
          flowUtilConsts.LABEL_HEIGHT +
          flowUtilConsts.LABEL_VERTICAL_PADDING +
          'px'
        }
        x={targetX - horizontalLineLength - 60}
        y={targetY - flowUtilConsts.LABEL_HEIGHT / 2}
        className="flex items-center "
      >
        <BranchLabel
          key={branchLabelProps.label + branchLabelProps.targetNodeName}
          sourceNodeName={source}
          targetNodeName={target}
          stepLocationRelativeToParent={data.stepLocationRelativeToParent}
          branchIndex={data.branchIndex}
          label={data.label}
        />
      </foreignObject>
    </>
  );
};
