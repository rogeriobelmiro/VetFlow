import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

function buildPageList(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: (number | 'ellipsis')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push('ellipsis');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export function Pagination({ page, totalPages, totalItems, pageSize, onPageChange }: PaginationProps) {
  const safeTotal = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotal);
  const from = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const to = Math.min(totalItems, safePage * pageSize);
  const items = buildPageList(safePage, safeTotal);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
      <div className="text-[12px] text-slate-500 tabular-nums">
        Mostrando{' '}
        <span className="font-medium text-slate-700">
          {from.toLocaleString('pt-BR')}–{to.toLocaleString('pt-BR')}
        </span>{' '}
        de <span className="font-medium text-slate-700">{totalItems.toLocaleString('pt-BR')}</span> registros
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className="w-8 h-8 rounded border border-slate-300 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          aria-label="Página anterior"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {items.map((item, idx) =>
          item === 'ellipsis' ? (
            <span key={`el-${idx}`} className="px-1.5 text-slate-400 text-[12px] select-none">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              className={`min-w-8 h-8 px-2 rounded border text-[12px] font-medium tabular-nums cursor-pointer ${
                safePage === item
                  ? 'bg-[#337AB7] border-[#337AB7] text-white'
                  : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {item.toLocaleString('pt-BR')}
            </button>
          )
        )}

        <button
          type="button"
          disabled={safePage >= safeTotal}
          onClick={() => onPageChange(safePage + 1)}
          className="w-8 h-8 rounded border border-slate-300 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          aria-label="Próxima página"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
