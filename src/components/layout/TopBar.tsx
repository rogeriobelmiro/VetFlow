import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Zap,
  Search,
  Calculator,
  Bell,
  Heart,
  ChevronDown,
  LogOut,
  Cloud,
  UserPlus,
  PawPrint,
  CalendarPlus,
  ShoppingBasket,
  FilePlus2,
  RotateCcw,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { Modal } from '../common/Modal';

export function TopBar() {
  const {
    settings,
    sidebarCollapsed,
    setSidebarCollapsed,
    setActiveModule,
    cashRegisters,
    setOpenCashModalId,
    clients,
    animals,
    vaccines,
    appointments,
    setSelectedClientIdForModal,
    setSelectedAnimalIdForModal,
    addToast,
    resetDemoData,
  } = useClinic();

  const [quickOpen, setQuickOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [indiqueOpen, setIndiqueOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [referralEmail, setReferralEmail] = useState('');

  const openRegisters = cashRegisters.filter((r) => r.status === 'ABERTO');
  const overdueVaccinesCount = vaccines.filter((v) => v.status === 'Vencido').length;
  const openAccountsCount = clients.filter((c) => c.balance > 0).length;
  const todayAppointmentsCount = appointments.filter((a) => a.date === '2026-12-03').length;
  const totalNotifs = overdueVaccinesCount + openAccountsCount + todayAppointmentsCount + 3;

  const filteredClients = searchQuery.trim()
    ? clients
        .filter(
          (c) =>
            c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.cpfCnpj.includes(searchQuery) ||
            c.phone.includes(searchQuery)
        )
        .slice(0, 5)
    : [];

  const filteredAnimals = searchQuery.trim()
    ? animals
        .filter(
          (a) =>
            a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            a.clientName.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 5)
    : [];

  return (
    <>
      <header className="h-[44px] bg-[#3B82C4] text-white flex items-center justify-between select-none shrink-0 z-30 shadow-sm">
        {/* Left Brand & Quick Actions */}
        <div className="flex items-center h-full">
          <div
            className={`h-full flex items-center justify-between bg-[#3174B3] border-r border-white/15 transition-all duration-150 ${
              sidebarCollapsed ? 'w-[58px] px-2' : 'w-[192px] px-3'
            }`}
          >
            <button
              type="button"
              onClick={() => setActiveModule('painel')}
              className="flex items-center gap-1.5 cursor-pointer text-left"
              title="Ir para Painel Gerencial"
            >
              {sidebarCollapsed ? (
                <span className="font-extrabold italic text-[18px] tracking-tighter text-white">V</span>
              ) : (
                <div className="flex items-center gap-1.5">
                  <div className="leading-none">
                    <div className="font-extrabold italic text-[17px] tracking-tight text-white">
                      VetFlow
                    </div>
                    <div className="text-[7px] tracking-[0.08em] text-white/85 uppercase mt-0.5">
                      SOFTWARE VETERINÁRIO
                    </div>
                  </div>
                  <div className="h-6 w-[1px] bg-white/25 mx-0.5" />
                  <div className="flex flex-col items-center leading-none">
                    <Cloud className="w-4 h-4 fill-white text-white" />
                    <span className="text-[8px] font-bold tracking-wider mt-0.5">WEB</span>
                  </div>
                </div>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              className="p-1 rounded hover:bg-white/15 transition-colors cursor-pointer"
              title={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}
              aria-label="Alternar menu lateral"
            >
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* 3 Header Shortcut Buttons */}
          <div className="flex items-center gap-1.5 pl-2.5">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setQuickOpen((v) => !v);
                  setNotifOpen(false);
                  setUserMenuOpen(false);
                }}
                className="w-[30px] h-[30px] rounded bg-[#4A90D0] hover:bg-[#579AD6] border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
                title="Atalhos Rápidos"
              >
                <Zap className="w-4 h-4 fill-white text-white" />
              </button>
              {quickOpen && (
                <div className="absolute left-0 top-9 w-56 bg-white text-[#333] rounded shadow-xl border border-slate-200 py-1.5 z-50">
                  <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Ações Rápidas
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModule('frente-caixa');
                      setQuickOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left text-[13px] hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <ShoppingBasket className="w-4 h-4 text-[#3B82C4]" /> Abrir Frente de Caixa (PDV)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModule('agenda');
                      setQuickOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left text-[13px] hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <CalendarPlus className="w-4 h-4 text-[#5CB85C]" /> Novo Agendamento
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModule('clientes');
                      setQuickOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left text-[13px] hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4 text-[#3B82C4]" /> Cadastro de Clientes
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModule('animais');
                      setQuickOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left text-[13px] hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <PawPrint className="w-4 h-4 text-[#3B82C4]" /> Cadastro de Animais
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModule('orcamentos');
                      setQuickOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left text-[13px] hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <FilePlus2 className="w-4 h-4 text-[#F0AD4E]" /> Criar Orçamento
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setSearchOpen(true);
                setSearchQuery('');
              }}
              className="w-[30px] h-[30px] rounded bg-[#4A90D0] hover:bg-[#579AD6] border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
              title="Pesquisa Rápida (Clientes e Animais)"
            >
              <Search className="w-4 h-4 text-white" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (openRegisters.length > 0) {
                  setOpenCashModalId(openRegisters[0].id);
                } else {
                  setActiveModule('financeiro-caixas');
                }
              }}
              className="relative w-[30px] h-[30px] rounded bg-[#4A90D0] hover:bg-[#579AD6] border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
              title={`${openRegisters.length} caixa(s) aberto(s) — Clique para abrir Operações`}
            >
              <Calculator className="w-4 h-4 text-white" />
              <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#5CB85C] text-white text-[10px] font-bold flex items-center justify-center tabular-nums shadow">
                {openRegisters.length}
              </span>
            </button>
          </div>
        </div>

        {/* Right Controls: Notifications, Indique, User Profile, Logout */}
        <div className="flex items-center gap-2 pr-2.5">
          {/* Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setQuickOpen(false);
                setUserMenuOpen(false);
              }}
              className="h-[30px] px-2.5 rounded bg-[#3174B3] hover:bg-[#2A669E] flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Notificações e Alertas"
            >
              <Bell className="w-3.5 h-3.5 fill-white text-white" />
              <span className="px-1.5 py-0.2 rounded bg-[#D9534F] text-[10px] font-bold tabular-nums leading-4">
                {totalNotifs}
              </span>
            </button>
            {notifOpen && (
              <div className="absolute right-0 top-9 w-80 bg-white text-[#333] rounded shadow-xl border border-slate-200 z-50 overflow-hidden">
                <div className="px-3.5 py-2.5 bg-[#F8F9FA] border-b border-slate-200 flex items-center justify-between">
                  <span className="font-semibold text-[13px]">Notificações ({totalNotifs})</span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModule('painel');
                      setNotifOpen(false);
                    }}
                    className="text-[11px] text-[#337AB7] hover:underline cursor-pointer"
                  >
                    Ver painel
                  </button>
                </div>
                <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModule('agenda');
                      setNotifOpen(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-left hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="text-[12px] font-semibold text-[#333]">
                      {todayAppointmentsCount} agendamento(s) para hoje
                    </div>
                    <div className="text-[11px] text-slate-500">09:54 - KIARA (Consulta Normal)</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModule('painel');
                      setNotifOpen(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-left hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="text-[12px] font-semibold text-[#C9302C]">
                      {overdueVaccinesCount} protocolos vacinais vencidos
                    </div>
                    <div className="text-[11px] text-slate-500">Verifique a aba Protocolos vencidos no painel</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModule('clientes');
                      setNotifOpen(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-left hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="text-[12px] font-semibold text-[#D97706]">
                      {openAccountsCount} clientes com contas em aberto
                    </div>
                    <div className="text-[11px] text-slate-500">Acesse Clientes para enviar cobrança via WhatsApp</div>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Indique Button */}
          <button
            type="button"
            onClick={() => setIndiqueOpen(true)}
            className="h-[30px] px-3 rounded bg-[#E04F4A] hover:bg-[#D43F3A] text-white text-[12px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Heart className="w-3.5 h-3.5 fill-white text-white" />
            Indique
          </button>

          {/* User Info & Dropdown */}
          <div className="relative flex items-center gap-1.5 pl-1">
            <div className="text-right leading-tight hidden sm:block">
              <div className="text-[12px] font-medium">Usuário: {settings.currentUser}</div>
              <div className="text-[10px] text-white/85">Perfil: {settings.currentRole}</div>
            </div>
            <button
              type="button"
              onClick={() => {
                setUserMenuOpen((v) => !v);
                setNotifOpen(false);
                setQuickOpen(false);
              }}
              className="w-[26px] h-[30px] rounded bg-[#3174B3] hover:bg-[#2A669E] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Opções do usuário"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {userMenuOpen && (
              <div className="absolute right-0 top-10 w-56 bg-white text-[#333] rounded shadow-xl border border-slate-200 py-1.5 z-50">
                <div className="px-3 py-2 border-b border-slate-100">
                  <div className="font-semibold text-[13px]">{settings.currentUser}</div>
                  <div className="text-[11px] text-slate-500">{settings.clinicName}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModule('configuracoes');
                    setUserMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left text-[13px] hover:bg-slate-50 cursor-pointer"
                >
                  Cadastros e Configurações
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetDemoData();
                    setUserMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left text-[13px] hover:bg-slate-50 text-amber-700 flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Restaurar dados iniciais
                </button>
              </div>
            )}
          </div>

          {/* Red Logout Icon */}
          <button
            type="button"
            onClick={() => addToast('Sessão ativa — você está conectado como Administrador.', 'info')}
            className="w-[30px] h-[30px] rounded bg-[#D9534F] hover:bg-[#C9302C] flex items-center justify-center transition-colors cursor-pointer"
            title="Sair"
            aria-label="Sair"
          >
            <LogOut className="w-4 h-4 text-white" />
          </button>
        </div>
      </header>

      {/* Global Search Modal */}
      <Modal open={searchOpen} onClose={() => setSearchOpen(false)} title="Pesquisa Rápida — Clientes e Animais" size="md">
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Digite o nome do cliente, animal, CPF ou telefone..."
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded text-[13px] focus:outline-none focus:border-[#3B82C4]"
            />
          </div>
          {!searchQuery.trim() ? (
            <p className="text-[12px] text-slate-500 text-center py-6">
              Digite ao menos 2 caracteres para localizar fichas de tutores e pacientes rapidamente.
            </p>
          ) : (
            <div className="space-y-4">
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Clientes ({filteredClients.length})
                </h4>
                {filteredClients.length === 0 ? (
                  <p className="text-[12px] text-slate-400">Nenhum cliente encontrado.</p>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded">
                    {filteredClients.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSelectedClientIdForModal(c.id);
                          setSearchOpen(false);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-blue-50/60 flex items-center justify-between cursor-pointer"
                      >
                        <div>
                          <div className="font-medium text-[#337AB7]">{c.name}</div>
                          <div className="text-[11px] text-slate-500">
                            Cód: {c.id} · {c.phone} · {c.cpfCnpj}
                          </div>
                        </div>
                        <span className="text-[11px] text-slate-500">Abrir ficha</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Animais ({filteredAnimals.length})
                </h4>
                {filteredAnimals.length === 0 ? (
                  <p className="text-[12px] text-slate-400">Nenhum animal encontrado.</p>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded">
                    {filteredAnimals.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setSelectedAnimalIdForModal(a.id);
                          setSearchOpen(false);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-blue-50/60 flex items-center justify-between cursor-pointer"
                      >
                        <div>
                          <div className="font-medium text-[#337AB7]">
                            {a.name} <span className="text-slate-400 font-normal">(Cód: {a.id})</span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {a.species}, {a.breed} · Tutor(a): {a.clientName}
                          </div>
                        </div>
                        <span className="text-[11px] text-slate-500">Prontuário</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Indique Modal */}
      <Modal
        open={indiqueOpen}
        onClose={() => setIndiqueOpen(false)}
        title="Indique o VetFlow Web"
        headerClassName="bg-[#E04F4A] text-white"
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!referralEmail.trim()) return;
            addToast(`Convite de indicação enviado para ${referralEmail}.`);
            setReferralEmail('');
            setIndiqueOpen(false);
          }}
          className="space-y-3"
        >
          <p className="text-[13px] text-slate-600">
            Indique colegas veterinários para conhecerem o VetFlow Web e ganhe descontos na mensalidade do seu plano Platina!
          </p>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              E-mail ou WhatsApp da clínica indicada
            </label>
            <input
              type="text"
              required
              value={referralEmail}
              onChange={(e) => setReferralEmail(e.target.value)}
              placeholder="ex: clinica@exemplo.com.br"
              className="w-full px-3 py-2 border border-slate-300 rounded text-[13px] focus:outline-none focus:border-[#E04F4A]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIndiqueOpen(false)}
              className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-[#E04F4A] text-white font-medium hover:bg-[#C9302C] cursor-pointer"
            >
              Enviar Indicação
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
