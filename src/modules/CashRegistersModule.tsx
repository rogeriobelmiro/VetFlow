import React, { useMemo, useState } from 'react';
import {
  Calculator,
  GraduationCap,
  Search,
  Filter,
  BookOpen,
  RefreshCw,
  Info,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { formatBRL } from '../utils/formatters';
import { Modal } from '../components/common/Modal';

export function CashRegistersModule() {
  const { cashRegisters, setOpenCashModalId, openCashRegister, addToast } = useClinic();
  const [search, setSearch] = useState('');
  const [openModal, setOpenModal] = useState(false);
  const [openingValue, setOpeningValue] = useState('229,13');
  const [registerName, setRegisterName] = useState('Caixa Geral');

  const filtered = useMemo(() => {
    if (!search.trim()) return cashRegisters;
    const q = search.toLowerCase();
    return cashRegisters.filter(
      (r) =>
        r.openedBy.toLowerCase().includes(q) ||
        (r.closedBy && r.closedBy.toLowerCase().includes(q)) ||
        r.name.toLowerCase().includes(q) ||
        String(r.id).includes(q)
    );
  }, [cashRegisters, search]);

  const handleOpenNew = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(openingValue.replace('.', '').replace(',', '.')) || 0;
    openCashRegister(val, registerName);
    setOpenModal(false);
  };

  return (
    <div className="p-3.5 md:p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
          <Calculator className="w-4 h-4" />
        </div>
        <h1 className="text-[17px] font-medium text-[#333] flex items-center gap-2">
          Caixas
          <GraduationCap className="w-4 h-4 text-[#A94442]" />
        </h1>
      </div>

      {/* Toolbar matching screenshot 8 */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center flex-1 min-w-[260px] max-w-[440px]">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nome Usuário"
            className="flex-1 px-3 py-1.5 bg-white border border-[#72B1E4] rounded-l text-[12.5px] focus:outline-none"
          />
          <button
            type="button"
            className="px-2.5 py-1.5 bg-white border border-l-0 border-slate-300 text-slate-600 cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="px-2.5 py-1.5 bg-white border border-l-0 border-slate-300 rounded-r text-slate-600 cursor-pointer"
          >
            <Filter className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setOpenModal(true)}
          className="px-3.5 py-1.5 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" /> Abrir caixa
        </button>

        <button
          type="button"
          onClick={() => addToast('Lista de caixas atualizada.', 'info')}
          className="p-2 rounded bg-[#337AB7] hover:bg-[#286090] text-white cursor-pointer"
          title="Atualizar"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Applied Filters */}
      <div className="flex items-center gap-2 text-[11.5px] text-slate-500">
        <span>Filtros Aplicados:</span>
        <span className="px-2 py-0.5 rounded bg-[#F1F5F9] border border-slate-200 text-slate-700 inline-flex items-center gap-1">
          Abertura: Qualquer <X className="w-3 h-3 text-[#337AB7]" />
        </span>
      </div>

      {/* Caixas Table */}
      <div className="bg-white border border-slate-200 rounded overflow-x-auto">
        <table className="w-full text-[12.5px] text-left">
          <thead className="bg-white border-b border-slate-200 text-slate-600">
            <tr>
              <th className="py-2.5 px-3 font-medium">Situação</th>
              <th className="py-2.5 px-3 font-medium">Cód</th>
              <th className="py-2.5 px-3 font-medium">Caixa</th>
              <th className="py-2.5 px-3 font-medium">Dt abertura</th>
              <th className="py-2.5 px-3 font-medium">Usu abertura</th>
              <th className="py-2.5 px-3 font-medium text-right">Vl abertura</th>
              <th className="py-2.5 px-3 font-medium">Dt fechamento</th>
              <th className="py-2.5 px-3 font-medium">Usu fechamento</th>
              <th className="py-2.5 px-3 font-medium">Vl fechamento</th>
              <th className="py-2.5 px-3 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((reg, idx) => (
              <tr key={reg.id} className={idx % 2 === 0 ? 'bg-[#F8F9FA]' : 'bg-white'}>
                <td className="py-2 px-3">
                  <span
                    className={`inline-block w-[66px] text-center py-0.5 rounded text-[10px] font-bold text-white ${
                      reg.status === 'ABERTO' ? 'bg-[#5CB85C]' : 'bg-[#D9534F]'
                    }`}
                  >
                    {reg.status}
                  </span>
                </td>
                <td className="py-2 px-3 tabular-nums text-slate-700">{reg.id}</td>
                <td className="py-2 px-3 text-slate-700">{reg.name}</td>
                <td className="py-2 px-3 tabular-nums text-slate-600 whitespace-nowrap">
                  <span className="inline-flex items-center gap-1">
                    {reg.openedAt}
                    <Info className="w-3.5 h-3.5 text-slate-500" />
                  </span>
                </td>
                <td className="py-2 px-3 text-slate-600">{reg.openedBy}</td>
                <td className="py-2 px-3 text-right tabular-nums text-slate-700">
                  {formatBRL(reg.openingValue)}
                </td>
                <td className="py-2 px-3 tabular-nums text-slate-600 whitespace-nowrap">
                  {reg.closedAt ?? '---'}
                </td>
                <td className="py-2 px-3 text-slate-600">{reg.closedBy ?? '---'}</td>
                <td className="py-2 px-3 text-slate-600 tabular-nums whitespace-nowrap">
                  {reg.closingSummary ?? '---'}
                </td>
                <td className="py-2 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => setOpenCashModalId(reg.id)}
                    className="w-8 h-7 rounded bg-[#5BC0DE] hover:bg-[#31B0D5] text-white inline-flex items-center justify-center cursor-pointer"
                    title="Abrir Operações no Caixa"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center gap-1 pt-1">
        <button
          type="button"
          className="w-8 h-8 rounded border border-slate-300 bg-white flex items-center justify-center text-slate-500"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            className={`w-8 h-8 rounded border text-[12.5px] font-medium tabular-nums ${
              n === 1 ? 'bg-[#337AB7] border-[#337AB7] text-white' : 'bg-white border-slate-300 text-slate-600'
            }`}
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          className="w-8 h-8 rounded border border-slate-300 bg-white flex items-center justify-center text-slate-500"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Abrir Caixa Modal */}
      <Modal open={openModal} onClose={() => setOpenModal(false)} title="Abrir Novo Caixa" size="sm">
        <form onSubmit={handleOpenNew} className="space-y-3">
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Caixa</label>
            <select
              value={registerName}
              onChange={(e) => setRegisterName(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            >
              <option>Caixa Geral</option>
              <option>Caixa Recepção 2</option>
              <option>Caixa Plantão</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Valor de Abertura / Suprimento Inicial (R$)
            </label>
            <input
              type="text"
              value={openingValue}
              onChange={(e) => setOpeningValue(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-right tabular-nums text-[13px]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOpenModal(false)}
              className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 cursor-pointer"
            >
              Cancelar
            </button>
            <button type="submit" className="px-4 py-1.5 rounded bg-[#5CB85C] text-white font-medium cursor-pointer">
              Abrir Caixa
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
