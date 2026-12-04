import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { getPool, isDatabaseConfigured } from './src/db/pool';
import { ensureSchema } from './src/db/schema';
import {
  ALLOWED_COLLECTION_KEYS,
  fetchAllBootstrapData,
  upsertAnimalsBatch,
  upsertClientsBatch,
  upsertCollection,
  upsertCommissionsBatch,
  upsertFinancialEntriesBatch,
  upsertHospitalizationRecordsBatch,
  upsertProductsBatch,
} from './src/db/repository';
import { seedDatabase } from './src/db/seed';
import type {
  Animal,
  Client,
  CommissionRecord,
  FinancialEntry,
  HospitalizationRecord,
  ProductService,
} from './src/types/clinic';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

let dbReady = false;
let dbInitPromise: Promise<boolean> | null = null;

async function initDatabase(): Promise<boolean> {
  if (!isDatabaseConfigured()) {
    return false;
  }
  if (dbReady) return true;
  if (dbInitPromise) return dbInitPromise;

  dbInitPromise = (async () => {
    try {
      const pool = getPool();
      await ensureSchema(pool);
      const [clientsCountRes, productsCountRes, hospCountRes] = await Promise.all([
        pool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM clients'),
        pool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM products'),
        pool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM hospitalization_records'),
      ]);
      const clientCount = parseInt(clientsCountRes.rows[0]?.count ?? '0', 10);
      const productCount = parseInt(productsCountRes.rows[0]?.count ?? '0', 10);
      const hospCount = parseInt(hospCountRes.rows[0]?.count ?? '0', 10);
      if (clientCount === 0 || productCount === 0 || hospCount === 0) {
        const seeded = await seedDatabase(false);
        console.log('VetFlow PostgreSQL auto-seeded:', JSON.stringify(seeded));
      }
      dbReady = true;
      return true;
    } catch (err) {
      console.error('PostgreSQL initialization warning:', err instanceof Error ? err.message : 'connection failed');
      dbInitPromise = null;
      return false;
    }
  })();

  return dbInitPromise;
}

