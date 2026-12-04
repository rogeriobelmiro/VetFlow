import { Pool, PoolClient } from 'pg';
import {
  Animal,
  Client,
  CommissionRecord,
  FinancialEntry,
  HospitalizationRecord,
  ProductService,
} from '../types/clinic';

export const ALLOWED_COLLECTION_KEYS = new Set([
  'settings',
  'medicalRecords',
  'vaccines',
  'appointments',
  'boxes',
  'cashRegisters',
  'purchases',
  'quotes',
  'complements',
  'messageTemplates',
  'sentMessages',
  'grooming',
  'fiscalDocs',
  'configRegistries',
]);

function toNumber(v: unknown): number {
  const n = typeof v === 'number' ? v : parseFloat(String(v ?? '0'));
  return Number.isFinite(n) ? n : 0;
}

function toOptionalNumber(v: unknown): number | undefined {
  if (v === null || v === undefined || v === '') return undefined;
  const n = typeof v === 'number' ? v : parseFloat(String(v));
  return Number.isFinite(n) ? n : undefined;
}

export async function upsertClientsBatch(db: Pool | PoolClient, clients: Client[], replaceAll = false): Promise<void> {
  if (replaceAll) {
    await db.query('TRUNCATE TABLE clients');
  }
  const chunkSize = 400;
  const cols = 17;

  for (let start = 0; start < clients.length; start += chunkSize) {
    const slice = clients.slice(start, start + chunkSize);
    const values: unknown[] = [];
    const placeholders: string[] = [];

    for (let i = 0; i < slice.length; i++) {
      const c = slice[i];
      const base = i * cols;
      placeholders.push(
        `($${base + 1},$${base + 2},$${base + 3},$${base + 4},$${base + 5},$${base + 6},$${base + 7},$${base + 8},$${base + 9},$${base + 10},$${base + 11},$${base + 12},$${base + 13},$${base + 14},$${base + 15},$${base + 16},$${base + 17})`
      );
      values.push(
        c.id,
        c.name,
        c.cpfCnpj ?? '',
        c.phone ?? '',
        c.whatsapp ?? null,
        c.secondaryPhone ?? null,
        c.email ?? '',
        c.address ?? null,
        c.createdAt ?? '',
        c.createdBy ?? 'Sistema',
        c.updatedAt ?? null,
        c.updatedBy ?? null,
        c.group ?? null,
        c.animalCount ?? 0,
        c.howFound ?? null,
        c.balance ?? 0,
        c.status ?? 'ATIVO'
      );
    }

    await db.query(
      `INSERT INTO clients (
        id, name, cpf_cnpj, phone, whatsapp, secondary_phone, email, address,
        created_at, created_by, updated_at, updated_by, client_group,
        animal_count, how_found, balance, status
      ) VALUES ${placeholders.join(',')}
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        cpf_cnpj = EXCLUDED.cpf_cnpj,
        phone = EXCLUDED.phone,
        whatsapp = EXCLUDED.whatsapp,
        secondary_phone = EXCLUDED.secondary_phone,
        email = EXCLUDED.email,
        address = EXCLUDED.address,
        created_at = EXCLUDED.created_at,
        created_by = EXCLUDED.created_by,
        updated_at = EXCLUDED.updated_at,
        updated_by = EXCLUDED.updated_by,
        client_group = EXCLUDED.client_group,
        animal_count = EXCLUDED.animal_count,
        how_found = EXCLUDED.how_found,
        balance = EXCLUDED.balance,
        status = EXCLUDED.status`,
      values
    );
  }
}

