import { t } from 'i18next';

import { flowRunUtils } from '@/features/flow-runs/lib/flow-run-utils';
import {
  FlowAction,
  FlowActionType,
  FlowOperationType,
  FlowRun,
  flowStructureUtil,
  FlowVersion,
  isNil,
  LoopOnItemsAction,
  RouterAction,
  StepLocationRelativeToParent,
  FlowTrigger,
  FlowTriggerType,
} from '@neotrix/shared';

import { flowUtilConsts } from './consts';
import {
  ApBigAddButtonNode,
  ApButtonData,
  ApEdge,
  ApEdgeType,
  ApGraph,
  ApGraphEndNode,
  ApLoopReturnNode,
  ApNodeType,
  ApStepNode,
  ApStraightLineEdge,
} from './types';

const createBigAddButtonGraph: (
  parentStep: LoopOnItemsAction | RouterAction,
  nodeData: ApBigAddButtonNode['data'],
) => ApGraph = (parentStep, nodeData) => {
  const bigAddButtonNode: ApBigAddButtonNode = {
    id: `${parentStep.name}-big-add-button-${nodeData.edgeId}`,
    type: ApNodeType.BIG_ADD_BUTTON,
    position: { x: 0, y: 0 },
    data: nodeData,
    selectable: false,
    style: {
      pointerEvents: 'all',
    },
  };
  const graphEndNode: ApGraphEndNode = {
    id: `${parentStep.name}-subgraph-end-${nodeData.edgeId}`,
    type: ApNodeType.GRAPH_END_WIDGET as const,
    position: {
      x: flowUtilConsts.NT_NODE_SIZE.STEP.width + flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEPS,
      y: flowUtilConsts.NT_NODE_SIZE.STEP.height / 2,
    },
    data: {},
    selectable: false,
  };

  const straightLineEdge: ApStraightLineEdge = {
    id: `big-button-straight-line-for${nodeData.edgeId}`,
    source: `${parentStep.name}-big-add-button-${nodeData.edgeId}`,
    target: `${parentStep.name}-subgraph-end-${nodeData.edgeId}`,
    type: ApEdgeType.STRAIGHT_LINE as const,
    data: {
      drawArrowHead: false,
      hideAddButton: true,
      parentStepName: parentStep.name,
    },
  };
  return {
    nodes: [bigAddButtonNode, graphEndNode],
    edges: [straightLineEdge],
  };
};

const createStepGraph: (
  step: FlowAction | FlowTrigger,
  graphWidth: number,
) => ApGraph = (step, graphWidth) => {
  const stepNode: ApStepNode = {
    id: step.name,
    type: ApNodeType.STEP as const,
    position: { x: 0, y: 0 },
    data: {
      step,
    },
    selectable: step.name !== 'trigger',
    draggable: true,
    style: {
      pointerEvents: 'all',
    },
  };

  const graphEndNode: ApGraphEndNode = {
    id: `${step.name}-subgraph-end`,
    type: ApNodeType.GRAPH_END_WIDGET as const,
    position: {
      x: graphWidth,
      y: flowUtilConsts.NT_NODE_SIZE.STEP.height / 2,
    },
    data: {},
    selectable: false,
  };

  const straightLineEdge: ApStraightLineEdge = {
    id: `${step.name}-${step.nextAction?.name ?? 'graph-end'}-edge`,
    source: step.name,
    target: `${step.name}-subgraph-end`,
    type: ApEdgeType.STRAIGHT_LINE as const,
    data: {
      drawArrowHead: !isNil(step.nextAction),
      parentStepName: step.name,
    },
  };
  return {
    nodes: [stepNode, graphEndNode],
    edges:
      step.type !== FlowActionType.LOOP_ON_ITEMS &&
      step.type !== FlowActionType.ROUTER
        ? [straightLineEdge]
        : [],
  };
};

const buildGraph: (step: FlowAction | FlowTrigger | undefined) => ApGraph = (
  step,
) => {
  if (isNil(step)) {
    return {
      nodes: [],
      edges: [],
    };
  }

  const graph: ApGraph = createStepGraph(
    step,
    flowUtilConsts.NT_NODE_SIZE.STEP.width +
      flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEPS,
  );
  const childGraph =
    step.type === FlowActionType.LOOP_ON_ITEMS
      ? buildLoopChildGraph(step)
      : step.type === FlowActionType.ROUTER
      ? buildRouterChildGraph(step)
      : null;

  const graphWithChild = childGraph ? mergeGraph(graph, childGraph) : graph;
  const nextStepGraph = buildGraph(step.nextAction);
  return mergeGraph(
    graphWithChild,
    offsetGraph(nextStepGraph, {
      x: calculateGraphBoundingBox(graphWithChild).width,
      y: 0,
    }),
  );
};

