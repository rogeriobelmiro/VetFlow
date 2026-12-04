import React, { useMemo, useState } from 'react';
import {
  FileSpreadsheet,
  GraduationCap,
  Settings,
  Search,
  Filter,
  ChevronDown,
  RefreshCw,
  X,
  PlusSquare,
  MinusSquare,
  DollarSign,
  ThumbsUp,
  ArrowLeftRight,
  Eye,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Upload,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { formatBRL } from '../utils/formatters';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';

export function CashFlowModule() {
  const { financialEntries, addFinancialEntry, setOpenCashModalId, cashRegisters, importCsvFile, addToast } = useClinic();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<'extrato' | 'despesas' | 'receitas'>('extrato');
  const [search, setSearch] = useState('');
  const [period, setPeriod] = useState('Todos os períodos');
  const [page, setPage] = useState(1);
  const [entryModalType, setEntryModalType] = useState<'despesa' | 'receita' | null>(null);
  const [desc, setDesc] = useState('');
  const [subDesc, setSubDesc] = useState('');
  const [value, setValue] = useState('');
  const [method, setMethod] = useState('PIX/ Depósito Bancário');
  const [category, setCategory] = useState('Fornecedores / Estoque');

  const pageSize = 50;

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    for (let i = 0; i < financialEntries.length; i++) {
      const fd = financialEntries[i].fullDate;
      if (fd && fd.length >= 7) {
        months.add(fd.slice(0, 7)); // YYYY-MM
      }
    }
    return Array.from(months).sort((a, b) => b.localeCompare(a));
  }, [financialEntries]);

  const periodOptions = useMemo(() => {
    const opts = ['Todos os períodos', 'Hoje (03/12/2026)'];
    for (const ym of availableMonths) {
      const [y, m] = ym.split('-');
      opts.push(`${m}/${y}`);
    }
    return opts;
  }, [availableMonths]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return financialEntries.filter((e) => {
      if (tab === 'despesas' && e.type !== 'despesa') return false;
      if (tab === 'receitas' && e.type !== 'receita') return false;
      if (period === 'Hoje (03/12/2026)' && e.fullDate !== '2026-12-03') return false;
      if (period !== 'Todos os períodos' && period !== 'Hoje (03/12/2026)') {
        const [m, y] = period.split('/');
        if (m && y && !e.fullDate.startsWith(`${y}-${m}`)) return false;
      }
      if (q) {
        return (
          e.description.toLowerCase().includes(q) ||
          e.subDescription.toLowerCase().includes(q) ||
          e.paymentMethod.toLowerCase().includes(q) ||
          (e.category?.toLowerCase().includes(q) ?? false) ||
          (e.group?.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
  }, [financialEntries, tab, period, search]);

  // Compute running balance chronologically (oldest -> newest), then keep display order (newest first)
  const { rowsWithBalance, realizedBalance, projectedBalance, totalInflow, totalOutflow } = useMemo(() => {
    const chronological = [...filtered].reverse();
    let running = 0;
    let realized = 0;
    let inflow = 0;
    let outflow = 0;

    const computed = chronological.map((e) => {
      running = Number((running + e.netValue).toFixed(2));
      if (e.status === 'realizado') realized = Number((realized + e.netValue).toFixed(2));
      if (e.type === 'receita' && e.netValue > 0) inflow += e.netValue;
      if (e.type === 'despesa') outflow += Math.abs(e.netValue);
      return { ...e, runningBalance: running };
    });

    computed.reverse();
    return {
      rowsWithBalance: computed,
      realizedBalance: realized,
      projectedBalance: running,
      totalInflow: inflow,
      totalOutflow: outflow,
    };
  }, [filtered]);

  const totalPages = Math.max(1, Math.ceil(rowsWithBalance.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = rowsWithBalance.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(value.replace('.', '').replace(',', '.'));
    if (!desc.trim() || !num || num <= 0 || !entryModalType) return;
    addFinancialEntry({
      type: entryModalType,
      status: 'realizado',
      description: desc.trim(),
      subDescription: subDesc.trim() || (entryModalType === 'despesa' ? 'Despesa Operacional' : 'Receita Diversa'),
      cashRegister: 'Caixa Geral',
      paymentMethod: method,
      account: method === 'Dinheiro' ? 'Caixa Geral' : 'Meu Banco',
      netValue: entryModalType === 'despesa' ? -num : num,
      category,
    });
    setDesc('');
    setSubDesc('');
    setValue('');
    setEntryModalType(null);
  };

  return (
    <div className="p-3.5 md:p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
          <FileSpreadsheet className="w-4 h-4" />
        </div>
        <h1 className="text-[17px] font-medium text-[#333] flex items-center gap-2">
          Fluxo de Caixa
          <GraduationCap className="w-4 h-4 text-[#A94442]" />
          <Settings className="w-4 h-4 text-slate-600" />
        </h1>
      </div>

      {/* Toolbar matching screenshot 10 */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center flex-1 min-w-[260px] max-w-[440px]">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Descrição/Cliente/Categoria/Forma Pagto"
            className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-l text-[12.5px] focus:outline-none focus:border-[#3B82C4]"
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

        <div className="inline-flex rounded overflow-hidden">
          <button
            type="button"
            onClick={() => setEntryModalType('despesa')}
            className="px-3.5 py-1.5 bg-[#D9534F] hover:bg-[#C9302C] text-white text-[12.5px] font-medium cursor-pointer"
          >
            Nova Despesa
          </button>
          <button
            type="button"
            onClick={() => setEntryModalType('receita')}
            className="px-2 py-1.5 bg-[#C9302C] hover:bg-[#B52B27] text-white border-l border-white/20 cursor-pointer"
            title="Lançar Nova Receita"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              void importCsvFile('financial', file);
              setPage(1);
            }
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="px-3 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
          title="Importar Extrato Financeiro (.csv)"
        >
          <Upload className="w-3.5 h-3.5 text-[#337AB7]" /> Importar CSV
        </button>

        <button
          type="button"
          onClick={() => addToast(`${financialEntries.length.toLocaleString('pt-BR')} lançamentos carregados.`, 'info')}
          className="p-2 rounded bg-[#337AB7] hover:bg-[#286090] text-white cursor-pointer"
          title="Atualizar"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        <span className="px-2.5 py-1.5 rounded bg-[#EEEEEE] border border-slate-200 text-[12px] text-slate-600 tabular-nums">
          {filtered.length.toLocaleString('pt-BR')} lançamentos
        </span>
      </div>

      {/* Applied Filters + Compact KPIs */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-slate-500">
        <div className="flex items-center gap-2">
          <span>Filtros Aplicados:</span>
          <button
            type="button"
            onClick={() => {
              setPeriod('Todos os períodos');
              setPage(1);
            }}
            className="px-2 py-0.5 rounded bg-[#F1F5F9] border border-slate-200 text-slate-700 inline-flex items-center gap-1 cursor-pointer"
          >
            Período: {period} <X className="w-3 h-3 text-[#337AB7]" />
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-3 tabular-nums text-[12px]">
          <span className="text-[#2E7D32] font-medium">Receitas: {formatBRL(totalInflow, true)}</span>
          <span className="text-[#C9302C] font-medium">Despesas: {formatBRL(totalOutflow, true)}</span>
          <span className="text-[#337AB7] font-semibold">Saldo Realizado: {formatBRL(realizedBalance, true)}</span>
        </div>
      </div>

      {/* Tabs + Period Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200">
        <div className="flex text-[12.5px]">
          <button
            type="button"
            onClick={() => {
              setTab('extrato');
              setPage(1);
            }}
            className={`px-3.5 py-2 -mb-[1px] border rounded-t flex items-center gap-1.5 cursor-pointer ${
              tab === 'extrato'
                ? 'bg-white border-slate-200 border-b-white font-semibold text-slate-800 border-t-2 border-t-[#337AB7]'
                : 'border-transparent text-slate-600 hover:text-slate-800'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" /> Extrato
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('despesas');
              setPage(1);
            }}
            className={`px-3.5 py-2 -mb-[1px] border rounded-t flex items-center gap-1.5 cursor-pointer ${
              tab === 'despesas'
                ? 'bg-white border-slate-200 border-b-white font-semibold text-[#C9302C] border-t-2 border-t-[#C9302C]'
                : 'border-transparent text-[#C9302C]'
            }`}
          >
            <MinusSquare className="w-3.5 h-3.5" /> Despesas
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('receitas');
              setPage(1);
            }}
            className={`px-3.5 py-2 -mb-[1px] border rounded-t flex items-center gap-1.5 cursor-pointer ${
              tab === 'receitas'
                ? 'bg-white border-slate-200 border-b-white font-semibold text-[#2E7D32] border-t-2 border-t-[#2E7D32]'
                : 'border-transparent text-[#2E7D32]'
            }`}
          >
            <PlusSquare className="w-3.5 h-3.5" /> Receitas
          </button>
        </div>

        <div className="flex items-center gap-1 pb-1.5">
          <button
            type="button"
            onClick={() => {
              const idx = periodOptions.indexOf(period);
              const next = periodOptions[Math.min(periodOptions.length - 1, idx + 1)] ?? period;
              setPeriod(next);
              setPage(1);
            }}
            className="p-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 cursor-pointer"
            title="Período anterior"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <div className="inline-flex items-center border border-slate-300 rounded bg-white px-2 py-1 text-[12px] gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={period}
              onChange={(e) => {
                setPeriod(e.target.value);
                setPage(1);
              }}
              className="bg-transparent focus:outline-none cursor-pointer tabular-nums"
            >
              {periodOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => {
              const idx = periodOptions.indexOf(period);
              const prev = periodOptions[Math.max(0, idx - 1)] ?? period;
              setPeriod(prev);
              setPage(1);
            }}
            className="p-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 cursor-pointer"
            title="Próximo período"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white border border-slate-200 rounded overflow-x-auto">
        <table className="w-full text-[12.5px] text-left">
          <thead className="bg-white border-b border-slate-200 text-slate-600">
            <tr>
              <th className="py-2 px-3 font-medium">Situação</th>
              <th className="py-2 px-2 font-medium">Data</th>
              <th className="py-2 px-2 font-medium">Descrição</th>
              <th className="py-2 px-2 font-medium w-12"></th>
              <th className="py-2 px-2 font-medium">Caixa</th>
              <th className="py-2 px-2 font-medium">Forma Pagto/Conta</th>
              <th className="py-2 px-2 font-medium text-center">Parcela</th>
              <th className="py-2 px-3 font-medium text-right">Valor (R$)</th>
              <th className="py-2 px-3 font-medium text-right">Saldo (R$)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginatedRows.map((row, idx) => {
              const isTransfer = row.type.startsWith('transferencia');
              const isExpense = row.type === 'despesa';
              return (
                <tr key={row.id} className={idx % 2 === 0 ? 'bg-[#F8F9FA]' : 'bg-white'}>
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-1.5">
                      {isTransfer ? (
                        <>
                          <span className="text-slate-400 font-bold w-4 text-center">...</span>
                          <span className="w-6 h-6 rounded bg-[#337AB7] text-white flex items-center justify-center">
                            <ArrowLeftRight className="w-3.5 h-3.5" />
                          </span>
                        </>
                      ) : isExpense ? (
                        <>
                          <span className="w-4 h-4 rounded-sm bg-[#D9534F] text-white text-[11px] font-bold flex items-center justify-center">
                            -
                          </span>
                          <span className="w-6 h-6 rounded bg-[#D9534F] text-white flex items-center justify-center">
                            <ThumbsUp className="w-3 h-3" />
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="w-4 h-4 rounded-sm bg-[#2E7D32] text-white text-[11px] font-bold flex items-center justify-center">
                            +
                          </span>
                          <span className="relative w-6 h-6 rounded bg-[#5CB85C] text-white flex items-center justify-center">
                            <ThumbsUp className="w-3 h-3" />
                            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-slate-600 text-white text-[8px] font-bold flex items-center justify-center">
                              A
                            </span>
                          </span>
                        </>
                      )}
                    </div>
                  </td>

                  <td className="py-2 px-2 tabular-nums text-slate-600">{row.date}</td>

                  <td className="py-2 px-2">
                    <div className="text-slate-800 font-medium">{row.description}</div>
                    <div className="text-[11px] text-slate-500">{row.subDescription}</div>
                  </td>

                  <td className="py-2 px-2 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        if (isTransfer && cashRegisters[0]) {
                          setOpenCashModalId(cashRegisters[0].id);
                        } else {
                          addToast(`${row.description} — ${row.paymentMethod} (${formatBRL(row.netValue, true)})`, 'info');
                        }
                      }}
                      className="w-7 h-7 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 inline-flex items-center justify-center cursor-pointer"
                      title={isTransfer ? 'Ver caixa' : 'Ver lançamento'}
                    >
                      {isTransfer ? <Calculator className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </td>

                  <td className="py-2 px-2 text-slate-600">{row.cashRegister}</td>

                  <td className="py-2 px-2 leading-tight">
                    <div className="text-slate-700">{row.paymentMethod}</div>
                    <div className="text-[11px] text-slate-500">{row.account}</div>
                  </td>

                  <td className="py-2 px-2 text-center text-slate-500 tabular-nums">
                    {row.installment ?? '...'}
                  </td>

                  <td className="py-2 px-3 text-right tabular-nums leading-tight whitespace-nowrap">
                    {row.grossValue && (
                      <div className="text-[11px] text-slate-400 line-through">
                        {formatBRL(row.grossValue)}
                      </div>
                    )}
                    <div
                      className={`font-medium ${
                        isTransfer
                          ? 'text-slate-700'
                          : row.netValue < 0
                          ? 'text-[#C9302C]'
                          : 'text-[#2E7D32]'
                      }`}
                    >
                      {formatBRL(row.netValue)}
                    </div>
                  </td>

                  <td className="py-2 px-3 text-right font-medium text-[#337AB7] tabular-nums whitespace-nowrap">
                    {formatBRL(row.runningBalance)}
                  </td>
                </tr>
              );
            })}

            {/* Summary Footer Rows matching screenshot 10 */}
            <tr className="bg-[#F2F4F7] font-semibold border-t border-slate-200">
              <td colSpan={7} className="py-2 px-3 text-slate-600">
                Saldo Período: Realizado ({filtered.length.toLocaleString('pt-BR')} lançamentos)
              </td>
              <td className="py-2 px-3 text-right text-[#337AB7] tabular-nums">{formatBRL(realizedBalance)}</td>
              <td className="py-2 px-3 text-right text-[#337AB7] tabular-nums">{formatBRL(realizedBalance)}</td>
            </tr>
            <tr className="bg-white font-semibold">
              <td colSpan={7} className="py-2 px-3 text-slate-600">
                Saldo Período: Previsto
              </td>
              <td className="py-2 px-3 text-right text-[#337AB7] tabular-nums">{formatBRL(projectedBalance)}</td>
              <td className="py-2 px-3 text-right text-[#337AB7] tabular-nums">{formatBRL(projectedBalance)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Windowed Pagination */}
      <Pagination
        page={safePage}
        totalPages={totalPages}
        totalItems={rowsWithBalance.length}
        pageSize={pageSize}
        onPageChange={setPage}
      />

      {/* Nova Despesa / Receita Modal */}
      <Modal
        open={Boolean(entryModalType)}
        onClose={() => setEntryModalType(null)}
        title={entryModalType === 'despesa' ? 'Lançar Nova Despesa' : 'Lançar Nova Receita'}
        headerClassName={entryModalType === 'despesa' ? 'bg-[#D9534F] text-white' : 'bg-[#5CB85C] text-white'}
        size="sm"
      >
        <form onSubmit={handleSaveEntry} className="space-y-3">
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Descrição *</label>
            <input
              type="text"
              required
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder={entryModalType === 'despesa' ? 'Ex: Conta de Energia, Fornecedor...' : 'Ex: Recebimento Avulso...'}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Cliente / Fornecedor</label>
            <input
              type="text"
              value={subDesc}
              onChange={(e) => setSubDesc(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Valor (R$) *</label>
              <input
                type="text"
                required
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="0,00"
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-right tabular-nums text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Forma Pagto</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-[13px]"
              >
                <option>PIX/ Depósito Bancário</option>
                <option>Dinheiro</option>
                <option>Cartão de Crédito</option>
                <option>Cartão de Débito</option>
                <option>Boleto Bancário</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Categoria</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEntryModalType(null)}
              className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`px-4 py-1.5 rounded text-white font-medium cursor-pointer ${
                entryModalType === 'despesa' ? 'bg-[#D9534F]' : 'bg-[#5CB85C]'
              }`}
            >
              Salvar Lançamento
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
