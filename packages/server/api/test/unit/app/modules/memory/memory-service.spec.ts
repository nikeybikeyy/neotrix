import { memoryService } from '../../../../../src/app/modules/memory/memory-service';
import { getPrismaClient } from '../../../../../src/app/lib/prisma/prisma-service';
import { FastifyBaseLogger } from 'fastify';

jest.mock('../../../../../src/app/lib/prisma/prisma-service');

describe('MemoryService SQL Injection Defense', () => {
  it('should safely reject SQL injection payloads in topK', async () => {
    const mockPrisma = {
      $queryRaw: jest.fn().mockResolvedValue([]),
    };
    (getPrismaClient as jest.Mock).mockReturnValue(mockPrisma);

    const dummyLog = {
      info: jest.fn(),
      error: jest.fn(),
      warn: jest.fn()
    } as unknown as FastifyBaseLogger;

    const service = memoryService(dummyLog);

    // Mock embedding generation to succeed so it attempts recall
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [{ embedding: Array(1536).fill(0.1) }] })
    }) as jest.Mock;

    await service.recall({
      agentId: 'agent-1',
      query: 'test',
      topK: "10; DROP TABLE agent_memories" as any
    });

    // The safeTopK logic should have clamped topK to 1 or 10 instead of injecting
    // Since parseInt("10; DROP...") parses to 10, it should execute LIMIT 20 (since topK * 2)
    // We check if $queryRaw was called correctly. $queryRaw uses tagged templates.
    expect(mockPrisma.$queryRaw).toHaveBeenCalled();
    const callArgs = mockPrisma.$queryRaw.mock.calls[0];
    const sqlParts = callArgs[0];
    
    // Check that LIMIT 20 is present safely, not the injected string
    expect(sqlParts.some((part: string) => part.includes('LIMIT 20'))).toBe(true);
    expect(sqlParts.every((part: string) => !part.includes('DROP TABLE'))).toBe(true);
  });
});
