import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '@/components/socket-provider';
import { WebsocketClientEvent, WebsocketServerEvent } from '@neotrix/shared';
import { useBuilderStateContext } from '@/app/builder/builder-hooks';
import { userHooks } from '@/hooks/user-hooks';

// Define a palette for different users
const CURSOR_COLORS = [
  '#00FFCC', // Neon Cyan
  '#FF3366', // Neon Pink
  '#A020F0', // Purple
  '#FF9900', // Orange
  '#00E5FF', // Light Blue
  '#39FF14', // Neon Green
];

interface RemoteUser {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    color: string;
    x: number;
    y: number;
    lastActive: number;
}

export const PresenceOverlay = () => {
  const socket = useSocket();
  const [remoteUsers, setRemoteUsers] = useState<Record<string, RemoteUser>>({});
  const flowVersion = useBuilderStateContext(s => s.flowVersion);
  const { data: currentUser } = userHooks.useCurrentUser();

  // 1. Join room when component mounts and we have a flow
  useEffect(() => {
    if (!socket || !flowVersion || !currentUser) return;

    socket.emit(WebsocketServerEvent.JOIN_BUILDER, { 
      flowId: flowVersion.flowId,
      user: {
        id: currentUser.id,
        email: currentUser.email,
        firstName: currentUser.firstName,
        lastName: currentUser.lastName,
      }
    });

    return () => {
      socket.emit(WebsocketServerEvent.LEAVE_BUILDER, { flowId: flowVersion.flowId });
    };
  }, [socket, flowVersion?.flowId, currentUser?.id]);

  // 2. Track local cursor movement to broadcast
  useEffect(() => {
    if (!socket || !flowVersion) return;

    let lastEmitTime = 0;
    const handleMouseMove = (e: MouseEvent) => {
        const now = Date.now();
        // Throttle emissions to ~30fps to avoid flooding WebSocket
        if (now - lastEmitTime > 32) {
            socket.emit(WebsocketServerEvent.CURSOR_MOVED, {
                flowId: flowVersion.flowId,
                x: e.clientX,
                y: e.clientY
            });
            lastEmitTime = now;
        }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [socket, flowVersion?.flowId]);

  // 3. Listen for remote events (Cursors, Joins, Leaves)
  useEffect(() => {
    if (!socket) return;

    const handleCursorMoved = (data: { userId: string, x: number, y: number, user?: any }) => {
        setRemoteUsers(prev => {
            const existing = prev[data.userId];
            // Assign a stable color based on character codes of user ID if new
            const colorIndex = data.userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % CURSOR_COLORS.length;
            
            return {
                ...prev,
                [data.userId]: {
                    ...existing,
                    id: data.userId,
                    x: data.x,
                    y: data.y,
                    color: existing?.color || CURSOR_COLORS[colorIndex],
                    firstName: existing?.firstName || data.user?.firstName || 'User',
                    lastName: existing?.lastName || data.user?.lastName || '',
                    email: existing?.email || data.user?.email || '',
                    lastActive: Date.now()
                }
            };
        });
    };

    const handleUserLeft = (data: { userId: string }) => {
        setRemoteUsers(prev => {
            const next = { ...prev };
            delete next[data.userId];
            return next;
        });
    };

    const handleUserJoined = (data: { userId: string, user: any }) => {
        // Just store their identity, we'll draw them when they move
        setRemoteUsers(prev => {
            const colorIndex = data.userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % CURSOR_COLORS.length;
            return {
                ...prev,
                [data.userId]: {
                    id: data.userId,
                    x: -100, // Hide offscreen initially
                    y: -100,
                    color: CURSOR_COLORS[colorIndex],
                    firstName: data.user?.firstName || 'User',
                    lastName: data.user?.lastName || '',
                    email: data.user?.email || '',
                    lastActive: Date.now()
                }
            };
        });
    }

    socket.on(WebsocketClientEvent.CURSOR_MOVED, handleCursorMoved);
    socket.on(WebsocketClientEvent.USER_LEFT, handleUserLeft);
    socket.on(WebsocketClientEvent.USER_JOINED, handleUserJoined);

    return () => {
        socket.off(WebsocketClientEvent.CURSOR_MOVED, handleCursorMoved);
        socket.off(WebsocketClientEvent.USER_LEFT, handleUserLeft);
        socket.off(WebsocketClientEvent.USER_JOINED, handleUserJoined);
    };
  }, [socket]);

  // 4. Cleanup stale users (who closed browser abruptly without LEAVE event)
  useEffect(() => {
    const interval = setInterval(() => {
        const now = Date.now();
        setRemoteUsers(prev => {
            let changed = false;
            const next = { ...prev };
            for (const [id, user] of Object.entries(next)) {
                if (now - user.lastActive > 15000) { // stale after 15 seconds of inactivity
                    delete next[id];
                    changed = true;
                }
            }
            return changed ? next : prev;
        });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none z-[60] overflow-hidden">
        <AnimatePresence>
            {Object.values(remoteUsers).map(user => {
                // Ignore initial off-screen or out-of-bounds coords safely
                if (user.x < 0 || user.y < 0) return null;

                const initials = (user.firstName?.[0] || '') + (user.lastName?.[0] || '');
                const displayInitials = initials.toUpperCase() || '?';

                return (
                    <motion.div
                        key={user.id}
                        className="absolute top-0 left-0 flex flex-col items-start drop-shadow-md"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1, x: user.x, y: user.y }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200, mass: 0.5 }}
                        style={{ willChange: 'transform' }}
                    >
                        {/* Custom Cursor SVG */}
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ marginLeft: -6, marginTop: -4 }}>
                            <path 
                                d="M5.65376 21.0069L2.43572 2.76865C2.26065 1.77494 3.32832 1.05607 4.19507 1.58332L21.7332 12.2471C22.6288 12.7918 22.4647 14.1565 11.4502 14.5057L10.3953 14.5383C9.7997 14.5568 9.24867 14.8687 8.9185 15.3725L5.65376 21.0069Z" 
                                fill={user.color} 
                                stroke="white" 
                                strokeWidth="2" 
                                strokeLinejoin="round" 
                            />
                        </svg>

                        {/* Nametag */}
                        <div 
                            className="ml-3 mt-1 px-2.5 py-[3px] rounded-full text-[10px] font-bold text-white whitespace-nowrap overflow-hidden text-ellipsis shadow-sm flex items-center gap-1.5"
                            style={{ backgroundColor: user.color, maxWidth: 140 }}
                        >
                            <span className="opacity-80 text-[8px] tracking-wider font-medium">{displayInitials}</span>
                            <span>{user.firstName} {user.lastName}</span>
                        </div>
                    </motion.div>
                );
            })}
        </AnimatePresence>
    </div>
  );
};
