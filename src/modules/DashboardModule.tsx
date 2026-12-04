import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  ChevronDown,
  Calendar,
  RefreshCw,
  MessageCircle,
  Bell,
  FileText,
  Pill,
  Syringe,
  Stethoscope,
  Eye,
  User,
  PawPrint,
  Users,
  Database,
  History,
  Clock,
  FlaskConical,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { MONTHLY_CHART_DATA, VETSOFT_UPDATES } from '../data/seedData';
import { formatBRL } from '../utils/formatters';
import { Modal } from '../components/common/Modal';

type AlertTab = 'hoje' | 'prox3' | 'aniversarios' | 'protocolos' | 'contas';

export function DashboardModule() {
  const {
    appointments,
    animals,
    clients,
    vaccines,
    medicalRecords,
    setSelectedClientIdForModal,
    setSelectedAnimalIdForModal,
    openWhatsAppModal,
    markVaccineApplied,
    setActiveModule,
    addToast,
  } = useClinic();

  const [activeTab, setActiveTab] = useState<AlertTab>('hoje');
  const [chartPeriod, setChartPeriod] = useState<'ano' | 'semestre'>('ano');
  const [selectedUpdate, setSelectedUpdate] = useState<(typeof VETSOFT_UPDATES)[number] | null>(null);
  const [hoveredBar, setHoveredBar] = useState<string | null>(null);

  const todayAppointments = appointments.filter((a) => a.date === '2026-12-03');
  const next3DaysAppointments = appointments.filter(
    (a) => a.date === '2026-12-04' || a.date === '2026-12-05' || a.date === '2026-12-06'
  );
  const birthdayAnimals = animals.filter((a) => a.isBirthdayToday || a.birthday);
  const overdueVaccines = vaccines.filter((v) => v.status === 'Vencido');
  const openAccountClients = clients.filter((c) => c.balance > 0);

  const liveMonthlyData = useMemo(() => {
    if (clients.length < 50 && animals.length < 50) return MONTHLY_CHART_DATA;
    const cliByMonth = new Array<number>(12).fill(0);
    const aniByMonth = new Array<number>(12).fill(0);

    for (let i = 0; i < clients.length; i++) {
      const dt = clients[i].createdAt;
      // Format: DD/MM/26 HH:mm or DD/MM/2026
      const match = /^(\d{2})\/(\d{2})\/(20)?(\d{2})/.exec(dt);
      if (match && match[4] === '26') {
        const mIdx = parseInt(match[2], 10) - 1;
        if (mIdx >= 0 && mIdx < 12) cliByMonth[mIdx]++;
      }
    }

    for (let i = 0; i < animals.length; i++) {
      const dt = animals[i].createdAt ?? '';
      const match = /^(\d{2})\/(\d{2})\/(20)?(\d{2})/.exec(dt);
      if (match && match[4] === '26') {
        const mIdx = parseInt(match[2], 10) - 1;
        if (mIdx >= 0 && mIdx < 12) aniByMonth[mIdx]++;
      }
    }

    const total2026 = cliByMonth.reduce((a, b) => a + b, 0) + aniByMonth.reduce((a, b) => a + b, 0);
    if (total2026 === 0) return MONTHLY_CHART_DATA;

    return Array.from({ length: 12 }, (_, idx) => ({
      month: `${idx + 1}/2026`,
      clientes: cliByMonth[idx],
      animais: aniByMonth[idx],
    }));
  }, [clients, animals]);

  const chartData = chartPeriod === 'ano' ? liveMonthlyData : liveMonthlyData.slice(6);
  const peakVal = chartData.reduce((acc, d) => Math.max(acc, d.clientes, d.animais), 0);
  const maxVal = Math.max(60, Math.ceil(peakVal / 30) * 30);
  const yTicks = [6, 5, 4, 3, 2, 1, 0].map((step) => Math.round((maxVal * step) / 6));

  // Real live counts from imported clinic data
  const totalClientsDisplay = clients.length;
  const totalAnimalsDisplay = animals.length;

  return (
    <div className="p-3.5 md:p-4 space-y-3.5 max-w-[1680px]">
      {/* Page Title */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
          <TrendingUp className="w-4 h-4" />
        </div>
        <h1 className="text-[17px] font-medium text-[#333] flex items-center gap-1">
          Painel Gerencial <ChevronDown className="w-4 h-4 text-[#3B82C4]" />
        </h1>
      </div>

      {/* Main 2-column grid matching screenshot 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
        {/* Left 9 cols */}
        <div className="xl:col-span-9 space-y-3.5 min-w-0">
          {/* Panel 1: Agendamentos, Lembretes e Alertas */}
          <section className="bg-white border border-[#D9E2EC] rounded overflow-hidden">
            <div className="bg-[#D9EDF7] border-b border-[#BCE8F1] px-3.5 py-2 flex items-center justify-between text-[#31708F]">
              <div className="flex items-center gap-2 font-medium text-[13.5px]">
                <Calendar className="w-4 h-4" />
                <span>Agendamentos, Lembretes e Alertas</span>
              </div>
              <button
                type="button"
                onClick={() => addToast('Alertas e lembretes atualizados.', 'info')}
                className="p-1 rounded hover:bg-[#31708F]/10 transition-colors cursor-pointer"
                title="Atualizar"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-3">
              {/* Tabs */}
              <div className="flex flex-wrap border-b border-slate-200 text-[12.5px]">
                {[
                  { id: 'hoje' as const, label: 'Hoje', count: String(todayAppointments.length) },
                  { id: 'prox3' as const, label: 'Próx 3 dias', count: String(Math.max(3, next3DaysAppointments.length)) },
                  { id: 'aniversarios' as const, label: 'Aniversários', count: String(Math.max(14, birthdayAnimals.length)) },
                  { id: 'protocolos' as const, label: 'Protocolos vencidos', count: String(overdueVaccines.length) },
                  { id: 'contas' as const, label: 'Contas em aberto', count: openAccountClients.length > 0 ? '50+' : '0' },
                ].map((t) => {
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className={`px-3 py-2 -mb-[1px] flex items-center gap-1.5 rounded-t border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white border-slate-200 border-b-white font-semibold text-[#333]'
                          : 'border-transparent text-[#555] hover:text-[#337AB7]'
                      }`}
                    >
                      <span>{t.label}</span>
                      <span className="px-1.5 py-0.2 rounded-full bg-[#D9534F] text-white text-[10px] font-bold tabular-nums leading-4">
                        {t.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Tab Content */}
              <div className="overflow-x-auto mt-2">
                {activeTab === 'hoje' && (
                  <table className="w-full text-[12.5px] text-left">
                    <thead>
                      <tr className="text-slate-600 border-b border-slate-200">
                        <th className="py-1.5 px-2 font-medium">Data</th>
                        <th className="py-1.5 px-2 font-medium">hora</th>
                        <th className="py-1.5 px-2 font-medium">Descrição</th>
                        <th className="py-1.5 px-2 font-medium">Tutor(a)/Animal</th>
                        <th className="py-1.5 px-2 font-medium">Responsável</th>
                        <th className="py-1.5 px-2 font-medium">Situação</th>
                        <th className="py-1.5 px-2 text-right font-medium"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {todayAppointments.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-4 text-center text-slate-400">
                            Nenhum agendamento para hoje.
                          </td>
                        </tr>
                      ) : (
                        todayAppointments.map((apt) => {
                          const tutor = clients.find((c) => c.id === apt.clientId);
                          return (
                            <tr key={apt.id} className="bg-[#F5F5F5] hover:bg-[#EDF4FA]">
                              <td className="py-2 px-2 tabular-nums relative">
                                <span className="inline-block w-1 h-5 bg-[#F0AD4E] rounded-sm mr-2 align-middle" />
                                03/12
                              </td>
                              <td className="py-2 px-2 tabular-nums">{apt.startTime}</td>
                              <td className="py-2 px-2">{apt.subject}</td>
                              <td className="py-2 px-2">
                                <button
                                  type="button"
                                  onClick={() => setSelectedClientIdForModal(apt.clientId)}
                                  className="text-[#337AB7] hover:underline cursor-pointer"
                                >
                                  {apt.clientName.split(' ')[0]}
                                </button>
                                {' / '}
                                <button
                                  type="button"
                                  onClick={() => setSelectedAnimalIdForModal(apt.animalId)}
                                  className="text-[#337AB7] hover:underline cursor-pointer"
                                >
                                  {apt.animalName}
                                </button>
                              </td>
                              <td className="py-2 px-2">{apt.responsible === 'Julianne Silva Resende' ? 'juju' : apt.responsible}</td>
                              <td className="py-2 px-2">{apt.status}</td>
                              <td className="py-2 px-2">
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openWhatsAppModal({
                                        recipientName: apt.clientName,
                                        phone: tutor?.phone ?? '',
                                        animalName: apt.animalName,
                                        whereUsed: 'agenda',
                                      })
                                    }
                                    className="w-7 h-7 rounded bg-[#4CAF50] hover:bg-[#43A047] text-white flex items-center justify-center cursor-pointer"
                                    title="Enviar WhatsApp"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => addToast(`Lembrete enviado para ${apt.clientName}.`, 'info')}
                                    className="w-7 h-7 rounded bg-[#2F75B5] hover:bg-[#256096] text-white flex items-center justify-center cursor-pointer"
                                    title="Notificar tutor"
                                  >
                                    <Bell className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                )}

                {activeTab === 'prox3' && (
                  <table className="w-full text-[12.5px] text-left">
                    <thead>
                      <tr className="text-slate-600 border-b border-slate-200">
                        <th className="py-1.5 px-2 font-medium">Data</th>
                        <th className="py-1.5 px-2 font-medium">Hora</th>
                        <th className="py-1.5 px-2 font-medium">Descrição</th>
                        <th className="py-1.5 px-2 font-medium">Tutor(a)/Animal</th>
                        <th className="py-1.5 px-2 font-medium">Responsável</th>
                        <th className="py-1.5 px-2 font-medium">Situação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {next3DaysAppointments.map((apt) => (
                        <tr key={apt.id} className="hover:bg-slate-50">
                          <td className="py-2 px-2 tabular-nums">
                            {apt.date.slice(8, 10)}/{apt.date.slice(5, 7)}
                          </td>
                          <td className="py-2 px-2 tabular-nums">{apt.startTime}</td>
                          <td className="py-2 px-2">{apt.subject}</td>
                          <td className="py-2 px-2 text-[#337AB7]">
                            {apt.clientName.split(' ')[0]} / {apt.animalName}
                          </td>
                          <td className="py-2 px-2">{apt.responsible}</td>
                          <td className="py-2 px-2">{apt.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {activeTab === 'aniversarios' && (
                  <table className="w-full text-[12.5px] text-left">
                    <thead>
                      <tr className="text-slate-600 border-b border-slate-200">
                        <th className="py-1.5 px-2 font-medium">Data</th>
                        <th className="py-1.5 px-2 font-medium">Animal</th>
                        <th className="py-1.5 px-2 font-medium">Espécie / Raça</th>
                        <th className="py-1.5 px-2 font-medium">Tutor(a)</th>
                        <th className="py-1.5 px-2 text-right font-medium">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {birthdayAnimals.map((a) => {
                        const tutor = clients.find((c) => c.id === a.clientId);
                        return (
                          <tr key={a.id} className="hover:bg-slate-50">
                            <td className="py-2 px-2 tabular-nums">{a.birthday || '03/12'}</td>
                            <td className="py-2 px-2 font-medium text-[#337AB7]">
                              <button
                                type="button"
                                onClick={() => setSelectedAnimalIdForModal(a.id)}
                                className="hover:underline cursor-pointer"
                              >
                                {a.name}
                              </button>
                            </td>
                            <td className="py-2 px-2">
                              {a.species}, {a.breed} ({a.ageText})
                            </td>
                            <td className="py-2 px-2">{a.clientName}</td>
                            <td className="py-2 px-2 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  openWhatsAppModal({
                                    recipientName: a.clientName,
                                    phone: tutor?.phone ?? '',
                                    animalName: a.name,
                                    whereUsed: 'animais',
                                  })
                                }
                                className="px-2.5 py-1 rounded bg-[#4CAF50] text-white text-[11.5px] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <MessageCircle className="w-3 h-3" /> Parabenizar
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}

                {activeTab === 'protocolos' && (
                  <table className="w-full text-[12.5px] text-left">
                    <thead>
                      <tr className="text-slate-600 border-b border-slate-200">
                        <th className="py-1.5 px-2 font-medium">Vencimento</th>
                        <th className="py-1.5 px-2 font-medium">Vacina / Dose</th>
                        <th className="py-1.5 px-2 font-medium">Tutor(a) / Animal</th>
                        <th className="py-1.5 px-2 font-medium">Responsável</th>
                        <th className="py-1.5 px-2 text-right font-medium">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {overdueVaccines.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-4 text-center text-slate-400">
                            Todos os protocolos vacinais estão em dia!
                          </td>
                        </tr>
                      ) : (
                        overdueVaccines.map((v) => {
                          const tutor = clients.find((c) => c.id === v.clientId);
                          return (
                            <tr key={v.id} className="hover:bg-slate-50">
                              <td className="py-2 px-2 tabular-nums text-[#C9302C] font-medium">{v.dueDate}</td>
                              <td className="py-2 px-2">
                                {v.vaccine} — {v.dose}
                              </td>
                              <td className="py-2 px-2">
                                <span className="text-[#337AB7]">{v.clientName.split(' ')[0]}</span> /{' '}
                                <span className="font-medium">{v.animalName}</span>
                              </td>
                              <td className="py-2 px-2">{v.responsible}</td>
                              <td className="py-2 px-2 text-right">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => markVaccineApplied(v.id)}
                                    className="px-2 py-1 rounded bg-[#337AB7] text-white text-[11px] cursor-pointer"
                                  >
                                    Aplicar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openWhatsAppModal({
                                        recipientName: v.clientName,
                                        phone: tutor?.phone ?? '',
                                        animalName: v.animalName,
                                        whereUsed: 'animais_imunizacoes',
                                      })
                                    }
                                    className="p-1.5 rounded bg-[#4CAF50] text-white cursor-pointer"
                                    title="Avisar por WhatsApp"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                )}

                {activeTab === 'contas' && (
                  <table className="w-full text-[12.5px] text-left">
                    <thead>
                      <tr className="text-slate-600 border-b border-slate-200">
                        <th className="py-1.5 px-2 font-medium">Cód</th>
                        <th className="py-1.5 px-2 font-medium">Cliente</th>
                        <th className="py-1.5 px-2 font-medium">Contato</th>
                        <th className="py-1.5 px-2 text-right font-medium">Saldo em Aberto</th>
                        <th className="py-1.5 px-2 text-right font-medium">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {openAccountClients.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50">
                          <td className="py-2 px-2 tabular-nums">{c.id}</td>
                          <td className="py-2 px-2">
                            <button
                              type="button"
                              onClick={() => setSelectedClientIdForModal(c.id)}
                              className="text-[#337AB7] hover:underline cursor-pointer"
                            >
                              {c.name}
                            </button>
                          </td>
                          <td className="py-2 px-2">{c.phone}</td>
                          <td className="py-2 px-2 text-right font-semibold text-[#C9302C] tabular-nums">
                            {formatBRL(c.balance, true)}
                          </td>
                          <td className="py-2 px-2 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setSelectedClientIdForModal(c.id)}
                                className="px-2 py-1 rounded bg-[#337AB7] text-white text-[11px] cursor-pointer"
                              >
                                Quitar
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  openWhatsAppModal({
                                    recipientName: c.name,
                                    phone: c.phone,
                                    value: c.balance,
                                    whereUsed: 'clientes',
                                  })
                                }
                                className="p-1.5 rounded bg-[#4CAF50] text-white cursor-pointer"
                                title="Cobrar via WhatsApp"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </section>

          {/* Panel 2: Últimos 15 atendimentos */}
          <section className="bg-white border border-[#D9E2EC] rounded overflow-hidden">
            <div className="bg-[#D9EDF7] border-b border-[#BCE8F1] px-3.5 py-2 flex items-center justify-between text-[#31708F]">
              <div className="flex items-center gap-2 font-medium text-[13.5px]">
                <FileText className="w-4 h-4" />
                <span>Últimos 15 atendimentos</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveModule('relatorios')}
                  className="p-1 rounded hover:bg-[#31708F]/10 cursor-pointer"
                  title="Ver relatório de atendimentos"
                >
                  <FileText className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => addToast('Lista de atendimentos atualizada.', 'info')}
                  className="p-1 rounded hover:bg-[#31708F]/10 cursor-pointer"
                  title="Atualizar"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto max-h-[250px] overflow-y-auto">
              <table className="w-full text-[12.5px] text-left">
                <thead className="bg-white sticky top-0 border-b border-slate-200 text-slate-600 z-10">
                  <tr>
                    <th className="py-2 px-3 font-medium w-8">#</th>
                    <th className="py-2 px-2 font-medium">Data</th>
                    <th className="py-2 px-2 font-medium">Hora</th>
                    <th className="py-2 px-2 font-medium text-center">Tipo</th>
                    <th className="py-2 px-2 font-medium">Descrição</th>
                    <th className="py-2 px-2 font-medium">Cliente</th>
                    <th className="py-2 px-2 font-medium">Animal</th>
                    <th className="py-2 px-2 font-medium">Contatos</th>
                    <th className="py-2 px-2 font-medium">Usuário</th>
                    <th className="py-2 px-3 text-right font-medium"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {medicalRecords.slice(0, 15).map((rec, idx) => (
                    <tr key={rec.id} className={idx % 2 === 0 ? 'bg-[#F9FAFB]' : 'bg-white'}>
                      <td className="py-2 px-3 text-slate-500 tabular-nums">{idx + 1}</td>
                      <td className="py-2 px-2 tabular-nums">{rec.date}</td>
                      <td className="py-2 px-2 tabular-nums">{rec.time}</td>
                      <td className="py-2 px-2 text-center">
                        {rec.type === 'receita' ? (
                          <Pill className="w-4 h-4 text-[#1E5B94] inline" />
                        ) : rec.type === 'vacina' ? (
                          <Syringe className="w-4 h-4 text-[#1E5B94] inline" />
                        ) : rec.type === 'exame' ? (
                          <FlaskConical className="w-4 h-4 text-[#1E5B94] inline" />
                        ) : (
                          <Stethoscope className="w-4 h-4 text-[#1E5B94] inline" />
                        )}
                      </td>
                      <td className="py-2 px-2 font-medium text-slate-700">{rec.description}</td>
                      <td className="py-2 px-2">
                        <button
                          type="button"
                          onClick={() => setSelectedClientIdForModal(rec.clientId)}
                          className="text-[#337AB7] hover:underline cursor-pointer"
                        >
                          {rec.clientName}
                        </button>
                      </td>
                      <td className="py-2 px-2">
                        <button
                          type="button"
                          onClick={() => setSelectedAnimalIdForModal(rec.animalId)}
                          className="text-[#337AB7] hover:underline cursor-pointer"
                        >
                          {rec.animalName}
                        </button>
                      </td>
                      <td className="py-2 px-2 text-[11.5px] text-slate-600 leading-tight">
                        <div>{rec.contact}</div>
                        {rec.secondaryContact && <div>{rec.secondaryContact}</div>}
                      </td>
                      <td className="py-2 px-2 text-slate-600">{rec.user}</td>
                      <td className="py-2 px-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedAnimalIdForModal(rec.animalId)}
                            className="w-7 h-7 rounded border border-slate-300 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 cursor-pointer"
                            title="Ver prontuário"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openWhatsAppModal({
                                recipientName: rec.clientName,
                                phone: rec.contact,
                                animalName: rec.animalName,
                              })
                            }
                            className="w-7 h-7 rounded bg-[#4CAF50] hover:bg-[#43A047] text-white flex items-center justify-center cursor-pointer"
                            title="WhatsApp"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Panel 3: Cadastros de Clientes e Animais Chart */}
          <section className="bg-white border border-[#D9E2EC] rounded overflow-hidden">
            <div className="bg-[#D9EDF7] border-b border-[#BCE8F1] px-3.5 py-2 flex items-center justify-between text-[#31708F]">
              <div className="flex items-center gap-2 font-medium text-[13.5px]">
                <span className="font-bold">#</span>
                <span>Cadastros de Clientes e Animais</span>
              </div>
              <select
                value={chartPeriod}
                onChange={(e) => setChartPeriod(e.target.value as 'ano' | 'semestre')}
                className="bg-white border border-slate-300 rounded px-2 py-1 text-[12px] text-slate-700 cursor-pointer"
              >
                <option value="ano">Este ano (até agora)</option>
                <option value="semestre">Últimos 6 meses</option>
              </select>
            </div>

            <div className="p-4">
              {/* Legend */}
              <div className="flex items-center justify-center gap-5 text-[12px] text-slate-600 mb-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-6 h-3 inline-block bg-[#E5AD77]" />
                  <span>Clientes</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-6 h-3 inline-block bg-[#5B65B0]" />
                  <span>Animais</span>
                </div>
              </div>

              {/* Clean Responsive SVG Grouped Bar Chart */}
              <div className="relative h-[270px] w-full flex">
                {/* Y-axis labels */}
                <div className="flex flex-col justify-between text-[11px] text-slate-500 pr-2 pb-6 tabular-nums text-right w-9 shrink-0">
                  {yTicks.map((v) => (
                    <span key={v}>{v}</span>
                  ))}
                </div>

                {/* Bars area */}
                <div className="flex-1 relative flex flex-col">
                  {/* Grid lines */}
                  <div className="flex-1 relative border-l border-b border-slate-200 flex items-end justify-around px-2">
                    {[0, 1, 2, 3, 4, 5].map((line) => (
                      <div
                        key={line}
                        className="absolute left-0 right-0 border-t border-slate-100 pointer-events-none"
                        style={{ top: `${(line / 6) * 100}%` }}
                      />
                    ))}

                    {chartData.map((d) => {
                      const cliPct = Math.min(100, (d.clientes / maxVal) * 100);
                      const aniPct = Math.min(100, (d.animais / maxVal) * 100);
                      const isHovered = hoveredBar === d.month;

                      return (
                        <div
                          key={d.month}
                          onMouseEnter={() => setHoveredBar(d.month)}
                          onMouseLeave={() => setHoveredBar(null)}
                          className="relative h-full flex items-end gap-1 z-10 group flex-1 justify-center max-w-[72px]"
                        >
                          {isHovered && (
                            <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[11px] px-2 py-1 rounded shadow-md whitespace-nowrap z-20 tabular-nums pointer-events-none">
                              {d.month}: {d.clientes} clientes · {d.animais} animais
                            </div>
                          )}
                          <div
                            className="w-[40%] max-w-[26px] bg-[#E5AD77] hover:brightness-95 transition-all"
                            style={{ height: `${cliPct}%` }}
                          />
                          <div
                            className="w-[40%] max-w-[26px] bg-[#5B65B0] hover:brightness-110 transition-all"
                            style={{ height: `${aniPct}%` }}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* X-axis labels */}
                  <div className="flex justify-around px-2 pt-1.5 text-[10.5px] text-slate-500 tabular-nums">
                    {chartData.map((d) => (
                      <span key={d.month} className="flex-1 text-center truncate">
                        {d.month}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right 3 cols: KPI Tiles, Plano Platina, Lembretes Automáticos, Atualizações */}
        <div className="xl:col-span-3 space-y-3.5">
          {/* 4 Blue KPI Tiles */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setActiveModule('clientes')}
              className="bg-[#4DA3DA] hover:bg-[#3F95CC] text-white rounded p-3 flex items-center justify-between transition-colors cursor-pointer text-left"
            >
              <User className="w-7 h-7 text-white/45 shrink-0" />
              <div className="text-right min-w-0">
                <div className="text-[20px] font-semibold leading-tight tabular-nums">
                  {totalClientsDisplay.toLocaleString('pt-BR')}
                </div>
                <div className="text-[11.5px] text-white/90">Clientes</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveModule('animais')}
              className="bg-[#4DA3DA] hover:bg-[#3F95CC] text-white rounded p-3 flex items-center justify-between transition-colors cursor-pointer text-left"
            >
              <PawPrint className="w-7 h-7 text-white/45 shrink-0" />
              <div className="text-right min-w-0">
                <div className="text-[20px] font-semibold leading-tight tabular-nums">
                  {totalAnimalsDisplay.toLocaleString('pt-BR')}
                </div>
                <div className="text-[11.5px] text-white/90">Animais</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveModule('configuracoes')}
              className="bg-[#4DA3DA] hover:bg-[#3F95CC] text-white rounded p-3 flex items-center justify-between transition-colors cursor-pointer text-left"
            >
              <Users className="w-7 h-7 text-white/45 shrink-0" />
              <div className="text-right min-w-0">
                <div className="text-[20px] font-semibold leading-tight tabular-nums">9</div>
                <div className="text-[11.5px] text-white/90">Usuários</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveModule('configuracoes')}
              className="bg-[#4DA3DA] hover:bg-[#3F95CC] text-white rounded p-3 flex items-center justify-between transition-colors cursor-pointer text-left"
            >
              <Database className="w-7 h-7 text-white/45 shrink-0" />
              <div className="text-right min-w-0">
                <div className="text-[18px] font-semibold leading-tight tabular-nums">651,14</div>
                <div className="text-[11px] text-white/90">Espaço (MB)</div>
              </div>
            </button>
          </div>

          {/* Plano Atual: Platina */}
          <div className="bg-[#EBEBEB] border border-[#DDDDDD] rounded p-3.5 text-[#555]">
            <div className="text-[11.5px] font-semibold tracking-wide text-[#555] mb-2">
              PLANO ATUAL: PLATINA
            </div>
            <ul className="list-disc pl-5 space-y-0.5 text-[12.5px] text-[#666]">
              <li>Animais ilimitados</li>
              <li>Até 11 usuários</li>
              <li>Até 20GB para arquivos</li>
            </ul>
          </div>

          {/* Lembretes Automáticos */}
          <div className="bg-[#EBEBEB] border border-[#DDDDDD] rounded p-3.5">
            <div className="text-[11.5px] font-semibold tracking-wide text-[#555] mb-2.5">
              LEMBRETES AUTOMÁTICOS (SMS/E-MAIL)
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('complementos')}
              className="w-full py-2 rounded bg-[#337AB7] hover:bg-[#286090] text-white text-[13px] font-medium transition-colors cursor-pointer"
            >
              Saiba mais aqui
            </button>
          </div>

          {/* Atualizações do VetFlow Web */}
          <div className="bg-white border border-[#337AB7]/40 rounded overflow-hidden">
            <div className="bg-[#337AB7] text-white px-3.5 py-2 flex items-center gap-2 font-medium text-[13px]">
              <History className="w-4 h-4" />
              <span>Atualizações do VetFlow Web</span>
            </div>
            <div className="p-3 space-y-3 text-[12px]">
              <div className="text-[#C9302C] font-medium">
                Veja abaixo as novidades e correções aplicadas!
              </div>
              {VETSOFT_UPDATES.map((u) => (
                <div key={u.date} className="space-y-0.5">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1 tabular-nums">
                    <Clock className="w-3 h-3" /> Data da Versão: {u.date}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedUpdate(u)}
                    className="text-left text-[#337AB7] hover:underline leading-snug cursor-pointer"
                  >
                    {u.title}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={Boolean(selectedUpdate)}
        onClose={() => setSelectedUpdate(null)}
        title={`Atualização — ${selectedUpdate?.date ?? ''}`}
        size="sm"
      >
        {selectedUpdate && (
          <div className="space-y-2.5 text-[13px]">
            <h4 className="font-semibold text-slate-800">{selectedUpdate.title}</h4>
            <p className="text-slate-600 leading-relaxed">{selectedUpdate.details}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
