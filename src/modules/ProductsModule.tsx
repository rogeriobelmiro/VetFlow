import React, { useMemo, useRef, useState } from 'react';
import {
  Tag,
  GraduationCap,
  Search,
  PlusCircle,
  RefreshCw,
  Copy,
  Settings,
  Pencil,
  X,
  Upload,
  AlertTriangle,
  Package,
  TrendingUp,
  Warehouse,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { ProductService } from '../types/clinic';
import { formatBRL, formatQty } from '../utils/formatters';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';

type StockFilter = 'Todos' | 'Baixo' | 'Abaixo' | 'No mínimo' | 'Próx mínimo' | 'Com estoque';

export function ProductsModule() {
  const { products, addProduct, updateProduct, duplicateProduct, importCsvFile, addToast } = useClinic();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'Todos' | 'Prod' | 'Serv'>('Todos');
  const [stockFilter, setStockFilter] = useState<StockFilter>('Todos');
  const [groupFilter, setGroupFilter] = useState<string>('Todos');
  const [page, setPage] = useState(1);

  const [importKind, setImportKind] = useState<'products' | 'inventory' | 'low-stock'>('products');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ProductService | null>(null);
  const [name, setName] = useState('');
  const [barcode, setBarcode] = useState('');
  const [type, setType] = useState<'Prod' | 'Serv'>('Prod');
  const [group, setGroup] = useState('PET SHOP/ PRODUTOS Á VENDA/PRODUTOS Á VENDA PRATELEIRA');
  const [unit, setUnit] = useState('');
  const [supplier, setSupplier] = useState('');
  const [stock, setStock] = useState('0');
  const [minStock, setMinStock] = useState('0');
  const [maxStock, setMaxStock] = useState('');
  const [costPrice, setCostPrice] = useState('50,00');
  const [salePrice, setSalePrice] = useState('95,00');

  const pageSize = 25;

  const stats = useMemo(() => {
    let prodCount = 0;
    let servCount = 0;
    let lowStockCount = 0;
    let belowCount = 0;
    let totalCostValue = 0;
    let totalSaleValue = 0;
    const groupSet = new Set<string>();

    for (let i = 0; i < products.length; i++) {
      const p = products[i];
      if (p.group) groupSet.add(p.group);
      if (p.type === 'Serv') {
        servCount++;
      } else {
        prodCount++;
        const qty = p.stock ?? 0;
        if (qty > 0) {
          totalCostValue += qty * p.costPrice;
          totalSaleValue += qty * p.salePrice;
        }
        if (p.stockAlertStatus) {
          lowStockCount++;
          if (p.stockAlertStatus === 'Abaixo') belowCount++;
        }
      }
    }

    return {
      prodCount,
      servCount,
      lowStockCount,
      belowCount,
      totalCostValue,
      totalSaleValue,
      groups: Array.from(groupSet).sort((a, b) => a.localeCompare(b, 'pt-BR')),
    };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (typeFilter !== 'Todos' && p.type !== typeFilter) return false;
      if (groupFilter !== 'Todos' && p.group !== groupFilter) return false;

      if (stockFilter === 'Baixo') {
        if (!p.stockAlertStatus) return false;
      } else if (stockFilter === 'Abaixo' || stockFilter === 'No mínimo' || stockFilter === 'Próx mínimo') {
        if (p.stockAlertStatus !== stockFilter) return false;
      } else if (stockFilter === 'Com estoque') {
        if (p.type !== 'Prod' || (p.stock ?? 0) <= 0) return false;
      }

      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          String(p.id).includes(q) ||
          (p.barcode && p.barcode.toLowerCase().includes(q)) ||
          p.group.toLowerCase().includes(q) ||
          (p.supplier && p.supplier.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [products, typeFilter, stockFilter, groupFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setBarcode('');
    setType('Prod');
    setGroup('PET SHOP/ PRODUTOS Á VENDA/PRODUTOS Á VENDA PRATELEIRA');
    setUnit('un');
    setSupplier('');
    setStock('10');
    setMinStock('2');
    setMaxStock('');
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
    setUnit(p.unit ?? '');
    setSupplier(p.supplier ?? '');
    setStock(p.stock !== null ? String(p.stock).replace('.', ',') : '0');
    setMinStock(p.minStock !== undefined ? String(p.minStock).replace('.', ',') : '0');
    setMaxStock(p.maxStock !== undefined ? String(p.maxStock).replace('.', ',') : '');
    setCostPrice(formatBRL(p.costPrice));
    setSalePrice(formatBRL(p.salePrice));
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cost = parseFloat(costPrice.replace(/\./g, '').replace(',', '.')) || 0;
    const sale = parseFloat(salePrice.replace(/\./g, '').replace(',', '.')) || 0;
    const margin = cost > 0 ? Number((((sale - cost) / cost) * 100).toFixed(2)) : 100;
    const parsedStock = type === 'Prod' ? parseFloat(stock.replace(/\./g, '').replace(',', '.')) || 0 : null;
    const parsedMin = type === 'Prod' ? parseFloat(minStock.replace(/\./g, '').replace(',', '.')) || 0 : undefined;
    const parsedMax =
      type === 'Prod' && maxStock.trim()
        ? parseFloat(maxStock.replace(/\./g, '').replace(',', '.')) || undefined
        : undefined;

    let alertStatus: ProductService['stockAlertStatus'] = undefined;
    if (type === 'Prod' && parsedStock !== null && parsedMin !== undefined && parsedMin > 0) {
      if (parsedStock < parsedMin) alertStatus = 'Abaixo';
      else if (parsedStock === parsedMin) alertStatus = 'No mínimo';
      else if (parsedStock <= parsedMin * 1.2) alertStatus = 'Próx mínimo';
    }

    if (editing) {
      updateProduct(editing.id, {
        name: name.trim(),
        barcode: barcode.trim() || undefined,
        type,
        group,
        unit: unit.trim() || undefined,
        supplier: supplier.trim() || undefined,
        stock: parsedStock,
        minStock: parsedMin,
        maxStock: parsedMax,
        stockAlertStatus: alertStatus,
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
        unit: unit.trim() || undefined,
        supplier: supplier.trim() || undefined,
        stock: parsedStock,
        minStock: parsedMin,
        maxStock: parsedMax,
        stockAlertStatus: alertStatus,
        fractionated: false,
        costPrice: cost,
        profitMargin: margin,
        salePrice: sale,
        status: 'ATIVO',
      });
    }
    setFormOpen(false);
  };

  const triggerImport = (kind: 'products' | 'inventory' | 'low-stock') => {
    setImportKind(kind);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await importCsvFile(importKind, file);
    setPage(1);
  };

  return (
    <div className="p-3.5 md:p-4 space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
            <Tag className="w-4 h-4" />
          </div>
          <h1 className="text-[17px] font-medium text-[#333] flex items-center gap-2">
            Produtos/Serviços &amp; Estoque
            <GraduationCap className="w-4 h-4 text-[#A94442]" />
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => triggerImport('products')}
            className="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[12px] flex items-center gap-1.5 cursor-pointer"
            title="Importar Lista de Produtos/Serviços (.csv)"
          >
            <Upload className="w-3.5 h-3.5 text-[#337AB7]" /> CSV Catálogo
          </button>
          <button
            type="button"
            onClick={() => triggerImport('inventory')}
            className="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[12px] flex items-center gap-1.5 cursor-pointer"
            title="Importar Inventário de Estoque (.csv)"
          >
            <Upload className="w-3.5 h-3.5 text-emerald-600" /> CSV Inventário
          </button>
          <button
            type="button"
            onClick={() => triggerImport('low-stock')}
            className="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[12px] flex items-center gap-1.5 cursor-pointer"
            title="Importar Produtos com Estoque Baixo (.csv)"
          >
            <Upload className="w-3.5 h-3.5 text-amber-600" /> CSV Estoque Baixo
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
        <div className="bg-white border border-slate-200 rounded p-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-slate-500 uppercase tracking-wide">Catálogo Total</div>
            <div className="text-[18px] font-semibold text-slate-800 tabular-nums mt-0.5">
              {products.length.toLocaleString('pt-BR')}
            </div>
            <div className="text-[11px] text-slate-500 tabular-nums">
              {stats.prodCount.toLocaleString('pt-BR')} produtos · {stats.servCount.toLocaleString('pt-BR')} serviços
            </div>
          </div>
          <div className="w-9 h-9 rounded bg-slate-100 text-slate-600 flex items-center justify-center">
            <Package className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded p-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-slate-500 uppercase tracking-wide">Inventário (Custo)</div>
            <div className="text-[18px] font-semibold text-[#1D5CA8] tabular-nums mt-0.5">
              {formatBRL(stats.totalCostValue, true)}
            </div>
            <div className="text-[11px] text-slate-500">Valor total em estoque</div>
          </div>
          <div className="w-9 h-9 rounded bg-blue-50 text-[#337AB7] flex items-center justify-center">
            <Warehouse className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded p-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-slate-500 uppercase tracking-wide">Potencial de Venda</div>
            <div className="text-[18px] font-semibold text-[#2E7D32] tabular-nums mt-0.5">
              {formatBRL(stats.totalSaleValue, true)}
            </div>
            <div className="text-[11px] text-slate-500">Valor de revenda em estoque</div>
          </div>
          <div className="w-9 h-9 rounded bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setStockFilter(stockFilter === 'Baixo' ? 'Todos' : 'Baixo');
            setPage(1);
          }}
          className={`text-left border rounded p-3 flex items-center justify-between transition-colors cursor-pointer ${
            stockFilter === 'Baixo'
              ? 'bg-red-50 border-red-300'
              : 'bg-white border-slate-200 hover:border-amber-300'
          }`}
        >
          <div>
            <div className="text-[11px] text-slate-500 uppercase tracking-wide">Alertas de Estoque Baixo</div>
            <div className="text-[18px] font-semibold text-[#C9302C] tabular-nums mt-0.5">
              {stats.lowStockCount.toLocaleString('pt-BR')} itens
            </div>
            <div className="text-[11px] text-slate-500 tabular-nums">
              {stats.belowCount.toLocaleString('pt-BR')} abaixo do mínimo · clique para filtrar
            </div>
          </div>
          <div className="w-9 h-9 rounded bg-red-50 text-[#C9302C] flex items-center justify-center">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center flex-1 min-w-[260px] max-w-[440px]">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Código, nome, barras, grupo ou fornecedor..."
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
            onChange={(e) => {
              setTypeFilter(e.target.value as typeof typeFilter);
              setPage(1);
            }}
            className="px-2 py-1.5 bg-white border border-l-0 border-slate-300 rounded-r text-[12px] text-slate-600 cursor-pointer"
          >
            <option value="Todos">Todos tipos</option>
            <option value="Prod">Produtos</option>
            <option value="Serv">Serviços</option>
          </select>
        </div>

        <select
          value={stockFilter}
          onChange={(e) => {
            setStockFilter(e.target.value as StockFilter);
            setPage(1);
          }}
          className="px-2.5 py-1.5 bg-white border border-slate-300 rounded text-[12px] text-slate-700 cursor-pointer"
        >
          <option value="Todos">Estoque: Todos</option>
          <option value="Baixo">Estoque Baixo (Todos alertas)</option>
          <option value="Abaixo">Situação: Abaixo do mínimo</option>
          <option value="No mínimo">Situação: No mínimo</option>
          <option value="Próx mínimo">Situação: Próx. ao mínimo</option>
          <option value="Com estoque">Apenas com saldo (&gt; 0)</option>
        </select>

        <select
          value={groupFilter}
          onChange={(e) => {
            setGroupFilter(e.target.value);
            setPage(1);
          }}
          className="px-2.5 py-1.5 bg-white border border-slate-300 rounded text-[12px] text-slate-700 max-w-[240px] cursor-pointer"
        >
          <option value="Todos">Todos os grupos ({stats.groups.length})</option>
          {stats.groups.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={openCreate}
          className="px-3.5 py-1.5 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" /> Incluir
        </button>

        <button
          type="button"
          onClick={() => {
            setSearch('');
            setTypeFilter('Todos');
            setStockFilter('Todos');
            setGroupFilter('Todos');
            setPage(1);
            addToast('Filtros limpos e catálogo atualizado.', 'info');
          }}
          className="p-2 rounded bg-[#337AB7] hover:bg-[#286090] text-white cursor-pointer"
          title="Limpar filtros e atualizar"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        <span className="px-2.5 py-1.5 rounded bg-[#EEEEEE] border border-slate-200 text-[12px] text-slate-600 tabular-nums">
          {filtered.length.toLocaleString('pt-BR')} registros
        </span>
      </div>

      {/* Active filter indicators */}
      {(typeFilter !== 'Todos' || stockFilter !== 'Todos' || groupFilter !== 'Todos' || search.trim()) && (
        <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-slate-500">
          <span>Filtros Aplicados:</span>
          {typeFilter !== 'Todos' && (
            <button
              type="button"
              onClick={() => {
                setTypeFilter('Todos');
                setPage(1);
              }}
              className="px-2 py-0.5 rounded bg-[#F1F5F9] border border-slate-200 text-slate-700 inline-flex items-center gap-1 cursor-pointer"
            >
              Tipo: {typeFilter === 'Prod' ? 'Produtos' : 'Serviços'} <X className="w-3 h-3 text-[#337AB7]" />
            </button>
          )}
          {stockFilter !== 'Todos' && (
            <button
              type="button"
              onClick={() => {
                setStockFilter('Todos');
                setPage(1);
              }}
              className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 inline-flex items-center gap-1 cursor-pointer"
            >
              Estoque: {stockFilter} <X className="w-3 h-3 text-amber-700" />
            </button>
          )}
          {groupFilter !== 'Todos' && (
            <button
              type="button"
              onClick={() => {
                setGroupFilter('Todos');
                setPage(1);
              }}
              className="px-2 py-0.5 rounded bg-[#F1F5F9] border border-slate-200 text-slate-700 inline-flex items-center gap-1 max-w-[260px] truncate cursor-pointer"
            >
              Grupo: {groupFilter} <X className="w-3 h-3 text-[#337AB7] shrink-0" />
            </button>
          )}
        </div>
      )}

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded overflow-x-auto">
        <table className="w-full text-[12.5px] text-left">
          <thead className="bg-white border-b border-slate-200 text-slate-600">
            <tr>
              <th className="py-2.5 px-3 font-medium">Nome / Fornecedor</th>
              <th className="py-2.5 px-2 font-medium">Tipo</th>
              <th className="py-2.5 px-2 font-medium">Grupo</th>
              <th className="py-2.5 px-2 font-medium">Estoque</th>
              <th className="py-2.5 px-2 font-medium text-right">Vl Custo</th>
              <th className="py-2.5 px-2 font-medium text-right">Lucro (%)</th>
              <th className="py-2.5 px-2 font-medium text-right">Vl Venda</th>
              <th className="py-2.5 px-2 font-medium text-center">Situação</th>
              <th className="py-2.5 px-3 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-slate-400">
                  Nenhum produto ou serviço encontrado para os filtros selecionados.
                </td>
              </tr>
            ) : (
              paginated.map((p, idx) => (
                <tr key={p.id} className={idx % 2 === 0 ? 'bg-[#F8F9FA]' : 'bg-white'}>
                  <td className="py-2 px-3">
                    <div className="text-[10.5px] text-slate-500 tabular-nums">
                      Cód: {p.id}
                      {p.barcode && ` | ${p.barcode}`}
                      {p.unit && ` | Un: ${p.unit}`}
                    </div>
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="text-[#337AB7] hover:underline font-medium text-left cursor-pointer"
                    >
                      {p.name}
                    </button>
                    {p.supplier && (
                      <div className="text-[10.5px] text-slate-500 truncate max-w-[340px]">
                        Fornecedor: {p.supplier}
                      </div>
                    )}
                  </td>
                  <td className="py-2 px-2 text-slate-700 whitespace-nowrap">{p.type}</td>
                  <td className="py-2 px-2 text-[11.5px] text-slate-600 max-w-[240px] truncate" title={p.group}>
                    {p.group}
                  </td>
                  <td className="py-2 px-2 tabular-nums leading-tight whitespace-nowrap">
                    {p.stock === null ? (
                      <span className="text-slate-400">---</span>
                    ) : (
                      <>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            className={`hover:underline font-medium cursor-pointer ${
                              p.stockAlertStatus === 'Abaixo'
                                ? 'text-[#C9302C]'
                                : p.stockAlertStatus === 'No mínimo'
                                ? 'text-amber-700'
                                : 'text-[#337AB7]'
                            }`}
                          >
                            {formatQty(p.stock)}
                            {p.unit ? ` ${p.unit}` : ''}
                          </button>
                          {p.stockAlertStatus && (
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9.5px] font-semibold ${
                                p.stockAlertStatus === 'Abaixo'
                                  ? 'bg-red-100 text-red-700'
                                  : p.stockAlertStatus === 'No mínimo'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-sky-100 text-sky-700'
                              }`}
                            >
                              {p.stockAlertStatus}
                            </span>
                          )}
                        </div>
                        {(p.minStock !== undefined || p.maxStock !== undefined) && (
                          <div className="text-[10px] text-slate-500">
                            Min: {p.minStock ?? 0}
                            {p.maxStock !== undefined ? ` | Max: ${p.maxStock}` : ''}
                          </div>
                        )}
                      </>
                    )}
                  </td>
                  <td className="py-2 px-2 text-right tabular-nums text-slate-700">{formatBRL(p.costPrice)}</td>
                  <td className="py-2 px-2 text-right tabular-nums text-slate-700">{formatBRL(p.profitMargin)}</td>
                  <td className="py-2 px-2 text-right tabular-nums font-semibold text-slate-800">
                    {formatBRL(p.salePrice)}
                  </td>
                  <td className="py-2 px-2 text-center">
                    <span
                      className={`px-2 py-0.5 rounded text-white text-[10px] font-bold ${
                        p.status === 'ATIVO' ? 'bg-[#5CB85C]' : 'bg-slate-400'
                      }`}
                    >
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
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Windowed Pagination */}
      <Pagination
        page={safePage}
        totalPages={totalPages}
        totalItems={filtered.length}
        pageSize={pageSize}
        onPageChange={setPage}
      />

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
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Unidade</label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="un, cx, ml, mg..."
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Grupo</label>
              <input
                type="text"
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Fornecedor</label>
              <input
                type="text"
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                placeholder="Nome do fornecedor"
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
          </div>

          {type === 'Prod' && (
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">Estoque Atual</label>
                <input
                  type="text"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded text-right tabular-nums text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">Estoque Mín.</label>
                <input
                  type="text"
                  value={minStock}
                  onChange={(e) => setMinStock(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded text-right tabular-nums text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">Estoque Máx.</label>
                <input
                  type="text"
                  value={maxStock}
                  onChange={(e) => setMaxStock(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded text-right tabular-nums text-[13px]"
                />
              </div>
            </div>
          )}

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