export async function upsertAnimalsBatch(db: Pool | PoolClient, animals: Animal[], replaceAll = false): Promise<void> {
  if (replaceAll) {
    await db.query('TRUNCATE TABLE animals');
  }
  const chunkSize = 400;
  const cols = 18;

  for (let start = 0; start < animals.length; start += chunkSize) {
    const slice = animals.slice(start, start + chunkSize);
    const values: unknown[] = [];
    const placeholders: string[] = [];

    for (let i = 0; i < slice.length; i++) {
      const a = slice[i];
      const base = i * cols;
      placeholders.push(
        `($${base + 1},$${base + 2},$${base + 3},$${base + 4},$${base + 5},$${base + 6},$${base + 7},$${base + 8},$${base + 9},$${base + 10},$${base + 11},$${base + 12},$${base + 13},$${base + 14},$${base + 15},$${base + 16},$${base + 17},$${base + 18})`
      );
      values.push(
        a.id,
        a.name,
        a.clientId ?? 0,
        a.clientName ?? '',
        a.species ?? 'Canino',
        a.breed ?? 'SRD',
        a.sex ?? 'Fêmea',
        a.ageText ?? '',
        a.size ?? 'Porte Pequeno',
        a.coat ?? '',
        a.createdAt ?? null,
        a.weightKg ?? null,
        a.weightDate ?? null,
        a.microchip ?? null,
        a.tutorContact ?? null,
        a.birthday ?? null,
        Boolean(a.isBirthdayToday),
        a.status ?? 'ATIVO'
      );
    }

    await db.query(
      `INSERT INTO animals (
        id, name, client_id, client_name, species, breed, sex, age_text, size, coat,
        created_at, weight_kg, weight_date, microchip, tutor_contact, birthday,
        is_birthday_today, status
      ) VALUES ${placeholders.join(',')}
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        client_id = EXCLUDED.client_id,
        client_name = EXCLUDED.client_name,
        species = EXCLUDED.species,
        breed = EXCLUDED.breed,
        sex = EXCLUDED.sex,
        age_text = EXCLUDED.age_text,
        size = EXCLUDED.size,
        coat = EXCLUDED.coat,
        created_at = EXCLUDED.created_at,
        weight_kg = EXCLUDED.weight_kg,
        weight_date = EXCLUDED.weight_date,
        microchip = EXCLUDED.microchip,
        tutor_contact = EXCLUDED.tutor_contact,
        birthday = EXCLUDED.birthday,
        is_birthday_today = EXCLUDED.is_birthday_today,
        status = EXCLUDED.status`,
      values
    );
  }
}

export async function upsertFinancialEntriesBatch(
  db: Pool | PoolClient,
  entries: FinancialEntry[],
  replaceAll = false
): Promise<void> {
  if (replaceAll) {
    await db.query('TRUNCATE TABLE financial_entries');
  }
  const chunkSize = 350;
  const cols = 21;

  for (let start = 0; start < entries.length; start += chunkSize) {
    const slice = entries.slice(start, start + chunkSize);
    const values: unknown[] = [];
    const placeholders: string[] = [];

    for (let i = 0; i < slice.length; i++) {
      const e = slice[i];
      const base = i * cols;
      placeholders.push(
        `($${base + 1},$${base + 2},$${base + 3},$${base + 4},$${base + 5},$${base + 6},$${base + 7},$${base + 8},$${base + 9},$${base + 10},$${base + 11},$${base + 12},$${base + 13},$${base + 14},$${base + 15},$${base + 16},$${base + 17},$${base + 18},$${base + 19},$${base + 20},$${base + 21})`
      );
      values.push(
        e.id,
        start + i,
        e.date ?? '',
        e.fullDate ?? '',
        e.dueDate ?? null,
        e.paidDate ?? null,
        e.rawStatus ?? null,
        e.type,
        e.status,
        e.description,
        e.subDescription ?? '',
        e.cashRegister ?? 'Caixa Geral',
        e.paymentMethod ?? '',
        e.account ?? '',
        e.installment ?? null,
        e.grossValue ?? null,
        e.discount ?? null,
        e.fees ?? null,
        e.netValue ?? 0,
        e.group ?? null,
        e.category ?? null
      );
    }

    await db.query(
      `INSERT INTO financial_entries (
        id, sort_order, date, full_date, due_date, paid_date, raw_status,
        type, status, description, sub_description, cash_register, payment_method,
        account, installment, gross_value, discount, fees, net_value, entry_group, category
      ) VALUES ${placeholders.join(',')}
      ON CONFLICT (id) DO UPDATE SET
        sort_order = EXCLUDED.sort_order,
        date = EXCLUDED.date,
        full_date = EXCLUDED.full_date,
        due_date = EXCLUDED.due_date,
        paid_date = EXCLUDED.paid_date,
        raw_status = EXCLUDED.raw_status,
        type = EXCLUDED.type,
        status = EXCLUDED.status,
        description = EXCLUDED.description,
        sub_description = EXCLUDED.sub_description,
        cash_register = EXCLUDED.cash_register,
        payment_method = EXCLUDED.payment_method,
        account = EXCLUDED.account,
        installment = EXCLUDED.installment,
        gross_value = EXCLUDED.gross_value,
        discount = EXCLUDED.discount,
        fees = EXCLUDED.fees,
        net_value = EXCLUDED.net_value,
        entry_group = EXCLUDED.entry_group,
        category = EXCLUDED.category`,
      values
    );
  }
}

