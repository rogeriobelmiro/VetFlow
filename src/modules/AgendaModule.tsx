import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Info,
  Search,
  PlusCircle,
  RefreshCw,
  MoreVertical,
  Send,
  Filter,
  Settings,
  List,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { AgendaCategory, Appointment, AppointmentStatus } from '../types/clinic';
import { Modal } from '../components/common/Modal';

const WEEK_DAYS = [
  { date: '2026-11-29', label: 'Dom 29/11' },
  { date: '2026-11-30', label: 'Seg 30/11' },
  { date: '2026-12-01', label: 'Ter 1/12' },
  { date: '2026-12-02', label: 'Qua 2/12' },
  { date: '2026-12-03', label: 'Qui 3/12', isToday: true },
  { date: '2026-12-04', label: 'Sex 4/12' },
  { date: '2026-12-05', label: 'Sáb 5/12' },
];

const CATEGORIES: AgendaCategory[] = [
  'Particular',
  'Castração',
  'Cirurgias',
  'Consultas',
  'exames internos',
  'Imunizações',
  'Retornos recepção',
];

const STATUSES: { label: AppointmentStatus; color: string }[] = [
  { label: 'Emergência', color: '#D9534F' },
  { label: 'Aguardando', color: '#337AB7' },
  { label: 'Finalizado', color: '#5CB85C' },
  { label: 'Em atendimento', color: '#5BC0DE' },
  { label: 'Agendado', color: '#F0AD4E' },
  { label: 'Não compareceu', color: '#333333' },
  { label: 'Cancelado', color: '#999999' },
];

const USERS = [
  { name: 'Ananda Vieira', color: '#CCCCCC' },
  { name: 'André Rezende', color: '#1E6B3A' },
  { name: 'Bianca Clara Borges Rodrigues da Silva', color: '#EAEAEA' },
  { name: 'internamento', color: '#EAEAEA' },
  { name: 'Julianne Silva Resende', color: '#EC26C6' },
  { name: 'Yasmin Scaff de Souza Gonzaga', color: '#7B34C7' },
];

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));