function offsetGraph(
  graph: ApGraph,
  offset: { x: number; y: number },
): ApGraph {
  return {
    nodes: graph.nodes.map((node) => {
      return {
        ...node,
        position: {
          x: node.position.x + offset.x,
          y: node.position.y + offset.y,
        },
      };
    }),
    edges: graph.edges,
  };
}

function mergeGraph(graph1: ApGraph, graph2: ApGraph): ApGraph {
  return {
    nodes: [...graph1.nodes, ...graph2.nodes],
    edges: [...graph1.edges, ...graph2.edges],
  };
}

function createFocusStepInGraphParams(stepName: string) {
  return {
    nodes: [{ id: stepName }],
    duration: 1000,
    maxZoom: 1.25,
    minZoom: 1.25,
  };
}

const calculateGraphBoundingBox = (graph: ApGraph) => {
  const minX = Math.min(...graph.nodes.map((node) => node.position.x));
  const minY = Math.min(
    ...graph.nodes
      .filter((node) => flowUtilConsts.doesNodeAffectBoundingBox(node.type))
      .map((node) => node.position.y),
  );
  const maxX = Math.max(
    ...graph.nodes.map((node) => {
      const size = flowUtilConsts.NT_NODE_SIZE[node.type] ?? flowUtilConsts.NT_NODE_SIZE[ApNodeType.STEP];
      return node.position.x + size.width;
    }),
  );
  const maxY = Math.max(
    ...graph.nodes
      .filter((node) => flowUtilConsts.doesNodeAffectBoundingBox(node.type))
      .map((node) => {
        const size = flowUtilConsts.NT_NODE_SIZE[node.type] ?? flowUtilConsts.NT_NODE_SIZE[ApNodeType.STEP];
        return node.position.y + size.height;
      }),
  );
  const width = maxX - minX;
  const height = maxY - minY;

  return {
    width,
    height,
    left: minX,
    right: maxX,
    top: -minY + flowUtilConsts.NT_NODE_SIZE.STEP.height / 2,
    bottom: maxY - flowUtilConsts.NT_NODE_SIZE.STEP.height / 2,
  };
};

const buildLoopChildGraph: (step: LoopOnItemsAction) => ApGraph = (step) => {
  const childGraph = step.firstLoopAction
    ? buildGraph(step.firstLoopAction)
    : createBigAddButtonGraph(step, {
        parentStepName: step.name,
        stepLocationRelativeToParent: StepLocationRelativeToParent.INSIDE_LOOP,
        edgeId: `${step.name}-loop-start-edge`,
      });

  const childGraphBoundingBox = calculateGraphBoundingBox(childGraph);
  const deltaTopY =
    -(
      childGraphBoundingBox.height +
      flowUtilConsts.NT_NODE_SIZE.STEP.height +
      flowUtilConsts.VERTICAL_SPACE_BETWEEN_STEPS -
      flowUtilConsts.NT_NODE_SIZE.STEP.height / 2 -
      childGraphBoundingBox.bottom
    ) / 2;

  const loopReturnNode: ApLoopReturnNode = {
    id: `${step.name}-loop-return-node`,
    type: ApNodeType.LOOP_RETURN_NODE,
    position: {
      x:
        flowUtilConsts.NT_NODE_SIZE.STEP.width +
        flowUtilConsts.HORIZONTAL_OFFSET_BETWEEN_LOOP_AND_CHILD +
        childGraphBoundingBox.width / 2,
      y: deltaTopY + flowUtilConsts.NT_NODE_SIZE.STEP.height / 2,
    },
    data: {},
    selectable: false,
  };
  const childGraphAfterOffset = offsetGraph(childGraph, {
    x:
      flowUtilConsts.HORIZONTAL_OFFSET_BETWEEN_LOOP_AND_CHILD +
      flowUtilConsts.NT_NODE_SIZE.STEP.width,
    y:
      deltaTopY +
      flowUtilConsts.NT_NODE_SIZE.STEP.height +
      flowUtilConsts.ARC_LENGTH +
      childGraphBoundingBox.top,
  });
  const edges: ApEdge[] = [
    {
      id: `${step.name}-loop-start-edge`,
      source: step.name,
      target: `${childGraph.nodes[0].id}`,
      type: ApEdgeType.LOOP_START_EDGE as const,
      data: {
        isLoopEmpty: isNil(step.firstLoopAction),
      },
    },
    {
      id: `${step.name}-loop-return-node`,
      source: `${childGraph.nodes[childGraph.nodes.length - 1].id}`,
      target: `${step.name}-loop-return-node`,
      type: ApEdgeType.LOOP_RETURN_EDGE as const,
      data: {
        parentStepName: step.name,
        isLoopEmpty: isNil(step.firstLoopAction),
        drawArrowHeadAfterEnd: !isNil(step.nextAction),
        horizontalSpaceBetweenReturnNodeStartAndEnd:
          childGraphBoundingBox.width +
          flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEPS,
      },
    },
  ];

  const subgraphEndSubNode: ApGraphEndNode = {
    id: `${step.name}-loop-subgraph-end`,
    type: ApNodeType.GRAPH_END_WIDGET,
    position: {
      x:
        flowUtilConsts.NT_NODE_SIZE.STEP.width +
        flowUtilConsts.HORIZONTAL_OFFSET_BETWEEN_LOOP_AND_CHILD +
        childGraphBoundingBox.width +
        flowUtilConsts.ARC_LENGTH +
        flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEPS,
      y: flowUtilConsts.NT_NODE_SIZE.STEP.height / 2,
    },
    data: {},
    selectable: false,
  };

  return {
    nodes: [loopReturnNode, ...childGraphAfterOffset.nodes, subgraphEndSubNode],
    edges: [...edges, ...childGraphAfterOffset.edges],
  };
};