function parsePositiveInt(raw: unknown): number | null {
  const n = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));

  // Start DB initialization non-blocking so port 3000 binds immediately
  void initDatabase();

  app.get('/api/health', async (_req: Request, res: Response) => {
    const configured = isDatabaseConfigured();
    if (!configured) {
      res.json({ ok: true, databaseConfigured: false, databaseConnected: false });
      return;
    }
    const connected = await initDatabase();
    res.json({ ok: true, databaseConfigured: true, databaseConnected: connected });
  });

  app.get('/api/bootstrap', async (_req: Request, res: Response) => {
    const connected = await initDatabase();
    if (!connected) {
      res.status(503).json({ error: 'PostgreSQL não configurado ou indisponível no momento.' });
      return;
    }
    try {
      const data = await fetchAllBootstrapData(getPool());
      res.json({ source: 'postgres', ...data });
    } catch (err) {
      console.error('GET /api/bootstrap error:', err instanceof Error ? err.message : 'unknown');
      res.status(500).json({ error: 'Erro ao carregar dados do banco de dados.' });
    }
  });

  app.post('/api/clients', async (req: Request, res: Response) => {
    const connected = await initDatabase();
    if (!connected) {
      res.status(503).json({ error: 'Banco de dados indisponível.' });
      return;
    }
    const body = req.body as Partial<Client> | undefined;
    const id = parsePositiveInt(body?.id);
    if (!id || typeof body?.name !== 'string' || body.name.trim().length === 0) {
      res.status(400).json({ error: 'Dados de cliente inválidos.' });
      return;
    }
    try {
      await upsertClientsBatch(getPool(), [body as Client], false);
      res.status(201).json({ ok: true, id });
    } catch (err) {
      console.error('POST /api/clients error:', err instanceof Error ? err.message : 'unknown');
      res.status(500).json({ error: 'Erro ao salvar cliente.' });
    }
  });

  app.put('/api/clients/:id', async (req: Request, res: Response) => {
    const connected = await initDatabase();
    if (!connected) {
      res.status(503).json({ error: 'Banco de dados indisponível.' });
      return;
    }
    const id = parsePositiveInt(req.params.id);
    const body = req.body as Partial<Client> | undefined;
    if (!id || typeof body?.name !== 'string' || body.name.trim().length === 0) {
      res.status(400).json({ error: 'Dados de cliente inválidos.' });
      return;
    }
    try {
      await upsertClientsBatch(getPool(), [{ ...(body as Client), id }], false);
      res.json({ ok: true, id });
    } catch (err) {
      console.error('PUT /api/clients/:id error:', err instanceof Error ? err.message : 'unknown');
      res.status(500).json({ error: 'Erro ao atualizar cliente.' });
    }
  });

  app.post('/api/animals', async (req: Request, res: Response) => {
    const connected = await initDatabase();
    if (!connected) {
      res.status(503).json({ error: 'Banco de dados indisponível.' });
      return;
    }
    const body = req.body as Partial<Animal> | undefined;
    const id = parsePositiveInt(body?.id);
    if (!id || typeof body?.name !== 'string' || body.name.trim().length === 0) {
      res.status(400).json({ error: 'Dados de animal inválidos.' });
      return;
    }
    try {
      await upsertAnimalsBatch(getPool(), [body as Animal], false);
      res.status(201).json({ ok: true, id });
    } catch (err) {
      console.error('POST /api/animals error:', err instanceof Error ? err.message : 'unknown');
      res.status(500).json({ error: 'Erro ao salvar animal.' });
    }
  });

  app.put('/api/animals/:id', async (req: Request, res: Response) => {
    const connected = await initDatabase();
    if (!connected) {
      res.status(503).json({ error: 'Banco de dados indisponível.' });
      return;
    }
    const id = parsePositiveInt(req.params.id);
    const body = req.body as Partial<Animal> | undefined;
    if (!id || typeof body?.name !== 'string' || body.name.trim().length === 0) {
      res.status(400).json({ error: 'Dados de animal inválidos.' });
      return;
    }
    try {
      await upsertAnimalsBatch(getPool(), [{ ...(body as Animal), id }], false);
      res.json({ ok: true, id });
    } catch (err) {
      console.error('PUT /api/animals/:id error:', err instanceof Error ? err.message : 'unknown');
      res.status(500).json({ error: 'Erro ao atualizar animal.' });
    }
  });

  app.post('/api/financial', async (req: Request, res: Response) => {
    const connected = await initDatabase();
    if (!connected) {
      res.status(503).json({ error: 'Banco de dados indisponível.' });
      return;
    }
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : req.body ? [req.body] : [];
    const validItems = rawItems.filter(
      (e: unknown): e is FinancialEntry =>
        Boolean(e) &&
        typeof (e as FinancialEntry).id === 'string' &&
        typeof (e as FinancialEntry).description === 'string' &&
        typeof (e as FinancialEntry).netValue === 'number'
    );
    if (validItems.length === 0) {
      res.status(400).json({ error: 'Lançamento financeiro inválido.' });
      return;
    }
    try {
      await upsertFinancialEntriesBatch(getPool(), validItems, false);
      res.status(201).json({ ok: true, count: validItems.length });
    } catch (err) {
      console.error('POST /api/financial error:', err instanceof Error ? err.message : 'unknown');
      res.status(500).json({ error: 'Erro ao salvar lançamento financeiro.' });
    }
  });

  app.post('/api/products', async (req: Request, res: Response) => {
    const connected = await initDatabase();
    if (!connected) {
      res.status(503).json({ error: 'Banco de dados indisponível.' });
      return;
    }
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : req.body ? [req.body] : [];
    const validItems = rawItems.filter(
      (p: unknown): p is ProductService =>
        Boolean(p) &&
        parsePositiveInt((p as ProductService).id) !== null &&
        typeof (p as ProductService).name === 'string' &&
        (p as ProductService).name.trim().length > 0
    );
    if (validItems.length === 0) {
      res.status(400).json({ error: 'Dados de produto/serviço inválidos.' });
      return;
    }
    try {
      await upsertProductsBatch(getPool(), validItems, false);
      res.status(201).json({ ok: true, count: validItems.length });
    } catch (err) {
      console.error('POST /api/products error:', err instanceof Error ? err.message : 'unknown');
      res.status(500).json({ error: 'Erro ao salvar produto/serviço.' });
    }
  });

  app.put('/api/products/:id', async (req: Request, res: Response) => {
    const connected = await initDatabase();
    if (!connected) {
      res.status(503).json({ error: 'Banco de dados indisponível.' });
      return;
    }
    const id = parsePositiveInt(req.params.id);
    const body = req.body as Partial<ProductService> | undefined;
    if (!id || typeof body?.name !== 'string' || body.name.trim().length === 0) {
      res.status(400).json({ error: 'Dados de produto/serviço inválidos.' });
      return;
    }
    try {
      await upsertProductsBatch(getPool(), [{ ...(body as ProductService), id }], false);
      res.json({ ok: true, id });
    } catch (err) {
      console.error('PUT /api/products/:id error:', err instanceof Error ? err.message : 'unknown');
      res.status(500).json({ error: 'Erro ao atualizar produto/serviço.' });
    }
  });

  app.post('/api/hospitalizations', async (req: Request, res: Response) => {
    const connected = await initDatabase();
    if (!connected) {
      res.status(503).json({ error: 'Banco de dados indisponível.' });
      return;
    }
    const body = req.body as Partial<HospitalizationRecord> | undefined;
    const id = parsePositiveInt(body?.id);
    if (!id || typeof body?.animalName !== 'string' || body.animalName.trim().length === 0) {
      res.status(400).json({ error: 'Dados de internação inválidos.' });
      return;
    }
    try {
      await upsertHospitalizationRecordsBatch(getPool(), [body as HospitalizationRecord], false);
      res.status(201).json({ ok: true, id });
    } catch (err) {
      console.error('POST /api/hospitalizations error:', err instanceof Error ? err.message : 'unknown');
      res.status(500).json({ error: 'Erro ao salvar registro de internação.' });
    }
  });

  app.post('/api/import/:kind', async (req: Request, res: Response) => {
    const connected = await initDatabase();
    if (!connected) {
      res.status(503).json({ error: 'Banco de dados indisponível.' });
      return;
    }
    const kind = String(req.params.kind || '');
    const items = req.body?.items;
    if (!Array.isArray(items) || items.length === 0 || items.length > 100000) {
      res.status(400).json({ error: 'Lista de registros inválida para importação.' });
      return;
    }

    const dbClient = await getPool().connect();
    try {
      await dbClient.query('BEGIN');
      if (kind === 'clients') {
        await upsertClientsBatch(dbClient, items as Client[], true);
      } else if (kind === 'animals') {
        await upsertAnimalsBatch(dbClient, items as Animal[], true);
      } else if (kind === 'financial') {
        await upsertFinancialEntriesBatch(dbClient, items as FinancialEntry[], true);
      } else if (kind === 'commissions') {
        await upsertCommissionsBatch(dbClient, items as CommissionRecord[], true);
      } else if (kind === 'products') {
        await upsertProductsBatch(dbClient, items as ProductService[], true);
      } else if (kind === 'hospitalizations') {
        await upsertHospitalizationRecordsBatch(dbClient, items as HospitalizationRecord[], true);
      } else {
        await dbClient.query('ROLLBACK');
        res.status(400).json({ error: 'Tipo de importação inválido.' });
        return;
      }
      await dbClient.query('COMMIT');
      res.json({ ok: true, kind, count: items.length });
    } catch (err) {
      await dbClient.query('ROLLBACK');
      console.error(`POST /api/import/${kind} error:`, err instanceof Error ? err.message : 'unknown');
      res.status(500).json({ error: 'Erro ao importar registros no banco de dados.' });
    } finally {
      dbClient.release();
    }
  });

  app.put('/api/clinic-state', async (req: Request, res: Response) => {
    const connected = await initDatabase();
    if (!connected) {
      res.status(503).json({ error: 'Banco de dados indisponível.' });
      return;
    }
    const payload = req.body as Record<string, unknown> | undefined;
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      res.status(400).json({ error: 'Payload inválido.' });
      return;
    }
    const entries = Object.entries(payload).filter(([k]) => ALLOWED_COLLECTION_KEYS.has(k));
    if (entries.length === 0) {
      res.status(400).json({ error: 'Nenhuma coleção válida informada.' });
      return;
    }

    const dbClient = await getPool().connect();
    try {
      await dbClient.query('BEGIN');
      for (const [key, value] of entries) {
        await upsertCollection(dbClient, key, value);
      }
      await dbClient.query('COMMIT');
      res.json({ ok: true, updatedKeys: entries.map(([k]) => k) });
    } catch (err) {
      await dbClient.query('ROLLBACK');
      console.error('PUT /api/clinic-state error:', err instanceof Error ? err.message : 'unknown');
      res.status(500).json({ error: 'Erro ao salvar estado operacional.' });
    } finally {
      dbClient.release();
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VetFlow server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start VetFlow server:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
