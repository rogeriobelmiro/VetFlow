import React, { useState } from 'react';
import {
  Scissors,
  Info,
  Save,
  ArrowLeftCircle,
  EyeOff,
  PlusCircle,
  MessageCircle,
  CheckSquare,
  Square,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { GroomingAppointment } from '../types/clinic';
import { formatBRL } from '../utils/formatters';
import { Modal } from '../components/common/Modal';

export function GroomingModule() {
  const {
    complements,
    toggleComplement,
    setActiveModule,
    grooming,
    animals,
    clients,
    addGroomingAppointment,
    updateGroomingStatus,
    toggleGroomingChecklist,
    openWhatsAppModal,
    addToast,
  } = useClinic();

  const isActivated = complements.find((c) => c.id === 'estetica')?.activated ?? false;
  const [agreed, setAgreed] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const [animalId, setAnimalId] = useState<number>(animals[0]?.id ?? 8734);
  const [service, setService] = useState('Banho + Tosa Higiênica');
  const [time, setTime] = useState('15:00');
  const [groomer, setGroomer] = useState('Bianca Clara');
  const [price, setPrice] = useState('95,00');

  // If not activated yet, show the exact complement activation panel from screenshot 7!
  if (!isActivated) {
    return (
      <div className="p-3.5 md:p-4 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
            <Scissors className="w-4 h-4" />
          </div>
          <h1 className="text-[17px] font-medium text-[#333] flex items-center gap-1.5">
            Estética <Info className="w-4 h-4 text-[#3B82C4]" />
          </h1>
        </div>

        <fieldset className="border-t border-slate-200 pt-2">
          <legend className="text-[11.5px] text-slate-400 px-1 ml-2">Inserindo</legend>

          <div className="bg-white border border-slate-200 rounded overflow-hidden">
            <div className="bg-[#F2DEDE] border-b border-[#EBCCD1] px-4 py-2.5 text-[#A94442] text-[14px] font-medium">
              Este é um complemento do VetFlow Web
            </div>

            <div className="p-4 space-y-4">
              <div>
                <h2 className="text-[15px] font-medium text-slate-700 flex items-center gap-1.5 mb-2">
                  <Scissors className="w-4 h-4 text-slate-600" /> Controle de Estética
                </h2>
                <p className="text-[12.5px] text-slate-600">
                  Com este complemento é possível fazer a gestão de Banho e Tosa. Agende serviços avulsos e/ou
                  recorrentes, veja os agendamentos do dia/semana/mês, crie checklists personalizados, imprima ficha de
                  estética e muito mais!
                </p>
                <button
                  type="button"
                  onClick={() => setActiveModule('complementos')}
                  className="text-[12.5px] text-[#337AB7] hover:underline mt-3 inline-block cursor-pointer"
                >
                  Clique aqui e saiba mais!
                </button>
              </div>

              <div className="border-t border-slate-200 pt-3.5">
                <label className="inline-flex items-center gap-2 text-[13px] text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300"
                  />
                  <span>
                    Concordo que este complemento acrescerá{' '}
                    <span className="px-2 py-0.5 rounded bg-[#5CB85C] text-white font-semibold tabular-nums">
                      0,00
                    </span>{' '}
                    à mensalidade
                  </span>
                </label>
              </div>

              <div className="border-t border-slate-200 pt-3 flex flex-wrap items-center justify-between gap-2 bg-[#FAFAFA] -mx-4 -mb-4 px-4 py-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!agreed) {
                        addToast('Marque a caixa de concordância para ativar o Controle de Estética.', 'warning');
                        return;
                      }
                      toggleComplement('estetica', true);
                    }}
                    className="px-4 py-1.5 rounded bg-[#337AB7] hover:bg-[#286090] text-white text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" /> Gravar
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModule('painel')}
                    className="px-4 py-1.5 rounded bg-[#D5D8DC] hover:bg-[#C5C9CE] text-slate-700 text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeftCircle className="w-3.5 h-3.5" /> Cancelar
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addToast('Preferência registrada.', 'info');
                    setActiveModule('painel');
                  }}
                  className="px-3.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 text-[12.5px] flex items-center gap-1.5 cursor-pointer"
                >
                  <EyeOff className="w-3.5 h-3.5" /> Não tenho interesse neste complemento
                </button>
              </div>
            </div>
          </div>
        </fieldset>
      </div>
    );
  }

  // Activated full Controle de Estética management board
  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const animal = animals.find((a) => a.id === animalId);
    const client = clients.find((c) => c.id === animal?.clientId);
    if (!animal) return;
    addGroomingAppointment({
      date: '03/12/2026',
      time,
      animalId: animal.id,
      animalName: animal.name,
      clientId: animal.clientId,
      clientName: animal.clientName,
      clientPhone: client?.phone ?? '',
      service,
      groomer,
      status: 'Agendado',
      price: parseFloat(price.replace(',', '.')) || 95,
      checklist: [
        { label: 'Corte de unhas', checked: false },
        { label: 'Limpeza de ouvidos', checked: false },
        { label: 'Escovação / Desembolo', checked: false },
        { label: 'Perfume suave', checked: false },
      ],
    });
    setCreateOpen(false);
  };

  return (
    <div className="p-3.5 md:p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
            <Scissors className="w-4 h-4" />
          </div>
          <h1 className="text-[17px] font-medium text-[#333]">Estética — Banho e Tosa</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="px-3.5 py-1.5 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Novo Agendamento Estética
          </button>
          <button
            type="button"
            onClick={() => toggleComplement('estetica', false)}
            className="px-3 py-1.5 rounded border border-slate-300 bg-white text-slate-600 text-[12px] cursor-pointer"
          >
            Desativar complemento
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {grooming.map((g) => (
          <div key={g.id} className="bg-white border border-slate-200 rounded p-3.5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold text-[14px] text-[#337AB7]">{g.animalName}</div>
                <div className="text-[12px] text-slate-500">{g.clientName}</div>
                <div className="text-[12px] text-slate-700 font-medium mt-1">{g.service}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[12px] font-semibold tabular-nums">{g.time}</div>
                <div className="text-[13px] font-bold text-[#2E7D32] tabular-nums">
                  {formatBRL(g.price, true)}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-2 space-y-1">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Checklist</div>
              {g.checklist.map((item, idx) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => toggleGroomingChecklist(g.id, idx)}
                  className="w-full flex items-center gap-2 text-left text-[12.5px] text-slate-700 hover:text-[#337AB7] cursor-pointer"
                >
                  {item.checked ? (
                    <CheckSquare className="w-3.5 h-3.5 text-[#5CB85C]" />
                  ) : (
                    <Square className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  <span className={item.checked ? 'line-through text-slate-400' : ''}>{item.label}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <select
                value={g.status}
                onChange={(e) => updateGroomingStatus(g.id, e.target.value as GroomingAppointment['status'])}
                className="px-2.5 py-1 border border-slate-300 rounded text-[12px] bg-slate-50"
              >
                <option>Agendado</option>
                <option>No Banho</option>
                <option>Na Tosa</option>
                <option>Pronto</option>
                <option>Entregue</option>
              </select>
              <button
                type="button"
                onClick={() =>
                  openWhatsAppModal({
                    recipientName: g.clientName,
                    phone: g.clientPhone,
                    animalName: g.animalName,
                    whereUsed: 'estetica',
                  })
                }
                className="px-2.5 py-1 rounded bg-[#4CAF50] text-white text-[12px] flex items-center gap-1 cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" /> Avisar Tutor
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Agendar Banho & Tosa" size="md">
        <form onSubmit={handleCreate} className="space-y-3">
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Animal</label>
            <select
              value={animalId}
              onChange={(e) => setAnimalId(Number(e.target.value))}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            >
              {animals.slice(0, 150).map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} — {a.clientName}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Serviço</label>
              <input
                type="text"
                required
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Horário</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Profissional</label>
              <input
                type="text"
                value={groomer}
                onChange={(e) => setGroomer(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Valor (R$)</label>
              <input
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px] tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 cursor-pointer"
            >
              Cancelar
            </button>
            <button type="submit" className="px-4 py-1.5 rounded bg-[#5CB85C] text-white font-medium cursor-pointer">
              Agendar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
