import { Node, useKeyPress, useReactFlow } from '@xyflow/react';
import { t } from 'i18next';
import { Fullscreen, Hand, Minus, MousePointer, Plus } from 'lucide-react';
import { useCallback, useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@/components/ui/tooltip';

import { useBuilderStateContext } from '../builder-hooks';

import { flowUtilConsts } from './utils/consts';
import { flowCanvasUtils } from './utils/flow-canvas-utils';
import { ApNode } from './utils/types';
const verticalPaddingOnFitView = 100;
// Calculate the node's position in relation to the canvas
const calculateNodePositionInCanvas = (
  canvasWidth: number,
  node: Node,
  zoom: number,
) => ({
  x:
    node.position.x +
    canvasWidth / 2 -
    (flowUtilConsts.NT_NODE_SIZE.STEP.width * zoom) / 2,
  y:
    node.position.y +
    flowUtilConsts.NT_NODE_SIZE.GRAPH_END_WIDGET.height +
    verticalPaddingOnFitView * zoom,
});

// Check if the node is out of view
const isNodeOutOfView = (
  nodePosition: { x: number; y: number },
  canvas: { width: number; height: number },
) =>
  nodePosition.y > canvas.height ||
  nodePosition.x > canvas.width ||
  nodePosition.x < 0;

const calculateViewportDelta = (
  nodePosition: { x: number; y: number },
  canvas: { width: number; height: number },
) => ({
  x:
    nodePosition.x > canvas.width
      ? -1 *
        (nodePosition.x -
          canvas.width +
          flowUtilConsts.NT_NODE_SIZE.STEP.width * 2)
      : nodePosition.x < 0
      ? -1 * nodePosition.x
      : 0,
  y:
    nodePosition.y > canvas.height
      ? nodePosition.y - canvas.height + flowUtilConsts.NT_NODE_SIZE.STEP.height
      : 0,
});

const CanvasControls = ({
  canvasWidth,
  canvasHeight,
  hasCanvasBeenInitialised,
  selectedStep,
}: {
  canvasWidth: number;
  canvasHeight: number;
  hasCanvasBeenInitialised: boolean;
  selectedStep: string | null;
}) => {
  const { zoomIn, zoomOut, setViewport, getNodes, getNode, getViewport } =
    useReactFlow();
  const handleZoomIn = useCallback(() => {
    zoomIn({
      duration: 0,
    });
  }, [zoomIn]);

  const handleZoomOut = useCallback(() => {
    zoomOut({
      duration: 0,
    });
  }, [zoomOut]);

  const handleFitToView = useCallback(
    (isInitialRenderCall: boolean) => {
      const nodes = getNodes();
      if (nodes.length === 0) return;
      const graphHeight = flowCanvasUtils.calculateGraphBoundingBox({
        nodes: nodes as ApNode[],
        edges: [],
      }).height;
      const zoomRatio = Math.min(
        Math.max(canvasHeight / graphHeight, 0.9),
        1.25,
      );

      setViewport(
        {
          x:
            canvasWidth / 2 -
            (flowUtilConsts.NT_NODE_SIZE.STEP.width * zoomRatio) / 2,
          y:
            nodes[0].position.y +
            verticalPaddingOnFitView * zoomRatio +
            flowUtilConsts.NT_NODE_SIZE.STEP.height,
          zoom: zoomRatio,
        },
        {
          duration: isInitialRenderCall ? 0 : 500,
        },
      );
    },
    [getNodes, canvasHeight, setViewport, canvasWidth],
  );

  useEffect(() => {
    if (!hasCanvasBeenInitialised) return;

    handleFitToView(true);

    if (selectedStep) {
      adjustViewportForSelectedStep(selectedStep);
    }
  }, [hasCanvasBeenInitialised]);

  // Helper function to adjust the viewport for the selected step
  const adjustViewportForSelectedStep = (stepId: string) => {
    const node = getNode(stepId);
    if (!node) return;

    const viewport = getViewport();

    const canvas = {
      height: canvasHeight / viewport.zoom,
      width: canvasWidth / viewport.zoom,
    };

    const nodePositionInRelationToCanvas = calculateNodePositionInCanvas(
      canvasWidth,
      node,
      viewport.zoom,
    );

    if (isNodeOutOfView(nodePositionInRelationToCanvas, canvas)) {
      const delta = calculateViewportDelta(
        nodePositionInRelationToCanvas,
        canvas,
      );

      setViewport({
        x: viewport.x + delta.x,
        y: viewport.y - delta.y - flowUtilConsts.NT_NODE_SIZE.STEP.height,
        zoom: viewport.zoom,
      });
    }
  };

  const [setPanningMode, panningMode] = useBuilderStateContext((state) => {
    return [state.setPanningMode, state.panningMode];
  });
  const spacePressed = useKeyPress('Space');
  const shiftPressed = useKeyPress('Shift');
  const isInGrabMode =
    (spacePressed || panningMode === 'grab') && !shiftPressed;

  return (
    <div
      id="canvas-controls"
      className="z-50 absolute bottom-2 left-0 flex items-center justify-center w-full pointer-events-none "
    >
      <div className="bg-slate-950/70 backdrop-blur-xl gap-1.5 flex items-center shadow-[0_8px_32px_-8px_rgba(0,0,0,0.5)] justify-center border border-white/[0.08] p-1.5 rounded-2xl pointer-events-auto ring-1 ring-white/[0.03]">
        <CanvasButtonWrapper tooltip={t('Zoom in')}>
          <Button variant="ghost" size="icon" onClick={handleZoomIn} className="text-slate-400 hover:text-white hover:bg-white/10 transition-all duration-200 rounded-xl">
            <Plus className="w-4 h-4" />
          </Button>
        </CanvasButtonWrapper>
        <CanvasButtonWrapper tooltip={t('Zoom out')}>
          <Button variant="ghost" size="icon" onClick={handleZoomOut} className="text-slate-400 hover:text-white hover:bg-white/10 transition-all duration-200 rounded-xl">
            <Minus className="w-4 h-4" />
          </Button>
        </CanvasButtonWrapper>
        <CanvasButtonWrapper tooltip={t('Fit to view')}>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleFitToView(false)}
            className="text-slate-400 hover:text-white hover:bg-white/10 transition-all duration-200 rounded-xl"
          >
            <Fullscreen className="w-4 h-4" />
          </Button>
        </CanvasButtonWrapper>
        <div>
          <Separator orientation="vertical" className="h-5 bg-white/[0.08]"></Separator>
        </div>
        <CanvasButtonWrapper tooltip={t('Grab mode')}>
          <Button
            variant={isInGrabMode ? 'default' : 'ghost'}
            size="icon"
            onClick={() => setPanningMode('grab')}
            className={cn(
              'transition-all duration-200 rounded-xl',
              isInGrabMode 
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow-[0_0_12px_-3px_rgba(168,85,247,0.3)]' 
                : 'text-slate-400 hover:text-white hover:bg-white/10'
            )}
          >
            <Hand className="w-4 h-4" />
          </Button>
        </CanvasButtonWrapper>
        <CanvasButtonWrapper tooltip={t('Select mode')}>
          <Button
            variant={!isInGrabMode ? 'default' : 'ghost'}
            size="icon"
            onClick={() => setPanningMode('pan')}
            className={cn(
              'transition-all duration-200 rounded-xl',
              !isInGrabMode 
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow-[0_0_12px_-3px_rgba(168,85,247,0.3)]' 
                : 'text-slate-400 hover:text-white hover:bg-white/10'
            )}
          >
            <MousePointer className="w-4 h-4" />
          </Button>
        </CanvasButtonWrapper>
      </div>
    </div>
  );
};

export { CanvasControls };

const CanvasButtonWrapper = ({
  children,
  tooltip,
}: {
  children: React.ReactNode;
  tooltip: string;
}) => {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  );
};
