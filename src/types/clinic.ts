export type ModuleId =
  | 'painel'
  | 'frente-caixa'
  | 'agenda'
  | 'animais'
  | 'clientes'
  | 'internacao'
  | 'estetica'
  | 'financeiro-caixas'
  | 'financeiro-lancamentos'
  | 'financeiro-comissoes'
  | 'financeiro-fiscal'
  | 'estoque-compras'
  | 'estoque-produtos'
  | 'orcamentos'
  | 'complementos'
  | 'configuracoes'
  | 'mensagens-configurar'
  | 'mensagens-enviadas'
  | 'mensagens-recargas'
  | 'relatorios';

export interface Client {
  id: number;
  name: string;
  cpfCnpj: string;
  phone: string;
  whatsapp?: string;
  secondaryPhone?: string;
  email: string;
  address?: string;
  city?: string;
  group?: string;
  howFound?: string;
  createdBy: string;
  createdAt: string; // e.g. "03/12/26 09:50"
  updatedAt?: string;
  updatedBy?: string;
  animalCount?: number;
  balance: number; // positive means debt / conta em aberto
  status: 'ATIVO' | 'INATIVO';
  birthday?: string; // DD/MM
  notes?: string;
}

export interface MedicalRecord {
  id: string;
  date: string; // DD/MM
  fullDate: string; // DD/MM/YYYY
  time: string;
  type: 'receita' | 'vacina' | 'consulta' | 'exame' | 'internacao' | 'cirurgia';
  description: string;
  details?: string;
  clientId: number;
  clientName: string;
  animalId: number;
  animalName: string;
  contact: string;
  secondaryContact?: string;
  user: string;
}

export interface VaccineProtocol {
  id: string;
  animalId: number;
  animalName: string;
  clientId: number;
  clientName: string;
  vaccine: string;
  dose: string;
  dueDate: string; // DD/MM/YYYY
  appliedDate?: string;
  status: 'Vencido' | 'Agendado' | 'Aplicado';
  responsible: string;
}

export interface Animal {
  id: number;
  name: string;
  clientId: number;
  clientName: string;
  species: 'Canino' | 'Felino' | 'Ave' | 'Roedor' | 'Exótico';
  breed: string;
  sex: 'Macho' | 'Macho Castrado' | 'Fêmea' | 'Fêmea Esterilizada';
  ageText: string;
  size: 'Porte Pequeno' | 'Porte Médio' | 'Porte Grande';
  coat: string;
  weightKg?: number;
  weightDate?: string;
  createdAt?: string;
  tutorContact?: string;
  birthday?: string; // DD/MM
  isBirthdayToday?: boolean;
  status: 'ATIVO' | 'INATIVO' | 'ÓBITO';
  microchip?: string;
  notes?: string;
}

export type AppointmentStatus =
  | 'Emergência'
  | 'Aguardando'
  | 'Finalizado'
  | 'Em atendimento'
  | 'Agendado'
  | 'Não compareceu'
  | 'Cancelado';

export type AgendaCategory =
  | 'Particular'
  | 'Castração'
  | 'Cirurgias'
  | 'Consultas'
  | 'exames internos'
  | 'Imunizações'
  | 'Retornos recepção';

export interface Appointment {
  id: string;
  date: string; // YYYY-MM-DD (e.g. 2026-12-03)
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  category: AgendaCategory;
  subject: string;
  clientId: number;
  clientName: string;
  animalId: number;
  animalName: string;
  responsible: string;
  status: AppointmentStatus;
  notes?: string;
  color?: string;
}

export interface Prescription {
  id: string;
  medication: string;
  dosage: string;
  route: string; // IV, SC, VO, IM
  frequency: string; // 8/8h, 12/12h, 24/24h
  nextTime: string;
  administeredTimes: string[];
  notes?: string;
}

export interface ClinicalEvolution {
  id: string;
  dateTime: string;
  user: string;
  temp?: string;
  hr?: string;
  rr?: string;
  notes: string;
}

export interface HospitalizationBox {
  boxNumber: number;
  label: string; // Box 01 .. Box 17
  occupied: boolean;
  animalId?: number;
  animalName?: string;
  animalSummary?: string;
  weightKg?: number;
  clientId?: number;
  clientName?: string;
  admittedAt?: string;
  durationText?: string;
  situation?: 'Estável' | 'Observação' | 'Crítico';
  diagnosis?: string;
  prescriptions: Prescription[];
  evolutions: ClinicalEvolution[];
}

export interface CashMovement {
  id: string;
  dateTime: string; // DD/MM/YY HH:mm
  user: string;
  type: 'suprimento' | 'venda' | 'despesa' | 'sangria' | 'transferencia';
  description: string;
  subDescription?: string;
  inflow: number;
  outflow: number;
  paymentMethod: string;
  nfseStatus?: 'EMITIDA' | 'NÃO EMITIDA' | '---';
  reversed?: boolean;
  reversedAt?: string;
  reversedBy?: string;
}

