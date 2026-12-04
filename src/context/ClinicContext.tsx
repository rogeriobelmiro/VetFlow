import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Animal,
  Appointment,
  AppointmentStatus,
  CashMovement,
  CashRegister,
  Client,
  ClinicSettings,
  CommissionRecord,
  ComplementItem,
  FinancialEntry,
  FiscalDocument,
  GroomingAppointment,
  HospitalizationBox,
  HospitalizationRecord,
  MedicalRecord,
  MessageTemplate,
  ModuleId,
  Prescription,
  ProductService,
  Purchase,
  Quote,
  SentMessage,
  ToastMessage,
  VaccineProtocol,
} from '../types/clinic';
import {
  DEFAULT_CONFIG_REGISTRIES,
  DEFAULT_SETTINGS,
  SEED_ANIMALS,
  SEED_APPOINTMENTS,
  SEED_BOXES,
  SEED_CASH_REGISTERS,
  SEED_CLIENTS,
  SEED_COMPLEMENTS,
  SEED_FINANCIAL_ENTRIES,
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
import { formatDateTime, formatFullDate, formatShortDate, formatShortDateTime } from '../utils/formatters';
import {
  loadBundledCsvImports,
  mergeInventoryCsv,
  mergeLowStockCsv,
  parseAnimalsCsv,
  parseClientsCsv,
  parseCommissionsCsv,
  parseFinancialExtractCsv,
  parseHospitalizationsCsv,
  parseProductsCsv,
} from '../utils/csvImporter';

const STORAGE_KEY = 'vetflow_web_clinic_state_v2';

interface PersistedState {
  settings: ClinicSettings;
  clients: Client[];
  animals: Animal[];
  medicalRecords: MedicalRecord[];
  vaccines: VaccineProtocol[];
  appointments: Appointment[];
  boxes: HospitalizationBox[];
  hospitalizationRecords: HospitalizationRecord[];
  cashRegisters: CashRegister[];
  financialEntries: FinancialEntry[];
  commissions: CommissionRecord[];
  purchases: Purchase[];
  products: ProductService[];
  quotes: Quote[];
  complements: ComplementItem[];
  messageTemplates: MessageTemplate[];
  sentMessages: SentMessage[];
  grooming: GroomingAppointment[];
  fiscalDocs: FiscalDocument[];
  configRegistries: Record<string, string[]>;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        settings: parsed.settings ?? DEFAULT_SETTINGS,
        clients: parsed.clients ?? SEED_CLIENTS,
        animals: parsed.animals ?? SEED_ANIMALS,
        medicalRecords: parsed.medicalRecords ?? SEED_MEDICAL_RECORDS,
        vaccines: parsed.vaccines ?? SEED_VACCINES,
        appointments: parsed.appointments ?? SEED_APPOINTMENTS,
        boxes: parsed.boxes ?? SEED_BOXES,
        hospitalizationRecords: [],
        cashRegisters: parsed.cashRegisters ?? SEED_CASH_REGISTERS,
        financialEntries: SEED_FINANCIAL_ENTRIES,
        commissions: [],
        purchases: parsed.purchases ?? SEED_PURCHASES,
        products: SEED_PRODUCTS,
        quotes: parsed.quotes ?? SEED_QUOTES,
        complements: (parsed.complements ?? SEED_COMPLEMENTS).map((c) => ({
          ...c,
          description: c.description.replace(/VetSoft Web/g, 'VetFlow Web'),
        })),
        messageTemplates: parsed.messageTemplates ?? SEED_MESSAGE_TEMPLATES,
        sentMessages: parsed.sentMessages ?? SEED_SENT_MESSAGES,
        grooming: parsed.grooming ?? SEED_GROOMING,
        fiscalDocs: parsed.fiscalDocs ?? SEED_FISCAL_DOCS,
        configRegistries: parsed.configRegistries ?? DEFAULT_CONFIG_REGISTRIES,
      };
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    settings: DEFAULT_SETTINGS,
    clients: SEED_CLIENTS,
    animals: SEED_ANIMALS,
    medicalRecords: SEED_MEDICAL_RECORDS,
    vaccines: SEED_VACCINES,
    appointments: SEED_APPOINTMENTS,
    boxes: SEED_BOXES,
    hospitalizationRecords: [],
    cashRegisters: SEED_CASH_REGISTERS,
    financialEntries: SEED_FINANCIAL_ENTRIES,
    commissions: [],
    purchases: SEED_PURCHASES,
    products: SEED_PRODUCTS,
    quotes: SEED_QUOTES,
    complements: SEED_COMPLEMENTS,
    messageTemplates: SEED_MESSAGE_TEMPLATES,
    sentMessages: SEED_SENT_MESSAGES,
    grooming: SEED_GROOMING,
    fiscalDocs: SEED_FISCAL_DOCS,
    configRegistries: DEFAULT_CONFIG_REGISTRIES,
  };
}

interface ClinicContextValue extends PersistedState {
  activeModule: ModuleId;
  setActiveModule: (module: ModuleId) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  toasts: ToastMessage[];
  addToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  openCashModalId: number | null;
  setOpenCashModalId: (id: number | null) => void;
  selectedClientIdForModal: number | null;
  setSelectedClientIdForModal: (id: number | null) => void;
  selectedAnimalIdForModal: number | null;
  setSelectedAnimalIdForModal: (id: number | null) => void;
  whatsAppContext: { recipientName: string; phone: string; animalName?: string; whereUsed?: string; value?: number } | null;
  openWhatsAppModal: (ctx: { recipientName: string; phone: string; animalName?: string; whereUsed?: string; value?: number }) => void;
  closeWhatsAppModal: () => void;

