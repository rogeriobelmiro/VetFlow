import React, { useMemo, useState } from 'react';
import { FileText, ChevronDown, ChevronUp, Download, Printer } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { exportToCSV, formatBRL } from '../utils/formatters';
import { Pagination } from '../components/common/Pagination';

interface ReportDef {
  id: string;
  label: string;
}

const REPORT_CATEGORIES: { name: string; reports: ReportDef[] }[] = [
  {
    name: 'Clientes',
    reports: [
      { id: 'clientes-ativos', label: 'Clientes cadastrados e ativos' },
      { id: 'clientes-debito', label: 'Contas em aberto por cliente' },
      { id: 'clientes-origem', label: 'Clientes por Onde Conheceu' },
    ],
  },
  {
    name: 'Animais',
    reports: [
      { id: 'animais-lista', label: 'Relação geral de animais' },
      { id: 'animais-vacinas', label: 'Protocolos vacinais vencidos' },
    ],
  },
  {
    name: 'Produtos/Serviços',
    reports: [
      { id: 'produtos-catalogo', label: 'Tabela de preços e margens' },
      { id: 'produtos-inventario', label: 'Inventário valorizado de estoque' },
      { id: 'produtos-estoque-zero', label: 'Produtos com estoque baixo / mínimo' },
    ],
  },
  {
    name: 'Caixas',
    reports: [{ id: 'caixas-historico', label: 'Histórico de abertura e fechamento' }],
  },
  {
    name: 'Financeiro',
    reports: [
      { id: 'financeiro-extrato', label: 'Fluxo de caixa detalhado' },
      { id: 'financeiro-receitas', label: 'Receitas por forma de pagamento' },
    ],
  },
  {
    name: 'Vendas',
    reports: [{ id: 'vendas-orcamentos', label: 'Orçamentos e taxa de aprovação' }],
  },
  {
    name: 'Agenda',
    reports: [{ id: 'agenda-resumo', label: 'Agendamentos por situação e usuário' }],
  },
  {
    name: 'Comissões/Participações',
    reports: [
      { id: 'comissoes-profissional', label: 'Resumo de comissões por profissional' },
      { id: 'comissoes-grupo', label: 'Comissões por grupo de produto/serviço' },
      { id: 'comissoes-atendimentos', label: 'Atendimentos clínicos por profissional' },
    ],
  },
  {
    name: 'Compras',
    reports: [{ id: 'compras-notas', label: 'Notas fiscais de entrada' }],
  },
  {
    name: 'Estornos',
    reports: [{ id: 'estornos-caixa', label: 'Estornos registrados em caixa' }],
  },
  {
    name: 'Fiscal',
    reports: [{ id: 'fiscal-notas', label: 'Documentos fiscais emitidos (NFS-e)' }],
  },
  {
    name: 'Estética',
    reports: [{ id: 'estetica-agenda', label: 'Serviços de banho e tosa' }],
  },
  {
    name: 'Internação',
    reports: [
      { id: 'internacao-ocupacao', label: 'Pacientes atualmente internados' },
      { id: 'internacao-historico', label: 'Histórico completo de internações' },
    ],
  },
  {
    name: 'Planos/Pacotes',
    reports: [{ id: 'planos-ativos', label: 'Planos e pacotes configurados' }],
  },
];

