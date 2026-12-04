import React, { useState } from 'react';
import {
  TrendingUp,
  ShoppingBasket,
  Calendar,
  PawPrint,
  User,
  HeartPulse,
  Scissors,
  DollarSign,
  Boxes,
  ClipboardList,
  Puzzle,
  Settings,
  Send,
  FileText,
  ChevronDown,
  ChevronRight,
  Pencil,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { ModuleId } from '../../types/clinic';
import { ClinicLogo } from '../common/ClinicLogo';
import { Modal } from '../common/Modal';

interface NavGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  moduleId?: ModuleId;
  badge?: string;
  children?: { id: ModuleId; label: string }[];
}

const NAV_ITEMS: NavGroup[] = [
  { id: 'painel', label: 'Painel Gerencial', icon: TrendingUp, moduleId: 'painel' },
  { id: 'frente-caixa', label: 'Frente de Caixa', icon: ShoppingBasket, moduleId: 'frente-caixa' },
  { id: 'agenda', label: 'Agenda', icon: Calendar, moduleId: 'agenda' },
  { id: 'animais', label: 'Animais', icon: PawPrint, moduleId: 'animais' },
  { id: 'clientes', label: 'Clientes', icon: User, moduleId: 'clientes' },
  { id: 'internacao', label: 'Internação', icon: HeartPulse, moduleId: 'internacao' },
  { id: 'estetica', label: 'Estética', icon: Scissors, moduleId: 'estetica' },
  {
    id: 'financeiro',
    label: 'Financeiro',
    icon: DollarSign,
    children: [
      { id: 'financeiro-caixas', label: 'Caixas' },
      { id: 'financeiro-lancamentos', label: 'Lançamentos' },
      { id: 'financeiro-comissoes', label: 'Comissões' },
      { id: 'financeiro-fiscal', label: 'Menu Fiscal' },
    ],
  },
  {
    id: 'estoque',
    label: 'Estoque',
    icon: Boxes,
    children: [
      { id: 'estoque-compras', label: 'Compras' },
      { id: 'estoque-produtos', label: 'Produtos/Serviços' },
    ],
  },
  { id: 'orcamentos', label: 'Orçamentos', icon: ClipboardList, moduleId: 'orcamentos' },
  { id: 'complementos', label: 'Loja de Complementos', icon: Puzzle, moduleId: 'complementos', badge: 'NOVO' },
  { id: 'configuracoes', label: 'Cadastros/Configurações', icon: Settings, moduleId: 'configuracoes' },
  {
    id: 'mensagens',
    label: 'Mensagens',
    icon: Send,
    children: [
      { id: 'mensagens-configurar', label: 'Configurar' },
      { id: 'mensagens-enviadas', label: 'Enviadas' },
      { id: 'mensagens-recargas', label: 'Recargas' },
    ],
  },
  { id: 'relatorios', label: 'Relatórios', icon: FileText, moduleId: 'relatorios' },
];

