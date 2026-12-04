import React, { useMemo, useState } from 'react';
import {
  Puzzle,
  Check,
  Plus,
  FileText,
  ShoppingBasket,
  Send,
  Package,
  DollarSign,
  FlaskConical,
  Scissors,
  Percent,
  Scan,
  HeartPulse,
  List,
  FileSignature,
  Sparkles,
  Award,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { formatBRL } from '../utils/formatters';

type FilterTab = 'todos' | 'gratuitos' | 'pagos' | 'ativados' | 'breve';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  nfe: FileText,
  pdv: ShoppingBasket,
  'auto-msg': Send,
  kits: Package,
  nfce: FileText,
  nfse: FileText,
  caixas: DollarSign,
  exames: FlaskConical,
  estetica: Scissors,
  comissoes: Percent,
  dermograma: Scan,
  internacoes: HeartPulse,
  'tabela-precos': FileText,
  planos: List,
  'assinatura-tutor': FileSignature,
  'assistente-ia': Sparkles,
  'assinar-digital': Award,
};

export function ComplementsModule() {
  const { complements, toggleComplement, addToast } = useClinic();
  const [filter, setFilter] = useState<FilterTab>('todos');

  const counts = useMemo(
    () => ({
      todos: complements.length,
      gratuitos: complements.filter((c) => c.priceType === 'GRATUITO').length,
      pagos: complements.filter((c) => c.priceType === 'PAGO' || c.priceType === 'CRÉDITOS').length,
      ativados: complements.filter((c) => c.activated).length,
      breve: complements.filter((c) => c.comingSoon).length,
    }),
    [complements]
  );

  const filtered = useMemo(() => {
    switch (filter) {
      case 'gratuitos':
        return complements.filter((c) => c.priceType === 'GRATUITO');
      case 'pagos':
        return complements.filter((c) => c.priceType === 'PAGO' || c.priceType === 'CRÉDITOS');
      case 'ativados':
        return complements.filter((c) => c.activated);
      case 'breve':
        return complements.filter((c) => c.comingSoon);
      default:
        return complements;
    }
  }, [complements, filter]);

  return (
    <div className="p-3.5 md:p-4 space-y-3.5">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
          <Puzzle className="w-4 h-4" />
        </div>
        <h1 className="text-[17px] font-medium text-[#333]">Complementos</h1>
      </div>

      {/* Filter Bar matching screenshot 14 */}
      <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
        <span className="text-slate-600 mr-1">Filtrar por:</span>
        {[
          { id: 'todos' as const, label: `Todos (${counts.todos})` },
          { id: 'gratuitos' as const, label: `Gratuitos (${counts.gratuitos})` },
          { id: 'pagos' as const, label: `Pagos (${counts.pagos})` },
          { id: 'ativados' as const, label: `Ativados (${counts.ativados})` },
          { id: 'breve' as const, label: `Em breve (${counts.breve})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3 py-1 rounded border transition-colors cursor-pointer ${
              filter === tab.id
                ? 'bg-[#337AB7] border-[#2E6DA4] text-white font-medium'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 3-Column Grid of all 17 Complement Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {filtered.map((item) => {
          const Icon = ICON_MAP[item.id] ?? Puzzle;
          return (
            <div
              key={item.id}
              className="bg-white border border-slate-200 rounded flex flex-col justify-between overflow-hidden"
            >
              <div>
                <div className="px-3.5 py-2.5 bg-[#F8F9FA] border-b border-slate-200 flex items-center gap-2 font-semibold text-[13px] text-slate-700">
                  <Icon className="w-4 h-4 text-slate-600 shrink-0" />
                  <span className="truncate">{item.title}</span>
                </div>

                <div className="p-3.5 space-y-2.5 text-[12px] text-slate-600 leading-relaxed min-h-[112px]">
                  {item.warningText && (
                    <p className="text-[#C9302C] font-medium leading-snug">{item.warningText}</p>
                  )}
                  <p>{item.description}</p>
                  {!item.comingSoon && (
                    <button
                      type="button"
                      onClick={() => addToast(`${item.title}: disponível para ativação imediata.`, 'info')}
                      className="text-[#337AB7] hover:underline cursor-pointer"
                    >
                      Clique aqui e saiba mais!
                    </button>
                  )}
                </div>
              </div>

              <div className="px-3.5 py-3 bg-[#FAFAFA] border-t border-slate-100">
                {item.comingSoon ? (
                  <button
                    type="button"
                    disabled
                    className="w-full py-2 rounded bg-[#777777] text-white text-[12.5px] font-medium cursor-not-allowed"
                  >
                    Em breve!
                  </button>
                ) : (
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <div className="text-[10px] text-slate-400 mb-0.5">Valor Mensal</div>
                      {item.priceType === 'GRATUITO' && (
                        <span className="inline-block px-2 py-0.5 rounded bg-[#D9534F] text-white text-[10.5px] font-bold">
                          GRATUITO
                        </span>
                      )}
                      {item.priceType === 'CRÉDITOS' && (
                        <span className="inline-block px-2 py-0.5 rounded bg-[#6C757D] text-white text-[10.5px] font-bold">
                          CRÉDITOS
                        </span>
                      )}
                      {item.priceType === 'EM TESTE' && (
                        <span className="inline-block px-2 py-0.5 rounded bg-[#F0AD4E] text-white text-[10.5px] font-bold">
                          EM TESTE
                        </span>
                      )}
                      {item.priceType === 'PAGO' && (
                        <span className="inline-block px-2 py-0.5 rounded bg-[#5CB85C] text-white text-[10.5px] font-bold tabular-nums">
                          {formatBRL(item.priceValue ?? 0)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleComplement(item.id)}
                      className={`px-4 py-1.5 rounded text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        item.activated
                          ? 'bg-[#5CB85C] hover:bg-[#449D44]'
                          : 'bg-[#337AB7] hover:bg-[#286090]'
                      }`}
                    >
                      {item.activated ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Ativado
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" /> Ativar
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
