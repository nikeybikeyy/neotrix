// packages/server/api/src/app/neotrix/agent-pubsub.ts
// Phase 8: Redis Pub/Sub SSE Bridge
// Streams durable worker execution states back to the API server for SSE transmission.

import Redis from 'ioredis';
import { FastifyBaseLogger } from 'fastify';
import { EventEmitter } from 'events';
import { buildRedisUrl } from '../database/redis-url';

let pubClient: Redis | null = null;
let subClient: Redis | null = null;

const subscriptionClients = new Set<Redis>();

export const agentPubSub = (log: FastifyBaseLogger) => {
  return {
    getPublisher() {
      if (!pubClient) {
        pubClient = new Redis(buildRedisUrl());
        pubClient.on('error', (err) => log.error({ err }, 'Redis Pub Error'));
      }
      return pubClient;
    },

    getSubscriber() {
      if (!subClient) {
        subClient = new Redis(buildRedisUrl());
        subClient.on('error', (err) => log.error({ err }, 'Redis Sub Error'));
      }
      return subClient;
    },

    async publishEvent(runId: string, event: { type: string; [key: string]: any }) {
      const publisher = getPublisher();
      const channel = `agent_run_events:${runId}`;
      await publisher.publish(channel, JSON.stringify(event));
    },

    subscribeToRun(runId: string, onMessage: (event: any) => void) {
      const subscriber = new Redis(buildRedisUrl());
      subscriptionClients.add(subscriber);
      const channel = `agent_run_events:${runId}`;

      subscriber.on('message', (ch, message) => {
        if (ch === channel) {
          try {
            onMessage(JSON.parse(message));
          } catch (e) {
            log.warn({ e, message }, 'Failed to parse pubsub message');
          }
        }
      });

      subscriber.subscribe(channel, (err) => {
        if (err) log.error({ err, runId }, 'Failed to subscribe to agent run channel');
      });

      return () => {
        subscriber.unsubscribe(channel);
        subscriber.quit();
        subscriptionClients.delete(subscriber);
      };
    },

    async close(): Promise<void> {
      for (const sub of subscriptionClients) {
        await sub.quit().catch(() => {});
      }
      subscriptionClients.clear();
      if (pubClient) {
        await pubClient.quit().catch(() => {});
        pubClient = null;
      }
      if (subClient) {
        await subClient.quit().catch(() => {});
        subClient = null;
      }
    }
  };
};