  // Domain actions
  updateSettings: (partial: Partial<ClinicSettings>) => void;
  addClient: (client: Omit<Client, 'id' | 'createdAt' | 'createdBy'>) => Client;
  updateClient: (id: number, partial: Partial<Client>) => void;
  settleClientDebt: (clientId: number, amount: number, paymentMethod: string) => void;
  addAnimal: (animal: Omit<Animal, 'id'>) => Animal;
  updateAnimal: (id: number, partial: Partial<Animal>) => void;
  addMedicalRecord: (record: Omit<MedicalRecord, 'id' | 'date' | 'fullDate' | 'time'>) => void;
  markVaccineApplied: (vaccineId: string) => void;
  addAppointment: (apt: Omit<Appointment, 'id'>) => void;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  deleteAppointment: (id: string) => void;
  admitAnimalToBox: (boxNumber: number, animal: Animal, diagnosis: string, situation: 'Estável' | 'Observação' | 'Crítico') => void;
  dischargeBox: (boxNumber: number) => void;
  transferBox: (fromBox: number, toBox: number) => void;
  addPrescriptionToBox: (boxNumber: number, prescription: Omit<Prescription, 'id' | 'administeredTimes'>) => void;
  markPrescriptionAdministered: (boxNumber: number, prescriptionId: string) => void;
  addEvolutionToBox: (boxNumber: number, evo: { temp?: string; hr?: string; rr?: string; notes: string }) => void;
  openCashRegister: (openingValue: number, name?: string) => void;
  closeCashRegister: (registerId: number) => void;
  addCashMovement: (
    registerId: number,
    movement: Omit<CashMovement, 'id' | 'dateTime' | 'user'>,
    alsoAddFinancial?: boolean
  ) => void;
  reverseCashMovement: (registerId: number, movementId: string) => void;
  emitNfseForMovement: (registerId: number, movementId: string) => void;
  completePosSale: (params: {
    registerId: number;
    client?: Client | null;
    items: { product: ProductService; qty: number; unitPrice: number }[];
    discount: number;
    payments: { method: string; amount: number; installments: number }[];
  }) => void;
  addFinancialEntry: (entry: Omit<FinancialEntry, 'id' | 'date' | 'fullDate'>) => void;
  addPurchase: (purchase: Omit<Purchase, 'id' | 'entryDate'>) => void;
  deletePurchase: (id: number) => void;
  addProduct: (product: Omit<ProductService, 'id'>) => ProductService;
  updateProduct: (id: number, partial: Partial<ProductService>) => void;
  duplicateProduct: (id: number) => void;
  addQuote: (quote: Omit<Quote, 'id' | 'createdAt' | 'createdBy'>) => Quote;
  updateQuoteStatus: (id: number, status: Quote['status']) => void;
  duplicateQuote: (id: number) => void;
  toggleComplement: (id: string, forceValue?: boolean) => void;
  addMessageTemplate: (template: Omit<MessageTemplate, 'id'>) => void;
  updateMessageTemplate: (id: string, partial: Partial<MessageTemplate>) => void;
  deleteMessageTemplate: (id: string) => void;
  logSentMessage: (msg: Omit<SentMessage, 'id' | 'dateTime' | 'user' | 'status'>) => void;
  addCredits: (channel: 'SMS' | 'E-mail', amount: number) => void;
  addGroomingAppointment: (apt: Omit<GroomingAppointment, 'id'>) => void;
  updateGroomingStatus: (id: string, status: GroomingAppointment['status']) => void;
  toggleGroomingChecklist: (id: string, index: number) => void;
  updateConfigRegistry: (key: string, items: string[]) => void;
  emitFiscalDoc: (id: string) => void;
  cancelFiscalDoc: (id: string) => void;
  csvLoading: boolean;
  importCsvFile: (
    kind:
      | 'clients'
      | 'animals'
      | 'financial'
      | 'commissions'
      | 'products'
      | 'inventory'
      | 'low-stock'
      | 'hospitalizations',
    file: File
  ) => Promise<void>;
  resetDemoData: () => void;
}

const ClinicContext = createContext<ClinicContextValue | null>(null);