const buildRouterChildGraph = (step: RouterAction) => {
  const childGraphs = step.children.map((branch, index) => {
    return branch
      ? buildGraph(branch)
      : createBigAddButtonGraph(step, {
          parentStepName: step.name,
          stepLocationRelativeToParent:
            StepLocationRelativeToParent.INSIDE_BRANCH,
          branchIndex: index,
          edgeId: `${step.name}-branch-${index}-start-edge`,
        });
  });

  const childGraphsAfterOffset = offsetRouterChildSteps(childGraphs);

  const maxHeight = Math.max(
    ...childGraphsAfterOffset.map((cg) => calculateGraphBoundingBox(cg).height),
  );

  const subgraphEndSubNode: ApGraphEndNode = {
    id: `${step.name}-branch-subgraph-end`,
    type: ApNodeType.GRAPH_END_WIDGET,
    position: {
      x:
        flowUtilConsts.NT_NODE_SIZE.STEP.width +
        flowUtilConsts.HORIZONTAL_OFFSET_BETWEEN_ROUTER_AND_CHILD +
        maxHeight +
        flowUtilConsts.ARC_LENGTH +
        flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEPS,
      y: flowUtilConsts.NT_NODE_SIZE.STEP.height / 2,
    },
    data: {},
    selectable: false,
  };
  const edges: ApEdge[] = childGraphsAfterOffset
    .map((childGraph, branchIndex) => {
      return [
        {
          id: `${step.name}-branch-${branchIndex}-start-edge`,
          source: step.name,
          target: `${childGraph.nodes[0].id}`,
          type: ApEdgeType.ROUTER_START_EDGE as const,
          data: {
            isBranchEmpty: isNil(step.children[branchIndex]),
            label:
              step.settings.branches[branchIndex]?.branchName ??
              `${t('Branch')} ${branchIndex + 1} (missing branch)`,
            drawVerticalLine:
              branchIndex === 0 ||
              branchIndex === childGraphsAfterOffset.length - 1,
            drawStartingHorizontalLine: branchIndex === 0,
            branchIndex,
            stepLocationRelativeToParent:
              StepLocationRelativeToParent.INSIDE_BRANCH as const,
          },
        },
        {
          id: `${step.name}-branch-${branchIndex}-end-edge`,
          source: `${childGraph.nodes.at(-1)!.id}`,
          target: subgraphEndSubNode.id,
          type: ApEdgeType.ROUTER_END_EDGE as const,
          data: {
            horizontalSpaceBetweenLastNodeInBranchAndEndLine:
              subgraphEndSubNode.position.x -
              childGraph.nodes.at(-1)!.position.x -
              flowUtilConsts.HORIZONTAL_SPACE_BETWEEN_STEPS -
              flowUtilConsts.ARC_LENGTH,
            drawVerticalLine:
              branchIndex === 0 ||
              branchIndex === childGraphsAfterOffset.length - 1,
            routerOrBranchStepName: step.name,
            isNextStepEmpty: isNil(step.nextAction),
            drawEndingHorizontalLine: branchIndex === 0,
          },
        },
      ];
    })
    .flat();

  return {
    nodes: [
      ...childGraphsAfterOffset.map((cg) => cg.nodes).flat(),
      subgraphEndSubNode,
    ],
    edges: [...childGraphsAfterOffset.map((cg) => cg.edges).flat(), ...edges],
  };
};