export interface CashRegister {
  id: number;
  name: string; // Caixa Geral
  status: 'ABERTO' | 'FECHADO';
  openedAt: string; // DD/MM/YYYY HH:mm
  openedBy: string;
  openingValue: number;
  closedAt?: string;
  closedBy?: string;
  closingSummary?: string;
  movements: CashMovement[];
}

export interface FinancialEntry {
  id: string;
  date: string; // DD/MM
  fullDate: string; // YYYY-MM-DD
  dueDate?: string; // DD/MM/YYYY
  paidDate?: string; // DD/MM/YYYY
  rawStatus?: string; // Pago, Vencido, Transf, Aberto
  type: 'receita' | 'despesa' | 'transferencia_entrada' | 'transferencia_saida';
  status: 'realizado' | 'previsto';
  description: string;
  subDescription: string;
  cashRegister: string;
  paymentMethod: string;
  account: string;
  installment?: string;
  grossValue?: number;
  discount?: number;
  fees?: number;
  netValue: number;
  group?: string;
  category?: string;
}

export interface CommissionRecord {
  id: number;
  user: string;
  date: string; // DD/MM/YYYY
  time: string; // HH:mm
  productCode: string;
  productName: string;
  groupCode: string;
  group: string;
  finMovCode: string;
  paymentStatus: string;
  qty: number;
  totalValue: number;
  costValue: number;
  clientName: string;
  animalName: string;
  type: string;
  reason: string;
  percentage: number;
  commissionValue: number;
}

export interface Purchase {
  id: number;
  nfNumber: string;
  supplier: string;
  nfeKey: string;
  type: 'xml' | 'manual';
  issueDate: string; // DD/MM/YYYY
  entryDate: string; // DD/MM/YYYY HH:mm
  totalValue: number;
  supplierUpdated: boolean;
  stockUpdated: boolean;
  invoicesGenerated: boolean;
  items?: { productId: number; productName: string; qty: number; unitCost: number }[];
}

export interface HospitalizationRecord {
  id: number;
  animalId: number;
  animalName: string;
  species: string;
  breed: string;
  size: string;
  weightKg?: number;
  clientId: number;
  clientName: string;
  boxLabel: string;
  admittedAt: string;
  admittedBy: string;
  dischargedAt: string;
  dischargedBy: string;
}

export interface ProductService {
  id: number;
  barcode?: string;
  name: string;
  type: 'Prod' | 'Serv';
  groupCode?: string;
  group: string;
  brand?: string;
  unit?: string;
  supplier?: string;
  stock: number | null; // null for services
  minStock?: number;
  maxStock?: number;
  stockAlertStatus?: 'Abaixo' | 'No mínimo' | 'Próx mínimo';
  fractionated: boolean;
  costPrice: number;
  profitMargin: number;
  salePrice: number;
  status: 'ATIVO' | 'INATIVO';
}

export interface QuoteItem {
  id: string;
  user: string;
  animalName: string;
  productId?: number;
  productName: string;
  qty: number;
  unitPrice: number;
  discount: number;
  total: number;
}

export interface Quote {
  id: number;
  createdAt: string; // DD/MM/YYYY HH:mm
  createdBy: string;
  validUntil: string; // DD/MM/YYYY
  clientId: number;
  clientName: string;
  status: 'Pendente' | 'Aprovado' | 'Não Aprovado' | 'Cancelado';
  items: QuoteItem[];
  total: number;
  observations: string;
}

export interface ComplementItem {
  id: string;
  title: string;
  description: string;
  warningText?: string;
  priceType: 'GRATUITO' | 'CRÉDITOS' | 'PAGO' | 'EM TESTE' | 'EM BREVE';
  priceValue?: number;
  activated: boolean;
  comingSoon?: boolean;
}

export interface MessageTemplate {
  id: string;
  channel: 'WhatsApp' | 'SMS' | 'E-mail';
  name: string;
  whereUsed: string;
  content: string;
  status: 'ATIVO' | 'INATIVO';
}

export interface SentMessage {
  id: string;
  dateTime: string;
  channel: 'WhatsApp' | 'SMS' | 'E-mail';
  recipient: string;
  contact: string;
  templateName: string;
  content: string;
  user: string;
  status: 'Enviada' | 'Entregue';
}

export interface GroomingAppointment {
  id: string;
  date: string;
  time: string;
  animalId: number;
  animalName: string;
  clientId: number;
  clientName: string;
  clientPhone: string;
  service: string;
  groomer: string;
  status: 'Agendado' | 'No Banho' | 'Na Tosa' | 'Pronto' | 'Entregue';
  price: number;
  checklist: { label: string; checked: boolean }[];
  notes?: string;
}

export interface FiscalDocument {
  id: string;
  number: string;
  type: 'NFSe' | 'NFCe' | 'NFe';
  issueDate: string;
  clientName: string;
  total: number;
  status: 'EMITIDA' | 'NÃO EMITIDA' | 'CANCELADA';
  reference: string;
}

export interface ClinicSettings {
  clinicName: string;
  clinicSubtitle: string;
  cnpj: string;
  phone: string;
  email: string;
  address: string;
  cityState: string;
  crmv: string;
  currentUser: string;
  currentRole: string;
  smsCredits: number;
  emailCredits: number;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}
