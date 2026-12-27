import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import Fastify, { type FastifyInstance } from 'fastify';
import fastifyStatic from '@fastify/static';
import { z } from 'zod';
import type { SleepRepository } from './repository.js';
import type { SleepDiaryInput } from '../shared/types.js';

const sleepDiaryInputSchema = z.object({
  sleepNightDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  gotIntoBed: z.string().min(1),
  triedToSleep: z.string().min(1),
  sleepLatencyMin: z.number().int().min(0),
  awakeningsCount: z.number().int().min(0),
  awakeningsDurationMin: z.number().int().min(0),
  finalAwakening: z.string().min(1),
  afterFinalAwakeningMin: z.number().int().min(0),
  gotOutOfBed: z.string().min(1),
  sleepQuality: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
});

export function buildApp(repo: SleepRepository): FastifyInstance {
  const app = Fastify({ logger: false });

  app.get('/api/entries', async () => {
    return repo.listEntries();
  });

  app.get<{ Params: { date: string } }>('/api/entries/:date', async (request, reply) => {
    const entry = repo.getEntry(request.params.date);
    if (!entry) {
      return reply.code(404).send({ error: 'Entry not found' });
    }
    return entry;
  });

  app.put<{ Params: { date: string } }>('/api/entries/:date', async (request, reply) => {
    const body = request.body as Record<string, unknown> | undefined;
    const parsed = sleepDiaryInputSchema.safeParse({
      ...(body ?? {}),
      sleepNightDate: request.params.date,
    });
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid input', details: parsed.error.flatten() });
    }
    try {
      const saved = repo.upsertEntry(parsed.data as SleepDiaryInput);
      return saved;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save entry';
      return reply.code(400).send({ error: message });
    }
  });

  app.delete<{ Params: { date: string } }>('/api/entries/:date', async (request) => {
    const deleted = repo.deleteEntry(request.params.date);
    return { deleted };
  });

  app.get('/api/export/json', async (_request, reply) => {
    const json = repo.exportJson();
    return reply
      .header('Content-Type', 'application/json; charset=utf-8')
      .header('Content-Disposition', 'attachment; filename="sleep-diary-backup.json"')
      .send(json);
  });

  app.get('/api/export/csv', async (_request, reply) => {
    const csv = repo.exportCsv();
    return reply
      .header('Content-Type', 'text/csv; charset=utf-8')
      .header('Content-Disposition', 'attachment; filename="sleep-diary-backup.csv"')
      .send(csv);
  });

  app.get('/api/export/sqlite', async (_request, reply) => {
    const tempPath = path.join(os.tmpdir(), `sleep-diary-backup-${Date.now()}.db`);
    try {
      await repo.backupSqliteFile(tempPath);
      const buffer = await fs.promises.readFile(tempPath);
      return reply
        .header('Content-Type', 'application/x-sqlite3')
        .header('Content-Disposition', 'attachment; filename="sleep-diary-backup.db"')
        .send(buffer);
    } finally {
      await fs.promises.unlink(tempPath).catch(() => {});
    }
  });

  const clientDist = path.resolve(process.cwd(), 'dist', 'client');
  if (fs.existsSync(clientDist)) {
    app.register(fastifyStatic, {
      root: clientDist,
      prefix: '/',
    });
  }

  return app;
}
