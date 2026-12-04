import React, { useMemo, useRef, useState } from 'react';
import {
  Percent,
  GraduationCap,
  Search,
  Download,
  Upload,
  Users,
  List,
  DollarSign,
  TrendingUp,
  FileSpreadsheet,
  X,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { exportToCSV, formatBRL } from '../utils/formatters';
import { Pagination } from '../components/common/Pagination';

export function CommissionsModule() {
  const { commissions, csvLoading, importCsvFile } = useClinic();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [view, setView] = useState<'resumo' | 'detalhes'>('detalhes');
  const [search, setSearch] = useState('');
  const [userFilter, setUserFilter] = useState('Todos');
  const [reasonFilter, setReasonFilter] = useState('Todos');
  const [paymentFilter, setPaymentFilter] = useState('Todos');
  const [monthFilter, setMonthFilter] = useState('Todos');
  const [page, setPage] = useState(1);

  const pageSize = 50;

  const filterOptions = useMemo(() => {
    const users = new Set<string>();
    const reasons = new Set<string>();
    const payments = new Set<string>();
    const months = new Set<string>();

    for (let i = 0; i < commissions.length; i++) {
      const c = commissions[i];
      if (c.user) users.add(c.user);
      if (c.reason) reasons.add(c.reason);
      if (c.paymentStatus) payments.add(c.paymentStatus);
      if (c.date && c.date.length >= 10) {
        // DD/MM/YYYY -> MM/YYYY
        months.add(`${c.date.slice(3, 5)}/${c.date.slice(6, 10)}`);
      }
    }

    const sortedMonths = Array.from(months).sort((a, b) => {
      const [am, ay] = a.split('/');
      const [bm, by] = b.split('/');
      return `${by}${bm}`.localeCompare(`${ay}${am}`);
    });

    return {
      users: Array.from(users).sort((a, b) => a.localeCompare(b, 'pt-BR')),
      reasons: Array.from(reasons).sort((a, b) => a.localeCompare(b, 'pt-BR')),
      payments: Array.from(payments).sort((a, b) => a.localeCompare(b, 'pt-BR')),
      months: sortedMonths,
    };
  }, [commissions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return commissions.filter((c) => {
      if (userFilter !== 'Todos' && c.user !== userFilter) return false;
      if (reasonFilter !== 'Todos' && c.reason !== reasonFilter) return false;
      if (paymentFilter !== 'Todos' && c.paymentStatus !== paymentFilter) return false;
      if (monthFilter !== 'Todos') {
        const rowMonth = c.date.length >= 10 ? `${c.date.slice(3, 5)}/${c.date.slice(6, 10)}` : '';
        if (rowMonth !== monthFilter) return false;
      }
      if (q) {
        return (
          c.productName.toLowerCase().includes(q) ||
          c.clientName.toLowerCase().includes(q) ||
          c.animalName.toLowerCase().includes(q) ||
          c.user.toLowerCase().includes(q) ||
          c.group.toLowerCase().includes(q) ||
          c.productCode.includes(q)
        );
      }
      return true;
    });
  }, [commissions, userFilter, reasonFilter, paymentFilter, monthFilter, search]);

  const summary = useMemo(() => {
    let totalSales = 0;
    let totalCommission = 0;
    let totalItems = 0;
    const byUser = new Map<
      string,
      {
        user: string;
        records: number;
        items: number;
        sales: number;
        commission: number;
      }
    >();

    for (let i = 0; i < filtered.length; i++) {
      const c = filtered[i];
      totalSales += c.totalValue;
      totalCommission += c.commissionValue;
      totalItems += c.qty;

      const existing = byUser.get(c.user);
      if (existing) {
        existing.records += 1;
        existing.items += c.qty;
        existing.sales += c.totalValue;
        existing.commission += c.commissionValue;
      } else {
        byUser.set(c.user, {
          user: c.user,
          records: 1,
          items: c.qty,
          sales: c.totalValue,
          commission: c.commissionValue,
        });
      }
    }

    const userRows = Array.from(byUser.values()).sort((a, b) => b.commission - a.commission);

    return {
      totalSales,
      totalCommission,
      totalItems,
      userCount: byUser.size,
      userRows,
    };
  }, [filtered]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleExport = () => {
    if (view === 'resumo') {
      exportToCSV(
        'resumo-comissoes-profissional.csv',
        ['Profissional', 'Lançamentos', 'Qtd Itens', 'Total Vendas (R$)', 'Total Repasse (R$)', '% Médio'],
        summary.userRows.map((u) => [
          u.user,
          u.records,
          u.items,
          u.sales.toFixed(2).replace('.', ','),
          u.commission.toFixed(2).replace('.', ','),
          u.sales > 0 ? `${((u.commission / u.sales) * 100).toFixed(2)}%` : '0,00%',
        ])
      );
    } else {
      exportToCSV(
        'comissoes-participacoes.csv',
        ['#', 'Profissional', 'Data', 'Hora', 'Produto/Serviço', 'Grupo', 'Cliente', 'Animal', 'Pagto', 'Qtd', 'Vl Total', '%', 'Repasse'],
        filtered.slice(0, 10000).map((c) => [
          c.id,
          c.user,
          c.date,
          c.time,
          c.productName,
          c.group,
          c.clientName,
          c.animalName,
          c.paymentStatus,
          c.qty,
          c.totalValue.toFixed(2).replace('.', ','),
          `${c.percentage.toFixed(2)}%`,
          c.commissionValue.toFixed(2).replace('.', ','),
        ])
      );
    }
  };

  return (
    <div className="p-3.5 md:p-4 space-y-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
            <Percent className="w-4 h-4" />
          </div>
          <h1 className="text-[17px] font-medium text-[#333] flex items-center gap-2">
            Comissões e Participações
            <GraduationCap className="w-4 h-4 text-[#A94442]" />
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void importCsvFile('commissions', file);
                setPage(1);
              }
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded bg-[#337AB7] hover:bg-[#286090] text-white text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Importar CSV
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="px-3 py-1.5 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Exportar CSV
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded p-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Total Vendas Base</div>
            <div className="text-[18px] font-semibold text-slate-800 tabular-nums mt-0.5">
              {formatBRL(summary.totalSales, true)}
            </div>
          </div>
          <div className="w-9 h-9 rounded bg-[#EBF4FC] text-[#337AB7] flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded p-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Total Repasse / Comissões</div>
            <div className="text-[18px] font-semibold text-[#2E7D32] tabular-nums mt-0.5">
              {formatBRL(summary.totalCommission, true)}
            </div>
          </div>
          <div className="w-9 h-9 rounded bg-[#EAF6EC] text-[#2E7D32] flex items-center justify-center shrink-0">
            <DollarSign className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded p-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Registros Filtrados</div>
            <div className="text-[18px] font-semibold text-slate-800 tabular-nums mt-0.5">
              {filtered.length.toLocaleString('pt-BR')}
            </div>
          </div>
          <div className="w-9 h-9 rounded bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded p-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Profissionais</div>
            <div className="text-[18px] font-semibold text-slate-800 tabular-nums mt-0.5">
              {summary.userCount.toLocaleString('pt-BR')}
            </div>
          </div>
          <div className="w-9 h-9 rounded bg-[#F2EEFB] text-[#5B65B0] flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-slate-200 rounded p-2.5 flex flex-wrap items-center gap-2">
        <div className="flex items-center flex-1 min-w-[230px] max-w-[360px]">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Buscar produto, cliente, animal, grupo ou código"
            className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-l text-[12.5px] focus:outline-none focus:border-[#3B82C4]"
          />
          <span className="px-2.5 py-1.5 bg-slate-50 border border-l-0 border-slate-300 rounded-r text-slate-500">
            <Search className="w-4 h-4" />
          </span>
        </div>

        <select
          value={userFilter}
          onChange={(e) => {
            setUserFilter(e.target.value);
            setPage(1);
          }}
          className="px-2.5 py-1.5 bg-white border border-slate-300 rounded text-[12px] text-slate-700 cursor-pointer"
        >
          <option value="Todos">Profissional: Todos</option>
          {filterOptions.users.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>

        <select
          value={monthFilter}
          onChange={(e) => {
            setMonthFilter(e.target.value);
            setPage(1);
          }}
          className="px-2.5 py-1.5 bg-white border border-slate-300 rounded text-[12px] text-slate-700 cursor-pointer tabular-nums"
        >
          <option value="Todos">Mês/Ano: Todos</option>
          {filterOptions.months.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <select
          value={reasonFilter}
          onChange={(e) => {
            setReasonFilter(e.target.value);
            setPage(1);
          }}
          className="px-2.5 py-1.5 bg-white border border-slate-300 rounded text-[12px] text-slate-700 cursor-pointer"
        >
          <option value="Todos">Motivo: Todos</option>
          {filterOptions.reasons.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => {
            setPaymentFilter(e.target.value);
            setPage(1);
          }}
          className="px-2.5 py-1.5 bg-white border border-slate-300 rounded text-[12px] text-slate-700 cursor-pointer"
        >
          <option value="Todos">Pagto: Todos</option>
          {filterOptions.payments.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        {(userFilter !== 'Todos' ||
          monthFilter !== 'Todos' ||
          reasonFilter !== 'Todos' ||
          paymentFilter !== 'Todos' ||
          search.trim() !== '') && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setUserFilter('Todos');
              setMonthFilter('Todos');
              setReasonFilter('Todos');
              setPaymentFilter('Todos');
              setPage(1);
            }}
            className="px-2.5 py-1.5 rounded border border-slate-300 text-slate-600 hover:bg-slate-50 text-[12px] inline-flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" /> Limpar
          </button>
        )}
      </div>

      {/* View Switch Tabs */}
      <div className="flex border-b border-slate-200 text-[12.5px]">
        <button
          type="button"
          onClick={() => setView('detalhes')}
          className={`px-3.5 py-2 -mb-[1px] border rounded-t flex items-center gap-1.5 cursor-pointer ${
            view === 'detalhes'
              ? 'bg-white border-slate-200 border-b-white font-semibold text-slate-800 border-t-2 border-t-[#337AB7]'
              : 'border-transparent text-slate-600 hover:text-slate-800'
          }`}
        >
          <List className="w-3.5 h-3.5" /> Lançamentos Detalhados
        </button>
        <button
          type="button"
          onClick={() => setView('resumo')}
          className={`px-3.5 py-2 -mb-[1px] border rounded-t flex items-center gap-1.5 cursor-pointer ${
            view === 'resumo'
              ? 'bg-white border-slate-200 border-b-white font-semibold text-slate-800 border-t-2 border-t-[#337AB7]'
              : 'border-transparent text-slate-600 hover:text-slate-800'
          }`}
        >
          <Users className="w-3.5 h-3.5" /> Resumo por Profissional ({summary.userCount})
        </button>
      </div>

      {csvLoading && commissions.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded p-8 text-center text-[13px] text-slate-500">
          Carregando registros de comissões e participações...
        </div>
      ) : view === 'resumo' ? (
        <div className="bg-white border border-slate-200 rounded overflow-x-auto">
          <table className="w-full text-[12.5px] text-left">
            <thead className="bg-[#F8F9FA] border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-3 font-medium">Profissional</th>
                <th className="py-2.5 px-3 font-medium text-right">Lançamentos</th>
                <th className="py-2.5 px-3 font-medium text-right">Qtd Itens</th>
                <th className="py-2.5 px-3 font-medium text-right">Total Vendas (R$)</th>
                <th className="py-2.5 px-3 font-medium text-right">% Médio</th>
                <th className="py-2.5 px-3 font-medium text-right">Total Repasse (R$)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summary.userRows.map((u, idx) => {
                const avgPct = u.sales > 0 ? (u.commission / u.sales) * 100 : 0;
                return (
                  <tr
                    key={u.user}
                    onClick={() => {
                      setUserFilter(u.user);
                      setView('detalhes');
                      setPage(1);
                    }}
                    className={`cursor-pointer hover:bg-[#EDF4FA] ${idx % 2 === 0 ? 'bg-white' : 'bg-[#F8F9FA]'}`}
                  >
                    <td className="py-2.5 px-3 font-medium text-[#337AB7] hover:underline">{u.user}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">
                      {u.records.toLocaleString('pt-BR')}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">
                      {u.items.toLocaleString('pt-BR')}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">
                      {formatBRL(u.sales, true)}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-slate-600">
                      {avgPct.toFixed(2).replace('.', ',')}%
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#2E7D32]">
                      {formatBRL(u.commission, true)}
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-[#EEF5FC] font-semibold border-t border-slate-200">
                <td className="py-2.5 px-3 text-slate-800">Total Geral</td>
                <td className="py-2.5 px-3 text-right tabular-nums text-slate-800">
                  {filtered.length.toLocaleString('pt-BR')}
                </td>
                <td className="py-2.5 px-3 text-right tabular-nums text-slate-800">
                  {summary.totalItems.toLocaleString('pt-BR')}
                </td>
                <td className="py-2.5 px-3 text-right tabular-nums text-slate-800">
                  {formatBRL(summary.totalSales, true)}
                </td>
                <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">
                  {summary.totalSales > 0
                    ? `${((summary.totalCommission / summary.totalSales) * 100).toFixed(2).replace('.', ',')}%`
                    : '0,00%'}
                </td>
                <td className="py-2.5 px-3 text-right tabular-nums text-[#2E7D32]">
                  {formatBRL(summary.totalCommission, true)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div className="bg-white border border-slate-200 rounded overflow-x-auto">
            <table className="w-full text-[12px] text-left">
              <thead className="bg-[#F8F9FA] border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2 px-2.5 font-medium">Data / Hora</th>
                  <th className="py-2 px-2.5 font-medium">Profissional</th>
                  <th className="py-2 px-2.5 font-medium">Produto / Serviço</th>
                  <th className="py-2 px-2.5 font-medium">Cliente / Animal</th>
                  <th className="py-2 px-2.5 font-medium">Motivo</th>
                  <th className="py-2 px-2.5 font-medium text-center">Pagto</th>
                  <th className="py-2 px-2.5 font-medium text-right">Qtd</th>
                  <th className="py-2 px-2.5 font-medium text-right">Vl Total</th>
                  <th className="py-2 px-2.5 font-medium text-right">%</th>
                  <th className="py-2 px-2.5 font-medium text-right">Repasse (R$)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-6 text-center text-slate-400">
                      Nenhum registro encontrado para os filtros selecionados.
                    </td>
                  </tr>
                ) : (
                  paginated.map((c, idx) => (
                    <tr key={c.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F8F9FA]'}>
                      <td className="py-2 px-2.5 tabular-nums whitespace-nowrap text-slate-600">
                        <div>{c.date}</div>
                        <div className="text-[10.5px] text-slate-400">{c.time}</div>
                      </td>
                      <td className="py-2 px-2.5 font-medium text-slate-800 whitespace-nowrap">{c.user}</td>
                      <td className="py-2 px-2.5">
                        <div className="text-slate-800 font-medium leading-tight">{c.productName}</div>
                        <div className="text-[10.5px] text-slate-500">
                          {c.group || 'Sem grupo'} {c.productCode ? `· Cód ${c.productCode}` : ''}
                        </div>
                      </td>
                      <td className="py-2 px-2.5 leading-tight">
                        <div className="text-slate-700">{c.clientName || '—'}</div>
                        {c.animalName && <div className="text-[10.5px] text-slate-500">{c.animalName}</div>}
                      </td>
                      <td className="py-2 px-2.5 text-slate-600 whitespace-nowrap">
                        <div>{c.reason || '—'}</div>
                        <div className="text-[10.5px] text-slate-400">{c.type}</div>
                      </td>
                      <td className="py-2 px-2.5 text-center whitespace-nowrap">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            c.paymentStatus.toLowerCase() === 'quitado'
                              ? 'bg-[#EAF6EC] text-[#2E7D32]'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {c.paymentStatus || '—'}
                        </span>
                      </td>
                      <td className="py-2 px-2.5 text-right tabular-nums text-slate-700">{c.qty}</td>
                      <td className="py-2 px-2.5 text-right tabular-nums text-slate-700 whitespace-nowrap">
                        {formatBRL(c.totalValue)}
                      </td>
                      <td className="py-2 px-2.5 text-right tabular-nums text-slate-600 whitespace-nowrap">
                        {c.percentage.toFixed(1).replace('.', ',')}%
                      </td>
                      <td className="py-2 px-2.5 text-right tabular-nums font-semibold text-[#2E7D32] whitespace-nowrap">
                        {formatBRL(c.commissionValue)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