export async function upsertCommissionsBatch(
  db: Pool | PoolClient,
  records: CommissionRecord[],
  replaceAll = false
): Promise<void> {
  if (replaceAll) {
    await db.query('TRUNCATE TABLE commissions');
  }
  const chunkSize = 500;
  const cols = 19;

  for (let start = 0; start < records.length; start += chunkSize) {
    const slice = records.slice(start, start + chunkSize);
    const values: unknown[] = [];
    const placeholders: string[] = [];

    for (let i = 0; i < slice.length; i++) {
      const c = slice[i];
      const base = i * cols;
      placeholders.push(
        `($${base + 1},$${base + 2},$${base + 3},$${base + 4},$${base + 5},$${base + 6},$${base + 7},$${base + 8},$${base + 9},$${base + 10},$${base + 11},$${base + 12},$${base + 13},$${base + 14},$${base + 15},$${base + 16},$${base + 17},$${base + 18},$${base + 19})`
      );
      values.push(
        c.id,
        c.user,
        c.date ?? '',
        c.time ?? '',
        c.productCode ?? '',
        c.productName ?? '',
        c.groupCode ?? '',
        c.group ?? '',
        c.finMovCode ?? '',
        c.paymentStatus ?? '',
        c.qty ?? 0,
        c.totalValue ?? 0,
        c.costValue ?? 0,
        c.clientName ?? '',
        c.animalName ?? '',
        c.type ?? '',
        c.reason ?? '',
        c.percentage ?? 0,
        c.commissionValue ?? 0
      );
    }

    await db.query(
      `INSERT INTO commissions (
        id, user_name, date, time, product_code, product_name, group_code, group_name,
        fin_mov_code, payment_status, qty, total_value, cost_value, client_name,
        animal_name, type, reason, percentage, commission_value
      ) VALUES ${placeholders.join(',')}
      ON CONFLICT (id) DO UPDATE SET
        user_name = EXCLUDED.user_name,
        date = EXCLUDED.date,
        time = EXCLUDED.time,
        product_code = EXCLUDED.product_code,
        product_name = EXCLUDED.product_name,
        group_code = EXCLUDED.group_code,
        group_name = EXCLUDED.group_name,
        fin_mov_code = EXCLUDED.fin_mov_code,
        payment_status = EXCLUDED.payment_status,
        qty = EXCLUDED.qty,
        total_value = EXCLUDED.total_value,
        cost_value = EXCLUDED.cost_value,
        client_name = EXCLUDED.client_name,
        animal_name = EXCLUDED.animal_name,
        type = EXCLUDED.type,
        reason = EXCLUDED.reason,
        percentage = EXCLUDED.percentage,
        commission_value = EXCLUDED.commission_value`,
      values
    );
  }
}