export function Sidebar() {
  const { activeModule, setActiveModule, sidebarCollapsed, settings, updateSettings } = useClinic();
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    financeiro: false,
    estoque: false,
    mensagens: false,
  });
  const [editBrandOpen, setEditBrandOpen] = useState(false);
  const [brandName, setBrandName] = useState(settings.clinicName);
  const [brandCrmv, setBrandCrmv] = useState(settings.crmv);

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <>
      <aside
        className={`bg-white border-r border-[#E2E6EC] flex flex-col shrink-0 select-none transition-all duration-150 overflow-y-auto ${
          sidebarCollapsed ? 'w-[58px]' : 'w-[192px]'
        }`}
      >
        {/* Clinic Logo Header */}
        <div className="relative border-b border-[#E8ECF1] bg-white">
          <ClinicLogo clinicName={settings.clinicName} compact={sidebarCollapsed} />
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => {
                setBrandName(settings.clinicName);
                setBrandCrmv(settings.crmv);
                setEditBrandOpen(true);
              }}
              className="absolute bottom-1 right-1 w-6 h-6 rounded bg-[#9CC2E5]/80 hover:bg-[#3B82C4] text-white flex items-center justify-center transition-colors cursor-pointer"
              title="Editar identificação da clínica"
            >
              <Pencil className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 divide-y divide-[#F0F2F5]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const hasChildren = Boolean(item.children?.length);
            const isChildActive = item.children?.some((c) => c.id === activeModule) ?? false;
            const isActive = item.moduleId === activeModule || isChildActive;
            const isExpanded = expandedGroups[item.id] || isChildActive;

            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (hasChildren) {
                      if (sidebarCollapsed) {
                        setActiveModule(item.children![0].id);
                      } else {
                        toggleGroup(item.id);
                      }
                    } else if (item.moduleId) {
                      setActiveModule(item.moduleId);
                    }
                  }}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`relative w-full flex items-center justify-between text-left transition-colors cursor-pointer ${
                    sidebarCollapsed ? 'px-0 py-2.5 justify-center' : 'px-3 py-2.5'
                  } ${
                    isActive
                      ? 'bg-[#3B82C4] text-white font-medium'
                      : 'text-[#3A4452] hover:bg-[#F4F7FA]'
                  }`}
                >
                  <div className={`flex items-center gap-2.5 min-w-0 ${sidebarCollapsed ? 'justify-center' : ''}`}>
                    <Icon
                      className={`w-[15px] h-[15px] shrink-0 ${
                        isActive ? 'text-white' : 'text-[#3B82C4]'
                      }`}
                    />
                    {!sidebarCollapsed && (
                      <span className="text-[12.5px] truncate">{item.label}</span>
                    )}
                  </div>

                  {!sidebarCollapsed && item.badge && (
                    <span className="absolute top-0.5 right-1.5 px-1 py-[1px] rounded-[2px] bg-[#D9534F] text-white text-[8px] font-bold tracking-wider leading-none">
                      {item.badge}
                    </span>
                  )}

                  {sidebarCollapsed && item.badge && (
                    <span className="absolute top-0.5 right-0.5 px-1 rounded-[2px] bg-[#D9534F] text-white text-[7px] font-bold leading-3">
                      {item.badge}
                    </span>
                  )}

                  {!sidebarCollapsed && (
                    <span className="shrink-0 ml-1">
                      {hasChildren ? (
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          } ${isActive ? 'text-white' : 'text-slate-400'}`}
                        />
                      ) : isActive ? (
                        <ChevronRight className="w-3.5 h-3.5 text-white" />
                      ) : null}
                    </span>
                  )}
                </button>

                {/* Submenu */}
                {hasChildren && isExpanded && !sidebarCollapsed && (
                  <div className="bg-[#FAFBFD] border-t border-[#EDF0F4] divide-y divide-[#F1F3F6]">
                    {item.children!.map((sub) => {
                      const subActive = activeModule === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setActiveModule(sub.id)}
                          className={`w-full pl-9 pr-3 py-2 text-left text-[12px] flex items-center justify-between transition-colors cursor-pointer ${
                            subActive
                              ? 'text-[#2B6CB0] font-semibold bg-[#EEF5FC]'
                              : 'text-[#4A5568] hover:bg-[#F1F5F9]'
                          }`}
                        >
                          <span className="truncate">{sub.label}</span>
                          {subActive && <ChevronRight className="w-3.5 h-3.5 text-[#3B82C4]" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>

      <Modal
        open={editBrandOpen}
        onClose={() => setEditBrandOpen(false)}
        title="Identificação da Clínica"
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!brandName.trim()) return;
            updateSettings({ clinicName: brandName.trim().toUpperCase(), crmv: brandCrmv.trim() });
            setEditBrandOpen(false);
          }}
          className="space-y-3"
        >
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Nome na Logomarca</label>
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              required
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">CRMV / Registro</label>
            <input
              type="text"
              value={brandCrmv}
              onChange={(e) => setBrandCrmv(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditBrandOpen(false)}
              className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-[#337AB7] text-white font-medium cursor-pointer"
            >
              Salvar
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
