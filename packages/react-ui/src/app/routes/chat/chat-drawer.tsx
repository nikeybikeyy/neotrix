import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';

import {
  ChatDrawerSource,
  useBuilderStateContext,
} from '@/app/builder/builder-hooks';
import { useSocket } from '@/components/socket-provider';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  FlowRun,
  RunEnvironment,
  WebsocketClientEvent,
} from '@neotrix/shared';

import { PremiumChatSimulator } from '@/features/chat/PremiumChatSimulator';

export const ChatDrawer = () => {
  const [
    chatSessionMessages,
    chatSessionId,
    addChatMessage,
    flowVersion,
    setChatSessionId,
    setRun,
    chatDrawerOpenSource,
    setChatDrawerOpenSource,
  ] = useBuilderStateContext((state) => [
    state.chatSessionMessages,
    state.chatSessionId,
    state.addChatMessage,
    state.flowVersion,
    state.setChatSessionId,
    state.setRun,
    state.chatDrawerOpenSource,
    state.setChatDrawerOpenSource,
  ]);
  const socket = useSocket();
  const isListening = useRef(false);
  //shouldn't use testFlow hook here because it would run the flow with sample data not the real user message
  const listenToTestRun = () => {
    isListening.current = true;
    const onTestFlowRunStarted = (run: FlowRun) => {
      if (
        run.flowVersionId === flowVersion.id &&
        run.environment === RunEnvironment.TESTING &&
        isListening.current
      ) {
        setRun(run, flowVersion);
        isListening.current = false;
        socket.off(
          WebsocketClientEvent.TEST_FLOW_RUN_STARTED,
          onTestFlowRunStarted,
        );
      }
    };
    socket.on(WebsocketClientEvent.TEST_FLOW_RUN_STARTED, onTestFlowRunStarted);
  };
  return (
    <div
      className={cn(
        "h-full bg-zinc-950/80 backdrop-blur-2xl border-l border-zinc-800/50 flex flex-col transition-all duration-300 ease-in-out shrink-0 relative z-50",
        chatDrawerOpenSource !== null ? "w-[30%] opacity-100 min-w-[350px]" : "w-0 opacity-0 overflow-hidden border-none min-w-0"
      )}
    >
      <div className="flex items-center gap-2 p-4 border-b border-zinc-800/50 min-w-[350px]">
        <Button
          variant="ghost"
          size={'icon'}
          className="text-zinc-400 hover:text-white shrink-0 hover:bg-zinc-800"
          onClick={() => setChatDrawerOpenSource(null)}
        >
          <ArrowRight className="h-5 w-5" />
        </Button>
        <span className="font-semibold text-white">AI Assistant</span>
      </div>
        <div className="flex-1 overflow-hidden">
          <PremiumChatSimulator
            flowId={flowVersion.flowId}
            mode={chatDrawerOpenSource}
            closeChat={() => {
              setChatDrawerOpenSource(null);
            }}
            messages={chatSessionMessages}
            chatSessionId={chatSessionId}
            onAddMessage={addChatMessage}
            onSetSessionId={setChatSessionId}
            isAssistant={true}
          />
        </div>
    </div>
  );
};
