import React, { useMemo, useState } from 'react';
import {
  Tag,
  GraduationCap,
  Search,
  Filter,
  PlusCircle,
  RefreshCw,
  MoreVertical,
  Copy,
  Settings,
  Pencil,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { ProductService } from '../types/clinic';
import { formatBRL, formatQty } from '../utils/formatters';
import { Modal } from '../components/common/Modal';

export function ProductsModule() {
  const { products, addProduct, updateProduct, duplicateProduct, addToast } = useClinic();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'Todos' | 'Prod' | 'Serv'>('Todos');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ProductService | null>(null);
  const [name, setName] = useState('');
  const [barcode, setBarcode] = useState('');
  const [type, setType] = useState<'Prod' | 'Serv'>('Prod');
  const [group, setGroup] = useState('PET SHOP/ PRODUTOS Á VENDA/PRODUTOS Á VENDA PRATELEIRA');
  const [stock, setStock] = useState('0');
  const [costPrice, setCostPrice] = useState('50,00');
  const [salePrice, setSalePrice] = useState('95,00');

  const pageSize = 10;

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (typeFilter !== 'Todos' && p.type !== typeFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          String(p.id).includes(q) ||
          (p.barcode && p.barcode.includes(q)) ||
          p.group.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, typeFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setBarcode('');
    setType('Prod');
    setGroup('PET SHOP/ PRODUTOS Á VENDA/PRODUTOS Á VENDA PRATELEIRA');
    setStock('10');
    setCostPrice('50,00');
    setSalePrice('95,00');
    setFormOpen(true);
  };

  const openEdit = (p: ProductService) => {
    setEditing(p);
    setName(p.name);
    setBarcode(p.barcode ?? '');
    setType(p.type);
    setGroup(p.group);
    setStock(p.stock !== null ? String(p.stock) : '0');
    setCostPrice(formatBRL(p.costPrice));
    setSalePrice(formatBRL(p.salePrice));
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cost = parseFloat(costPrice.replace('.', '').replace(',', '.')) || 0;
    const sale = parseFloat(salePrice.replace('.', '').replace(',', '.')) || 0;
    const margin = cost > 0 ? Number((((sale - cost) / cost) * 100).toFixed(2)) : 100;
    const parsedStock = type === 'Prod' ? parseFloat(stock.replace(',', '.')) || 0 : null;

    if (editing) {
      updateProduct(editing.id, {
        name: name.trim(),
        barcode: barcode.trim() || undefined,
        type,
        group,
        stock: parsedStock,
        costPrice: cost,
        profitMargin: margin,
        salePrice: sale,
      });
    } else {
      addProduct({
        name: name.trim(),
        barcode: barcode.trim() || undefined,
        type,
        group,
        stock: parsedStock,
        minStock: type === 'Prod' ? 0 : undefined,
        fractionated: false,
        costPrice: cost,
        profitMargin: margin,
        salePrice: sale,
        status: 'ATIVO',
      });
    }
    setFormOpen(false);
  };

  const totalDisplay = 1052 + Math.max(0, products.length - 18);

  return (
    <div className="p-3.5 md:p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
          <Tag className="w-4 h-4" />
        </div>
        <h1 className="text-[17px] font-medium text-[#333] flex items-center gap-2">
          Produtos/Serviços
          <GraduationCap className="w-4 h-4 text-[#A94442]" />
        </h1>
      </div>

      {/* Toolbar matching screenshot 12 */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center flex-1 min-w-[260px] max-w-[440px]">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Código, nome ou código de barras"
            className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-l text-[12.5px] focus:outline-none focus:border-[#3B82C4]"
          />
          <button
            type="button"
            className="px-2.5 py-1.5 bg-white border border-l-0 border-slate-300 text-slate-600 cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
            className="px-2 py-1.5 bg-white border border-l-0 border-slate-300 rounded-r text-[12px] text-slate-600 cursor-pointer"
          >
            <option value="Todos">+ Tipo</option>
            <option value="Prod">Produtos</option>
            <option value="Serv">Serviços</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="px-3.5 py-1.5 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" /> Incluir
        </button>

        <button
          type="button"
          onClick={() => addToast('Catálogo atualizado.', 'info')}
          className="p-2 rounded bg-[#337AB7] hover:bg-[#286090] text-white cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        <span className="px-2.5 py-1.5 rounded bg-[#EEEEEE] border border-slate-200 text-[12px] text-slate-600 tabular-nums">
          {totalDisplay.toLocaleString('pt-BR')} registros
        </span>

        <button
          type="button"
          className="p-2 rounded border border-slate-300 bg-white text-slate-600 cursor-pointer"
        >
          <MoreVertical className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Applied Filters */}
      <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-slate-500">
        <span>Filtros Aplicados:</span>
        <span className="px-2 py-0.5 rounded bg-[#F1F5F9] border border-slate-200 text-slate-700 inline-flex items-center gap-1">
          Situação: Ativo <X className="w-3 h-3 text-[#337AB7]" />
        </span>
        <span className="px-2 py-0.5 rounded bg-[#F1F5F9] border border-slate-200 text-slate-700 inline-flex items-center gap-1">
          Data Cadastro: Qualquer <Filter className="w-3 h-3 text-[#337AB7]" />
        </span>
      </div>

      {/* Table matching screenshot 12 */}
      <div className="bg-white border border-slate-200 rounded overflow-x-auto">
        <table className="w-full text-[12.5px] text-left">
          <thead className="bg-white border-b border-slate-200 text-slate-600">
            <tr>
              <th className="py-2.5 px-3 font-medium">Nome</th>
              <th className="py-2.5 px-2 font-medium">Tipo</th>
              <th className="py-2.5 px-2 font-medium">Grupo</th>
              <th className="py-2.5 px-2 font-medium">Estoque</th>
              <th className="py-2.5 px-2 font-medium text-center">Fracionado</th>
              <th className="py-2.5 px-2 font-medium text-right">Vl Custo</th>
              <th className="py-2.5 px-2 font-medium text-right">Lucro (%)</th>
              <th className="py-2.5 px-2 font-medium text-right">Vl Venda</th>
              <th className="py-2.5 px-2 font-medium text-center">Situação</th>
              <th className="py-2.5 px-3 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginated.map((p, idx) => (
              <tr key={p.id} className={idx % 2 === 0 ? 'bg-[#F8F9FA]' : 'bg-white'}>
                <td className="py-2 px-3">
                  <div className="text-[10.5px] text-slate-500 tabular-nums">
                    Cód: {p.id}
                    {p.barcode && ` | ${p.barcode}`}
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="text-[#337AB7] hover:underline font-medium text-left cursor-pointer"
                  >
                    {p.name}
                  </button>
                </td>
                <td className="py-2 px-2 text-slate-700">{p.type}</td>
                <td className="py-2 px-2 text-[11.5px] text-slate-600 max-w-[260px] truncate">{p.group}</td>
                <td className="py-2 px-2 tabular-nums leading-tight">
                  {p.stock === null ? (
                    <span className="text-slate-400">---</span>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="text-[#337AB7] hover:underline font-medium cursor-pointer"
                      >
                        {formatQty(p.stock)}
                      </button>
                      <div className="text-[10px] text-slate-500">
                        Min: {p.minStock ?? 0} | Max: {p.maxStock ?? ''}
                      </div>
                    </>
                  )}
                </td>
                <td className="py-2 px-2 text-center text-slate-600">{p.fractionated ? 'Sim' : 'Não'}</td>
                <td className="py-2 px-2 text-right tabular-nums text-slate-700">{formatBRL(p.costPrice)}</td>
                <td className="py-2 px-2 text-right tabular-nums text-slate-700">{formatBRL(p.profitMargin)}</td>
                <td className="py-2 px-2 text-right tabular-nums font-semibold text-slate-800">
                  {formatBRL(p.salePrice)}
                </td>
                <td className="py-2 px-2 text-center">
                  <span className="px-2 py-0.5 rounded bg-[#5CB85C] text-white text-[10px] font-bold">
                    {p.status}
                  </span>
                </td>
                <td className="py-2 px-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => duplicateProduct(p.id)}
                      className="w-7 h-7 rounded bg-[#5BC0DE] hover:bg-[#31B0D5] text-white flex items-center justify-center cursor-pointer"
                      title="Duplicar item"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="w-7 h-7 rounded bg-[#337AB7] hover:bg-[#286090] text-white flex items-center justify-center cursor-pointer"
                      title="Configurar estoque/preço"
                    >
                      <Settings className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="w-7 h-7 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white flex items-center justify-center cursor-pointer"
                      title="Editar"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="w-7 h-7 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center cursor-pointer"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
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
        <button
          type="button"
          disabled={page === 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="w-8 h-8 rounded border border-slate-300 bg-white flex items-center justify-center text-slate-600 disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setPage(n)}
            className={`w-8 h-8 rounded border text-[12.5px] font-medium tabular-nums cursor-pointer ${
              page === n
                ? 'bg-[#337AB7] border-[#337AB7] text-white'
                : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          disabled={page === totalPages}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          className="w-8 h-8 rounded border border-slate-300 bg-white flex items-center justify-center text-slate-600 disabled:opacity-40 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Editar — ${editing.name}` : 'Incluir Produto / Serviço'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Nome *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Tipo</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as 'Prod' | 'Serv')}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              >
                <option value="Prod">Produto</option>
                <option value="Serv">Serviço</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Código de Barras</label>
              <input
                type="text"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px] tabular-nums"
              />
            </div>
            {type === 'Prod' && (
              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">Estoque Atual</label>
                <input
                  type="text"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded text-right tabular-nums text-[13px]"
                />
              </div>
            )}
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Grupo</label>
            <input
              type="text"
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Vl. Custo (R$)</label>
              <input
                type="text"
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-right tabular-nums text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Vl. Venda (R$) *</label>
              <input
                type="text"
                required
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-right tabular-nums text-[13px]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 cursor-pointer"
            >
              Cancelar
            </button>
            <button type="submit" className="px-4 py-1.5 rounded bg-[#5CB85C] text-white font-medium cursor-pointer">
              Salvar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
