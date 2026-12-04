import { Pool, PoolClient } from 'pg';

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS clients (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  cpf_cnpj TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  whatsapp TEXT,
  secondary_phone TEXT,
  email TEXT NOT NULL DEFAULT '',
  address TEXT,
  created_at TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL DEFAULT 'Sistema',
  updated_at TEXT,
  updated_by TEXT,
  client_group TEXT,
  animal_count INTEGER NOT NULL DEFAULT 0,
  how_found TEXT,
  balance NUMERIC(12, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'ATIVO'
);

CREATE INDEX IF NOT EXISTS idx_clients_status ON clients (status);
CREATE INDEX IF NOT EXISTS idx_clients_name ON clients (name);

CREATE TABLE IF NOT EXISTS animals (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  client_id INTEGER NOT NULL DEFAULT 0,
  client_name TEXT NOT NULL DEFAULT '',
  species TEXT NOT NULL DEFAULT 'Canino',
  breed TEXT NOT NULL DEFAULT 'SRD',
  sex TEXT NOT NULL DEFAULT 'Fêmea',
  age_text TEXT NOT NULL DEFAULT '',
  size TEXT NOT NULL DEFAULT 'Porte Pequeno',
  coat TEXT NOT NULL DEFAULT '',
  created_at TEXT,
  weight_kg NUMERIC(10, 3),
  weight_date TEXT,
  microchip TEXT,
  tutor_contact TEXT,
  birthday TEXT,
  is_birthday_today BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'ATIVO'
);

CREATE INDEX IF NOT EXISTS idx_animals_client_id ON animals (client_id);
CREATE INDEX IF NOT EXISTS idx_animals_species ON animals (species);

CREATE TABLE IF NOT EXISTS financial_entries (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  date TEXT NOT NULL DEFAULT '',
  full_date TEXT NOT NULL DEFAULT '',
  due_date TEXT,
  paid_date TEXT,
  raw_status TEXT,
  type TEXT NOT NULL,
  status TEXT NOT NULL,
  description TEXT NOT NULL,
  sub_description TEXT NOT NULL DEFAULT '',
  cash_register TEXT NOT NULL DEFAULT 'Caixa Geral',
  payment_method TEXT NOT NULL DEFAULT '',
  account TEXT NOT NULL DEFAULT '',
  installment TEXT,
  gross_value NUMERIC(12, 2),
  discount NUMERIC(12, 2),
  fees NUMERIC(12, 2),
  net_value NUMERIC(12, 2) NOT NULL DEFAULT 0,
  entry_group TEXT,
  category TEXT
);

CREATE INDEX IF NOT EXISTS idx_financial_full_date ON financial_entries (full_date DESC);
CREATE INDEX IF NOT EXISTS idx_financial_type ON financial_entries (type);

CREATE TABLE IF NOT EXISTS commissions (
  id INTEGER PRIMARY KEY,
  user_name TEXT NOT NULL,
  date TEXT NOT NULL DEFAULT '',
  time TEXT NOT NULL DEFAULT '',
  product_code TEXT NOT NULL DEFAULT '',
  product_name TEXT NOT NULL DEFAULT '',
  group_code TEXT NOT NULL DEFAULT '',
  group_name TEXT NOT NULL DEFAULT '',
  fin_mov_code TEXT NOT NULL DEFAULT '',
  payment_status TEXT NOT NULL DEFAULT '',
  qty NUMERIC(10, 2) NOT NULL DEFAULT 0,
  total_value NUMERIC(12, 2) NOT NULL DEFAULT 0,
  cost_value NUMERIC(12, 2) NOT NULL DEFAULT 0,
  client_name TEXT NOT NULL DEFAULT '',
  animal_name TEXT NOT NULL DEFAULT '',
  type TEXT NOT NULL DEFAULT '',
  reason TEXT NOT NULL DEFAULT '',
  percentage NUMERIC(8, 2) NOT NULL DEFAULT 0,
  commission_value NUMERIC(12, 2) NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_commissions_user ON commissions (user_name);
CREATE INDEX IF NOT EXISTS idx_commissions_date ON commissions (date);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY,
  barcode TEXT,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'Prod',
  group_code TEXT,
  group_name TEXT NOT NULL DEFAULT 'Geral',
  brand TEXT,
  unit TEXT,
  supplier TEXT,
  stock NUMERIC(14, 3),
  min_stock NUMERIC(14, 3),
  max_stock NUMERIC(14, 3),
  stock_alert_status TEXT,
  fractionated BOOLEAN NOT NULL DEFAULT FALSE,
  cost_price NUMERIC(12, 2) NOT NULL DEFAULT 0,
  profit_margin NUMERIC(10, 2) NOT NULL DEFAULT 0,
  sale_price NUMERIC(12, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'ATIVO'
);

CREATE INDEX IF NOT EXISTS idx_products_type ON products (type);
CREATE INDEX IF NOT EXISTS idx_products_group ON products (group_name);
CREATE INDEX IF NOT EXISTS idx_products_alert ON products (stock_alert_status);

CREATE TABLE IF NOT EXISTS hospitalization_records (
  id INTEGER PRIMARY KEY,
  animal_id INTEGER NOT NULL DEFAULT 0,
  animal_name TEXT NOT NULL,
  species TEXT NOT NULL DEFAULT '',
  breed TEXT NOT NULL DEFAULT '',
  size TEXT NOT NULL DEFAULT '',
  weight_kg NUMERIC(10, 3),
  client_id INTEGER NOT NULL DEFAULT 0,
  client_name TEXT NOT NULL DEFAULT '',
  box_label TEXT NOT NULL DEFAULT '',
  admitted_at TEXT NOT NULL DEFAULT '',
  admitted_by TEXT NOT NULL DEFAULT '',
  discharged_at TEXT NOT NULL DEFAULT '',
  discharged_by TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_hosp_animal_id ON hospitalization_records (animal_id);
CREATE INDEX IF NOT EXISTS idx_hosp_client_id ON hospitalization_records (client_id);
CREATE INDEX IF NOT EXISTS idx_hosp_box ON hospitalization_records (box_label);

CREATE TABLE IF NOT EXISTS clinic_collections (
  collection_key TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

export async function ensureSchema(db: Pool | PoolClient): Promise<void> {
  await db.query(SCHEMA_SQL);
}
