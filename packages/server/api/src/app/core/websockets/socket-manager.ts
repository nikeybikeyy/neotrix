import { Server as SocketIOServer } from 'socket.io';
import { FastifyInstance, FastifyBaseLogger } from 'fastify';
import { agentPubSub } from '../../neotrix/agent-pubsub';

export class SocketManager {
  private io: SocketIOServer;
  private log: FastifyBaseLogger;

  constructor(app: FastifyInstance) {
    this.log = app.log;
    this.io = new SocketIOServer(app.server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST']
      },
      transports: ['websocket', 'polling'],
    });

    this.init();
    this.log.info('[SocketManager] Real-time messaging hub online');
  }

  private init() {
    this.io.on('connection', (socket) => {
      this.log.info({ socketId: socket.id }, 'Client connected');

      socket.on('subscribe_run', (runId: string) => {
        socket.join(`run:${runId}`);
        this.log.info({ socketId: socket.id, runId }, 'Client subscribed to run');

        const cleanup = agentPubSub(this.log)
          .subscribeToRun(runId, (event) => {
            this.io.to(`run:${runId}`).emit('run_event', event);

            if (event.type === 'final_output' || event.type === 'execution_error') {
               cleanup();
            }
          });

        socket.on('disconnect', () => cleanup());
      });

      socket.on('unsubscribe_run', (runId: string) => {
        socket.leave(`run:${runId}`);
      });

      socket.on('disconnect', () => {
        this.log.info({ socketId: socket.id }, 'Client disconnected');
      });
    });
  }

  public getIO() {
    return this.io;
  }
}
