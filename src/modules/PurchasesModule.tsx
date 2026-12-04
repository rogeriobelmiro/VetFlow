import React, { useMemo, useState } from 'react';
import {
  ShoppingCart,
  GraduationCap,
  Search,
  Filter,
  RefreshCw,
  MoreVertical,
  Keyboard,
  FolderUp,
  Folder,
  Check,
  Eye,
  Trash2,
  Download,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { formatBRL, formatFullDate } from '../utils/formatters';
import { Modal } from '../components/common/Modal';

export function PurchasesModule() {
  const { purchases, products, addPurchase, deletePurchase, addToast } = useClinic();
  const [search, setSearch] = useState('');
  const [manualOpen, setManualOpen] = useState(false);

  // Manual entry form
  const [nfNumber, setNfNumber] = useState('');
  const [supplier, setSupplier] = useState('DISPROVELMAX PRODUTOS VETERINARIOS');
  const [productId, setProductId] = useState<number>(products.find((p) => p.type === 'Prod')?.id ?? 1436);
  const [qty, setQty] = useState('10');
  const [unitCost, setUnitCost] = useState('42,42');

  const filtered = useMemo(() => {
    if (!search.trim()) return purchases;
    const q = search.toLowerCase();
    return purchases.filter(
      (p) =>
        p.nfNumber.includes(q) ||
        p.supplier.toLowerCase().includes(q) ||
        p.nfeKey.includes(q)
    );
  }, [purchases, search]);

  const handleManualSave = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === productId);
    const numQty = parseFloat(qty.replace(',', '.')) || 1;
    const numCost = parseFloat(unitCost.replace(',', '.')) || 0;
    addPurchase({
      nfNumber: nfNumber.trim() || String(Math.floor(10000 + Math.random() * 89999)),
      supplier: supplier.trim(),
      nfeKey: `512612${Math.floor(10000000000000 + Math.random() * 89999999999999)}55001000000101`,
      type: 'manual',
      issueDate: formatFullDate(),
      totalValue: Number((numQty * numCost).toFixed(2)),
      supplierUpdated: true,
      stockUpdated: true,
      invoicesGenerated: true,
      items: prod ? [{ productId: prod.id, productName: prod.name, qty: numQty, unitCost: numCost }] : undefined,
    });
    setNfNumber('');
    setManualOpen(false);
  };

  const handleImportXml = () => {
    const sampleProd = products.find((p) => p.id === 2007) ?? products[0];
    addPurchase({
      nfNumber: String(Math.floor(142000 + Math.random() * 500)),
      supplier: 'ZOETIS INDUSTRIA DE PRODUTOS VETERINARIOS',
      nfeKey: '51261243588045000131550010001423091009841223',
      type: 'xml',
      issueDate: formatFullDate(),
      totalValue: 456.0,
      supplierUpdated: true,
      stockUpdated: true,
      invoicesGenerated: true,
      items: sampleProd ? [{ productId: sampleProd.id, productName: sampleProd.name, qty: 12, unitCost: 38 }] : undefined,
    });
  };

  return (
    <div className="p-3.5 md:p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
          <ShoppingCart className="w-4 h-4" />
        </div>
        <h1 className="text-[17px] font-medium text-[#333] flex items-center gap-2">
          Compras
          <GraduationCap className="w-4 h-4 text-[#A94442]" />
        </h1>
      </div>

      {/* Toolbar matching screenshot 11 */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center flex-1 min-w-[260px] max-w-[440px]">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Num NF, Num Chave, Fornecedor"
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
          onClick={() => addToast('Notas de compras atualizadas.', 'info')}
          className="p-2 rounded bg-[#337AB7] hover:bg-[#286090] text-white cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        <span className="px-2.5 py-1.5 rounded bg-[#EEEEEE] border border-slate-200 text-[12px] text-slate-600 tabular-nums">
          {filtered.length} registros
        </span>

        <button
          type="button"
          className="p-2 rounded border border-slate-300 bg-white text-slate-600 cursor-pointer"
        >
          <MoreVertical className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => setManualOpen(true)}
          className="px-3.5 py-1.5 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <Keyboard className="w-3.5 h-3.5" /> Entrada Manual
        </button>

        <button
          type="button"
          onClick={handleImportXml}
          className="px-3.5 py-1.5 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <FolderUp className="w-3.5 h-3.5" /> Importar XML
        </button>
      </div>

      {/* Applied Filters */}
      <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-slate-500">
        <span>Filtros Aplicados:</span>
        <span className="px-2 py-0.5 rounded bg-[#F1F5F9] border border-slate-200 text-slate-700 inline-flex items-center gap-1">
          Período Compra: Qualquer <X className="w-3 h-3 text-[#337AB7]" />
        </span>
        <span className="px-2 py-0.5 rounded bg-[#F1F5F9] border border-slate-200 text-slate-700 inline-flex items-center gap-1">
          Período Entrada: Qualquer <X className="w-3 h-3 text-[#337AB7]" />
        </span>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded overflow-x-auto">
        <table className="w-full text-[12.5px] text-left">
          <thead className="bg-white border-b border-slate-200 text-slate-600">
            <tr>
              <th className="py-2.5 px-3 font-medium">#</th>
              <th className="py-2.5 px-3 font-medium">Num NF</th>
              <th className="py-2.5 px-3 font-medium">Fornecedor/Chave NFe</th>
              <th className="py-2.5 px-3 font-medium text-center">Tipo</th>
              <th className="py-2.5 px-3 font-medium">Dt Emissão</th>
              <th className="py-2.5 px-3 font-medium text-right">Vl Total</th>
              <th className="py-2.5 px-3 font-medium">Dt Entrada</th>
              <th className="py-2.5 px-3 font-medium">Situação</th>
              <th className="py-2.5 px-3 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p, idx) => (
              <tr key={p.id} className={idx % 2 === 0 ? 'bg-[#F8F9FA]' : 'bg-white'}>
                <td className="py-2.5 px-3 tabular-nums text-slate-600">{p.id}</td>
                <td className="py-2.5 px-3 tabular-nums text-slate-700">{p.nfNumber}</td>
                <td className="py-2.5 px-3">
                  <div className="font-medium text-slate-700">{p.supplier}</div>
                  <div className="text-[11px] text-slate-500 font-mono tabular-nums">{p.nfeKey}</div>
                </td>
                <td className="py-2.5 px-3 text-center">
                  <Folder className="w-4 h-4 text-slate-600 inline fill-slate-600" />
                </td>
                <td className="py-2.5 px-3 tabular-nums text-slate-600">{p.issueDate}</td>
                <td className="py-2.5 px-3 text-right tabular-nums text-slate-700 font-medium">
                  {formatBRL(p.totalValue)}
                </td>
                <td className="py-2.5 px-3 tabular-nums text-slate-600">{p.entryDate}</td>
                <td className="py-2.5 px-3 text-[11.5px] leading-snug text-slate-600">
                  {p.supplierUpdated && (
                    <div className="flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 text-[#5CB85C]" /> Fornecedor atualizado
                    </div>
                  )}
                  {p.stockUpdated && (
                    <div className="flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 text-[#5CB85C]" /> Estoque atualizado
                    </div>
                  )}
                  {p.invoicesGenerated && (
                    <div className="flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 text-[#5CB85C]" /> Faturas geradas
                    </div>
                  )}
                </td>
                <td className="py-2.5 px-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => addToast(`NF ${p.nfNumber} — ${p.supplier} (${formatBRL(p.totalValue, true)})`, 'info')}
                      className="w-7 h-7 rounded border border-slate-300 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 cursor-pointer"
                      title="Visualizar nota"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePurchase(p.id)}
                      className="w-7 h-7 rounded bg-[#D9534F] hover:bg-[#C9302C] text-white flex items-center justify-center cursor-pointer"
                      title="Excluir compra"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => addToast(`Download do XML da NF ${p.nfNumber} iniciado.`, 'info')}
                      className="w-7 h-7 rounded border border-slate-300 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 cursor-pointer"
                      title="Baixar XML"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center gap-1">
        <button type="button" className="w-8 h-8 rounded border border-slate-300 bg-white flex items-center justify-center text-slate-500">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button type="button" className="w-8 h-8 rounded bg-[#337AB7] text-white text-[12.5px] font-medium">
          1
        </button>
        <button type="button" className="w-8 h-8 rounded border border-slate-300 bg-white flex items-center justify-center text-slate-500">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Entrada Manual Modal */}
      <Modal open={manualOpen} onClose={() => setManualOpen(false)} title="Entrada Manual de Nota Fiscal" size="md">
        <form onSubmit={handleManualSave} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Número NF *</label>
              <input
                type="text"
                required
                value={nfNumber}
                onChange={(e) => setNfNumber(e.target.value)}
                placeholder="Ex: 7850"
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Fornecedor *</label>
              <input
                type="text"
                required
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Produto para Entrada em Estoque</label>
            <select
              value={productId}
              onChange={(e) => setProductId(Number(e.target.value))}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            >
              {products
                .filter((p) => p.type === 'Prod')
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Atual: {p.stock ?? 0})
                  </option>
                ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Quantidade</label>
              <input
                type="text"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-right tabular-nums text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Custo Unitário (R$)</label>
              <input
                type="text"
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-right tabular-nums text-[13px]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setManualOpen(false)}
              className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 cursor-pointer"
            >
              Cancelar
            </button>
            <button type="submit" className="px-4 py-1.5 rounded bg-[#5CB85C] text-white font-medium cursor-pointer">
              Confirmar Entrada
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