export async function upsertProductsBatch(
  db: Pool | PoolClient,
  products: ProductService[],
  replaceAll = false
): Promise<void> {
  if (replaceAll) {
    await db.query('TRUNCATE TABLE products');
  }
  const chunkSize = 400;
  const cols = 18;

  for (let start = 0; start < products.length; start += chunkSize) {
    const slice = products.slice(start, start + chunkSize);
    const values: unknown[] = [];
    const placeholders: string[] = [];

    for (let i = 0; i < slice.length; i++) {
      const p = slice[i];
      const base = i * cols;
      placeholders.push(
        `($${base + 1},$${base + 2},$${base + 3},$${base + 4},$${base + 5},$${base + 6},$${base + 7},$${base + 8},$${base + 9},$${base + 10},$${base + 11},$${base + 12},$${base + 13},$${base + 14},$${base + 15},$${base + 16},$${base + 17},$${base + 18})`
      );
      values.push(
        p.id,
        p.barcode ?? null,
        p.name,
        p.type === 'Serv' ? 'Serv' : 'Prod',
        p.groupCode ?? null,
        p.group ?? 'Geral',
        p.brand ?? null,
        p.unit ?? null,
        p.supplier ?? null,
        p.stock === null || p.stock === undefined ? null : p.stock,
        p.minStock ?? null,
        p.maxStock ?? null,
        p.stockAlertStatus ?? null,
        Boolean(p.fractionated),
        p.costPrice ?? 0,
        p.profitMargin ?? 0,
        p.salePrice ?? 0,
        p.status === 'INATIVO' ? 'INATIVO' : 'ATIVO'
      );
    }

    await db.query(
      `INSERT INTO products (
        id, barcode, name, type, group_code, group_name, brand, unit, supplier,
        stock, min_stock, max_stock, stock_alert_status, fractionated,
        cost_price, profit_margin, sale_price, status
      ) VALUES ${placeholders.join(',')}
      ON CONFLICT (id) DO UPDATE SET
        barcode = EXCLUDED.barcode,
        name = EXCLUDED.name,
        type = EXCLUDED.type,
        group_code = EXCLUDED.group_code,
        group_name = EXCLUDED.group_name,
        brand = EXCLUDED.brand,
        unit = EXCLUDED.unit,
        supplier = EXCLUDED.supplier,
        stock = EXCLUDED.stock,
        min_stock = EXCLUDED.min_stock,
        max_stock = EXCLUDED.max_stock,
        stock_alert_status = EXCLUDED.stock_alert_status,
        fractionated = EXCLUDED.fractionated,
        cost_price = EXCLUDED.cost_price,
        profit_margin = EXCLUDED.profit_margin,
        sale_price = EXCLUDED.sale_price,
        status = EXCLUDED.status`,
      values
    );
  }
}

