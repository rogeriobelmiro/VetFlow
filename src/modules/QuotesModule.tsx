import React, { useMemo, useState } from 'react';
import {
  ClipboardList,
  GraduationCap,
  Search,
  Filter,
  PlusCircle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  ThumbsUp,
  ThumbsDown,
  X,
  Pencil,
  Printer,
  Share2,
  Copy,
  User,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { QuoteItem } from '../types/clinic';
import { formatBRL } from '../utils/formatters';
import { Modal } from '../components/common/Modal';

export function QuotesModule() {
  const {
    quotes,
    clients,
    animals,
    products,
    addQuote,
    updateQuoteStatus,
    duplicateQuote,
    setSelectedClientIdForModal,
    openWhatsAppModal,
    addToast,
  } = useClinic();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todas' | 'Pendente' | 'Aprovado' | 'Não Aprovado' | 'Cancelado'>('Todas');
  const [expandedId, setExpandedId] = useState<number | null>(quotes[0]?.id ?? 549);
  const [createOpen, setCreateOpen] = useState(false);

  // Create quote form state
  const [clientId, setClientId] = useState<number>(clients[0]?.id ?? 3650);
  const [animalName, setAnimalName] = useState('NINHO');
  const [selectedProdId, setSelectedProdId] = useState<number>(products[0]?.id ?? 2001);
  const [itemQty, setItemQty] = useState('1');
  const [draftItems, setDraftItems] = useState<QuoteItem[]>([]);
  const [obs, setObs] = useState(
    'Observações: Orçamento válido por 15 dias a partir da emissão.'
  );

  const filtered = useMemo(() => {
    return quotes.filter((q) => {
      if (statusFilter !== 'Todas' && q.status !== statusFilter) return false;
      if (search.trim()) {
        const s = search.toLowerCase();
        return (
          q.clientName.toLowerCase().includes(s) ||
          String(q.id).includes(s) ||
          q.items.some((i) => i.animalName.toLowerCase().includes(s) || i.productName.toLowerCase().includes(s))
        );
      }
      return true;
    });
  }, [quotes, statusFilter, search]);

  const addDraftItem = () => {
    const prod = products.find((p) => p.id === selectedProdId);
    if (!prod) return;
    const qty = parseFloat(itemQty.replace(',', '.')) || 1;
    setDraftItems((prev) => [
      ...prev,
      {
        id: `qi-draft-${Date.now()}-${Math.random()}`,
        user: 'André',
        animalName: animalName || '---',
        productId: prod.id,
        productName: prod.name,
        qty,
        unitPrice: prod.salePrice,
        discount: 0,
        total: Number((qty * prod.salePrice).toFixed(2)),
      },
    ]);
  };

  const handleSaveQuote = (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find((c) => c.id === clientId);
    if (!client || draftItems.length === 0) {
      addToast('Adicione pelo menos um produto ou serviço ao orçamento.', 'warning');
      return;
    }
    const total = draftItems.reduce((sum, i) => sum + i.total, 0);
    const created = addQuote({
      validUntil: '18/12/2026',
      clientId: client.id,
      clientName: client.name,
      status: 'Pendente',
      items: draftItems,
      total,
      observations: obs,
    });
    setDraftItems([]);
    setCreateOpen(false);
    setExpandedId(created.id);
  };

  const totalDisplay = 549 + Math.max(0, quotes.length - 10);

  return (
    <div className="p-3.5 md:p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
          <ClipboardList className="w-4 h-4" />
        </div>
        <h1 className="text-[17px] font-medium text-[#333] flex items-center gap-2">
          Orçamentos
          <GraduationCap className="w-4 h-4 text-[#A94442]" />
        </h1>
      </div>

      {/* Toolbar matching screenshot 13 */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center flex-1 min-w-[260px] max-w-[440px]">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nome tutor/animal"
            className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-l text-[12.5px] focus:outline-none focus:border-[#3B82C4]"
          />
          <button
            type="button"
            className="px-2.5 py-1.5 bg-white border border-l-0 border-slate-300 text-slate-600 cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="px-2 py-1.5 bg-white border border-l-0 border-slate-300 rounded-r text-[12px] text-slate-600 cursor-pointer"
          >
            <option value="Todas">+ Situação</option>
            <option value="Pendente">Pendente</option>
            <option value="Aprovado">Aprovado</option>
            <option value="Não Aprovado">Não Aprovado</option>
            <option value="Cancelado">Cancelado</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setDraftItems([]);
            setCreateOpen(true);
          }}
          className="px-3.5 py-1.5 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" /> Criar Orçamento
        </button>

        <button
          type="button"
          onClick={() => addToast('Orçamentos atualizados.', 'info')}
          className="p-2 rounded bg-[#337AB7] hover:bg-[#286090] text-white cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        <span className="px-2.5 py-1.5 rounded bg-[#EEEEEE] border border-slate-200 text-[12px] text-slate-600 tabular-nums">
          {totalDisplay} registros
        </span>
      </div>

      {/* Applied Filters */}
      <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-slate-500">
        <span>Filtros Aplicados:</span>
        <span className="px-2 py-0.5 rounded bg-[#F1F5F9] border border-slate-200 text-slate-700 inline-flex items-center gap-1">
          Período: Qualquer <Filter className="w-3 h-3 text-[#337AB7]" />
        </span>
        <button
          type="button"
          onClick={() => setStatusFilter('Todas')}
          className="px-2 py-0.5 rounded bg-[#F1F5F9] border border-slate-200 text-slate-700 inline-flex items-center gap-1 cursor-pointer"
        >
          Situação: {statusFilter === 'Todas' ? 'Todas as situações' : statusFilter}{' '}
          <X className="w-3 h-3 text-[#337AB7]" />
        </button>
      </div>

      {/* Accordion Quote List matching screenshot 13 */}
      <div className="space-y-2">
        {filtered.map((q) => {
          const isOpen = expandedId === q.id;
          const isApproved = q.status === 'Aprovado';
          const isRejected = q.status === 'Não Aprovado' || q.status === 'Cancelado';
          const tutor = clients.find((c) => c.id === q.clientId);

          const headerStyle = isApproved
            ? 'bg-[#DFF0D8] border-[#D0E9C6] text-[#3C763D]'
            : isRejected
            ? 'bg-[#F2DEDE] border-[#EBCCD1] text-[#A94442]'
            : 'bg-[#F5F5F5] border-[#DDDDDD] text-[#444]';

          const badgeStyle = isApproved
            ? 'bg-[#5CB85C]'
            : isRejected
            ? 'bg-[#D9534F]'
            : 'bg-[#6C757D]';

          return (
            <div key={q.id} className="border border-slate-200 rounded overflow-hidden bg-white">
              {/* Header Bar */}
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? null : q.id)}
                className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left border-b cursor-pointer transition-colors ${headerStyle} ${
                  isOpen ? '' : 'border-b-0'
                }`}
              >
                <span className="text-[13px] font-medium truncate">
                  DAV - Orçamento #{q.id} - {q.createdAt} - {q.clientName} -{' '}
                  <span className="tabular-nums font-semibold">{formatBRL(q.total, true)}</span>
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`px-2 py-0.5 rounded text-white text-[10.5px] font-semibold ${badgeStyle}`}>
                    {q.status}
                  </span>
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {/* Expanded Body */}
              {isOpen && (
                <div className="p-3.5 space-y-4">
                  <div className="overflow-x-auto">
                    <table className="w-full text-[12px] text-left">
                      <thead className="border-b border-slate-200 text-slate-600">
                        <tr>
                          <th className="py-1.5 px-2 font-medium">Usuário</th>
                          <th className="py-1.5 px-2 font-medium">Animal</th>
                          <th className="py-1.5 px-2 font-medium">Produto/Serviço</th>
                          <th className="py-1.5 px-2 font-medium text-right">Qtd</th>
                          <th className="py-1.5 px-2 font-medium text-right">Vl Unitário</th>
                          <th className="py-1.5 px-2 font-medium text-right">Desconto</th>
                          <th className="py-1.5 px-2 font-medium text-right">Vl Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {q.items.map((item, idx) => (
                          <tr key={item.id} className={idx % 2 === 0 ? 'bg-[#F8F9FA]' : 'bg-white'}>
                            <td className="py-1.5 px-2 text-slate-600">{item.user}</td>
                            <td className="py-1.5 px-2 text-slate-700">{item.animalName}</td>
                            <td className="py-1.5 px-2 text-slate-800">{item.productName}</td>
                            <td className="py-1.5 px-2 text-right tabular-nums">
                              {item.qty.toFixed(2).replace('.', ',')}
                            </td>
                            <td className="py-1.5 px-2 text-right tabular-nums">{formatBRL(item.unitPrice)}</td>
                            <td className="py-1.5 px-2 text-right tabular-nums text-slate-400">
                              {item.discount > 0 ? formatBRL(item.discount) : '---'}
                            </td>
                            <td className="py-1.5 px-2 text-right tabular-nums font-medium">
                              {formatBRL(item.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t border-slate-200 font-semibold text-[13px]">
                          <td colSpan={6} className="py-2 px-2 text-right text-slate-700">
                            Total
                          </td>
                          <td className="py-2 px-2 text-right tabular-nums text-slate-900">
                            {formatBRL(q.total)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  {/* Metadata & Observations */}
                  <div className="text-[11.5px] text-slate-600 space-y-2 leading-relaxed">
                    <div>
                      <div>
                        Criado em {q.createdAt} por {q.createdBy}
                      </div>
                      <div>Orçamento válido até {q.validUntil}</div>
                    </div>
                    <p className="whitespace-pre-line">{q.observations}</p>
                  </div>

                  {/* Action Buttons matching screenshot 13 */}
                  <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                      <button
                        type="button"
                        onClick={() => updateQuoteStatus(q.id, 'Aprovado')}
                        className="px-2.5 py-1.5 rounded border border-[#5CB85C] bg-white hover:bg-emerald-50 text-[#2E7D32] flex items-center gap-1 cursor-pointer"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" /> Aprovar
                      </button>
                      <button
                        type="button"
                        onClick={() => updateQuoteStatus(q.id, 'Não Aprovado')}
                        className="px-2.5 py-1.5 rounded border border-[#D9534F] bg-white hover:bg-red-50 text-[#C9302C] flex items-center gap-1 cursor-pointer"
                      >
                        <ThumbsDown className="w-3.5 h-3.5" /> Não Aprovar
                      </button>
                      <button
                        type="button"
                        onClick={() => updateQuoteStatus(q.id, 'Cancelado')}
                        className="px-2.5 py-1.5 rounded border border-[#F0AD4E] bg-white hover:bg-amber-50 text-[#D97706] flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" /> Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={() => addToast(`Orçamento #${q.id} pronto para edição.`, 'info')}
                        className="px-2.5 py-1.5 rounded border border-[#5BC0DE] bg-white hover:bg-sky-50 text-[#337AB7] flex items-center gap-1 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 flex items-center gap-1 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" /> Imprimir
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openWhatsAppModal({
                            recipientName: q.clientName,
                            phone: tutor?.phone ?? '',
                            animalName: q.items[0]?.animalName,
                            value: q.total,
                            whereUsed: 'orcamentos',
                          })
                        }
                        className="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 flex items-center gap-1 cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" /> Compartilhar
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateQuote(q.id)}
                        className="px-2.5 py-1.5 rounded border border-[#337AB7] bg-white hover:bg-blue-50 text-[#337AB7] flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" /> Duplicar
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedClientIdForModal(q.clientId)}
                      className="px-3 py-1.5 rounded border border-[#337AB7] bg-white hover:bg-blue-50 text-[#337AB7] text-[12px] flex items-center gap-1.5 cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5" /> Ficha do Cliente
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      <div className="flex items-center gap-1 pt-1">
        <button type="button" className="w-8 h-8 rounded border border-slate-300 bg-white flex items-center justify-center text-slate-500">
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
        <button type="button" className="w-8 h-8 rounded border border-slate-300 bg-white flex items-center justify-center text-slate-500">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Criar Orçamento Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Criar Novo Orçamento (DAV)" size="lg">
        <form onSubmit={handleSaveQuote} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Cliente *</label>
              <select
                value={clientId}
                onChange={(e) => {
                  const id = Number(e.target.value);
                  setClientId(id);
                  const pet = animals.find((a) => a.clientId === id);
                  if (pet) setAnimalName(pet.name);
                }}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              >
                {clients.slice(0, 150).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Cód: {c.id})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Animal</label>
              <input
                type="text"
                value={animalName}
                onChange={(e) => setAnimalName(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded p-3 flex flex-wrap items-end gap-2">
            <div className="flex-1 min-w-[220px]">
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">Produto / Serviço</label>
              <select
                value={selectedProdId}
                onChange={(e) => setSelectedProdId(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-[12.5px]"
              >
                {products.slice(0, 150).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatBRL(p.salePrice, true)}
                  </option>
                ))}
              </select>
            </div>
            <div className="w-20">
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">Qtd</label>
              <input
                type="text"
                value={itemQty}
                onChange={(e) => setItemQty(e.target.value)}
                className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded text-right tabular-nums text-[12.5px]"
              />
            </div>
            <button
              type="button"
              onClick={addDraftItem}
              className="px-3.5 py-1.5 rounded bg-[#337AB7] text-white text-[12.5px] font-medium cursor-pointer"
            >
              + Adicionar Item
            </button>
          </div>

          {draftItems.length > 0 && (
            <div className="border border-slate-200 rounded overflow-hidden">
              <table className="w-full text-[12px]">
                <tbody className="divide-y divide-slate-100">
                  {draftItems.map((i) => (
                    <tr key={i.id}>
                      <td className="py-2 px-3">{i.productName}</td>
                      <td className="py-2 px-3 text-right tabular-nums">{i.qty}x</td>
                      <td className="py-2 px-3 text-right font-semibold tabular-nums">{formatBRL(i.total, true)}</td>
                      <td className="py-2 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => setDraftItems((prev) => prev.filter((x) => x.id !== i.id))}
                          className="text-red-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="bg-slate-50 px-3 py-2 text-right font-bold text-[13.5px] tabular-nums">
                Total: {formatBRL(draftItems.reduce((s, i) => s + i.total, 0), true)}
              </div>
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Observações</label>
            <textarea
              rows={3}
              value={obs}
              onChange={(e) => setObs(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[12.5px]"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 cursor-pointer"
            >
              Cancelar
            </button>
            <button type="submit" className="px-4 py-1.5 rounded bg-[#5CB85C] text-white font-medium cursor-pointer">
              Salvar Orçamento
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