export function AgendaModule() {
  const {
    appointments,
    clients,
    animals,
    addAppointment,
    updateAppointmentStatus,
    deleteAppointment,
    addToast,
    openWhatsAppModal,
  } = useClinic();

  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'dia' | 'semana' | 'mes' | 'lista'>('semana');
  const [selectedCategories, setSelectedCategories] = useState<AgendaCategory[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<AppointmentStatus[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  const [createOpen, setCreateOpen] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);

  // New appointment form state
  const [formDate, setFormDate] = useState('2026-12-03');
  const [formStart, setFormStart] = useState('10:30');
  const [formEnd, setFormEnd] = useState('11:00');
  const [formCategory, setFormCategory] = useState<AgendaCategory>('Consultas');
  const [formSubject, setFormSubject] = useState('Consulta Normal');
  const [formAnimalId, setFormAnimalId] = useState<number>(animals[0]?.id ?? 8727);
  const [formResponsible, setFormResponsible] = useState('Julianne Silva Resende');
  const [formNotes, setFormNotes] = useState('');

  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          a.clientName.toLowerCase().includes(q) ||
          a.animalName.toLowerCase().includes(q) ||
          a.subject.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (selectedCategories.length > 0 && !selectedCategories.includes(a.category)) return false;
      if (selectedStatuses.length > 0) {
        if (!selectedStatuses.includes(a.status)) return false;
      } else if (a.status === 'Cancelado') {
        return false;
      }
      if (selectedUsers.length > 0 && !selectedUsers.includes(a.responsible)) return false;
      return true;
    });
  }, [appointments, search, selectedCategories, selectedStatuses, selectedUsers]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const animal = animals.find((a) => a.id === formAnimalId);
    if (!animal) return;
    const userObj = USERS.find((u) => u.name === formResponsible);
    addAppointment({
      date: formDate,
      startTime: formStart,
      endTime: formEnd,
      category: formCategory,
      subject: formSubject.trim() || formCategory,
      clientId: animal.clientId,
      clientName: animal.clientName,
      animalId: animal.id,
      animalName: animal.name,
      responsible: formResponsible,
      status: 'Agendado',
      notes: formNotes,
      color: userObj?.color && userObj.color !== '#EAEAEA' ? userObj.color : '#3B82C4',
    });
    setCreateOpen(false);
    setFormNotes('');
  };

  const openQuickSlot = (date: string, hour: string) => {
    setFormDate(date);
    setFormStart(`${hour}:00`);
    const nextHour = String((Number(hour) + 1) % 24).padStart(2, '0');
    setFormEnd(`${nextHour}:00`);
    setCreateOpen(true);
  };

  const upcomingReminders = appointments.filter((a) => a.status === 'Agendado');

  return (
    <div className="p-3.5 md:p-4 space-y-3">
      {/* Page Title */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
          <Calendar className="w-4 h-4" />
        </div>
        <h1 className="text-[17px] font-medium text-[#333] flex items-center gap-1.5">
          Agenda <Info className="w-4 h-4 text-[#3B82C4]" />
        </h1>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center flex-1 min-w-[260px] max-w-[360px]">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cliente / Animal / Assunto (aceita busca parcial)"
            className="flex-1 px-3 py-1.5 bg-white border border-[#72B1E4] rounded-l text-[12.5px] focus:outline-none"
          />
          <button
            type="button"
            className="px-2.5 py-1.5 bg-white border border-l-0 border-slate-300 rounded-r text-slate-600 hover:bg-slate-50 cursor-pointer"
            title="Buscar"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="px-3.5 py-1.5 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" /> Agendar
        </button>

        <button
          type="button"
          onClick={() => addToast('Agenda sincronizada.', 'info')}
          className="p-2 rounded bg-[#337AB7] hover:bg-[#286090] text-white cursor-pointer"
          title="Atualizar"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedCategories([]);
            setSelectedStatuses([]);
            setSelectedUsers([]);
            setSearch('');
            addToast('Filtros da agenda limpos.', 'info');
          }}
          className="p-2 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
          title="Limpar filtros"
        >
          <MoreVertical className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => setRemindersOpen(true)}
          className="relative px-3.5 py-1.5 rounded bg-[#8E24AA] hover:bg-[#7B1FA2] text-white text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" /> Lembretes
          <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D9534F] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
            {upcomingReminders.length}
          </span>
        </button>
      </div>

      {/* Main Split: Left Filters + Right Calendar Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
        {/* Left Filter Sidebar */}
        <div className="lg:col-span-3 xl:col-span-2 space-y-3">
          {/* Agendas */}
          <div className="bg-white border border-slate-200 rounded overflow-hidden">
            <div className="px-2.5 py-2 bg-[#F5F7FA] border-b border-slate-200 flex items-center justify-between text-[12.5px] font-semibold text-slate-700">
              <span className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5" /> Agendas
              </span>
              <Settings className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div className="divide-y divide-slate-100 text-[12px]">
              <label className="px-2.5 py-1.5 flex items-center gap-2 cursor-pointer hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={selectedCategories.length === 0}
                  onChange={() => setSelectedCategories([])}
                />
                <span>Todas</span>
              </label>
              {CATEGORIES.map((cat) => {
                const count = appointments.filter((a) => a.category === cat).length;
                const checked = selectedCategories.includes(cat);
                return (
                  <label
                    key={cat}
                    className="px-2.5 py-1.5 flex items-center justify-between gap-1 cursor-pointer hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedCategories((prev) =>
                            checked ? prev.filter((c) => c !== cat) : [...prev, cat]
                          )
                        }
                      />
                      <span className="truncate">{cat}</span>
                    </span>
                    {count > 0 && (
                      <span className="px-1.5 rounded-full bg-[#646B70] text-white text-[10px] font-bold tabular-nums">
                        {count}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>

          {/* Situações */}
          <div className="bg-white border border-slate-200 rounded overflow-hidden">
            <div className="px-2.5 py-2 bg-[#F5F7FA] border-b border-slate-200 text-[12.5px] font-semibold text-slate-700 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5" /> Situações
            </div>
            <div className="divide-y divide-slate-100 text-[12px]">
              <label className="px-2.5 py-1.5 flex items-center gap-2 cursor-pointer hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={selectedStatuses.length === 0}
                  onChange={() => setSelectedStatuses([])}
                />
                <span>
                  Todas <em className="text-[10.5px] text-slate-400">(menos cancelados)</em>
                </span>
              </label>
              {STATUSES.map((st) => {
                const count = appointments.filter((a) => a.status === st.label).length;
                const checked = selectedStatuses.includes(st.label);
                return (
                  <label
                    key={st.label}
                    className="pr-2.5 py-1.5 flex items-center justify-between gap-1 cursor-pointer hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="w-1 h-4 rounded-r" style={{ backgroundColor: st.color }} />
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedStatuses((prev) =>
                            checked ? prev.filter((s) => s !== st.label) : [...prev, st.label]
                          )
                        }
                      />
                      <span className="truncate">{st.label}</span>
                    </span>
                    {count > 0 && (
                      <span className="px-1.5 rounded-full bg-[#646B70] text-white text-[10px] font-bold tabular-nums">
                        {count}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>

          {/* Usuários */}
          <div className="bg-white border border-slate-200 rounded overflow-hidden">
            <div className="px-2.5 py-2 bg-[#F5F7FA] border-b border-slate-200 flex items-center justify-between text-[12.5px] font-semibold text-slate-700">
              <span className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5" /> Usuários
              </span>
              <Settings className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div className="divide-y divide-slate-100 text-[12px]">
              <label className="px-2.5 py-1.5 flex items-center gap-2 cursor-pointer hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={selectedUsers.length === 0}
                  onChange={() => setSelectedUsers([])}
                />
                <span>Todos</span>
              </label>
              {USERS.map((u) => {
                const count = appointments.filter((a) => a.responsible === u.name).length;
                const checked = selectedUsers.includes(u.name);
                return (
                  <label
                    key={u.name}
                    className="pr-2.5 py-1.5 flex items-center justify-between gap-1 cursor-pointer hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="w-1 h-4 rounded-r" style={{ backgroundColor: u.color }} />
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedUsers((prev) =>
                            checked ? prev.filter((x) => x !== u.name) : [...prev, u.name]
                          )
                        }
                      />
                      <span className="truncate">{u.name}</span>
                    </span>
                    {count > 0 && (
                      <span className="px-1.5 rounded-full bg-[#646B70] text-white text-[10px] font-bold tabular-nums">
                        {count}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Calendar View */}
        <div className="lg:col-span-9 xl:col-span-10 bg-white border border-slate-200 rounded overflow-hidden">
          {/* Calendar Header Bar */}
          <div className="px-3 py-2 bg-[#FAFAFA] border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded border border-slate-300 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setViewMode('lista')}
                  className={`px-2 py-1 cursor-pointer ${
                    viewMode === 'lista' ? 'bg-slate-200 text-slate-900' : 'bg-white text-slate-600'
                  }`}
                  title="Visualização em Lista"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('semana')}
                  className={`px-2 py-1 border-l border-slate-300 cursor-pointer ${
                    viewMode !== 'lista' ? 'bg-slate-200 text-slate-900' : 'bg-white text-slate-600'
                  }`}
                  title="Visualização em Grade"
                >
                  <Calendar className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="inline-flex rounded border border-slate-300 overflow-hidden text-[12px]">
                {(['dia', 'semana', 'mes'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setViewMode(m)}
                    className={`px-2.5 py-1 capitalize border-r last:border-r-0 border-slate-300 cursor-pointer ${
                      viewMode === m ? 'bg-slate-200 font-semibold text-slate-900' : 'bg-white text-slate-600'
                    }`}
                  >
                    {m === 'mes' ? 'Mês' : m}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-[15px] font-medium text-slate-700">29 de nov – 5 de dez de 2026</div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setViewMode('semana')}
                className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-[12px] text-slate-600 cursor-pointer"
              >
                Hoje
              </button>
              <div className="inline-flex rounded border border-slate-300 overflow-hidden">
                <button
                  type="button"
                  onClick={() => addToast('Visualizando semana atual (29/11 – 05/12/2026).', 'info')}
                  className="px-2 py-1 bg-white hover:bg-slate-50 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => addToast('Visualizando semana atual (29/11 – 05/12/2026).', 'info')}
                  className="px-2 py-1 bg-white hover:bg-slate-50 border-l border-slate-300 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {viewMode === 'lista' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-[12.5px] text-left">
                <thead className="bg-[#F8F9FA] border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2 px-3">Data / Hora</th>
                    <th className="py-2 px-3">Agenda</th>
                    <th className="py-2 px-3">Animal / Tutor</th>
                    <th className="py-2 px-3">Assunto</th>
                    <th className="py-2 px-3">Responsável</th>
                    <th className="py-2 px-3">Situação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAppointments.map((a) => (
                    <tr
                      key={a.id}
                      onClick={() => setSelectedApt(a)}
                      className="hover:bg-blue-50/50 cursor-pointer"
                    >
                      <td className="py-2 px-3 tabular-nums">
                        {a.date.slice(8, 10)}/{a.date.slice(5, 7)} · {a.startTime}
                      </td>
                      <td className="py-2 px-3">{a.category}</td>
                      <td className="py-2 px-3 font-medium text-[#337AB7]">
                        {a.animalName} — {a.clientName}
                      </td>
                      <td className="py-2 px-3">{a.subject}</td>
                      <td className="py-2 px-3">{a.responsible}</td>
                      <td className="py-2 px-3">{a.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[820px]">
                {/* Day Header Row */}
                <div className="grid grid-cols-[46px_repeat(7,1fr)] border-b border-slate-200 bg-[#FAFAFA] text-[12px] font-semibold text-slate-600">
                  <div className="py-2 border-r border-slate-200" />
                  {(viewMode === 'dia' ? [WEEK_DAYS[4]] : WEEK_DAYS).map((day) => (
                    <div
                      key={day.date}
                      className={`py-2 text-center border-r last:border-r-0 border-slate-200 ${
                        day.isToday ? 'bg-[#FCF8E3] text-slate-800' : ''
                      } ${viewMode === 'dia' ? 'col-span-7' : ''}`}
                    >
                      {day.label}
                    </div>
                  ))}
                </div>

                {/* Hourly Grid */}
                <div className="max-h-[640px] overflow-y-auto divide-y divide-slate-100">
                  {HOURS.map((hour) => {
                    const cols = viewMode === 'dia' ? [WEEK_DAYS[4]] : WEEK_DAYS;
                    return (
                      <div key={hour} className="grid grid-cols-[46px_repeat(7,1fr)] min-h-[28px]">
                        <div className="text-[11px] text-slate-500 text-right pr-2 pt-1 border-r border-slate-200 tabular-nums">
                          {hour}
                        </div>
                        {cols.map((day) => {
                          const slotApts = filteredAppointments.filter(
                            (a) => a.date === day.date && a.startTime.startsWith(hour)
                          );
                          return (
                            <div
                              key={day.date}
                              onClick={() => {
                                if (slotApts.length === 0) openQuickSlot(day.date, hour);
                              }}
                              className={`relative border-r last:border-r-0 border-slate-200 p-0.5 cursor-pointer hover:bg-blue-50/40 transition-colors ${
                                day.isToday ? 'bg-[#FCF8E3]/70' : ''
                              } ${viewMode === 'dia' ? 'col-span-7' : ''}`}
                            >
                              {slotApts.map((apt) => (
                                <button
                                  key={apt.id}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedApt(apt);
                                  }}
                                  style={{ backgroundColor: apt.color || '#7B34C7' }}
                                  className="w-full text-left text-white text-[10.5px] leading-tight px-1.5 py-1 rounded-sm mb-0.5 truncate shadow-xs hover:brightness-110 cursor-pointer"
                                  title={`${apt.startTime} - ${apt.animalName} - ${apt.clientName} - ${apt.subject}`}
                                >
                                  <span className="font-semibold tabular-nums">{apt.startTime}</span> -{' '}
                                  {apt.animalName} - {apt.clientName} - {apt.subject}
                                </button>
                              ))}
                              {day.isToday && hour === '21' && (
                                <div className="absolute left-0 right-0 bottom-1 border-t border-red-500 pointer-events-none" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Appointment Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Novo Agendamento" size="md">
        <form onSubmit={handleCreate} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Data *</label>
              <input
                type="date"
                required
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Início *</label>
              <input
                type="time"
                required
                value={formStart}
                onChange={(e) => setFormStart(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Término *</label>
              <input
                type="time"
                required
                value={formEnd}
                onChange={(e) => setFormEnd(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Animal / Tutor *</label>
              <select
                value={formAnimalId}
                onChange={(e) => setFormAnimalId(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-[13px]"
              >
                {animals.slice(0, 150).map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} — {a.clientName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Agenda</label>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value as AgendaCategory)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-[13px]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Assunto *</label>
              <input
                type="text"
                required
                value={formSubject}
                onChange={(e) => setFormSubject(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Responsável</label>
              <select
                value={formResponsible}
                onChange={(e) => setFormResponsible(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-[13px]"
              >
                {USERS.map((u) => (
                  <option key={u.name} value={u.name}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Observações</label>
            <textarea
              rows={2}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-[13px]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-[#5CB85C] text-white font-medium cursor-pointer"
            >
              Salvar Agendamento
            </button>
          </div>
        </form>
      </Modal>

      {/* Appointment Details Modal */}
      <Modal
        open={Boolean(selectedApt)}
        onClose={() => setSelectedApt(null)}
        title={`Agendamento — ${selectedApt?.animalName ?? ''}`}
        size="sm"
      >
        {selectedApt && (
          <div className="space-y-3 text-[13px]">
            <div className="bg-slate-50 border border-slate-200 rounded p-3 space-y-1">
              <div>
                <strong>Data/Hora:</strong> {selectedApt.date} às {selectedApt.startTime}
              </div>
              <div>
                <strong>Animal:</strong> {selectedApt.animalName}
              </div>
              <div>
                <strong>Tutor(a):</strong> {selectedApt.clientName}
              </div>
              <div>
                <strong>Agenda:</strong> {selectedApt.category} · {selectedApt.subject}
              </div>
              <div>
                <strong>Responsável:</strong> {selectedApt.responsible}
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Alterar Situação</label>
              <select
                value={selectedApt.status}
                onChange={(e) => {
                  const st = e.target.value as AppointmentStatus;
                  updateAppointmentStatus(selectedApt.id, st);
                  setSelectedApt({ ...selectedApt, status: st });
                }}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-[13px]"
              >
                {STATUSES.map((s) => (
                  <option key={s.label} value={s.label}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  deleteAppointment(selectedApt.id);
                  setSelectedApt(null);
                }}
                className="px-3 py-1.5 rounded text-red-600 hover:bg-red-50 flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Excluir
              </button>
              <button
                type="button"
                onClick={() => setSelectedApt(null)}
                className="px-4 py-1.5 rounded bg-[#337AB7] text-white font-medium cursor-pointer"
              >
                Concluir
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Lembretes Modal */}
      <Modal
        open={remindersOpen}
        onClose={() => setRemindersOpen(false)}
        title={`Lembretes de Agendamento (${upcomingReminders.length})`}
        headerClassName="bg-[#8E24AA] text-white"
        size="md"
      >
        <div className="divide-y divide-slate-100">
          {upcomingReminders.map((a) => {
            const tutor = clients.find((c) => c.id === a.clientId);
            return (
              <div key={a.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-800">
                    {a.animalName} — {a.subject}
                  </div>
                  <div className="text-[12px] text-slate-500">
                    {a.date} às {a.startTime} · Tutor(a): {a.clientName}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRemindersOpen(false);
                    openWhatsAppModal({
                      recipientName: a.clientName,
                      phone: tutor?.phone ?? '',
                      animalName: a.animalName,
                      whereUsed: 'agenda',
                    });
                  }}
                  className="px-3 py-1.5 rounded bg-[#25D366] text-white text-[12px] font-medium cursor-pointer"
                >
                  Confirmar WhatsApp
                </button>
              </div>
            );
          })}
        </div>
      </Modal>
    </div>
  );
}