export async function upsertHospitalizationRecordsBatch(
  db: Pool | PoolClient,
  records: HospitalizationRecord[],
  replaceAll = false
): Promise<void> {
  if (replaceAll) {
    await db.query('TRUNCATE TABLE hospitalization_records');
  }
  const chunkSize = 400;
  const cols = 14;

  for (let start = 0; start < records.length; start += chunkSize) {
    const slice = records.slice(start, start + chunkSize);
    const values: unknown[] = [];
    const placeholders: string[] = [];

    for (let i = 0; i < slice.length; i++) {
      const h = slice[i];
      const base = i * cols;
      placeholders.push(
        `($${base + 1},$${base + 2},$${base + 3},$${base + 4},$${base + 5},$${base + 6},$${base + 7},$${base + 8},$${base + 9},$${base + 10},$${base + 11},$${base + 12},$${base + 13},$${base + 14})`
      );
      values.push(
        h.id,
        h.animalId ?? 0,
        h.animalName,
        h.species ?? '',
        h.breed ?? '',
        h.size ?? '',
        h.weightKg ?? null,
        h.clientId ?? 0,
        h.clientName ?? '',
        h.boxLabel ?? '',
        h.admittedAt ?? '',
        h.admittedBy ?? '',
        h.dischargedAt ?? '',
        h.dischargedBy ?? ''
      );
    }

    await db.query(
      `INSERT INTO hospitalization_records (
        id, animal_id, animal_name, species, breed, size, weight_kg,
        client_id, client_name, box_label, admitted_at, admitted_by,
        discharged_at, discharged_by
      ) VALUES ${placeholders.join(',')}
      ON CONFLICT (id) DO UPDATE SET
        animal_id = EXCLUDED.animal_id,
        animal_name = EXCLUDED.animal_name,
        species = EXCLUDED.species,
        breed = EXCLUDED.breed,
        size = EXCLUDED.size,
        weight_kg = EXCLUDED.weight_kg,
        client_id = EXCLUDED.client_id,
        client_name = EXCLUDED.client_name,
        box_label = EXCLUDED.box_label,
        admitted_at = EXCLUDED.admitted_at,
        admitted_by = EXCLUDED.admitted_by,
        discharged_at = EXCLUDED.discharged_at,
        discharged_by = EXCLUDED.discharged_by`,
      values
    );
  }
}

export async function upsertCollection(db: Pool | PoolClient, key: string, payload: unknown): Promise<void> {
  if (!ALLOWED_COLLECTION_KEYS.has(key)) {
    throw new Error(`Invalid collection key: ${key}`);
  }
  await db.query(
    `INSERT INTO clinic_collections (collection_key, payload, updated_at)
     VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (collection_key) DO UPDATE SET
       payload = EXCLUDED.payload,
       updated_at = NOW()`,
    [key, JSON.stringify(payload)]
  );
}

