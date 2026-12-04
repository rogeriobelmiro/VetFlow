import React, { useState } from 'react';
import {
  Settings,
  User,
  PawPrint,
  Users,
  Tag,
  DollarSign,
  FileText,
  Coins,
  Scissors,
  HeartPulse,
  Lock,
  Plus,
  Trash2,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { Modal } from '../components/common/Modal';

interface ConfigSection {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  items: { label: string; registryKey?: string; locked?: boolean; badge?: string; action?: 'empresa' | 'produtos' | 'compras' }[];
}

const COLUMNS: ConfigSection[][] = [
  [
    {
      title: 'Geral',
      icon: Settings,
      items: [
        { label: 'Dados da Empresa', action: 'empresa' },
        { label: 'Parâmetros Gerais', action: 'empresa' },
        { label: 'Agendas', registryKey: 'Agendas' },
        { label: 'Unidades de Medida', registryKey: 'Unidades de Medida' },
      ],
    },
    {
      title: 'Clientes',
      icon: User,
      items: [
        { label: 'Grupos', registryKey: 'Grupos de Clientes' },
        { label: 'Onde Conheceu', registryKey: 'Onde Conheceu' },
      ],
    },
  ],
  [
    {
      title: 'Animais',
      icon: PawPrint,
      items: [
        { label: 'Espécies', registryKey: 'Espécies' },
        { label: 'Raças', registryKey: 'Raças' },
        { label: 'Pelagens', registryKey: 'Pelagens' },
        { label: 'Características', registryKey: 'Características' },
        { label: 'Exames', registryKey: 'Exames' },
        { label: 'Protocolos de Imunizações', registryKey: 'Protocolos de Imunizações' },
      ],
    },
    {
      title: 'Usuários',
      icon: Users,
      items: [
        { label: 'Usuários', registryKey: 'Usuários' },
        { label: 'Perfis de Usuários', registryKey: 'Perfis de Usuários' },
      ],
    },
  ],
  [
    {
      title: 'Produtos/Serviços',
      icon: Tag,
      items: [
        { label: 'Marcas', registryKey: 'Marcas' },
        { label: 'Grupos', registryKey: 'Grupos de Produtos' },
        { label: 'Fornecedores', registryKey: 'Fornecedores' },
        { label: 'Planos/Pacotes', registryKey: 'Planos/Pacotes', badge: 'BETA' },
        { label: 'Produtos/Serviços', action: 'produtos' },
        { label: 'Compras', action: 'compras' },
      ],
    },
    {
      title: 'Financeiro',
      icon: DollarSign,
      items: [
        { label: 'Categorias Financeiras', registryKey: 'Categorias Financeiras' },
        { label: 'Formas de Pagamento', registryKey: 'Formas de Pagamento' },
        { label: 'Contas/Caixas', registryKey: 'Contas/Caixas' },
        { label: 'Cadastro de CFOP', registryKey: 'Cadastro de CFOP' },
      ],
    },
  ],
  [
    {
      title: 'Modelos',
      icon: FileText,
      items: [
        { label: 'Tipos de Atendimento', registryKey: 'Tipos de Atendimento' },
        { label: 'Modelos de Documentos', registryKey: 'Modelos de Documentos' },
      ],
    },
    {
      title: 'Comissões',
      icon: Coins,
      items: [
        { label: 'Gerenciar Comissões', registryKey: 'Gerenciar Comissões' },
        { label: 'Parâmetros Gerais', locked: true, registryKey: 'Gerenciar Comissões' },
        { label: 'Motivos de Comissões', registryKey: 'Motivos de Comissões' },
      ],
    },
  ],
  [
    {
      title: 'Estética',
      icon: Scissors,
      items: [
        { label: 'Parâmetros Gerais', locked: true, registryKey: 'Cadastro Checklist' },
        { label: 'Cadastro Checklist', registryKey: 'Cadastro Checklist' },
      ],
    },
    {
      title: 'Internação',
      icon: HeartPulse,
      items: [
        { label: 'Cadastro Parâmetros Clínicos', registryKey: 'Cadastro Parâmetros Clínicos' },
        { label: 'Cadastro Alojamentos', registryKey: 'Cadastro Alojamentos' },
        { label: 'Cadastro Situações', registryKey: 'Cadastro Situações' },
        { label: 'Cadastro de Medicamentos', registryKey: 'Cadastro de Medicamentos' },
        { label: 'Cadastro Vias de Administração', registryKey: 'Cadastro Vias de Administração' },
      ],
    },
  ],
];

export function SettingsModule() {
  const {
    settings,
    updateSettings,
    configRegistries,
    updateConfigRegistry,
    setActiveModule,
    addToast,
  } = useClinic();

  const [activeRegistryKey, setActiveRegistryKey] = useState<string | null>(null);
  const [newItemText, setNewItemText] = useState('');
  const [companyModalOpen, setCompanyModalOpen] = useState(false);
  const [companyForm, setCompanyForm] = useState(settings);

  const activeItems = activeRegistryKey ? configRegistries[activeRegistryKey] ?? [] : [];

  const handleAddRegistryItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRegistryKey || !newItemText.trim()) return;
    updateConfigRegistry(activeRegistryKey, [...activeItems, newItemText.trim()]);
    setNewItemText('');
  };

  return (
    <div className="p-3.5 md:p-4 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
          <Settings className="w-4 h-4" />
        </div>
        <h1 className="text-[17px] font-medium text-[#333]">Cadastros/Configurações</h1>
      </div>

      {/* Blue Info Banner matching screenshot 15 */}
      <div className="bg-[#D9EDF7] border border-[#BCE8F1] rounded px-4 py-3 text-[#31708F] text-[13px] leading-relaxed">
        <div>
          {settings.currentUser}, abaixo você pode deixar o VetFlow Web do seu jeito através de cadastros e
          configurações variadas.
        </div>
        <div>
          Em caso de dúvidas,{' '}
          <button
            type="button"
            onClick={() => addToast('Suporte VetFlow Web disponível pelo chat ou WhatsApp (65) 3025-8840.', 'info')}
            className="text-[#23527C] underline cursor-pointer"
          >
            entre em contato
          </button>{' '}
          com nosso time de suporte!
        </div>
      </div>

      {/* 5-Column Directory Grid matching screenshot 15 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {COLUMNS.map((col, colIdx) => (
          <div key={colIdx} className="space-y-6">
            {col.map((section) => {
              const Icon = section.icon;
              return (
                <div key={section.title} className="space-y-2">
                  <div className="pb-1.5 border-b border-slate-300 flex items-center gap-2 text-[15px] font-medium text-[#555]">
                    <Icon className="w-4 h-4 text-[#666]" />
                    <span>{section.title}</span>
                  </div>
                  <ul className="space-y-2 text-[13px]">
                    {section.items.map((item) => (
                      <li key={item.label} className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (item.action === 'empresa') {
                              setCompanyForm(settings);
                              setCompanyModalOpen(true);
                            } else if (item.action === 'produtos') {
                              setActiveModule('estoque-produtos');
                            } else if (item.action === 'compras') {
                              setActiveModule('estoque-compras');
                            } else if (item.registryKey) {
                              setActiveRegistryKey(item.registryKey);
                            }
                          }}
                          className="text-left text-[#444] hover:text-[#337AB7] hover:underline flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>{item.label}</span>
                          {item.badge && (
                            <span className="px-1.5 py-0.2 rounded bg-[#D9534F] text-white text-[9.5px] font-bold">
                              {item.badge}
                            </span>
                          )}
                        </button>
                        {item.locked && <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Registry CRUD Modal */}
      <Modal
        open={Boolean(activeRegistryKey)}
        onClose={() => setActiveRegistryKey(null)}
        title={`Cadastro — ${activeRegistryKey ?? ''}`}
        size="md"
      >
        <div className="space-y-3">
          <form onSubmit={handleAddRegistryItem} className="flex gap-2">
            <input
              type="text"
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              placeholder={`Adicionar novo item em ${activeRegistryKey}...`}
              className="flex-1 px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded bg-[#5CB85C] text-white text-[12.5px] font-medium flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Incluir
            </button>
          </form>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded max-h-72 overflow-y-auto">
            {activeItems.map((val, idx) => (
              <div key={`${val}-${idx}`} className="px-3 py-2 flex items-center justify-between text-[13px]">
                <span>{val}</span>
                <button
                  type="button"
                  onClick={() => {
                    if (!activeRegistryKey) return;
                    updateConfigRegistry(
                      activeRegistryKey,
                      activeItems.filter((_, i) => i !== idx)
                    );
                  }}
                  className="text-red-500 hover:bg-red-50 p-1 rounded cursor-pointer"
                  title="Remover"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* Dados da Empresa Modal */}
      <Modal
        open={companyModalOpen}
        onClose={() => setCompanyModalOpen(false)}
        title="Dados da Empresa e Parâmetros Gerais"
        size="md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateSettings(companyForm);
            setCompanyModalOpen(false);
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Nome da Clínica</label>
              <input
                type="text"
                value={companyForm.clinicName}
                onChange={(e) => setCompanyForm({ ...companyForm, clinicName: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">CNPJ</label>
              <input
                type="text"
                value={companyForm.cnpj}
                onChange={(e) => setCompanyForm({ ...companyForm, cnpj: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px] tabular-nums"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Telefone</label>
              <input
                type="text"
                value={companyForm.phone}
                onChange={(e) => setCompanyForm({ ...companyForm, phone: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">CRMV Responsável</label>
              <input
                type="text"
                value={companyForm.crmv}
                onChange={(e) => setCompanyForm({ ...companyForm, crmv: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">E-mail</label>
            <input
              type="email"
              value={companyForm.email}
              onChange={(e) => setCompanyForm({ ...companyForm, email: e.target.value })}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Endereço</label>
            <input
              type="text"
              value={companyForm.address}
              onChange={(e) => setCompanyForm({ ...companyForm, address: e.target.value })}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCompanyModalOpen(false)}
              className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 cursor-pointer"
            >
              Cancelar
            </button>
            <button type="submit" className="px-4 py-1.5 rounded bg-[#337AB7] text-white font-medium cursor-pointer">
              Salvar Alterações
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
