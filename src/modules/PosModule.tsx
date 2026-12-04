import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  User,
  X,
  Calculator,
  DollarSign,
  ClipboardList,
  Search,
  List,
  ShoppingBasket,
  PlusCircle,
  Trash2,
  ThumbsDown,
  ThumbsUp,
  Check,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { Client, ProductService } from '../types/clinic';
import { formatBRL } from '../utils/formatters';
import { Modal } from '../components/common/Modal';

interface CartItem {
  id: string;
  product: ProductService;
  qty: number;
  unitPrice: number;
}

interface PaymentLine {
  id: string;
  method: string;
  amount: string;
  installments: number;
}

export function PosModule() {
  const {
    products,
    clients,
    cashRegisters,
    completePosSale,
    setOpenCashModalId,
    addQuote,
    addToast,
    setActiveModule,
  } = useClinic();

  const openRegisters = cashRegisters.filter((r) => r.status === 'ABERTO');
  const [selectedRegisterId, setSelectedRegisterId] = useState<number>(openRegisters[0]?.id ?? cashRegisters[0]?.id ?? 380);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [qtyInput, setQtyInput] = useState('1,000');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [payments, setPayments] = useState<PaymentLine[]>([
    { id: 'pay-1', method: '', amount: '0,00', installments: 1 },
  ]);

  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [clientSearch, setClientSearch] = useState('');
  const [catalogModalOpen, setCatalogModalOpen] = useState(false);
  const [priceCheckOpen, setPriceCheckOpen] = useState(false);
  const [discountModalOpen, setDiscountModalOpen] = useState(false);
  const [discountInput, setDiscountInput] = useState('0,00');

  const qtyRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const subtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.qty * item.unitPrice, 0),
    [cart]
  );
  const total = Math.max(0, subtotal - discount);
  const totalPaid = useMemo(
    () =>
      payments.reduce((acc, p) => {
        const val = parseFloat(p.amount.replace(/\./g, '').replace(',', '.'));
        return acc + (Number.isFinite(val) ? val : 0);
      }, 0),
    [payments]
  );
  const remaining = Math.max(0, Number((total - totalPaid).toFixed(2)));

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.status === 'ATIVO' &&
          (p.name.toLowerCase().includes(q) ||
            String(p.id).includes(q) ||
            (p.barcode && p.barcode.includes(q)))
      )
      .slice(0, 8);
  }, [products, searchQuery]);

  const addProductToCart = (prod: ProductService) => {
    const parsedQty = parseFloat(qtyInput.replace(',', '.'));
    const qty = Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty : 1;
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === prod.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === prod.id ? { ...i, qty: Number((i.qty + qty).toFixed(3)) } : i
        );
      }
      return [...prev, { id: `ci-${Date.now()}-${prod.id}`, product: prod, qty, unitPrice: prod.salePrice }];
    });
    setSearchQuery('');
    setQtyInput('1,000');
  };

  // Sync first payment amount convenience when cart changes and single payment untouched
  useEffect(() => {
    if (cart.length > 0 && payments.length === 1 && payments[0].method && payments[0].amount === '0,00') {
      setPayments([{ ...payments[0], amount: formatBRL(total) }]);
    }
  }, [cart.length, total]);

  const handleCancelSale = () => {
    setCart([]);
    setSelectedClient(null);
    setDiscount(0);
    setPayments([{ id: 'pay-1', method: '', amount: '0,00', installments: 1 }]);
    addToast('Venda cancelada — Frente de Caixa livre.', 'info');
  };

  const handleFinalize = () => {
    if (cart.length === 0) {
      addToast('Adicione pelo menos um produto ou serviço antes de finalizar.', 'warning');
      return;
    }
    const validPayments = payments
      .map((p) => ({
        method: p.method,
        amount: parseFloat(p.amount.replace(/\./g, '').replace(',', '.')) || 0,
        installments: p.installments,
      }))
      .filter((p) => p.method && p.amount > 0);

    if (validPayments.length === 0) {
      addToast('Selecione a forma de pagamento e informe o valor.', 'warning');
      return;
    }
    if (totalPaid + 0.01 < total) {
      addToast(`Saldo pendente de ${formatBRL(remaining, true)}. Complete o pagamento.`, 'warning');
      return;
    }

    completePosSale({
      registerId: selectedRegisterId,
      client: selectedClient,
      items: cart.map((c) => ({ product: c.product, qty: c.qty, unitPrice: c.unitPrice })),
      discount,
      payments: validPayments,
    });
    setCart([]);
    setSelectedClient(null);
    setDiscount(0);
    setPayments([{ id: 'pay-1', method: '', amount: '0,00', installments: 1 }]);
  };

  const handleConvertToQuote = () => {
    if (cart.length === 0) {
      addToast('Adicione itens no carrinho para gerar um orçamento.', 'warning');
      return;
    }
    addQuote({
      validUntil: '18/12/2026',
      clientId: selectedClient?.id ?? 3650,
      clientName: selectedClient?.name ?? 'CONSUMIDOR FINAL',
      status: 'Pendente',
      total,
      observations: 'Orçamento gerado diretamente da Frente de Caixa (PDV). Válido por 15 dias.',
      items: cart.map((c, idx) => ({
        id: `qi-pos-${idx}-${Date.now()}`,
        user: 'André',
        animalName: '---',
        productId: c.product.id,
        productName: c.product.name,
        qty: c.qty,
        unitPrice: c.unitPrice,
        discount: 0,
        total: c.qty * c.unitPrice,
      })),
    });
    setActiveModule('orcamentos');
  };

  // Keyboard shortcuts matching screenshot labels (F2, F3, F4, F6, F7, F8, F10, F12)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        setClientModalOpen(true);
      } else if (e.key === 'F3') {
        e.preventDefault();
        qtyRef.current?.focus();
      } else if (e.key === 'F4') {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === 'F6') {
        e.preventDefault();
        setCatalogModalOpen(true);
      } else if (e.key === 'F7') {
        e.preventDefault();
        setDiscountInput(formatBRL(discount));
        setDiscountModalOpen(true);
      } else if (e.key === 'F8') {
        e.preventDefault();
        setPayments((prev) => [
          ...prev,
          { id: `pay-${Date.now()}`, method: '', amount: formatBRL(remaining), installments: 1 },
        ]);
      } else if (e.key === 'F10') {
        e.preventDefault();
        handleFinalize();
      } else if (e.key === 'F12') {
        e.preventDefault();
        handleCancelSale();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="h-[calc(100vh-44px)] flex flex-col bg-white overflow-hidden">
      {/* Top POS Bar */}
      <div className="px-3.5 py-2 border-b border-slate-200 bg-[#FAFAFA] flex flex-wrap items-center justify-between gap-3 shrink-0">
        {/* Left status & client buttons */}
        <div>
          <div className="text-[11.5px] text-slate-600 mb-1">
            {cart.length === 0 ? (
              <>
                Venda não iniciada - <span className="text-[#4CAF50] font-semibold">Frente de Caixa Livre</span>
              </>
            ) : (
              <>
                Venda em andamento —{' '}
                <span className="text-[#337AB7] font-semibold">
                  {selectedClient ? selectedClient.name : 'Consumidor Final'}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setClientModalOpen(true)}
              className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-[12px] text-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-slate-500" />
              {selectedClient ? selectedClient.name.split(' ')[0] : 'Informar cliente'}
              <kbd className="px-1 py-0.2 bg-slate-100 border border-slate-300 rounded text-[10px] font-bold">
                F2
              </kbd>
            </button>
            <button
              type="button"
              onClick={handleCancelSale}
              className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-red-50 hover:text-red-700 text-[12px] text-slate-500 flex items-center gap-1.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Cancelar venda
              <kbd className="px-1 py-0.2 bg-slate-100 border border-slate-300 rounded text-[10px] font-bold">
                F12
              </kbd>
            </button>
          </div>
        </div>

        {/* Middle: Em qual caixa receber? */}
        <div>
          <div className="text-[11px] text-slate-500 mb-1">Em qual caixa receber?</div>
          <div className="flex items-center gap-1.5">
            <div className="flex items-center border border-slate-300 rounded bg-white overflow-hidden">
              <span className="px-2 py-1 bg-slate-100 border-r border-slate-300 text-slate-600">
                <Calculator className="w-3.5 h-3.5" />
              </span>
              <select
                value={selectedRegisterId}
                onChange={(e) => setSelectedRegisterId(Number(e.target.value))}
                className="px-2.5 py-1 text-[12.5px] bg-white focus:outline-none"
              >
                {cashRegisters.slice(0, 3).map((reg) => (
                  <option key={reg.id} value={reg.id}>
                    {reg.name} {reg.status === 'ABERTO' ? '' : `(Cód ${reg.id} - Fechado)`}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => setOpenCashModalId(selectedRegisterId)}
              className="px-3 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-[12.5px] text-slate-700 cursor-pointer"
            >
              Operações
            </button>
          </div>
        </div>

        {/* Right: Outros */}
        <div>
          <div className="text-[11px] text-slate-500 mb-1 flex items-center gap-4">
            <span>Outros</span>
            <span className="text-[10px] font-semibold bg-slate-200 px-1 rounded">Alt+P</span>
            <span className="text-[10px] font-semibold bg-slate-200 px-1 rounded">Alt+O</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPriceCheckOpen(true)}
              className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-[12px] text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <DollarSign className="w-3.5 h-3.5" /> Consultar Preços
            </button>
            <button
              type="button"
              onClick={handleConvertToQuote}
              className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-[12px] text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <ClipboardList className="w-3.5 h-3.5" /> Orçar
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Body */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
        {/* Left 7 cols: Search + Cart + Dark Bottom Totals */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col border-r border-slate-200 min-h-0">
          {/* Quantity + Product Search Input */}
          <div className="p-3 border-b border-slate-200 bg-white flex items-center gap-2 shrink-0">
            <div className="relative w-32 shrink-0">
              <span className="absolute -top-2 left-1 px-1 bg-slate-200 text-[9px] font-bold rounded text-slate-700">
                F3
              </span>
              <input
                ref={qtyRef}
                type="text"
                value={qtyInput}
                onChange={(e) => setQtyInput(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded text-center text-[14px] font-medium tabular-nums focus:outline-none focus:border-[#3B82C4]"
              />
            </div>

            <div className="relative flex-1">
              <span className="absolute -top-2 left-1 px-1 bg-slate-200 text-[9px] font-bold rounded text-slate-700 z-10">
                F4
              </span>
              <div className="flex">
                <span className="px-3 flex items-center bg-slate-50 border border-r-0 border-slate-300 rounded-l text-slate-500">
                  <Search className="w-4 h-4" />
                </span>
                <input
                  ref={searchRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && searchResults.length > 0) {
                      e.preventDefault();
                      addProductToCart(searchResults[0]);
                    }
                  }}
                  placeholder="Código, nome ou código de barras"
                  className="flex-1 px-3 py-2 border border-[#72B1E4] text-[14px] focus:outline-none focus:ring-1 focus:ring-[#3B82C4]"
                />
                <button
                  type="button"
                  onClick={() => setCatalogModalOpen(true)}
                  className="relative px-3.5 bg-[#337AB7] hover:bg-[#286090] text-white rounded-r flex items-center justify-center cursor-pointer"
                  title="Abrir catálogo de produtos/serviços (F6)"
                >
                  <span className="absolute -top-2 -right-1 px-1 bg-slate-200 text-[9px] font-bold rounded text-slate-700">
                    F6
                  </span>
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Autocomplete dropdown */}
              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-11 bg-white border border-slate-300 rounded shadow-xl z-30 divide-y divide-slate-100 max-h-72 overflow-y-auto">
                  {searchResults.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => addProductToCart(p)}
                      className="w-full px-3 py-2 text-left hover:bg-blue-50 flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-slate-800 truncate">{p.name}</div>
                        <div className="text-[11px] text-slate-500">
                          Cód: {p.id} · {p.type} · {p.group}
                        </div>
                      </div>
                      <span className="font-semibold text-[#2E7D32] tabular-nums whitespace-nowrap">
                        {formatBRL(p.salePrice, true)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Cart Items or Empty Basket State */}
          <div className="flex-1 overflow-y-auto p-3 flex flex-col">
            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 select-none">
                <ShoppingBasket className="w-24 h-24 text-slate-300 stroke-[1.5]" />
                <p className="text-[18px] text-slate-400 mt-3 font-medium">Selecione produtos/serviços</p>
                <button
                  type="button"
                  onClick={() => setCatalogModalOpen(true)}
                  className="mt-3 px-4 py-1.5 rounded border border-slate-300 text-slate-600 hover:bg-slate-50 text-[12.5px] cursor-pointer"
                >
                  Abrir lista de produtos e serviços (F6)
                </button>
              </div>
            ) : (
              <table className="w-full text-[13px] text-left">
                <thead className="border-b border-slate-200 text-slate-500 text-[12px]">
                  <tr>
                    <th className="py-2 px-2">#</th>
                    <th className="py-2 px-2">Produto / Serviço</th>
                    <th className="py-2 px-2 text-right">Qtd</th>
                    <th className="py-2 px-2 text-right">Vl. Unit.</th>
                    <th className="py-2 px-2 text-right">Subtotal</th>
                    <th className="py-2 px-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {cart.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-2 text-slate-400 tabular-nums">{idx + 1}</td>
                      <td className="py-2.5 px-2">
                        <div className="font-medium text-slate-800">{item.product.name}</div>
                        <div className="text-[11px] text-slate-500">
                          Cód: {item.product.id} · {item.product.type}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        <input
                          type="number"
                          min="0.1"
                          step="1"
                          value={item.qty}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            if (val > 0) {
                              setCart((prev) =>
                                prev.map((c) => (c.id === item.id ? { ...c, qty: val } : c))
                              );
                            }
                          }}
                          className="w-16 px-1.5 py-1 border border-slate-300 rounded text-right tabular-nums"
                        />
                      </td>
                      <td className="py-2.5 px-2 text-right tabular-nums">{formatBRL(item.unitPrice)}</td>
                      <td className="py-2.5 px-2 text-right font-semibold tabular-nums">
                        {formatBRL(item.qty * item.unitPrice)}
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => setCart((prev) => prev.filter((c) => c.id !== item.id))}
                          className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                          title="Remover item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Bottom 4 Dark-Slate Summary Blocks matching screenshot 2 */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-2 bg-white border-t border-slate-200 shrink-0">
            <div className="bg-[#646B70] text-white px-3 py-2 flex items-center justify-between">
              <span className="text-[22px] font-bold text-white/35">#</span>
              <div className="text-right">
                <div className="text-[20px] font-semibold leading-none tabular-nums">{cart.length}</div>
                <div className="text-[11px] text-white/80 mt-0.5">Itens</div>
              </div>
            </div>
            <div className="bg-[#646B70] text-white px-3 py-2 flex items-center justify-between">
              <span className="text-[22px] font-bold text-white/35">$</span>
              <div className="text-right">
                <div className="text-[20px] font-semibold leading-none tabular-nums">{formatBRL(subtotal)}</div>
                <div className="text-[11px] text-white/80 mt-0.5">Subtotal</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setDiscountInput(formatBRL(discount));
                setDiscountModalOpen(true);
              }}
              className="bg-[#646B70] hover:bg-[#575D62] text-white px-3 py-2 flex items-center justify-between text-left cursor-pointer"
            >
              <span className="text-[22px] font-bold text-white/35">$</span>
              <div className="text-right">
                <div className="text-[20px] font-semibold leading-none tabular-nums">{formatBRL(discount)}</div>
                <div className="text-[11px] text-white/80 mt-0.5">Desconto (F7)</div>
              </div>
            </button>
            <div className="bg-[#646B70] text-white px-3 py-2 flex items-center justify-between">
              <span className="text-[22px] font-bold text-white/35">$</span>
              <div className="text-right">
                <div className="text-[20px] font-semibold leading-none tabular-nums">{formatBRL(total)}</div>
                <div className="text-[11px] text-white/80 mt-0.5">Total</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 cols: Pagamento panel */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col bg-white min-h-0">
          {/* Header */}
          <div className="px-4 py-2.5 bg-[#F5F7FA] border-b border-slate-200 flex items-center justify-between shrink-0">
            <div className="font-semibold text-[14px] text-slate-700">$ Pagamento</div>
            <button
              type="button"
              onClick={() => {
                setDiscountInput(formatBRL(discount));
                setDiscountModalOpen(true);
              }}
              className="text-[12.5px] text-[#337AB7] hover:underline flex items-center gap-1 cursor-pointer"
            >
              Desconto
              <kbd className="px-1 bg-slate-200 rounded text-[9px] text-slate-700 font-bold">F7</kbd>
            </button>
          </div>

          {/* Payment lines */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {payments.map((p) => (
              <div key={p.id} className="grid grid-cols-12 gap-2 items-end">
                <div className="col-span-6">
                  <label className="block text-[11.5px] font-medium text-slate-700 mb-1">
                    Forma Pagto <kbd className="px-1 bg-slate-200 rounded text-[9px]">F9</kbd>{' '}
                    <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={p.method}
                    onChange={(e) => {
                      const method = e.target.value;
                      setPayments((prev) =>
                        prev.map((row) =>
                          row.id === p.id
                            ? {
                                ...row,
                                method,
                                amount:
                                  row.amount === '0,00' && total > 0 ? formatBRL(remaining || total) : row.amount,
                              }
                            : row
                        )
                      );
                    }}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-slate-50 text-[12.5px]"
                  >
                    <option value="">Selecione uma forma</option>
                    <option value="Dinheiro">Dinheiro</option>
                    <option value="PIX/ Depósito Bancário">PIX/ Depósito Bancário</option>
                    <option value="Cartão de Crédito">Cartão de Crédito</option>
                    <option value="Cartão de Débito">Cartão de Débito</option>
                  </select>
                </div>

                <div className="col-span-3">
                  <label className="block text-[11.5px] font-medium text-slate-700 mb-1">
                    Valor <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={p.amount}
                    onChange={(e) =>
                      setPayments((prev) =>
                        prev.map((row) => (row.id === p.id ? { ...row, amount: e.target.value } : row))
                      )
                    }
                    className="w-full px-2 py-1.5 border border-slate-300 rounded bg-slate-50 text-right text-[12.5px] tabular-nums"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[11.5px] font-medium text-slate-700 mb-1">
                    Parcelas <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={p.installments}
                    onChange={(e) =>
                      setPayments((prev) =>
                        prev.map((row) =>
                          row.id === p.id ? { ...row, installments: Number(e.target.value) } : row
                        )
                      )
                    }
                    className="w-full px-1.5 py-1.5 border border-slate-300 rounded bg-slate-50 text-[12.5px]"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n}x
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-1 flex justify-center pb-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (payments.length === 1) {
                        setPayments([{ id: 'pay-1', method: '', amount: '0,00', installments: 1 }]);
                      } else {
                        setPayments((prev) => prev.filter((row) => row.id !== p.id));
                      }
                    }}
                    className="text-red-500 hover:text-red-700 cursor-pointer"
                    title="Remover pagamento"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={() =>
                  setPayments((prev) => [
                    ...prev,
                    { id: `pay-${Date.now()}`, method: '', amount: formatBRL(remaining), installments: 1 },
                  ])
                }
                className="relative px-3.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-[12.5px] text-slate-700 flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Adicionar forma de pagamento
                <kbd className="ml-1 px-1 bg-slate-200 rounded text-[9px] font-bold">F8</kbd>
              </button>
            </div>
          </div>

          {/* Bottom Saldo a pagar / Total pago / Finalizar Venda */}
          <div className="p-3 space-y-2 border-t border-slate-200 shrink-0">
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-[#DF534E] text-white rounded px-3 py-2 flex items-center justify-between">
                <ThumbsDown className="w-6 h-6 text-white/40" />
                <div className="text-right">
                  <div className="text-[19px] font-semibold leading-none tabular-nums">{formatBRL(remaining)}</div>
                  <div className="text-[11px] text-white/90 mt-0.5">Saldo a pagar</div>
                </div>
              </div>
              <div className="bg-[#5DB75D] text-white rounded px-3 py-2 flex items-center justify-between">
                <ThumbsUp className="w-6 h-6 text-white/40" />
                <div className="text-right">
                  <div className="text-[19px] font-semibold leading-none tabular-nums">{formatBRL(totalPaid)}</div>
                  <div className="text-[11px] text-white/90 mt-0.5">Total pago</div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleFinalize}
              className={`w-full py-2.5 rounded font-semibold text-[14px] flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                cart.length > 0 && remaining === 0
                  ? 'bg-[#337AB7] hover:bg-[#286090] text-white'
                  : 'bg-[#73A3D0] hover:bg-[#5E93C5] text-white'
              }`}
            >
              <Check className="w-4 h-4" />
              Finalizar Venda
              <kbd className="px-1.5 py-0.2 bg-white/90 text-[#337AB7] rounded text-[10px] font-bold">
                F10
              </kbd>
            </button>
          </div>
        </div>
      </div>

      {/* Informar Cliente Modal (F2) */}
      <Modal open={clientModalOpen} onClose={() => setClientModalOpen(false)} title="Selecionar Cliente (F2)" size="md">
        <div className="space-y-3">
          <input
            type="text"
            autoFocus
            value={clientSearch}
            onChange={(e) => setClientSearch(e.target.value)}
            placeholder="Buscar cliente por nome, CPF ou telefone..."
            className="w-full px-3 py-2 border border-slate-300 rounded text-[13px]"
          />
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded">
            <button
              type="button"
              onClick={() => {
                setSelectedClient(null);
                setClientModalOpen(false);
              }}
              className="w-full px-3 py-2 text-left hover:bg-slate-50 text-slate-600 cursor-pointer"
            >
              Consumidor Final (sem cadastro)
            </button>
            {clients
              .filter((c) => {
                const q = clientSearch.trim().toLowerCase();
                if (!q) return true;
                return (
                  c.name.toLowerCase().includes(q) ||
                  c.cpfCnpj.toLowerCase().includes(q) ||
                  c.phone.toLowerCase().includes(q) ||
                  String(c.id).includes(q)
                );
              })
              .slice(0, 60)
              .map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedClient(c);
                    setClientModalOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-blue-50 flex items-center justify-between cursor-pointer"
                >
                  <div>
                    <div className="font-medium text-[#337AB7]">{c.name}</div>
                    <div className="text-[11px] text-slate-500">
                      Cód: {c.id} · {c.phone}
                    </div>
                  </div>
                  {c.balance > 0 && (
                    <span className="text-[11.5px] font-semibold text-red-600 tabular-nums">
                      Débito: {formatBRL(c.balance, true)}
                    </span>
                  )}
                </button>
              ))}
          </div>
        </div>
      </Modal>

      {/* Catalog Modal (F6) */}
      <Modal
        open={catalogModalOpen}
        onClose={() => setCatalogModalOpen(false)}
        title={`Selecionar Produtos / Serviços (F6) — ${products.length.toLocaleString('pt-BR')} itens`}
        size="lg"
      >
        <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded">
          {products
            .filter((p) => p.status === 'ATIVO')
            .slice(0, 100)
            .map((p) => (
              <div
                key={p.id}
                className="px-3 py-2.5 hover:bg-blue-50/50 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-medium text-slate-800 truncate">{p.name}</div>
                  <div className="text-[11px] text-slate-500">
                    Cód: {p.id} · {p.type} · {p.group}
                    {p.stock !== null && ` · Estoque: ${p.stock}`}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-semibold text-[#2E7D32] tabular-nums">{formatBRL(p.salePrice, true)}</span>
                  <button
                    type="button"
                    onClick={() => {
                      addProductToCart(p);
                      setCatalogModalOpen(false);
                    }}
                    className="px-3 py-1 rounded bg-[#337AB7] hover:bg-[#286090] text-white text-[12px] font-medium cursor-pointer"
                  >
                    Adicionar
                  </button>
                </div>
              </div>
            ))}
        </div>
      </Modal>

      {/* Price Check Modal */}
      <Modal open={priceCheckOpen} onClose={() => setPriceCheckOpen(false)} title="Consultar Preços" size="md">
        <div className="space-y-3">
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded">
            {products.slice(0, 120).map((p) => (
              <div key={p.id} className="px-3 py-2 flex items-center justify-between text-[12.5px]">
                <span className="truncate pr-2">{p.name}</span>
                <span className="font-bold text-[#337AB7] tabular-nums whitespace-nowrap">
                  {formatBRL(p.salePrice, true)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* Discount Modal (F7) */}
      <Modal open={discountModalOpen} onClose={() => setDiscountModalOpen(false)} title="Aplicar Desconto (F7)" size="sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const val = parseFloat(discountInput.replace(',', '.'));
            setDiscount(Number.isFinite(val) && val >= 0 ? Math.min(subtotal, val) : 0);
            setDiscountModalOpen(false);
          }}
          className="space-y-3"
        >
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Valor do Desconto (R$)</label>
            <input
              type="text"
              autoFocus
              value={discountInput}
              onChange={(e) => setDiscountInput(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded text-right tabular-nums"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDiscountModalOpen(false)}
              className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-[#337AB7] text-white font-medium cursor-pointer"
            >
              Aplicar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
