import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { getPool, closePool } from './pool';
import { ensureSchema } from './schema';
import {
  upsertAnimalsBatch,
  upsertClientsBatch,
  upsertCollection,
  upsertCommissionsBatch,
  upsertFinancialEntriesBatch,
  upsertHospitalizationRecordsBatch,
  upsertProductsBatch,
} from './repository';
import {
  BUNDLED_CSV_FILES,
  mergeInventoryCsv,
  mergeLowStockCsv,
  parseAnimalsCsv,
  parseClientsCsv,
  parseCommissionsCsv,
  parseFinancialExtractCsv,
  parseHospitalizationsCsv,
  parseProductsCsv,
} from '../utils/csvImporter';
import {
  DEFAULT_CONFIG_REGISTRIES,
  DEFAULT_SETTINGS,
  SEED_APPOINTMENTS,
  SEED_BOXES,
  SEED_CASH_REGISTERS,
  SEED_COMPLEMENTS,
  SEED_FISCAL_DOCS,
  SEED_GROOMING,
  SEED_MEDICAL_RECORDS,
  SEED_MESSAGE_TEMPLATES,
  SEED_PRODUCTS,
  SEED_PURCHASES,
  SEED_QUOTES,
  SEED_SENT_MESSAGES,
  SEED_VACCINES,
} from '../data/seedData';

function readPublicCsv(urlPath: string): string {
  const rel = urlPath.replace(/^\/+/, '');
  const fullPath = path.resolve(process.cwd(), 'public', rel);
  if (!fs.existsSync(fullPath)) {
    console.warn(`CSV file not found at ${fullPath}`);
    return '';
  }
  return fs.readFileSync(fullPath, 'utf-8');
}

export async function seedDatabase(forceReplace = false): Promise<{
  clients: number;
  animals: number;
  financialEntries: number;
  commissions: number;
  products: number;
  inventoryMatched: number;
  lowStockMatched: number;
  hospitalizationRecords: number;
  collections: number;
}> {
  const pool = getPool();
  await ensureSchema(pool);

  const clientsCsv = readPublicCsv(BUNDLED_CSV_FILES.clients);
  const animalsCsv = readPublicCsv(BUNDLED_CSV_FILES.animals);
  const financialCsv = readPublicCsv(BUNDLED_CSV_FILES.financial);
  const commissionsCsv = readPublicCsv(BUNDLED_CSV_FILES.commissions);
  const productsCsv = readPublicCsv(BUNDLED_CSV_FILES.products);
  const inventoryCsv = readPublicCsv(BUNDLED_CSV_FILES.inventory);
  const lowStockCsv = readPublicCsv(BUNDLED_CSV_FILES.lowStock);
  const hospitalizationsCsv = readPublicCsv(BUNDLED_CSV_FILES.hospitalizations);

  const clients = parseClientsCsv(clientsCsv);
  const clientNameToId = new Map<string, number>();
  for (const c of clients) {
    clientNameToId.set(c.name.toUpperCase(), c.id);
  }

  const animals = parseAnimalsCsv(animalsCsv, clientNameToId);
  const financialEntries = parseFinancialExtractCsv(financialCsv);
  const commissions = parseCommissionsCsv(commissionsCsv);

  let products = parseProductsCsv(productsCsv);
  if (products.length === 0) {
    products = SEED_PRODUCTS;
  }
  let inventoryMatched = 0;
  let lowStockMatched = 0;
  if (inventoryCsv) {
    const mergedInv = mergeInventoryCsv(products, inventoryCsv);
    products = mergedInv.products;
    inventoryMatched = mergedInv.matchedCount + mergedInv.addedCount;
  }
  if (lowStockCsv) {
    const mergedLow = mergeLowStockCsv(products, lowStockCsv);
    products = mergedLow.products;
    lowStockMatched = mergedLow.matchedCount + mergedLow.addedCount;
  }

  const hospitalizationRecords = parseHospitalizationsCsv(hospitalizationsCsv);

  const collectionsData: Record<string, unknown> = {
    settings: DEFAULT_SETTINGS,
    medicalRecords: SEED_MEDICAL_RECORDS,
    vaccines: SEED_VACCINES,
    appointments: SEED_APPOINTMENTS,
    boxes: SEED_BOXES,
    cashRegisters: SEED_CASH_REGISTERS,
    purchases: SEED_PURCHASES,
    quotes: SEED_QUOTES,
    complements: SEED_COMPLEMENTS,
    messageTemplates: SEED_MESSAGE_TEMPLATES,
    sentMessages: SEED_SENT_MESSAGES,
    grooming: SEED_GROOMING,
    fiscalDocs: SEED_FISCAL_DOCS,
    configRegistries: DEFAULT_CONFIG_REGISTRIES,
  };

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await upsertClientsBatch(client, clients, forceReplace);
    await upsertAnimalsBatch(client, animals, forceReplace);
    await upsertFinancialEntriesBatch(client, financialEntries, forceReplace);
    await upsertCommissionsBatch(client, commissions, forceReplace);
    await upsertProductsBatch(client, products, forceReplace);
    await upsertHospitalizationRecordsBatch(client, hospitalizationRecords, forceReplace);

    for (const [key, payload] of Object.entries(collectionsData)) {
      await upsertCollection(client, key, payload);
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  return {
    clients: clients.length,
    animals: animals.length,
    financialEntries: financialEntries.length,
    commissions: commissions.length,
    products: products.length,
    inventoryMatched,
    lowStockMatched,
    hospitalizationRecords: hospitalizationRecords.length,
    collections: Object.keys(collectionsData).length,
  };
}

// Execute directly when invoked via CLI (`npx tsx src/db/seed.ts`)
const isCli =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  path.resolve(process.argv[1]).endsWith(path.join('db', 'seed.ts'));

if (isCli) {
  seedDatabase(true)
    .then(async (counts) => {
      console.log('VetFlow PostgreSQL seed completed:', JSON.stringify(counts));
      await closePool();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('VetFlow PostgreSQL seed failed:', err instanceof Error ? err.message : String(err));
      await closePool();
      process.exit(1);
    });
}