export function ReportsModule() {
  const {
    clients,
    animals,
    vaccines,
    products,
    cashRegisters,
    financialEntries,
    quotes,
    appointments,
    medicalRecords,
    purchases,
    fiscalDocs,
    grooming,
    boxes,
    hospitalizationRecords,
    configRegistries,
    commissions,
  } = useClinic();

  const [expandedCat, setExpandedCat] = useState<string | null>(null);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 100;

  const reportData = useMemo<{
    title: string;
    summary: string;
    headers: string[];
    rows: (string | number)[][];
  } | null>(() => {
    if (!selectedReportId) return null;

    switch (selectedReportId) {
      case 'clientes-ativos':
        return {
          title: 'Clientes Cadastrados e Ativos',
          summary: `${clients.length} clientes na base ativa`,
          headers: ['Cód', 'Nome', 'CPF/CNPJ', 'Telefone', 'Origem', 'Saldo Aberto'],
          rows: clients.map((c) => [c.id, c.name, c.cpfCnpj, c.phone, c.howFound ?? '—', formatBRL(c.balance, true)]),
        };
      case 'clientes-debito': {
        const debtors = clients.filter((c) => c.balance > 0);
        const total = debtors.reduce((s, c) => s + c.balance, 0);
        return {
          title: 'Contas em Aberto por Cliente',
          summary: `${debtors.length} clientes · Total em aberto: ${formatBRL(total, true)}`,
          headers: ['Cód', 'Cliente', 'Telefone', 'E-mail', 'Valor em Aberto'],
          rows: debtors.map((c) => [c.id, c.name, c.phone, c.email, formatBRL(c.balance, true)]),
        };
      }
      case 'clientes-origem': {
        const counts = new Map<string, number>();
        clients.forEach((c) => {
          const key = c.howFound || 'Não informado';
          counts.set(key, (counts.get(key) ?? 0) + 1);
        });
        return {
          title: 'Clientes por Onde Conheceu',
          summary: `${counts.size} canais registrados`,
          headers: ['Canal de Origem', 'Quantidade de Clientes', '% Participação'],
          rows: Array.from(counts.entries()).map(([k, v]) => [
            k,
            v,
            `${((v / Math.max(1, clients.length)) * 100).toFixed(1)}%`,
          ]),
        };
      }
      case 'animais-lista':
        return {
          title: 'Relação Geral de Animais',
          summary: `${animals.length} pacientes cadastrados`,
          headers: ['Cód', 'Animal', 'Espécie', 'Raça', 'Sexo', 'Idade', 'Tutor(a)'],
          rows: animals.map((a) => [a.id, a.name, a.species, a.breed, a.sex, a.ageText, a.clientName]),
        };
      case 'animais-vacinas': {
        const overdue = vaccines.filter((v) => v.status === 'Vencido');
        return {
          title: 'Protocolos Vacinais Vencidos',
          summary: `${overdue.length} reforços pendentes`,
          headers: ['Vencimento', 'Animal', 'Tutor(a)', 'Vacina', 'Dose', 'Responsável'],
          rows: overdue.map((v) => [v.dueDate, v.animalName, v.clientName, v.vaccine, v.dose, v.responsible]),
        };
      }
      case 'produtos-catalogo':
        return {
          title: 'Tabela de Preços e Margens',
          summary: `${products.length} itens cadastrados`,
          headers: ['Cód', 'Produto / Serviço', 'Tipo', 'Custo', 'Margem %', 'Venda'],
          rows: products.map((p) => [
            p.id,
            p.name,
            p.type,
            formatBRL(p.costPrice, true),
            `${p.profitMargin.toFixed(2)}%`,
            formatBRL(p.salePrice, true),
          ]),
        };
      case 'produtos-inventario': {
        const stocked = products.filter(
          (p) => p.type === 'Prod' && ((p.stock ?? 0) > 0 || p.unit || p.supplier)
        );
        const totalCost = stocked.reduce((s, p) => s + (p.stock ?? 0) * p.costPrice, 0);
        const totalSale = stocked.reduce((s, p) => s + (p.stock ?? 0) * p.salePrice, 0);
        return {
          title: 'Inventário Valorizado de Estoque',
          summary: `${stocked.length.toLocaleString('pt-BR')} itens · Custo Total: ${formatBRL(
            totalCost,
            true
          )} · Venda Total: ${formatBRL(totalSale, true)}`,
          headers: [
            'Cód',
            'Produto',
            'Un.',
            'Fornecedor',
            'Estoque',
            'Vl Custo',
            'Custo Total',
            'Vl Venda',
            'Venda Total',
          ],
          rows: stocked.map((p) => {
            const qty = p.stock ?? 0;
            return [
              p.id,
              p.name,
              p.unit ?? '—',
              p.supplier ?? '—',
              qty.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 3 }),
              formatBRL(p.costPrice, true),
              formatBRL(qty * p.costPrice, true),
              formatBRL(p.salePrice, true),
              formatBRL(qty * p.salePrice, true),
            ];
          }),
        };
      }
      case 'produtos-estoque-zero': {
        const low = products.filter(
          (p) =>
            p.stockAlertStatus !== undefined ||
            (p.type === 'Prod' && p.minStock !== undefined && (p.stock ?? 0) <= p.minStock)
        );
        return {
          title: 'Produtos com Estoque Baixo / Mínimo',
          summary: `${low.length.toLocaleString('pt-BR')} produtos em alerta de reposição`,
          headers: ['Cód', 'Produto', 'Grupo', 'Situação', 'Est. Mín', 'Est. Máx', 'Est. Atual', 'Fornecedor'],
          rows: low.map((p) => [
            p.id,
            p.name,
            p.group,
            p.stockAlertStatus ?? 'Abaixo',
            p.minStock ?? 0,
            p.maxStock ?? 0,
            p.stock ?? 0,
            p.supplier ?? '—',
          ]),
        };
      }
      case 'caixas-historico':
        return {
          title: 'Histórico de Caixas',
          summary: `${cashRegisters.length} sessões registradas`,
          headers: ['Cód', 'Caixa', 'Situação', 'Abertura', 'Usu. Abertura', 'Vl. Abertura', 'Fechamento'],
          rows: cashRegisters.map((r) => [
            r.id,
            r.name,
            r.status,
            r.openedAt,
            r.openedBy,
            formatBRL(r.openingValue, true),
            r.closedAt ?? 'Em aberto',
          ]),
        };
      case 'financeiro-extrato': {
        const total = financialEntries.reduce((s, e) => s + e.netValue, 0);
        return {
          title: 'Fluxo de Caixa Detalhado',
          summary: `${financialEntries.length} lançamentos · Saldo líquido: ${formatBRL(total, true)}`,
          headers: ['Data', 'Descrição', 'Cliente/Origem', 'Forma Pagto', 'Valor Líquido'],
          rows: financialEntries.map((e) => [
            e.date,
            e.description,
            e.subDescription,
            e.paymentMethod,
            formatBRL(e.netValue, true),
          ]),
        };
      }
      case 'financeiro-receitas': {
        const byMethod = new Map<string, number>();
        financialEntries
          .filter((e) => e.type === 'receita')
          .forEach((e) => byMethod.set(e.paymentMethod, (byMethod.get(e.paymentMethod) ?? 0) + e.netValue));
        return {
          title: 'Receitas por Forma de Pagamento',
          summary: `${byMethod.size} formas utilizadas`,
          headers: ['Forma de Pagamento', 'Total Recebido (R$)'],
          rows: Array.from(byMethod.entries()).map(([m, v]) => [m, formatBRL(v, true)]),
        };
      }
      case 'vendas-orcamentos': {
        const approved = quotes.filter((q) => q.status === 'Aprovado');
        const total = quotes.reduce((s, q) => s + q.total, 0);
        return {
          title: 'Orçamentos e Taxa de Aprovação',
          summary: `${quotes.length} orçamentos · ${approved.length} aprovados · Total: ${formatBRL(total, true)}`,
          headers: ['Nº', 'Data', 'Cliente', 'Situação', 'Valor Total'],
          rows: quotes.map((q) => [`#${q.id}`, q.createdAt, q.clientName, q.status, formatBRL(q.total, true)]),
        };
      }
      case 'agenda-resumo':
        return {
          title: 'Agendamentos por Situação e Profissional',
          summary: `${appointments.length} agendamentos no período`,
          headers: ['Data', 'Hora', 'Agenda', 'Animal', 'Tutor(a)', 'Responsável', 'Situação'],
          rows: appointments.map((a) => [
            a.date,
            a.startTime,
            a.category,
            a.animalName,
            a.clientName,
            a.responsible,
            a.status,
          ]),
        };
      case 'comissoes-profissional': {
        const byUser = new Map<string, { records: number; items: number; sales: number; comm: number }>();
        let totalSales = 0;
        let totalComm = 0;
        for (let i = 0; i < commissions.length; i++) {
          const c = commissions[i];
          totalSales += c.totalValue;
          totalComm += c.commissionValue;
          const prev = byUser.get(c.user);
          if (prev) {
            prev.records += 1;
            prev.items += c.qty;
            prev.sales += c.totalValue;
            prev.comm += c.commissionValue;
          } else {
            byUser.set(c.user, { records: 1, items: c.qty, sales: c.totalValue, comm: c.commissionValue });
          }
        }
        const sorted = Array.from(byUser.entries()).sort((a, b) => b[1].comm - a[1].comm);
        return {
          title: 'Resumo de Comissões por Profissional',
          summary: `${commissions.length.toLocaleString('pt-BR')} registros · Vendas: ${formatBRL(totalSales, true)} · Repasse: ${formatBRL(totalComm, true)}`,
          headers: ['Profissional', 'Lançamentos', 'Qtd Itens', 'Total Vendas', '% Médio', 'Total Repasse'],
          rows: sorted.map(([user, d]) => [
            user,
            d.records.toLocaleString('pt-BR'),
            d.items.toLocaleString('pt-BR'),
            formatBRL(d.sales, true),
            d.sales > 0 ? `${((d.comm / d.sales) * 100).toFixed(2).replace('.', ',')}%` : '0,00%',
            formatBRL(d.comm, true),
          ]),
        };
      }
      case 'comissoes-grupo': {
        const byGroup = new Map<string, { records: number; sales: number; comm: number }>();
        for (let i = 0; i < commissions.length; i++) {
          const c = commissions[i];
          const key = c.group || 'Sem grupo';
          const prev = byGroup.get(key);
          if (prev) {
            prev.records += 1;
            prev.sales += c.totalValue;
            prev.comm += c.commissionValue;
          } else {
            byGroup.set(key, { records: 1, sales: c.totalValue, comm: c.commissionValue });
          }
        }
        const sorted = Array.from(byGroup.entries()).sort((a, b) => b[1].comm - a[1].comm);
        return {
          title: 'Comissões por Grupo de Produto/Serviço',
          summary: `${sorted.length} grupos · ${commissions.length.toLocaleString('pt-BR')} registros`,
          headers: ['Grupo', 'Lançamentos', 'Total Vendas', 'Total Repasse'],
          rows: sorted.map(([g, d]) => [
            g,
            d.records.toLocaleString('pt-BR'),
            formatBRL(d.sales, true),
            formatBRL(d.comm, true),
          ]),
        };
      }
      case 'comissoes-atendimentos':
        return {
          title: 'Atendimentos por Profissional',
          summary: `${medicalRecords.length} atendimentos clínicos registrados`,
          headers: ['Data', 'Hora', 'Tipo', 'Descrição', 'Animal', 'Profissional'],
          rows: medicalRecords.map((r) => [r.fullDate, r.time, r.type, r.description, r.animalName, r.user]),
        };
      case 'compras-notas':
        return {
          title: 'Notas Fiscais de Compra',
          summary: `${purchases.length} notas registradas`,
          headers: ['Nº NF', 'Fornecedor', 'Emissão', 'Entrada', 'Valor Total'],
          rows: purchases.map((p) => [p.nfNumber, p.supplier, p.issueDate, p.entryDate, formatBRL(p.totalValue, true)]),
        };
      case 'estornos-caixa': {
        const rev = cashRegisters.flatMap((r) =>
          r.movements.filter((m) => m.reversed).map((m) => [r.id, m.reversedAt ?? m.dateTime, m.description, formatBRL(m.inflow || m.outflow, true)])
        );
        return {
          title: 'Estornos Registrados em Caixa',
          summary: `${rev.length} estornos encontrados`,
          headers: ['Caixa', 'Data Estorno', 'Descrição', 'Valor'],
          rows: rev.length > 0 ? rev : [['—', '—', 'Nenhum estorno registrado no período', 'R$ 0,00']],
        };
      }
      case 'fiscal-notas':
        return {
          title: 'Documentos Fiscais (NFS-e)',
          summary: `${fiscalDocs.length} notas registradas`,
          headers: ['Número', 'Tipo', 'Data', 'Cliente', 'Situação', 'Valor'],
          rows: fiscalDocs.map((d) => [d.number, d.type, d.issueDate, d.clientName, d.status, formatBRL(d.total, true)]),
        };
      case 'estetica-agenda':
        return {
          title: 'Serviços de Estética (Banho e Tosa)',
          summary: `${grooming.length} serviços agendados`,
          headers: ['Data', 'Hora', 'Animal', 'Tutor(a)', 'Serviço', 'Status', 'Valor'],
          rows: grooming.map((g) => [g.date, g.time, g.animalName, g.clientName, g.service, g.status, formatBRL(g.price, true)]),
        };
      case 'internacao-ocupacao': {
        const occ = boxes.filter((b) => b.occupied);
        return {
          title: 'Pacientes Atualmente Internados',
          summary: `${occ.length} ocupados de ${boxes.length} alojamentos`,
          headers: ['Box', 'Animal', 'Tutor(a)', 'Situação', 'Tempo', 'Diagnóstico'],
          rows: occ.map((b) => [
            b.label,
            b.animalName ?? '',
            b.clientName ?? '',
            b.situation ?? 'Estável',
            b.durationText ?? '',
            b.diagnosis ?? '',
          ]),
        };
      }
      case 'internacao-historico':
        return {
          title: 'Histórico Completo de Internações',
          summary: `${hospitalizationRecords.length.toLocaleString('pt-BR')} internações registradas`,
          headers: [
            '#',
            'Animal',
            'Espécie / Raça',
            'Peso (Kg)',
            'Tutor(a)',
            'Alojamento',
            'Dt. Admissão',
            'Usu. Adm.',
            'Dt. Alta/Óbito',
            'Usu. Alta',
          ],
          rows: hospitalizationRecords.map((h) => [
            h.id,
            `${h.animalName} (#${h.animalId})`,
            `${h.species} / ${h.breed}`,
            h.weightKg ? h.weightKg.toFixed(2).replace('.', ',') : '—',
            h.clientName,
            h.boxLabel,
            h.admittedAt,
            h.admittedBy,
            h.dischargedAt,
            h.dischargedBy,
          ]),
        };
      default:
        return {
          title: 'Planos e Pacotes Configurados',
          summary: `${(configRegistries['Planos/Pacotes'] ?? []).length} planos ativos`,
          headers: ['Plano / Pacote', 'Status'],
          rows: (configRegistries['Planos/Pacotes'] ?? []).map((p) => [p, 'ATIVO']),
        };
    }
  }, [
    selectedReportId,
    clients,
    animals,
    vaccines,
    products,
    cashRegisters,
    financialEntries,
    quotes,
    appointments,
    medicalRecords,
    purchases,
    fiscalDocs,
    grooming,
    boxes,
    hospitalizationRecords,
    configRegistries,
    commissions,
  ]);

  const totalReportRows = reportData?.rows.length ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalReportRows / pageSize));
  const safePage = Math.min(page, totalPages);
  const visibleRows = reportData ? reportData.rows.slice((safePage - 1) * pageSize, safePage * pageSize) : [];

  return (
    <div className="h-[calc(100vh-44px)] flex bg-white overflow-hidden">
      {/* Left Reports Accordion Sidebar matching screenshot 17 */}
      <aside className="w-[240px] border-r border-slate-200 bg-[#FAFAFA] flex flex-col shrink-0 overflow-y-auto">
        <div className="px-4 py-3.5 border-b border-slate-200 flex items-center gap-2 text-[14px] font-medium text-slate-700 bg-white">
          <FileText className="w-4 h-4 text-slate-600" />
          <span>Relatórios disponíveis</span>
        </div>

        <div className="divide-y divide-slate-200">
          {REPORT_CATEGORIES.map((cat) => {
            const isOpen = expandedCat === cat.name;
            return (
              <div key={cat.name}>
                <button
                  type="button"
                  onClick={() => setExpandedCat(isOpen ? null : cat.name)}
                  className={`w-full px-4 py-3 flex items-center justify-between text-left text-[13px] transition-colors cursor-pointer ${
                    isOpen ? 'bg-[#EEF5FC] text-[#2B6CB0] font-semibold' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>{cat.name}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  )}
                </button>
                {isOpen && (
                  <div className="bg-white border-t border-slate-100 divide-y divide-slate-100">
                    {cat.reports.map((rep) => (
                      <button
                        key={rep.id}
                        type="button"
                        onClick={() => {
                          setSelectedReportId(rep.id);
                          setPage(1);
                        }}
                        className={`w-full pl-6 pr-3 py-2 text-left text-[12px] transition-colors cursor-pointer ${
                          selectedReportId === rep.id
                            ? 'bg-[#337AB7] text-white font-medium'
                            : 'text-slate-600 hover:bg-blue-50 hover:text-[#337AB7]'
                        }`}
                      >
                        {rep.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </aside>

      {/* Right Report Output Area */}
      <div className="flex-1 overflow-y-auto p-6">
        {!reportData ? (
          <div className="h-full flex flex-col items-center justify-center text-center select-none">
            <h2 className="text-[24px] font-normal text-[#666666] leading-snug max-w-md">
              Selecione ao lado o relatório desejado e veja o resultado aqui
            </h2>
            <div className="mt-6 w-24 h-28 rounded-xl border-[6px] border-[#666666] flex flex-col justify-center gap-2.5 px-4">
              <div className="h-2.5 bg-[#666666] rounded-full w-full" />
              <div className="h-2.5 bg-[#666666] rounded-full w-full" />
              <div className="h-2.5 bg-[#666666] rounded-full w-2/3" />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <h2 className="text-[18px] font-semibold text-slate-800">{reportData.title}</h2>
                <p className="text-[12.5px] text-slate-500 mt-0.5">{reportData.summary}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    exportToCSV(
                      `${selectedReportId}.csv`,
                      reportData.headers,
                      reportData.rows
                    )
                  }
                  className="px-3 py-1.5 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Exportar CSV
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[12.5px] flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Imprimir
                </button>
              </div>
            </div>

            <div className="border border-slate-200 rounded overflow-x-auto">
              <table className="w-full text-[12.5px] text-left">
                <thead className="bg-[#F8F9FA] border-b border-slate-200 text-slate-600">
                  <tr>
                    {reportData.headers.map((h) => (
                      <th key={h} className="py-2.5 px-3 font-semibold whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleRows.map((row, rIdx) => (
                    <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-[#F8F9FA]'}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="py-2 px-3 tabular-nums text-slate-700">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalReportRows > pageSize && (
              <Pagination
                page={safePage}
                totalPages={totalPages}
                totalItems={totalReportRows}
                pageSize={pageSize}
                onPageChange={setPage}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