const offsetRouterChildSteps = (childGraphs: ApGraph[]) => {
  const childGraphsBoundingBoxes = childGraphs.map((childGraph) =>
    calculateGraphBoundingBox(childGraph),
  );
  const totalHeight =
    childGraphsBoundingBoxes.reduce((acc, current) => acc + current.height, 0) +
    flowUtilConsts.VERTICAL_SPACE_BETWEEN_STEPS * (childGraphs.length - 1);
  let deltaTopY =
    -(
      totalHeight -
      childGraphsBoundingBoxes[0].top -
      childGraphsBoundingBoxes[childGraphs.length - 1].bottom
    ) / 2;

  return childGraphsBoundingBoxes.map((childGraphBoundingBox, index) => {
    const y = deltaTopY + childGraphBoundingBox.top;
    deltaTopY +=
      childGraphBoundingBox.height + flowUtilConsts.VERTICAL_SPACE_BETWEEN_STEPS;
    return offsetGraph(childGraphs[index], {
      x:
        flowUtilConsts.NT_NODE_SIZE.STEP.width +
        flowUtilConsts.HORIZONTAL_OFFSET_BETWEEN_ROUTER_AND_CHILD,
      y: y,
    });
  });
};

const createAddOperationFromAddButtonData = (data: ApButtonData) => {
  if (
    data.stepLocationRelativeToParent ===
    StepLocationRelativeToParent.INSIDE_BRANCH
  ) {
    return {
      type: FlowOperationType.ADD_ACTION,
      actionLocation: {
        parentStep: data.parentStepName,
        stepLocationRelativeToParent: data.stepLocationRelativeToParent,
        branchIndex: data.branchIndex,
      },
    } as const;
  }
  return {
    type: FlowOperationType.ADD_ACTION,
    actionLocation: {
      parentStep: data.parentStepName,
      stepLocationRelativeToParent: data.stepLocationRelativeToParent,
    },
  } as const;
};

const isSkipped = (stepName: string, trigger: FlowTrigger) => {
  const step = flowStructureUtil.getStep(stepName, trigger);
  if (
    isNil(step) ||
    step.type === FlowTriggerType.EMPTY ||
    step.type === FlowTriggerType.PIECE
  ) {
    return false;
  }
  const skippedParents = flowStructureUtil
    .findPathToStep(trigger, stepName)
    .filter(
      (stepInPath) =>
        stepInPath.type === FlowActionType.LOOP_ON_ITEMS ||
        stepInPath.type === FlowActionType.ROUTER,
    )
    .filter((routerOrLoop) =>
      flowStructureUtil.isChildOf(routerOrLoop, stepName),
    )
    .filter((parent) => parent.skip);

  return skippedParents.length > 0 || !!step.skip;
};

const getStepStatus = (
  stepName: string | undefined,
  run: FlowRun | null,
  loopIndexes: Record<string, number>,
  flowVersion: FlowVersion,
) => {
  if (isNil(run) || isNil(stepName) || isNil(run.steps)) {
    return undefined;
  }
  const stepOutput = flowRunUtils.extractStepOutput(
    stepName,
    loopIndexes,
    run.steps,
    flowVersion.trigger,
  );
  return stepOutput?.status;
};

export const flowCanvasUtils = {
  convertFlowVersionToGraph(version: FlowVersion): ApGraph {
    const graph = buildGraph(version.trigger);

    const applyDisplacements = (
      step: FlowAction | FlowTrigger | undefined | null,
      currentDx: number,
      currentDy: number,
    ) => {
      if (!step) return;

      const node = graph.nodes.find((n) => n.id === step.name);
      if (!node) return;

      let dx = currentDx;
      let dy = currentDy;

      const storedPosition = (step as any).position;
      if (storedPosition) {
        // This step is anchored. Its local displacement is storedPosition - currentAutoPosition
        // currentAutoPosition is node.position (which already includes parent displacement)
        dx = storedPosition.x - (node.position.x - currentDx);
        dy = storedPosition.y - (node.position.y - currentDy);
      }

      if (dx !== 0 || dy !== 0) {
        graph.nodes.forEach((n) => {
          if (n.id === step.name || n.id.startsWith(`${step.name}-`)) {
            n.position.x += dx;
            n.position.y += dy;
          }
        });
      }

      // Recursively apply to descendants
      applyDisplacements(step.nextAction, dx, dy);

      if (step.type === FlowActionType.LOOP_ON_ITEMS) {
        applyDisplacements(step.firstLoopAction, dx, dy);
      }

      if (step.type === FlowActionType.ROUTER) {
        step.children.forEach((branch) => {
          applyDisplacements(branch, dx, dy);
        });
      }
    };

    if (version.trigger) {
      applyDisplacements(version.trigger, 0, 0);
    }

    const graphEndWidget = graph.nodes.findLast(
      (node) => node.type === ApNodeType.GRAPH_END_WIDGET,
    ) as ApGraphEndNode;
    if (graphEndWidget) {
      graphEndWidget.data.showWidget = true;
    } else {
      console.warn('Flow end widget not found');
    }
    return graph;
  },
  createFocusStepInGraphParams,
  calculateGraphBoundingBox,
  createAddOperationFromAddButtonData,
  isSkipped,
  getStepStatus,
};