export function ClinicProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [csvLoading, setCsvLoading] = useState(true);
  const [activeModule, setActiveModule] = useState<ModuleId>('painel');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [openCashModalId, setOpenCashModalId] = useState<number | null>(null);
  const [selectedClientIdForModal, setSelectedClientIdForModal] = useState<number | null>(null);
  const [selectedAnimalIdForModal, setSelectedAnimalIdForModal] = useState<number | null>(null);
  const [whatsAppContext, setWhatsAppContext] = useState<{
    recipientName: string;
    phone: string;
    animalName?: string;
    whereUsed?: string;
    value?: number;
  } | null>(null);

  const dbConnectedRef = React.useRef(false);
  const hydratedRef = React.useRef(false);

  const syncToApi = (url: string, method: 'POST' | 'PUT', body: unknown) => {
    if (!dbConnectedRef.current) return;
    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).catch(() => {
      // Keep UI responsive if transient network issue occurs
    });
  };

  // Load clinic data from PostgreSQL (/api/bootstrap), falling back to bundled CSV exports if DB is not configured
  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      try {
        const res = await fetch('/api/bootstrap');
        if (res.ok) {
          const data = (await res.json()) as {
            clients?: Client[];
            animals?: Animal[];
            financialEntries?: FinancialEntry[];
            commissions?: CommissionRecord[];
            products?: ProductService[];
            hospitalizationRecords?: HospitalizationRecord[];
            collections?: Partial<PersistedState>;
          };
          if (cancelled) return;
          dbConnectedRef.current = true;
          const col = data.collections ?? {};
          setState((prev) => ({
            ...prev,
            settings: (col.settings as ClinicSettings | undefined) ?? prev.settings,
            medicalRecords: (col.medicalRecords as MedicalRecord[] | undefined) ?? prev.medicalRecords,
            vaccines: (col.vaccines as VaccineProtocol[] | undefined) ?? prev.vaccines,
            appointments: (col.appointments as Appointment[] | undefined) ?? prev.appointments,
            boxes: (col.boxes as HospitalizationBox[] | undefined) ?? prev.boxes,
            cashRegisters: (col.cashRegisters as CashRegister[] | undefined) ?? prev.cashRegisters,
            purchases: (col.purchases as Purchase[] | undefined) ?? prev.purchases,
            quotes: (col.quotes as Quote[] | undefined) ?? prev.quotes,
            complements: (col.complements as ComplementItem[] | undefined) ?? prev.complements,
            messageTemplates: (col.messageTemplates as MessageTemplate[] | undefined) ?? prev.messageTemplates,
            sentMessages: (col.sentMessages as SentMessage[] | undefined) ?? prev.sentMessages,
            grooming: (col.grooming as GroomingAppointment[] | undefined) ?? prev.grooming,
            fiscalDocs: (col.fiscalDocs as FiscalDocument[] | undefined) ?? prev.fiscalDocs,
            configRegistries: (col.configRegistries as Record<string, string[]> | undefined) ?? prev.configRegistries,
            clients: data.clients && data.clients.length > 0 ? data.clients : prev.clients,
            animals: data.animals && data.animals.length > 0 ? data.animals : prev.animals,
            financialEntries:
              data.financialEntries && data.financialEntries.length > 0
                ? data.financialEntries
                : prev.financialEntries,
            commissions: data.commissions && data.commissions.length > 0 ? data.commissions : prev.commissions,
            products:
              data.products && data.products.length > 0
                ? data.products
                : (col.products as ProductService[] | undefined) ?? prev.products,
            hospitalizationRecords:
              data.hospitalizationRecords && data.hospitalizationRecords.length > 0
                ? data.hospitalizationRecords
                : prev.hospitalizationRecords,
          }));
          hydratedRef.current = true;
          setCsvLoading(false);
          return;
        }
      } catch {
        // Fall back to bundled CSV exports
      }

      try {
        const imported = await loadBundledCsvImports();
        if (cancelled) return;
        setState((prev) => ({
          ...prev,
          clients: imported.clients.length > 0 ? imported.clients : prev.clients,
          animals: imported.animals.length > 0 ? imported.animals : prev.animals,
          financialEntries:
            imported.financialEntries.length > 0 ? imported.financialEntries : prev.financialEntries,
          commissions: imported.commissions.length > 0 ? imported.commissions : prev.commissions,
          products: imported.products.length > 0 ? imported.products : prev.products,
          hospitalizationRecords:
            imported.hospitalizationRecords.length > 0
              ? imported.hospitalizationRecords
              : prev.hospitalizationRecords,
        }));
      } finally {
        if (!cancelled) {
          hydratedRef.current = true;
          setCsvLoading(false);
        }
      }
    }

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist operational clinic state (localStorage cache + debounced PostgreSQL sync)
  useEffect(() => {
    const {
      clients: _c,
      animals: _a,
      financialEntries: _f,
      commissions: _cm,
      products: _p,
      hospitalizationRecords: _hr,
      ...lightweight
    } = state;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lightweight));
    } catch {
      // storage quota fallback
    }

    if (!dbConnectedRef.current || !hydratedRef.current) return;
    const timer = window.setTimeout(() => {
      syncToApi('/api/clinic-state', 'PUT', lightweight);
    }, 600);
    return () => window.clearTimeout(timer);
  }, [
    state.settings,
    state.medicalRecords,
    state.vaccines,
    state.appointments,
    state.boxes,
    state.cashRegisters,
    state.purchases,
    state.quotes,
    state.complements,
    state.messageTemplates,
    state.sentMessages,
    state.grooming,
    state.fiscalDocs,
    state.configRegistries,
  ]);

  const addToast = (message: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const updateSettings = (partial: Partial<ClinicSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...partial } }));
    addToast('Configurações da clínica atualizadas.');
  };

  const addClient = (clientData: Omit<Client, 'id' | 'createdAt' | 'createdBy'>): Client => {
    const maxId = state.clients.reduce((max, c) => (c.id > max ? c.id : max), 3683);
    const nextId = maxId + 1;
    const created: Client = {
      ...clientData,
      id: nextId,
      createdBy: state.settings.currentUser,
      createdAt: formatShortDateTime(),
    };
    setState((prev) => ({ ...prev, clients: [created, ...prev.clients] }));
    syncToApi('/api/clients', 'POST', created);
    addToast(`Cliente ${created.name} cadastrado com sucesso (Cód: ${created.id}).`);
    return created;
  };

  const updateClient = (id: number, partial: Partial<Client>) => {
    const existing = state.clients.find((c) => c.id === id);
    const merged = existing ? { ...existing, ...partial } : null;
    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => (c.id === id ? { ...c, ...partial } : c)),
    }));
    if (merged) syncToApi(`/api/clients/${id}`, 'PUT', merged);
    addToast('Cadastro do cliente atualizado.');
  };

  const settleClientDebt = (clientId: number, amount: number, paymentMethod: string) => {
    const client = state.clients.find((c) => c.id === clientId);
    if (!client || amount <= 0) return;

    const paymentCode = Math.floor(6620 + Math.random() * 200);
    const openRegister = state.cashRegisters.find((r) => r.status === 'ABERTO');
    const updatedBalance = Math.max(0, Number((client.balance - amount).toFixed(2)));
    const newFe: FinancialEntry = {
      id: `fe-${Date.now()}`,
      date: formatShortDate(),
      fullDate: new Date().toISOString().slice(0, 10),
      type: 'receita',
      status: 'realizado',
      description: `Pagamento #${paymentCode} - Quitação de Débitos`,
      subDescription: client.name,
      cashRegister: openRegister?.name ?? 'Caixa Geral',
      paymentMethod,
      account: paymentMethod === 'Dinheiro' ? 'Caixa Geral' : 'Meu Banco',
      netValue: amount,
      category: 'Quitação de Débitos',
    };

    setState((prev) => {
      const updatedClients = prev.clients.map((c) =>
        c.id === clientId ? { ...c, balance: updatedBalance } : c
      );

      const updatedRegisters = openRegister
        ? prev.cashRegisters.map((reg) =>
            reg.id === openRegister.id
              ? {
                  ...reg,
                  movements: [
                    ...reg.movements,
                    {
                      id: `cm-${Date.now()}`,
                      dateTime: formatShortDateTime(),
                      user: prev.settings.currentUser,
                      type: 'venda' as const,
                      description: `Pagamento #${paymentCode} - Quitação de Débitos`,
                      subDescription: client.name,
                      inflow: amount,
                      outflow: 0,
                      paymentMethod,
                      nfseStatus: 'NÃO EMITIDA' as const,
                    },
                  ],
                }
              : reg
          )
        : prev.cashRegisters;

      return {
        ...prev,
        clients: updatedClients,
        financialEntries: [newFe, ...prev.financialEntries],
        cashRegisters: updatedRegisters,
      };
    });

    syncToApi(`/api/clients/${clientId}`, 'PUT', { ...client, balance: updatedBalance });
    syncToApi('/api/financial', 'POST', newFe);

    addToast(`Recebimento de R$ ${amount.toFixed(2).replace('.', ',')} registrado para ${client.name}.`);
  };

  const addAnimal = (animalData: Omit<Animal, 'id'>): Animal => {
    const maxId = state.animals.reduce((acc, a) => (a.id > acc ? a.id : acc), 8751);
    const created: Animal = { ...animalData, id: maxId + 1 };
    setState((prev) => ({ ...prev, animals: [created, ...prev.animals] }));
    syncToApi('/api/animals', 'POST', created);
    addToast(`Animal ${created.name} cadastrado com sucesso (Cód: ${created.id}).`);
    return created;
  };

  const updateAnimal = (id: number, partial: Partial<Animal>) => {
    const existing = state.animals.find((a) => a.id === id);
    const merged = existing ? { ...existing, ...partial } : null;
    setState((prev) => ({
      ...prev,
      animals: prev.animals.map((a) => (a.id === id ? { ...a, ...partial } : a)),
    }));
    if (merged) syncToApi(`/api/animals/${id}`, 'PUT', merged);
    addToast('Ficha do animal atualizada.');
  };

  const addMedicalRecord = (recordData: Omit<MedicalRecord, 'id' | 'date' | 'fullDate' | 'time'>) => {
    const now = new Date();
    const rec: MedicalRecord = {
      ...recordData,
      id: `mr-${Date.now()}`,
      date: formatShortDate(now),
      fullDate: formatFullDate(now),
      time: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
    };
    setState((prev) => ({ ...prev, medicalRecords: [rec, ...prev.medicalRecords] }));
    addToast(`Atendimento "${rec.description}" registrado no prontuário de ${rec.animalName}.`);
  };

  const markVaccineApplied = (vaccineId: string) => {
    const vac = state.vaccines.find((v) => v.id === vaccineId);
    setState((prev) => ({
      ...prev,
      vaccines: prev.vaccines.map((v) =>
        v.id === vaccineId ? { ...v, status: 'Aplicado', appliedDate: formatFullDate() } : v
      ),
    }));
    if (vac) {
      addMedicalRecord({
        type: 'vacina',
        description: `${vac.vaccine} (${vac.dose})`,
        details: 'Protocolo vacinal aplicado e baixado pelo painel.',
        clientId: vac.clientId,
        clientName: vac.clientName,
        animalId: vac.animalId,
        animalName: vac.animalName,
        contact: state.clients.find((c) => c.id === vac.clientId)?.phone ?? '',
        user: state.settings.currentUser,
      });
    }
  };

  const addAppointment = (apt: Omit<Appointment, 'id'>) => {
    const created: Appointment = { ...apt, id: `apt-${Date.now()}` };
    setState((prev) => ({ ...prev, appointments: [created, ...prev.appointments] }));
    addToast(`Agendamento de ${created.animalName} criado para ${created.startTime}.`);
  };

  const updateAppointmentStatus = (id: string, status: AppointmentStatus) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) => (a.id === id ? { ...a, status } : a)),
    }));
    addToast(`Situação do agendamento alterada para "${status}".`);
  };

  const deleteAppointment = (id: string) => {
    setState((prev) => ({ ...prev, appointments: prev.appointments.filter((a) => a.id !== id) }));
    addToast('Agendamento removido.', 'info');
  };

  const admitAnimalToBox = (
    boxNumber: number,
    animal: Animal,
    diagnosis: string,
    situation: 'Estável' | 'Observação' | 'Crítico'
  ) => {
    setState((prev) => ({
      ...prev,
      boxes: prev.boxes.map((b) =>
        b.boxNumber === boxNumber
          ? {
              ...b,
              occupied: true,
              animalId: animal.id,
              animalName: animal.name,
              animalSummary: `${animal.species}, ${animal.breed}, ${animal.sex}, ${animal.ageText}`,
              weightKg: animal.weightKg ?? 5.0,
              clientId: animal.clientId,
              clientName: animal.clientName,
              admittedAt: formatDateTime(),
              durationText: 'Agora',
              situation,
              diagnosis,
              prescriptions: [],
              evolutions: [
                {
                  id: `ev-${Date.now()}`,
                  dateTime: formatDateTime(),
                  user: prev.settings.currentUser,
                  notes: `Admissão no ${b.label}. Diagnóstico inicial: ${diagnosis || 'Em avaliação'}.`,
                },
              ],
            }
          : b
      ),
    }));
    addToast(`${animal.name} internado no Box ${String(boxNumber).padStart(2, '0')}.`);
  };

  const dischargeBox = (boxNumber: number) => {
    const box = state.boxes.find((b) => b.boxNumber === boxNumber);
    let createdHistory: HospitalizationRecord | null = null;
    if (box && box.occupied && box.animalName) {
      const animal = state.animals.find((a) => a.id === box.animalId);
      const nextHospId = state.hospitalizationRecords.reduce((m, r) => (r.id > m ? r.id : m), 416) + 1;
      createdHistory = {
        id: nextHospId,
        animalId: box.animalId ?? 0,
        animalName: box.animalName,
        species: animal?.species ?? 'Canino',
        breed: animal?.breed ?? 'SRD',
        size: animal?.size?.replace('Porte ', '') ?? '—',
        weightKg: box.weightKg ?? animal?.weightKg,
        clientId: box.clientId ?? 0,
        clientName: box.clientName ?? 'Não informado',
        boxLabel: box.label,
        admittedAt: box.admittedAt ?? formatDateTime(),
        admittedBy: state.settings.currentUser,
        dischargedAt: formatDateTime(),
        dischargedBy: state.settings.currentUser,
      };
    }

    setState((prev) => ({
      ...prev,
      hospitalizationRecords: createdHistory
        ? [createdHistory, ...prev.hospitalizationRecords]
        : prev.hospitalizationRecords,
      boxes: prev.boxes.map((b) =>
        b.boxNumber === boxNumber
          ? {
              boxNumber: b.boxNumber,
              label: b.label,
              occupied: false,
              prescriptions: [],
              evolutions: [],
            }
          : b
      ),
    }));
    if (createdHistory) {
      syncToApi('/api/hospitalizations', 'POST', createdHistory);
    }
    addToast(`Alta clínica registrada para ${box?.animalName ?? 'paciente'} (${box?.label}).`);
  };

  const transferBox = (fromBox: number, toBox: number) => {
    const source = state.boxes.find((b) => b.boxNumber === fromBox);
    const target = state.boxes.find((b) => b.boxNumber === toBox);
    if (!source || !source.occupied || !target || target.occupied) return;

    setState((prev) => ({
      ...prev,
      boxes: prev.boxes.map((b) => {
        if (b.boxNumber === fromBox) {
          return { boxNumber: b.boxNumber, label: b.label, occupied: false, prescriptions: [], evolutions: [] };
        }
        if (b.boxNumber === toBox) {
          return { ...source, boxNumber: toBox, label: b.label };
        }
        return b;
      }),
    }));
    addToast(`${source.animalName} transferido para ${target.label}.`);
  };

  const addPrescriptionToBox = (
    boxNumber: number,
    prescription: Omit<Prescription, 'id' | 'administeredTimes'>
  ) => {
    setState((prev) => ({
      ...prev,
      boxes: prev.boxes.map((b) =>
        b.boxNumber === boxNumber
          ? {
              ...b,
              prescriptions: [
                ...b.prescriptions,
                { ...prescription, id: `p-${Date.now()}`, administeredTimes: [] },
              ],
            }
          : b
      ),
    }));
    addToast(`Prescrição "${prescription.medication}" adicionada.`);
  };

  const markPrescriptionAdministered = (boxNumber: number, prescriptionId: string) => {
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setState((prev) => ({
      ...prev,
      boxes: prev.boxes.map((b) =>
        b.boxNumber === boxNumber
          ? {
              ...b,
              prescriptions: b.prescriptions.map((p) =>
                p.id === prescriptionId
                  ? { ...p, administeredTimes: [...p.administeredTimes, hhmm] }
                  : p
              ),
            }
          : b
      ),
    }));
    addToast(`Medicação checada às ${hhmm}.`);
  };

  const addEvolutionToBox = (
    boxNumber: number,
    evo: { temp?: string; hr?: string; rr?: string; notes: string }
  ) => {
    setState((prev) => ({
      ...prev,
      boxes: prev.boxes.map((b) =>
        b.boxNumber === boxNumber
          ? {
              ...b,
              evolutions: [
                {
                  id: `ev-${Date.now()}`,
                  dateTime: formatDateTime(),
                  user: prev.settings.currentUser,
                  ...evo,
                },
                ...b.evolutions,
              ],
            }
          : b
      ),
    }));
    addToast('Evolução clínica registrada.');
  };

  const openCashRegister = (openingValue: number, name = 'Caixa Geral') => {
    const nextId = Math.max(380, ...state.cashRegisters.map((r) => r.id)) + 1;
    const nowFull = formatDateTime();
    const newRegister: CashRegister = {
      id: nextId,
      name,
      status: 'ABERTO',
      openedAt: nowFull,
      openedBy: state.settings.currentUser,
      openingValue,
      movements:
        openingValue > 0
          ? [
              {
                id: `cm-open-${Date.now()}`,
                dateTime: formatShortDateTime(),
                user: state.settings.currentUser,
                type: 'suprimento',
                description: 'Suprimento Abertura',
                subDescription: `Gaveta → ${name}`,
                inflow: openingValue,
                outflow: 0,
                paymentMethod: 'Dinheiro',
                nfseStatus: '---',
              },
            ]
          : [],
    };
    setState((prev) => ({ ...prev, cashRegisters: [newRegister, ...prev.cashRegisters] }));
    addToast(`Caixa #${nextId} (${name}) aberto com sucesso.`);
  };

  const closeCashRegister = (registerId: number) => {
    setState((prev) => ({
      ...prev,
      cashRegisters: prev.cashRegisters.map((r) => {
        if (r.id !== registerId) return r;
        const cashTotal = r.movements
          .filter((m) => !m.reversed && m.paymentMethod === 'Dinheiro')
          .reduce((acc, m) => acc + m.inflow - m.outflow, 0);
        return {
          ...r,
          status: 'FECHADO',
          closedAt: formatDateTime(),
          closedBy: prev.settings.currentUser,
          closingSummary: `Dinheiro: ${cashTotal.toFixed(2).replace('.', ',')}`,
        };
      }),
    }));
    addToast(`Caixa #${registerId} fechado com sucesso.`);
  };

  const addCashMovement = (
    registerId: number,
    movement: Omit<CashMovement, 'id' | 'dateTime' | 'user'>,
    alsoAddFinancial = true
  ) => {
    const newMov: CashMovement = {
      ...movement,
      id: `cm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      dateTime: formatShortDateTime(),
      user: state.settings.currentUser,
    };
    setState((prev) => {
      const updatedRegisters = prev.cashRegisters.map((r) =>
        r.id === registerId ? { ...r, movements: [...r.movements, newMov] } : r
      );
      let updatedEntries = prev.financialEntries;
      if (alsoAddFinancial) {
        const net = movement.inflow > 0 ? movement.inflow : -movement.outflow;
        updatedEntries = [
          {
            id: `fe-${Date.now()}`,
            date: formatShortDate(),
            fullDate: new Date().toISOString().slice(0, 10),
            type:
              movement.type === 'despesa' || movement.type === 'sangria'
                ? 'despesa'
                : movement.type === 'transferencia'
                ? 'transferencia_entrada'
                : 'receita',
            status: 'realizado',
            description: movement.description,
            subDescription: movement.subDescription || 'Movimentação de Caixa',
            cashRegister: prev.cashRegisters.find((r) => r.id === registerId)?.name ?? 'Caixa Geral',
            paymentMethod: movement.paymentMethod,
            account: movement.paymentMethod === 'Dinheiro' ? 'Caixa Geral' : 'Meu Banco',
            netValue: net,
          },
          ...prev.financialEntries,
        ];
      }
      return { ...prev, cashRegisters: updatedRegisters, financialEntries: updatedEntries };
    });
    addToast(`Operação "${movement.description}" registrada no caixa.`);
  };

  const reverseCashMovement = (registerId: number, movementId: string) => {
    setState((prev) => ({
      ...prev,
      cashRegisters: prev.cashRegisters.map((r) =>
        r.id === registerId
          ? {
              ...r,
              movements: r.movements.map((m) =>
                m.id === movementId
                  ? { ...m, reversed: true, reversedAt: formatShortDateTime(), reversedBy: prev.settings.currentUser }
                  : m
              ),
            }
          : r
      ),
    }));
    addToast('Movimentação estornada.', 'warning');
  };

  const emitNfseForMovement = (registerId: number, movementId: string) => {
    const reg = state.cashRegisters.find((r) => r.id === registerId);
    const mov = reg?.movements.find((m) => m.id === movementId);
    setState((prev) => ({
      ...prev,
      cashRegisters: prev.cashRegisters.map((r) =>
        r.id === registerId
          ? {
              ...r,
              movements: r.movements.map((m) => (m.id === movementId ? { ...m, nfseStatus: 'EMITIDA' } : m)),
            }
          : r
      ),
      fiscalDocs: mov
        ? [
            {
              id: `nf-${Date.now()}`,
              number: `2026/000${413 + prev.fiscalDocs.length}`,
              type: 'NFSe',
              issueDate: formatDateTime(),
              clientName: mov.subDescription || 'Consumidor Final',
              total: mov.inflow,
              status: 'EMITIDA',
              reference: mov.description,
            },
            ...prev.fiscalDocs,
          ]
        : prev.fiscalDocs,
    }));
    addToast('NFS-e emitida com sucesso.');
  };

  const completePosSale = ({
    registerId,
    client,
    items,
    discount,
    payments,
  }: {
    registerId: number;
    client?: Client | null;
    items: { product: ProductService; qty: number; unitPrice: number }[];
    discount: number;
    payments: { method: string; amount: number; installments: number }[];
  }) => {
    const saleNumber = Math.floor(6630 + Math.random() * 500);
    const subtotal = items.reduce((sum, i) => sum + i.qty * i.unitPrice, 0);
    const total = Math.max(0, subtotal - discount);
    const registerName = state.cashRegisters.find((r) => r.id === registerId)?.name ?? 'Caixa Geral';
    const ts = Date.now();
    const newEntries: FinancialEntry[] = payments.map((p, idx) => ({
      id: `fe-pos-${ts}-${idx}`,
      date: formatShortDate(),
      fullDate: new Date().toISOString().slice(0, 10),
      type: 'receita',
      status: 'realizado',
      description: `Venda PDV #${saleNumber}`,
      subDescription: client?.name || 'Consumidor Final',
      cashRegister: registerName,
      paymentMethod: p.method,
      account: p.method === 'Dinheiro' ? 'Caixa Geral' : 'Meu Banco',
      installment: p.installments > 1 ? `1 de ${p.installments}` : undefined,
      netValue: p.amount,
      category: 'Frente de Caixa (PDV)',
    }));

    const modifiedProducts: ProductService[] = [];
    for (const item of items) {
      const prod = state.products.find((p) => p.id === item.product.id);
      if (prod && prod.type === 'Prod' && prod.stock !== null) {
        modifiedProducts.push({
          ...prod,
          stock: Math.max(0, Number((prod.stock - item.qty).toFixed(3))),
        });
      }
    }

    setState((prev) => {
      // Update stock
      const updatedProducts = prev.products.map((prod) => {
        const match = items.find((i) => i.product.id === prod.id);
        if (!match || prod.type !== 'Prod' || prod.stock === null) return prod;
        return { ...prod, stock: Math.max(0, Number((prod.stock - match.qty).toFixed(3))) };
      });

      const newMovements: CashMovement[] = payments.map((p, idx) => ({
        id: `cm-pos-${ts}-${idx}`,
        dateTime: formatShortDateTime(),
        user: prev.settings.currentUser,
        type: 'venda',
        description: `Venda PDV #${saleNumber} (${items.length} ${items.length === 1 ? 'item' : 'itens'})`,
        subDescription: client?.name || 'Consumidor Final',
        inflow: p.amount,
        outflow: 0,
        paymentMethod: p.method,
        nfseStatus: 'NÃO EMITIDA',
      }));

      const updatedRegisters = prev.cashRegisters.map((r) =>
        r.id === registerId ? { ...r, movements: [...r.movements, ...newMovements] } : r
      );

      return {
        ...prev,
        products: updatedProducts,
        cashRegisters: updatedRegisters,
        financialEntries: [...newEntries, ...prev.financialEntries],
      };
    });

    if (newEntries.length > 0) {
      syncToApi('/api/financial', 'POST', { items: newEntries });
    }
    if (modifiedProducts.length > 0) {
      syncToApi('/api/products', 'POST', { items: modifiedProducts });
    }

    addToast(`Venda #${saleNumber} finalizada (R$ ${total.toFixed(2).replace('.', ',')})!`);
  };

  const addFinancialEntry = (entry: Omit<FinancialEntry, 'id' | 'date' | 'fullDate'>) => {
    const newEntry: FinancialEntry = {
      ...entry,
      id: `fe-${Date.now()}`,
      date: formatShortDate(),
      fullDate: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({ ...prev, financialEntries: [newEntry, ...prev.financialEntries] }));
    syncToApi('/api/financial', 'POST', newEntry);
    addToast(
      entry.type === 'despesa' ? 'Despesa lançada no fluxo de caixa.' : 'Receita lançada no fluxo de caixa.'
    );
  };

  const addPurchase = (purchase: Omit<Purchase, 'id' | 'entryDate'>) => {
    const nextId = Math.max(6, ...state.purchases.map((p) => p.id)) + 1;
    const created: Purchase = {
      ...purchase,
      id: nextId,
      entryDate: formatDateTime(),
    };
    const modifiedProducts: ProductService[] = [];
    if (purchase.items?.length) {
      for (const item of purchase.items) {
        const prod = state.products.find((p) => p.id === item.productId);
        if (prod && prod.stock !== null) {
          modifiedProducts.push({
            ...prod,
            stock: Number((prod.stock + item.qty).toFixed(3)),
            costPrice: item.unitCost || prod.costPrice,
          });
        }
      }
    }
    setState((prev) => {
      const updatedProducts = purchase.items?.length
        ? prev.products.map((prod) => {
            const matched = purchase.items?.find((i) => i.productId === prod.id);
            if (!matched || prod.stock === null) return prod;
            return {
              ...prod,
              stock: Number((prod.stock + matched.qty).toFixed(3)),
              costPrice: matched.unitCost || prod.costPrice,
            };
          })
        : prev.products;

      return {
        ...prev,
        purchases: [created, ...prev.purchases],
        products: updatedProducts,
      };
    });
    if (modifiedProducts.length > 0) {
      syncToApi('/api/products', 'POST', { items: modifiedProducts });
    }
    addToast(`Compra NF ${purchase.nfNumber} registrada e estoque atualizado.`);
  };

  const deletePurchase = (id: number) => {
    setState((prev) => ({ ...prev, purchases: prev.purchases.filter((p) => p.id !== id) }));
    addToast('Registro de compra removido.', 'info');
  };

  const addProduct = (product: Omit<ProductService, 'id'>): ProductService => {
    const nextId = state.products.reduce((max, p) => (p.id > max ? p.id : max), 2010) + 1;
    const created: ProductService = { ...product, id: nextId };
    setState((prev) => ({ ...prev, products: [created, ...prev.products] }));
    syncToApi('/api/products', 'POST', created);
    addToast(`${created.type === 'Prod' ? 'Produto' : 'Serviço'} "${created.name}" incluído.`);
    return created;
  };

  const updateProduct = (id: number, partial: Partial<ProductService>) => {
    const existing = state.products.find((p) => p.id === id);
    const merged = existing ? { ...existing, ...partial } : null;
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...partial } : p)),
    }));
    if (merged) syncToApi(`/api/products/${id}`, 'PUT', merged);
    addToast('Produto/Serviço atualizado.');
  };

  const duplicateProduct = (id: number) => {
    const original = state.products.find((p) => p.id === id);
    if (!original) return;
    addProduct({
      ...original,
      name: `${original.name} (Cópia)`,
      barcode: undefined,
    });
  };

  const addQuote = (quoteData: Omit<Quote, 'id' | 'createdAt' | 'createdBy'>): Quote => {
    const nextId = Math.max(549, ...state.quotes.map((q) => q.id)) + 1;
    const created: Quote = {
      ...quoteData,
      id: nextId,
      createdAt: formatDateTime(),
      createdBy: state.settings.currentUser,
    };
    setState((prev) => ({ ...prev, quotes: [created, ...prev.quotes] }));
    addToast(`Orçamento #${created.id} criado com sucesso.`);
    return created;
  };

  const updateQuoteStatus = (id: number, status: Quote['status']) => {
    setState((prev) => ({
      ...prev,
      quotes: prev.quotes.map((q) => (q.id === id ? { ...q, status } : q)),
    }));
    addToast(`Orçamento #${id} marcado como "${status}".`);
  };

  const duplicateQuote = (id: number) => {
    const orig = state.quotes.find((q) => q.id === id);
    if (!orig) return;
    addQuote({
      validUntil: orig.validUntil,
      clientId: orig.clientId,
      clientName: orig.clientName,
      status: 'Pendente',
      items: orig.items.map((item, i) => ({ ...item, id: `qi-dup-${Date.now()}-${i}` })),
      total: orig.total,
      observations: orig.observations,
    });
  };

  const toggleComplement = (id: string, forceValue?: boolean) => {
    const comp = state.complements.find((c) => c.id === id);
    if (!comp || comp.comingSoon) return;
    const nextActive = forceValue !== undefined ? forceValue : !comp.activated;
    setState((prev) => ({
      ...prev,
      complements: prev.complements.map((c) => (c.id === id ? { ...c, activated: nextActive } : c)),
    }));
    addToast(
      nextActive
        ? `Complemento "${comp.title}" ativado com sucesso!`
        : `Complemento "${comp.title}" desativado.`,
      nextActive ? 'success' : 'info'
    );
  };

  const addMessageTemplate = (template: Omit<MessageTemplate, 'id'>) => {
    const created: MessageTemplate = { ...template, id: `mt-${Date.now()}` };
    setState((prev) => ({ ...prev, messageTemplates: [created, ...prev.messageTemplates] }));
    addToast(`Modelo "${created.name}" salvo.`);
  };

  const updateMessageTemplate = (id: string, partial: Partial<MessageTemplate>) => {
    setState((prev) => ({
      ...prev,
      messageTemplates: prev.messageTemplates.map((m) => (m.id === id ? { ...m, ...partial } : m)),
    }));
    addToast('Modelo de mensagem atualizado.');
  };

  const deleteMessageTemplate = (id: string) => {
    setState((prev) => ({
      ...prev,
      messageTemplates: prev.messageTemplates.filter((m) => m.id !== id),
    }));
    addToast('Modelo de mensagem excluído.', 'info');
  };

  const logSentMessage = (msg: Omit<SentMessage, 'id' | 'dateTime' | 'user' | 'status'>) => {
    const entry: SentMessage = {
      ...msg,
      id: `sm-${Date.now()}`,
      dateTime: formatDateTime(),
      user: state.settings.currentUser,
      status: 'Entregue',
    };
    setState((prev) => ({
      ...prev,
      sentMessages: [entry, ...prev.sentMessages],
      settings: {
        ...prev.settings,
        smsCredits: msg.channel === 'SMS' ? Math.max(0, prev.settings.smsCredits - 1) : prev.settings.smsCredits,
        emailCredits:
          msg.channel === 'E-mail' ? Math.max(0, prev.settings.emailCredits - 1) : prev.settings.emailCredits,
      },
    }));
    addToast(`Mensagem via ${msg.channel} enviada para ${msg.recipient}.`);
  };

  const addCredits = (channel: 'SMS' | 'E-mail', amount: number) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        smsCredits: channel === 'SMS' ? prev.settings.smsCredits + amount : prev.settings.smsCredits,
        emailCredits: channel === 'E-mail' ? prev.settings.emailCredits + amount : prev.settings.emailCredits,
      },
    }));
    addToast(`${amount} créditos de ${channel} adicionados à conta.`);
  };

  const addGroomingAppointment = (apt: Omit<GroomingAppointment, 'id'>) => {
    setState((prev) => ({
      ...prev,
      grooming: [{ ...apt, id: `gr-${Date.now()}` }, ...prev.grooming],
    }));
    addToast(`Agendamento de estética criado para ${apt.animalName}.`);
  };

  const updateGroomingStatus = (id: string, status: GroomingAppointment['status']) => {
    setState((prev) => ({
      ...prev,
      grooming: prev.grooming.map((g) => (g.id === id ? { ...g, status } : g)),
    }));
    addToast(`Status da estética atualizado para "${status}".`);
  };

  const toggleGroomingChecklist = (id: string, index: number) => {
    setState((prev) => ({
      ...prev,
      grooming: prev.grooming.map((g) =>
        g.id === id
          ? {
              ...g,
              checklist: g.checklist.map((item, idx) =>
                idx === index ? { ...item, checked: !item.checked } : item
              ),
            }
          : g
      ),
    }));
  };

  const updateConfigRegistry = (key: string, items: string[]) => {
    setState((prev) => ({
      ...prev,
      configRegistries: { ...prev.configRegistries, [key]: items },
    }));
    addToast(`Cadastro "${key}" atualizado.`);
  };

  const emitFiscalDoc = (id: string) => {
    setState((prev) => ({
      ...prev,
      fiscalDocs: prev.fiscalDocs.map((d) =>
        d.id === id
          ? { ...d, status: 'EMITIDA', number: `2026/000${420 + Math.floor(Math.random() * 90)}` }
          : d
      ),
    }));
    addToast('Documento fiscal emitido e autorizado.');
  };

  const cancelFiscalDoc = (id: string) => {
    setState((prev) => ({
      ...prev,
      fiscalDocs: prev.fiscalDocs.map((d) => (d.id === id ? { ...d, status: 'CANCELADA' } : d)),
    }));
    addToast('Documento fiscal cancelado.', 'warning');
  };

  const importCsvFile = async (
    kind:
      | 'clients'
      | 'animals'
      | 'financial'
      | 'commissions'
      | 'products'
      | 'inventory'
      | 'low-stock'
      | 'hospitalizations',
    file: File
  ) => {
    const text = await file.text();
    if (kind === 'clients') {
      const parsed = parseClientsCsv(text);
      if (parsed.length === 0) {
        addToast('Nenhum cliente válido encontrado no CSV.', 'error');
        return;
      }
      setState((prev) => ({ ...prev, clients: parsed }));
      syncToApi('/api/import/clients', 'POST', { items: parsed });
      addToast(`${parsed.length.toLocaleString('pt-BR')} clientes importados com sucesso!`);
    } else if (kind === 'animals') {
      const map = new Map<string, number>();
      state.clients.forEach((c) => map.set(c.name.toUpperCase(), c.id));
      const parsed = parseAnimalsCsv(text, map);
      if (parsed.length === 0) {
        addToast('Nenhum animal válido encontrado no CSV.', 'error');
        return;
      }
      setState((prev) => ({ ...prev, animals: parsed }));
      syncToApi('/api/import/animals', 'POST', { items: parsed });
      addToast(`${parsed.length.toLocaleString('pt-BR')} animais importados com sucesso!`);
    } else if (kind === 'financial') {
      const parsed = parseFinancialExtractCsv(text);
      if (parsed.length === 0) {
        addToast('Nenhum lançamento financeiro encontrado no CSV.', 'error');
        return;
      }
      setState((prev) => ({ ...prev, financialEntries: parsed }));
      syncToApi('/api/import/financial', 'POST', { items: parsed });
      addToast(`${parsed.length.toLocaleString('pt-BR')} lançamentos financeiros importados!`);
    } else if (kind === 'commissions') {
      const parsed = parseCommissionsCsv(text);
      if (parsed.length === 0) {
        addToast('Nenhum registro de comissão encontrado no CSV.', 'error');
        return;
      }
      setState((prev) => ({ ...prev, commissions: parsed }));
      syncToApi('/api/import/commissions', 'POST', { items: parsed });
      addToast(`${parsed.length.toLocaleString('pt-BR')} registros de comissões importados!`);
    } else if (kind === 'products') {
      const parsed = parseProductsCsv(text);
      if (parsed.length === 0) {
        addToast('Nenhum produto/serviço válido encontrado no CSV.', 'error');
        return;
      }
      setState((prev) => ({ ...prev, products: parsed }));
      syncToApi('/api/import/products', 'POST', { items: parsed });
      addToast(`${parsed.length.toLocaleString('pt-BR')} produtos e serviços importados!`);
    } else if (kind === 'inventory') {
      const merged = mergeInventoryCsv(state.products, text);
      if (merged.matchedCount + merged.addedCount === 0) {
        addToast('Nenhum item de inventário válido encontrado no CSV.', 'error');
        return;
      }
      setState((prev) => ({ ...prev, products: merged.products }));
      syncToApi('/api/import/products', 'POST', { items: merged.products });
      addToast(
        `Inventário atualizado: ${(merged.matchedCount + merged.addedCount).toLocaleString('pt-BR')} itens processados!`
      );
    } else if (kind === 'low-stock') {
      const merged = mergeLowStockCsv(state.products, text);
      if (merged.matchedCount + merged.addedCount === 0) {
        addToast('Nenhum alerta de estoque baixo encontrado no CSV.', 'error');
        return;
      }
      setState((prev) => ({ ...prev, products: merged.products }));
      syncToApi('/api/import/products', 'POST', { items: merged.products });
      addToast(
        `Estoque baixo atualizado: ${(merged.matchedCount + merged.addedCount).toLocaleString('pt-BR')} alertas importados!`
      );
    } else if (kind === 'hospitalizations') {
      const parsed = parseHospitalizationsCsv(text);
      if (parsed.length === 0) {
        addToast('Nenhum registro de internação encontrado no CSV.', 'error');
        return;
      }
      setState((prev) => ({ ...prev, hospitalizationRecords: parsed }));
      syncToApi('/api/import/hospitalizations', 'POST', { items: parsed });
      addToast(`${parsed.length.toLocaleString('pt-BR')} registros de internações importados!`);
    }
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setCsvLoading(true);
    loadBundledCsvImports().then((imported) => {
      const base = loadInitialState();
      setState({
        ...base,
        clients: imported.clients.length > 0 ? imported.clients : base.clients,
        animals: imported.animals.length > 0 ? imported.animals : base.animals,
        financialEntries:
          imported.financialEntries.length > 0 ? imported.financialEntries : base.financialEntries,
        commissions: imported.commissions,
        products: imported.products.length > 0 ? imported.products : base.products,
        hospitalizationRecords: imported.hospitalizationRecords,
      });
      setCsvLoading(false);
      addToast('Dados restaurados a partir dos arquivos importados.', 'info');
    });
  };

  return (
    <ClinicContext.Provider
      value={{
        ...state,
        csvLoading,
        importCsvFile,
        activeModule,
        setActiveModule,
        sidebarCollapsed,
        setSidebarCollapsed,
        toasts,
        addToast,
        dismissToast,
        openCashModalId,
        setOpenCashModalId,
        selectedClientIdForModal,
        setSelectedClientIdForModal,
        selectedAnimalIdForModal,
        setSelectedAnimalIdForModal,
        whatsAppContext,
        openWhatsAppModal: (ctx) => setWhatsAppContext(ctx),
        closeWhatsAppModal: () => setWhatsAppContext(null),
        updateSettings,
        addClient,
        updateClient,
        settleClientDebt,
        addAnimal,
        updateAnimal,
        addMedicalRecord,
        markVaccineApplied,
        addAppointment,
        updateAppointmentStatus,
        deleteAppointment,
        admitAnimalToBox,
        dischargeBox,
        transferBox,
        addPrescriptionToBox,
        markPrescriptionAdministered,
        addEvolutionToBox,
        openCashRegister,
        closeCashRegister,
        addCashMovement,
        reverseCashMovement,
        emitNfseForMovement,
        completePosSale,
        addFinancialEntry,
        addPurchase,
        deletePurchase,
        addProduct,
        updateProduct,
        duplicateProduct,
        addQuote,
        updateQuoteStatus,
        duplicateQuote,
        toggleComplement,
        addMessageTemplate,
        updateMessageTemplate,
        deleteMessageTemplate,
        logSentMessage,
        addCredits,
        addGroomingAppointment,
        updateGroomingStatus,
        toggleGroomingChecklist,
        updateConfigRegistry,
        emitFiscalDoc,
        cancelFiscalDoc,
        resetDemoData,
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
}

export function useClinic() {
  const ctx = useContext(ClinicContext);
  if (!ctx) throw new Error('useClinic must be used within ClinicProvider');
  return ctx;
}
