import React, { useRef, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { toast } from 'sonner';

import { authenticationSession } from '@/lib/authentication-session';

// Connect directly to Backend to bypass unstable Vite proxy
const socket = io(`http://${window.location.hostname}:3000`, {
  transports: ['websocket'],
  path: '/api/socket.io',
  autoConnect: false,
  // Enable built-in reconnection — 5 attempts with 2s base delay, exponential backoff
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 2000,
  reconnectionDelayMax: 10000,
  timeout: 10000,
});

const SocketContext = React.createContext<typeof socket>(socket);

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const token = authenticationSession.getToken();
  const projectId = authenticationSession.getProjectId();
  const toastIdRef = useRef<string | number | null>(null);
  const reconnectAttempts = useRef(0);
  const [, setConnected] = useState(false);

  const dismissToast = useCallback(() => {
    if (toastIdRef.current !== null) {
      toast.dismiss(toastIdRef.current);
      toastIdRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!token) {
      socket.disconnect();
      return;
    }

    socket.auth = { token, projectId };

    const onConnect = () => {
      reconnectAttempts.current = 0;
      setConnected(true);
      // If we previously showed a disconnection toast, dismiss it now
      dismissToast();
      if (reconnectAttempts.current > 0) {
        toast.success('Real-time connection restored.');
      }
      console.log('[Socket] Connected');
    };

    const onDisconnect = (reason: string) => {
      setConnected(false);
      // Transport closes (server restarting etc.) are recoverable — show a soft warning.
      // Do NOT throw — that white-screens the entire app from a transient blip.
      if (reason === 'io server disconnect') {
        // Server intentionally closed — nothing to do, don't spam
        console.warn('[Socket] Server closed connection:', reason);
      } else {
        toastIdRef.current = toast.warning(
          'Real-time updates paused — reconnecting...',
          { duration: Infinity }
        );
      }
    };

    const onConnectError = (err: Error) => {
      reconnectAttempts.current += 1;
      console.warn(`[Socket] Connection error (attempt ${reconnectAttempts.current}):`, err.message);
      // Only show a toast after 3 failed attempts to avoid spamming during short network blips
      if (reconnectAttempts.current >= 3 && toastIdRef.current === null) {
        toastIdRef.current = toast.error(
          'Real-time updates unavailable. The app will continue working with polling.',
          { duration: 8000 }
        );
      }
    };

    const onReconnect = () => {
      dismissToast();
      toast.success('Real-time connection restored.');
      reconnectAttempts.current = 0;
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.io.on('reconnect', onReconnect);

    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.io.off('reconnect', onReconnect);
    };
  }, [token, projectId, dismissToast]);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
};

export const useSocket = () => React.useContext(SocketContext);