export async function fetchAllBootstrapData(db: Pool) {
  const [
    clientsRes,
    animalsRes,
    financialRes,
    commissionsRes,
    productsRes,
    hospRes,
    collectionsRes,
  ] = await Promise.all([
    db.query('SELECT * FROM clients ORDER BY id DESC'),
    db.query('SELECT * FROM animals ORDER BY id DESC'),
    db.query('SELECT * FROM financial_entries ORDER BY sort_order ASC, full_date DESC'),
    db.query('SELECT * FROM commissions ORDER BY id ASC'),
    db.query('SELECT * FROM products ORDER BY name ASC'),
    db.query('SELECT * FROM hospitalization_records ORDER BY id ASC'),
    db.query('SELECT collection_key, payload FROM clinic_collections'),
  ]);

  const clients: Client[] = clientsRes.rows.map((r) => ({
    id: r.id,
    name: r.name,
    cpfCnpj: r.cpf_cnpj,
    phone: r.phone,
    whatsapp: r.whatsapp ?? undefined,
    secondaryPhone: r.secondary_phone ?? undefined,
    email: r.email,
    address: r.address ?? undefined,
    createdAt: r.created_at,
    createdBy: r.created_by,
    updatedAt: r.updated_at ?? undefined,
    updatedBy: r.updated_by ?? undefined,
    group: r.client_group ?? undefined,
    animalCount: r.animal_count ?? 0,
    howFound: r.how_found ?? undefined,
    balance: toNumber(r.balance),
    status: r.status === 'INATIVO' ? 'INATIVO' : 'ATIVO',
  }));

  const animals: Animal[] = animalsRes.rows.map((r) => ({
    id: r.id,
    name: r.name,
    clientId: r.client_id,
    clientName: r.client_name,
    species: r.species,
    breed: r.breed,
    sex: r.sex,
    ageText: r.age_text,
    size: r.size,
    coat: r.coat,
    createdAt: r.created_at ?? undefined,
    weightKg: toOptionalNumber(r.weight_kg),
    weightDate: r.weight_date ?? undefined,
    microchip: r.microchip ?? undefined,
    tutorContact: r.tutor_contact ?? undefined,
    birthday: r.birthday ?? undefined,
    isBirthdayToday: Boolean(r.is_birthday_today),
    status: r.status === 'ÓBITO' || r.status === 'OBITO' ? 'ÓBITO' : r.status === 'INATIVO' ? 'INATIVO' : 'ATIVO',
  }));

  const financialEntries: FinancialEntry[] = financialRes.rows.map((r) => ({
    id: r.id,
    date: r.date,
    fullDate: r.full_date,
    dueDate: r.due_date ?? undefined,
    paidDate: r.paid_date ?? undefined,
    rawStatus: r.raw_status ?? undefined,
    type: r.type,
    status: r.status,
    description: r.description,
    subDescription: r.sub_description,
    cashRegister: r.cash_register,
    paymentMethod: r.payment_method,
    account: r.account,
    installment: r.installment ?? undefined,
    grossValue: toOptionalNumber(r.gross_value),
    discount: toOptionalNumber(r.discount),
    fees: toOptionalNumber(r.fees),
    netValue: toNumber(r.net_value),
    group: r.entry_group ?? undefined,
    category: r.category ?? undefined,
  }));

  const commissions: CommissionRecord[] = commissionsRes.rows.map((r) => ({
    id: r.id,
    user: r.user_name,
    date: r.date,
    time: r.time,
    productCode: r.product_code,
    productName: r.product_name,
    groupCode: r.group_code,
    group: r.group_name,
    finMovCode: r.fin_mov_code,
    paymentStatus: r.payment_status,
    qty: toNumber(r.qty),
    totalValue: toNumber(r.total_value),
    costValue: toNumber(r.cost_value),
    clientName: r.client_name,
    animalName: r.animal_name,
    type: r.type,
    reason: r.reason,
    percentage: toNumber(r.percentage),
    commissionValue: toNumber(r.commission_value),
  }));

  const products: ProductService[] = productsRes.rows.map((r) => ({
    id: r.id,
    barcode: r.barcode ?? undefined,
    name: r.name,
    type: r.type === 'Serv' ? 'Serv' : 'Prod',
    groupCode: r.group_code ?? undefined,
    group: r.group_name,
    brand: r.brand ?? undefined,
    unit: r.unit ?? undefined,
    supplier: r.supplier ?? undefined,
    stock: r.stock === null || r.stock === undefined ? null : toNumber(r.stock),
    minStock: toOptionalNumber(r.min_stock),
    maxStock: toOptionalNumber(r.max_stock),
    stockAlertStatus: r.stock_alert_status ?? undefined,
    fractionated: Boolean(r.fractionated),
    costPrice: toNumber(r.cost_price),
    profitMargin: toNumber(r.profit_margin),
    salePrice: toNumber(r.sale_price),
    status: r.status === 'INATIVO' ? 'INATIVO' : 'ATIVO',
  }));

  const hospitalizationRecords: HospitalizationRecord[] = hospRes.rows.map((r) => ({
    id: r.id,
    animalId: r.animal_id,
    animalName: r.animal_name,
    species: r.species,
    breed: r.breed,
    size: r.size,
    weightKg: toOptionalNumber(r.weight_kg),
    clientId: r.client_id,
    clientName: r.client_name,
    boxLabel: r.box_label,
    admittedAt: r.admitted_at,
    admittedBy: r.admitted_by,
    dischargedAt: r.discharged_at,
    dischargedBy: r.discharged_by,
  }));

  const collections: Record<string, unknown> = {};
  for (const row of collectionsRes.rows) {
    collections[row.collection_key] = row.payload;
  }

  return {
    clients,
    animals,
    financialEntries,
    commissions,
    products,
    hospitalizationRecords,
    collections,
  };
}
