import React, { useMemo, useState } from 'react';
import {
  Calendar,
  User,
  CalendarCheck,
  Receipt,
  CreditCard,
  Eye,
  RotateCcw,
  FileText,
  Printer,
  Plus,
  Minus,
  ArrowLeftRight,
  RefreshCw,
  MessageCircle,
  PawPrint,
  Scale,
  Syringe,
  Stethoscope,
  DollarSign,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { Modal } from './Modal';
import { formatBRL } from '../../utils/formatters';

export function GlobalModals() {
  return (
    <>
      <CashRegisterOperationsModal />
      <WhatsAppQuickModal />
      <ClientFichaModal />
      <AnimalProntuarioModal />
    </>
  );
}

function CashRegisterOperationsModal() {
  const {
    openCashModalId,
    setOpenCashModalId,
    cashRegisters,
    addCashMovement,
    reverseCashMovement,
    emitNfseForMovement,
    closeCashRegister,
    addToast,
  } = useClinic();

  const [opModalType, setOpModalType] = useState<'suprimento' | 'despesa' | 'sangria' | 'transferencia' | null>(null);
  const [opAmount, setOpAmount] = useState('');
  const [opDesc, setOpDesc] = useState('');
  const [opMethod, setOpMethod] = useState('Dinheiro');

  const register = useMemo(
    () => cashRegisters.find((r) => r.id === openCashModalId) ?? null,
    [cashRegisters, openCashModalId]
  );

  if (!register) return null;

  const activeMovements = register.movements.filter((m) => !m.reversed);
  const reversedMovements = register.movements.filter((m) => m.reversed);

  const suprimentos = activeMovements
    .filter((m) => m.type === 'suprimento' || m.type === 'transferencia')
    .reduce((sum, m) => sum + m.inflow, 0);
  const vendas = activeMovements
    .filter((m) => m.type === 'venda')
    .reduce((sum, m) => sum + m.inflow, 0);
  const saidas = activeMovements.reduce((sum, m) => sum + m.outflow, 0);
  const totalInflow = activeMovements.reduce((sum, m) => sum + m.inflow, 0);
  const totalNet = totalInflow - saidas;

  const byMethodMap = new Map<string, { inflow: number; outflow: number }>();
  activeMovements.forEach((m) => {
    const prev = byMethodMap.get(m.paymentMethod) ?? { inflow: 0, outflow: 0 };
    byMethodMap.set(m.paymentMethod, {
      inflow: prev.inflow + m.inflow,
      outflow: prev.outflow + m.outflow,
    });
  });

  const handleSaveOp = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(opAmount.replace(',', '.'));
    if (!val || val <= 0 || !opModalType) return;
    const isOut = opModalType === 'despesa' || opModalType === 'sangria';
    addCashMovement(register.id, {
      type: opModalType,
      description:
        opDesc.trim() ||
        {
          suprimento: 'Suprimento de Caixa',
          despesa: 'Despesa de Caixa',
          sangria: 'Sangria de Caixa',
          transferencia: 'Transferência entre Caixas',
        }[opModalType],
      subDescription: isOut ? `${register.name} → Saída` : `Entrada → ${register.name}`,
      inflow: isOut ? 0 : val,
      outflow: isOut ? val : 0,
      paymentMethod: opMethod,
      nfseStatus: '---',
    });
    setOpAmount('');
    setOpDesc('');
    setOpModalType(null);
  };

  return (
    <>
      <Modal
        open={Boolean(openCashModalId)}
        onClose={() => setOpenCashModalId(null)}
        title={`Operações no Caixa: ${register.name} (Cód: ${register.id})`}
        size="full"
        headerClassName="bg-[#2F75B5] text-white"
      >
        <div className="space-y-4">
          {/* 4 Dark-Slate Summary Cards matching print 9 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-[#646B70] text-white rounded px-3.5 py-2.5 flex items-center justify-between">
              <Calendar className="w-6 h-6 text-white/40" />
              <div className="text-right">
                <div className="text-[11px] text-white/80">Dt abertura</div>
                <div className="text-[14px] font-semibold tabular-nums">{register.openedAt}</div>
              </div>
            </div>
            <div className="bg-[#646B70] text-white rounded px-3.5 py-2.5 flex items-center justify-between">
              <User className="w-6 h-6 text-white/40" />
              <div className="text-right">
                <div className="text-[11px] text-white/80">Usu abertura</div>
                <div className="text-[14px] font-semibold">{register.openedBy}</div>
              </div>
            </div>
            <div className="bg-[#646B70] text-white rounded px-3.5 py-2.5 flex items-center justify-between">
              <CalendarCheck className="w-6 h-6 text-white/40" />
              <div className="text-right">
                <div className="text-[11px] text-white/80">Dt fechamento</div>
                <div className="text-[14px] font-semibold tabular-nums">{register.closedAt ?? '---'}</div>
              </div>
            </div>
            <div className="bg-[#646B70] text-white rounded px-3.5 py-2.5 flex items-center justify-between">
              <User className="w-6 h-6 text-white/40" />
              <div className="text-right">
                <div className="text-[11px] text-white/80">Usu fechamento</div>
                <div className="text-[14px] font-semibold">{register.closedBy ?? '---'}</div>
              </div>
            </div>
          </div>

          {/* Resumo Geral + Formas de Pagamento */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <h4 className="text-[14px] font-semibold text-slate-700 flex items-center gap-1.5 mb-2">
                <Receipt className="w-4 h-4 text-slate-500" /> Resumo Geral
              </h4>
              <div className="border border-slate-200 rounded overflow-hidden text-[12.5px]">
                <div className="flex justify-between px-3 py-1.5 bg-[#F7F8FA] border-b border-slate-200">
                  <span>Suprimentos</span>
                  <span className="text-[#2E7D32] font-medium tabular-nums">{formatBRL(suprimentos)}</span>
                </div>
                <div className="flex justify-between px-3 py-1.5 bg-white border-b border-slate-200">
                  <span>Vendas</span>
                  <span className="text-[#2E7D32] font-medium tabular-nums">{formatBRL(vendas)}</span>
                </div>
                {saidas > 0 && (
                  <div className="flex justify-between px-3 py-1.5 bg-[#FFF8F8] border-b border-slate-200">
                    <span>Saídas / Despesas / Sangrias</span>
                    <span className="text-[#C62828] font-medium tabular-nums">-{formatBRL(saidas)}</span>
                  </div>
                )}
                <div className="flex justify-between px-3 py-2 bg-[#ECEFF3] font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">{formatBRL(totalNet)}</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-[14px] font-semibold text-slate-700 flex items-center gap-1.5 mb-2">
                <CreditCard className="w-4 h-4 text-slate-500" /> Formas de Pagamento
              </h4>
              <div className="border border-slate-200 rounded overflow-hidden text-[12.5px]">
                {Array.from(byMethodMap.entries()).map(([method, totals], idx) => (
                  <div
                    key={method}
                    className={`grid grid-cols-4 px-3 py-1.5 border-b border-slate-200 ${
                      idx % 2 === 0 ? 'bg-[#F7F8FA]' : 'bg-white'
                    }`}
                  >
                    <span className="col-span-1 truncate">{method}</span>
                    <span className="text-right text-[#2E7D32] tabular-nums">{formatBRL(totals.inflow)}</span>
                    <span className="text-right text-[#C62828] tabular-nums">{formatBRL(totals.outflow)}</span>
                    <span className="text-right text-[#2F75B5] font-medium tabular-nums">
                      {formatBRL(totals.inflow - totals.outflow)}
                    </span>
                  </div>
                ))}
                <div className="grid grid-cols-4 px-3 py-2 bg-[#ECEFF3] font-semibold">
                  <span></span>
                  <span className="text-right tabular-nums">{formatBRL(totalInflow)}</span>
                  <span className="text-right text-[#C62828] tabular-nums">{formatBRL(saidas)}</span>
                  <span className="text-right tabular-nums">{formatBRL(totalNet)}</span>
                </div>
              </div>
            </div>
          </div>

          <hr className="border-dashed border-slate-300" />

          {/* Movimentações do Caixa */}
          <div>
            <h4 className="text-[14px] font-semibold text-slate-700 mb-2">Movimentações do Caixa</h4>
            <div className="overflow-x-auto border border-slate-200 rounded">
              <table className="w-full text-[12.5px] text-left">
                <thead className="bg-[#F8F9FA] text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3 font-medium">Data</th>
                    <th className="py-2 px-3 font-medium">Usuário</th>
                    <th className="py-2 px-3 font-medium text-center">Tipo</th>
                    <th className="py-2 px-3 font-medium">Descrição</th>
                    <th className="py-2 px-3 font-medium text-right">Entrada</th>
                    <th className="py-2 px-3 font-medium text-right">Saída</th>
                    <th className="py-2 px-3 font-medium">Forma Pagto</th>
                    <th className="py-2 px-3 font-medium text-center">NFSe</th>
                    <th className="py-2 px-3 font-medium text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeMovements.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-4 text-center text-slate-400">
                        Nenhuma movimentação registrada neste caixa.
                      </td>
                    </tr>
                  ) : (
                    activeMovements.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50">
                        <td className="py-2 px-3 tabular-nums whitespace-nowrap">{m.dateTime}</td>
                        <td className="py-2 px-3">{m.user}</td>
                        <td className="py-2 px-3 text-center">
                          <span
                            className={`inline-flex items-center justify-center w-20 py-1 rounded text-white text-[11px] font-semibold ${
                              m.outflow > 0 ? 'bg-[#D9534F]' : 'bg-[#5CB85C]'
                            }`}
                          >
                            {m.type === 'suprimento'
                              ? 'Suprimento'
                              : m.type === 'venda'
                              ? 'Recebimento'
                              : m.type === 'despesa'
                              ? 'Despesa'
                              : m.type === 'sangria'
                              ? 'Sangria'
                              : 'Transf.'}
                          </span>
                        </td>
                        <td className="py-2 px-3">
                          <div className="font-medium text-slate-800">{m.description}</div>
                          {m.subDescription && (
                            <div className="text-[11px] text-slate-500">{m.subDescription}</div>
                          )}
                        </td>
                        <td className="py-2 px-3 text-right text-[#2E7D32] font-medium tabular-nums">
                          {m.inflow > 0 ? formatBRL(m.inflow) : '---'}
                        </td>
                        <td className="py-2 px-3 text-right text-[#C62828] font-medium tabular-nums">
                          {m.outflow > 0 ? formatBRL(m.outflow) : '---'}
                        </td>
                        <td className="py-2 px-3 whitespace-nowrap">
                          {m.paymentMethod} ({formatBRL(m.inflow > 0 ? m.inflow : m.outflow)})
                        </td>
                        <td className="py-2 px-3 text-center">
                          {m.nfseStatus === 'NÃO EMITIDA' ? (
                            <span className="px-2 py-0.5 rounded bg-[#D9534F] text-white text-[10px] font-bold">
                              NÃO EMITIDA
                            </span>
                          ) : m.nfseStatus === 'EMITIDA' ? (
                            <span className="px-2 py-0.5 rounded bg-[#5CB85C] text-white text-[10px] font-bold">
                              EMITIDA
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-2 px-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => addToast(`${m.description} — ${m.paymentMethod} (${formatBRL(m.inflow || m.outflow, true)})`, 'info')}
                              className="w-7 h-7 rounded border border-slate-300 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 cursor-pointer"
                              title="Visualizar detalhes"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            {register.status === 'ABERTO' && (
                              <button
                                type="button"
                                onClick={() => reverseCashMovement(register.id, m.id)}
                                className="w-7 h-7 rounded bg-[#F0AD4E] hover:bg-[#EC971F] text-white flex items-center justify-center cursor-pointer"
                                title="Estornar movimentação"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => emitNfseForMovement(register.id, m.id)}
                              className="w-7 h-7 rounded bg-[#337AB7] hover:bg-[#286090] text-white flex items-center justify-center cursor-pointer"
                              title="Emitir NFS-e"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                  <tr className="bg-[#ECEFF3] font-semibold">
                    <td colSpan={4} className="py-2 px-3 text-right">
                      Total Geral
                    </td>
                    <td className="py-2 px-3 text-right text-[#2E7D32] tabular-nums">{formatBRL(totalInflow)}</td>
                    <td className="py-2 px-3 text-right text-[#C62828] tabular-nums">{formatBRL(saidas)}</td>
                    <td colSpan={3} />
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <hr className="border-dashed border-slate-300" />

          {/* Estornos no Caixa */}
          <div>
            <h4 className="text-[14px] font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
              <RotateCcw className="w-4 h-4 text-slate-500" /> Estornos no Caixa
            </h4>
            <div className="border border-slate-200 rounded overflow-hidden">
              {reversedMovements.length === 0 ? (
                <div className="bg-[#F2DEDE] text-[#A94442] text-center py-2.5 text-[12.5px] font-medium">
                  Nenhum registro encontrado!
                </div>
              ) : (
                <table className="w-full text-[12.5px] text-left">
                  <tbody className="divide-y divide-slate-100">
                    {reversedMovements.map((m) => (
                      <tr key={m.id} className="bg-red-50/40">
                        <td className="py-2 px-3 tabular-nums">{m.reversedAt ?? m.dateTime}</td>
                        <td className="py-2 px-3">{m.reversedBy ?? m.user}</td>
                        <td className="py-2 px-3">{m.description}</td>
                        <td className="py-2 px-3 text-right text-[#C62828] tabular-nums">
                          {formatBRL(m.inflow || m.outflow)}
                        </td>
                        <td className="py-2 px-3">{m.paymentMethod}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Footer Action Bar matching print 9 */}
          <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-500 mr-1">Caixa selecionado:</span>
              <span className="px-2.5 py-1.5 border border-slate-300 rounded bg-white text-[12.5px] font-medium">
                {register.name}
              </span>
              {register.status === 'ABERTO' && (
                <>
                  <button
                    type="button"
                    onClick={() => closeCashRegister(register.id)}
                    className="px-3 py-1.5 rounded bg-[#D9534F] hover:bg-[#C9302C] text-white text-[12.5px] font-medium cursor-pointer"
                  >
                    Fechar
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpModalType('suprimento')}
                    className="px-3 py-1.5 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white text-[12.5px] font-medium flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Suprimento
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpModalType('despesa')}
                    className="px-3 py-1.5 rounded bg-[#D9534F] hover:bg-[#C9302C] text-white text-[12.5px] font-medium flex items-center gap-1 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" /> Despesa
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpModalType('sangria')}
                    className="px-3 py-1.5 rounded bg-[#5BC0DE] hover:bg-[#31B0D5] text-white text-[12.5px] font-medium flex items-center gap-1 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" /> Sangria
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpModalType('transferencia')}
                    className="px-3 py-1.5 rounded bg-[#337AB7] hover:bg-[#286090] text-white text-[12.5px] font-medium flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" /> Transferência
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => addToast('Movimentações do caixa atualizadas.', 'info')}
                className="p-2 rounded bg-[#337AB7] hover:bg-[#286090] text-white cursor-pointer"
                title="Atualizar"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="p-2 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
                title="Imprimir resumo"
              >
                <Printer className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpenCashModalId(null)}
                className="px-4 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[12.5px] font-medium cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Sub-modal for Suprimento / Despesa / Sangria / Transferência */}
      <Modal
        open={Boolean(opModalType)}
        onClose={() => setOpModalType(null)}
        title={
          opModalType === 'suprimento'
            ? 'Registrar Suprimento'
            : opModalType === 'despesa'
            ? 'Registrar Despesa no Caixa'
            : opModalType === 'sangria'
            ? 'Registrar Sangria'
            : 'Registrar Transferência'
        }
        size="sm"
      >
        <form onSubmit={handleSaveOp} className="space-y-3">
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Valor (R$) *</label>
            <input
              type="text"
              required
              autoFocus
              value={opAmount}
              onChange={(e) => setOpAmount(e.target.value)}
              placeholder="0,00"
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Forma de Pagamento</label>
            <select
              value={opMethod}
              onChange={(e) => setOpMethod(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            >
              <option>Dinheiro</option>
              <option>PIX/ Depósito Bancário</option>
              <option>Cartão de Crédito</option>
              <option>Cartão de Débito</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Descrição / Observação</label>
            <input
              type="text"
              value={opDesc}
              onChange={(e) => setOpDesc(e.target.value)}
              placeholder="Ex: Troco inicial, compra de insumos..."
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOpModalType(null)}
              className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-[#5CB85C] text-white font-medium cursor-pointer"
            >
              Confirmar
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}

function WhatsAppQuickModal() {
  const { whatsAppContext, closeWhatsAppModal, messageTemplates, logSentMessage } = useClinic();
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [customText, setCustomText] = useState('');

  const waTemplates = messageTemplates.filter((m) => m.channel === 'WhatsApp' && m.status === 'ATIVO');

  if (!whatsAppContext) return null;

  const fillPlaceholders = (raw: string) =>
    raw
      .replace(/\{tutor\}/g, whatsAppContext.recipientName)
      .replace(/\{animal\}/g, whatsAppContext.animalName || 'seu pet')
      .replace(/\{data\}/g, '03/12/2026')
      .replace(/\{hora\}/g, '09:54')
      .replace(/\{valor\}/g, whatsAppContext.value ? formatBRL(whatsAppContext.value) : '0,00')
      .replace(/\{numero\}/g, '549');

  const handleSelectTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    const tpl = waTemplates.find((t) => t.id === tplId);
    if (tpl) setCustomText(fillPlaceholders(tpl.content));
  };

  const handleSend = () => {
    const text = customText.trim() || `Olá ${whatsAppContext.recipientName}, contato da Clínica Veterinária André Rezende.`;
    const tplName = waTemplates.find((t) => t.id === selectedTemplateId)?.name || 'Mensagem Avulsa';
    logSentMessage({
      channel: 'WhatsApp',
      recipient: whatsAppContext.recipientName,
      contact: whatsAppContext.phone || '(65) 99999-0000',
      templateName: tplName,
      content: text,
    });
    setSelectedTemplateId('');
    setCustomText('');
    closeWhatsAppModal();
  };

  return (
    <Modal
      open={Boolean(whatsAppContext)}
      onClose={closeWhatsAppModal}
      title="Enviar Mensagem via WhatsApp"
      headerClassName="bg-[#25D366] text-white"
      size="md"
    >
      <div className="space-y-3">
        <div className="bg-emerald-50 border border-emerald-200 rounded p-2.5 text-[12.5px]">
          <div>
            <strong>Destinatário:</strong> {whatsAppContext.recipientName}
          </div>
          <div>
            <strong>Telefone:</strong> {whatsAppContext.phone || 'Não informado'}
            {whatsAppContext.animalName && (
              <span>
                {' '}
                · <strong>Animal:</strong> {whatsAppContext.animalName}
              </span>
            )}
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-slate-700 mb-1">
            Escolha um modelo cadastrado (Configurar Mensagens)
          </label>
          <select
            value={selectedTemplateId}
            onChange={(e) => handleSelectTemplate(e.target.value)}
            className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
          >
            <option value="">— Selecione um modelo —</option>
            {waTemplates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.whereUsed})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-slate-700 mb-1">Mensagem</label>
          <textarea
            rows={4}
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="Digite ou selecione um modelo acima..."
            className="w-full px-3 py-2 border border-slate-300 rounded text-[13px]"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={closeWhatsAppModal}
            className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSend}
            className="px-4 py-1.5 rounded bg-[#25D366] hover:bg-[#1EB958] text-white font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" /> Enviar WhatsApp
          </button>
        </div>
      </div>
    </Modal>
  );
}

function ClientFichaModal() {
  const {
    selectedClientIdForModal,
    setSelectedClientIdForModal,
    clients,
    animals,
    quotes,
    settleClientDebt,
    setSelectedAnimalIdForModal,
    openWhatsAppModal,
  } = useClinic();

  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('PIX/ Depósito Bancário');

  const client = clients.find((c) => c.id === selectedClientIdForModal);
  if (!client) return null;

  const clientAnimals = animals.filter((a) => a.clientId === client.id);
  const clientQuotes = quotes.filter((q) => q.clientId === client.id);

  return (
    <Modal
      open={Boolean(selectedClientIdForModal)}
      onClose={() => setSelectedClientIdForModal(null)}
      title={`Ficha do Cliente — ${client.name} (Cód: ${client.id})`}
      size="lg"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#F8F9FA] border border-slate-200 rounded p-3 text-[12.5px]">
          <div>
            <div className="text-slate-500 text-[11px]">CPF/CNPJ</div>
            <div className="font-medium tabular-nums">{client.cpfCnpj}</div>
          </div>
          <div>
            <div className="text-slate-500 text-[11px]">Contatos</div>
            <div className="font-medium">{client.phone}</div>
            <div className="text-slate-500 text-[11.5px]">{client.email}</div>
          </div>
          <div>
            <div className="text-slate-500 text-[11px]">Conta em Aberto</div>
            <div className={`text-[16px] font-bold tabular-nums ${client.balance > 0 ? 'text-[#C62828]' : 'text-[#2E7D32]'}`}>
              {formatBRL(client.balance, true)}
            </div>
          </div>
        </div>

        {/* Quitar débito */}
        {client.balance > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded p-3 flex flex-wrap items-end gap-2">
            <div className="flex-1 min-w-[140px]">
              <label className="block text-[11px] font-semibold text-amber-900 mb-1">
                Quitar Débito (R$)
              </label>
              <input
                type="text"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                placeholder={formatBRL(client.balance)}
                className="w-full px-2.5 py-1.5 bg-white border border-amber-300 rounded text-[13px] tabular-nums"
              />
            </div>
            <div className="w-48">
              <label className="block text-[11px] font-semibold text-amber-900 mb-1">Forma de Pagamento</label>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-amber-300 rounded text-[13px]"
              >
                <option>PIX/ Depósito Bancário</option>
                <option>Dinheiro</option>
                <option>Cartão de Crédito</option>
                <option>Cartão de Débito</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => {
                const val = payAmount ? parseFloat(payAmount.replace(',', '.')) : client.balance;
                if (val > 0) {
                  settleClientDebt(client.id, val, payMethod);
                  setPayAmount('');
                }
              }}
              className="px-3.5 py-1.5 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white text-[12.5px] font-medium flex items-center gap-1 cursor-pointer"
            >
              <DollarSign className="w-3.5 h-3.5" /> Receber
            </button>
          </div>
        )}

        {/* Linked Animals */}
        <div>
          <h4 className="text-[13px] font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
            <PawPrint className="w-4 h-4 text-[#3B82C4]" /> Animais Vinculados ({clientAnimals.length})
          </h4>
          {clientAnimals.length === 0 ? (
            <p className="text-[12px] text-slate-400">Nenhum animal cadastrado para este tutor.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {clientAnimals.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    setSelectedClientIdForModal(null);
                    setSelectedAnimalIdForModal(a.id);
                  }}
                  className="p-2.5 border border-slate-200 rounded hover:border-[#3B82C4] text-left bg-white cursor-pointer"
                >
                  <div className="font-semibold text-[#337AB7]">
                    {a.name} <span className="text-[11px] text-slate-400 font-normal">(Cód: {a.id})</span>
                  </div>
                  <div className="text-[11.5px] text-slate-500">
                    {a.species}, {a.breed}, {a.sex}, {a.ageText}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Client Quotes */}
        {clientQuotes.length > 0 && (
          <div>
            <h4 className="text-[13px] font-semibold text-slate-700 mb-2">Orçamentos ({clientQuotes.length})</h4>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded text-[12px]">
              {clientQuotes.map((q) => (
                <div key={q.id} className="px-3 py-2 flex items-center justify-between">
                  <span>
                    Orçamento #{q.id} — {q.createdAt}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold tabular-nums">{formatBRL(q.total, true)}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        q.status === 'Aprovado'
                          ? 'bg-[#5CB85C] text-white'
                          : 'bg-slate-600 text-white'
                      }`}
                    >
                      {q.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-between items-center pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={() =>
              openWhatsAppModal({
                recipientName: client.name,
                phone: client.phone,
                value: client.balance,
              })
            }
            className="px-3 py-1.5 rounded bg-[#25D366] text-white text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5" /> Enviar WhatsApp
          </button>
          <button
            type="button"
            onClick={() => setSelectedClientIdForModal(null)}
            className="px-4 py-1.5 rounded border border-slate-300 text-slate-700 cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </Modal>
  );
}

function AnimalProntuarioModal() {
  const {
    selectedAnimalIdForModal,
    setSelectedAnimalIdForModal,
    animals,
    clients,
    medicalRecords,
    vaccines,
    addMedicalRecord,
    updateAnimal,
    markVaccineApplied,
    settings,
  } = useClinic();

  const [tab, setTab] = useState<'historico' | 'novo' | 'vacinas'>('historico');
  const [recType, setRecType] = useState<'consulta' | 'receita' | 'vacina' | 'exame'>('consulta');
  const [recTitle, setRecTitle] = useState('');
  const [recDetails, setRecDetails] = useState('');
  const [newWeight, setNewWeight] = useState('');

  const animal = animals.find((a) => a.id === selectedAnimalIdForModal);
  if (!animal) return null;

  const tutor = clients.find((c) => c.id === animal.clientId);
  const animalRecords = medicalRecords.filter((r) => r.animalId === animal.id);
  const animalVaccines = vaccines.filter((v) => v.animalId === animal.id);

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recTitle.trim()) return;
    addMedicalRecord({
      type: recType,
      description: recTitle.trim(),
      details: recDetails.trim(),
      clientId: animal.clientId,
      clientName: animal.clientName,
      animalId: animal.id,
      animalName: animal.name,
      contact: tutor?.phone ?? '',
      user: settings.currentUser,
    });
    setRecTitle('');
    setRecDetails('');
    setTab('historico');
  };

  return (
    <Modal
      open={Boolean(selectedAnimalIdForModal)}
      onClose={() => setSelectedAnimalIdForModal(null)}
      title={`Prontuário — ${animal.name} (Cód: ${animal.id})`}
      size="lg"
    >
      <div className="space-y-4">
        <div className="bg-[#F8F9FA] border border-slate-200 rounded p-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[15px] font-bold text-slate-800">{animal.name}</div>
            <div className="text-[12px] text-slate-600">
              {animal.species}, {animal.breed}, {animal.sex}, {animal.ageText}, {animal.size}, {animal.coat}
            </div>
            <div className="text-[12px] text-[#337AB7] mt-0.5">Tutor(a): {animal.clientName}</div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right">
              <div className="text-[11px] text-slate-500">Peso Atual</div>
              <div className="text-[14px] font-bold tabular-nums text-slate-800">
                {animal.weightKg ? `${animal.weightKg.toFixed(3).replace('.', ',')} kg` : 'Não informado'}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <input
                type="text"
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                placeholder="Novo peso"
                className="w-24 px-2 py-1 border border-slate-300 rounded text-[12px] tabular-nums bg-white"
              />
              <button
                type="button"
                onClick={() => {
                  const val = parseFloat(newWeight.replace(',', '.'));
                  if (val > 0) {
                    updateAnimal(animal.id, { weightKg: val, weightDate: '03/12/26' });
                    setNewWeight('');
                  }
                }}
                className="p-1.5 rounded bg-[#337AB7] text-white cursor-pointer"
                title="Atualizar peso"
              >
                <Scale className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 gap-1">
          <button
            type="button"
            onClick={() => setTab('historico')}
            className={`px-3.5 py-2 text-[12.5px] font-medium border-b-2 cursor-pointer ${
              tab === 'historico'
                ? 'border-[#3B82C4] text-[#3B82C4]'
                : 'border-transparent text-slate-600 hover:text-slate-800'
            }`}
          >
            Histórico Clínico ({animalRecords.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('novo')}
            className={`px-3.5 py-2 text-[12.5px] font-medium border-b-2 cursor-pointer ${
              tab === 'novo'
                ? 'border-[#3B82C4] text-[#3B82C4]'
                : 'border-transparent text-slate-600 hover:text-slate-800'
            }`}
          >
            + Novo Atendimento / Receita
          </button>
          <button
            type="button"
            onClick={() => setTab('vacinas')}
            className={`px-3.5 py-2 text-[12.5px] font-medium border-b-2 cursor-pointer ${
              tab === 'vacinas'
                ? 'border-[#3B82C4] text-[#3B82C4]'
                : 'border-transparent text-slate-600 hover:text-slate-800'
            }`}
          >
            Protocolos Vacinais ({animalVaccines.length})
          </button>
        </div>

        {tab === 'historico' && (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {animalRecords.length === 0 ? (
              <p className="text-[12.5px] text-slate-400 text-center py-8">
                Nenhum atendimento registrado neste prontuário. Clique em "+ Novo Atendimento / Receita".
              </p>
            ) : (
              animalRecords.map((rec) => (
                <div key={rec.id} className="border border-slate-200 rounded p-3 bg-white">
                  <div className="flex items-center justify-between text-[12px] text-slate-500 mb-1">
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                      {rec.type === 'vacina' ? (
                        <Syringe className="w-3.5 h-3.5 text-[#3B82C4]" />
                      ) : (
                        <Stethoscope className="w-3.5 h-3.5 text-[#3B82C4]" />
                      )}
                      {rec.description}
                    </span>
                    <span className="tabular-nums">
                      {rec.fullDate} {rec.time} · {rec.user}
                    </span>
                  </div>
                  {rec.details && <p className="text-[12.5px] text-slate-600">{rec.details}</p>}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'novo' && (
          <form onSubmit={handleSaveRecord} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">Tipo</label>
                <select
                  value={recType}
                  onChange={(e) => setRecType(e.target.value as typeof recType)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
                >
                  <option value="consulta">Consulta</option>
                  <option value="receita">Receita</option>
                  <option value="vacina">Imunização / Vacina</option>
                  <option value="exame">Exame</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[12px] font-medium text-slate-700 mb-1">Descrição / Título *</label>
                <input
                  type="text"
                  required
                  value={recTitle}
                  onChange={(e) => setRecTitle(e.target.value)}
                  placeholder="Ex: Consulta de Retorno, Receita Antibiótico, Vacina V10..."
                  className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
                />
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">
                Anamnese / Conduta / Prescrição
              </label>
              <textarea
                rows={4}
                value={recDetails}
                onChange={(e) => setRecDetails(e.target.value)}
                placeholder="Descreva os achados clínicos, dosagens e orientações ao tutor..."
                className="w-full px-3 py-2 border border-slate-300 rounded text-[13px]"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white font-medium cursor-pointer"
              >
                Salvar no Prontuário
              </button>
            </div>
          </form>
        )}

        {tab === 'vacinas' && (
          <div className="space-y-2">
            {animalVaccines.length === 0 ? (
              <p className="text-[12.5px] text-slate-400 text-center py-6">
                Nenhum protocolo vacinal pendente para este animal.
              </p>
            ) : (
              animalVaccines.map((v) => (
                <div
                  key={v.id}
                  className="border border-slate-200 rounded p-3 flex items-center justify-between bg-white"
                >
                  <div>
                    <div className="font-semibold text-slate-800">
                      {v.vaccine} — {v.dose}
                    </div>
                    <div className="text-[12px] text-slate-500">
                      Prevista: {v.dueDate} · Responsável: {v.responsible}
                    </div>
                  </div>
                  {v.status === 'Aplicado' ? (
                    <span className="px-2.5 py-1 rounded bg-[#5CB85C] text-white text-[11px] font-semibold">
                      Aplicada em {v.appliedDate}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => markVaccineApplied(v.id)}
                      className="px-3 py-1.5 rounded bg-[#337AB7] hover:bg-[#286090] text-white text-[12px] font-medium cursor-pointer"
                    >
                      Aplicar Dose
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
