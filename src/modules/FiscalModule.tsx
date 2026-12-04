import React, { useState } from 'react';
import { FileCheck2, Send, Ban, Printer, Search } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { formatBRL } from '../utils/formatters';

export function FiscalModule() {
  const { fiscalDocs, emitFiscalDoc, cancelFiscalDoc, addToast } = useClinic();
  const [search, setSearch] = useState('');

  const filtered = fiscalDocs.filter(
    (d) =>
      d.clientName.toLowerCase().includes(search.toLowerCase()) ||
      d.reference.toLowerCase().includes(search.toLowerCase()) ||
      d.number.includes(search)
  );

  return (
    <div className="p-3.5 md:p-4 space-y-3">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
          <FileCheck2 className="w-4 h-4" />
        </div>
        <h1 className="text-[17px] font-medium text-[#333]">Menu Fiscal (NFS-e / NFC-e)</h1>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center flex-1 max-w-md">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por cliente, número da nota ou pagamento..."
            className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-l text-[12.5px]"
          />
          <span className="px-2.5 py-1.5 bg-white border border-l-0 border-slate-300 rounded-r text-slate-500">
            <Search className="w-4 h-4" />
          </span>
        </div>
        <span className="px-2.5 py-1.5 rounded bg-[#EEEEEE] text-[12px] text-slate-600 tabular-nums">
          {filtered.length} documentos
        </span>
      </div>

      <div className="bg-white border border-slate-200 rounded overflow-x-auto">
        <table className="w-full text-[12.5px] text-left">
          <thead className="bg-white border-b border-slate-200 text-slate-600">
            <tr>
              <th className="py-2.5 px-3 font-medium">Tipo</th>
              <th className="py-2.5 px-3 font-medium">Número</th>
              <th className="py-2.5 px-3 font-medium">Data Emissão</th>
              <th className="py-2.5 px-3 font-medium">Tomador / Cliente</th>
              <th className="py-2.5 px-3 font-medium">Referência</th>
              <th className="py-2.5 px-3 font-medium text-right">Valor (R$)</th>
              <th className="py-2.5 px-3 font-medium text-center">Situação</th>
              <th className="py-2.5 px-3 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((doc, idx) => (
              <tr key={doc.id} className={idx % 2 === 0 ? 'bg-[#F8F9FA]' : 'bg-white'}>
                <td className="py-2.5 px-3 font-semibold text-[#337AB7]">{doc.type}</td>
                <td className="py-2.5 px-3 tabular-nums">{doc.number}</td>
                <td className="py-2.5 px-3 tabular-nums">{doc.issueDate}</td>
                <td className="py-2.5 px-3 font-medium text-slate-700">{doc.clientName}</td>
                <td className="py-2.5 px-3 text-slate-500">{doc.reference}</td>
                <td className="py-2.5 px-3 text-right font-semibold tabular-nums">
                  {formatBRL(doc.total)}
                </td>
                <td className="py-2.5 px-3 text-center">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold text-white ${
                      doc.status === 'EMITIDA'
                        ? 'bg-[#5CB85C]'
                        : doc.status === 'NÃO EMITIDA'
                        ? 'bg-[#D9534F]'
                        : 'bg-slate-500'
                    }`}
                  >
                    {doc.status}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    {doc.status === 'NÃO EMITIDA' && (
                      <button
                        type="button"
                        onClick={() => emitFiscalDoc(doc.id)}
                        className="px-2.5 py-1 rounded bg-[#337AB7] text-white text-[11.5px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Send className="w-3 h-3" /> Emitir
                      </button>
                    )}
                    {doc.status === 'EMITIDA' && (
                      <>
                        <button
                          type="button"
                          onClick={() => addToast(`DANFSE da nota ${doc.number} aberta para impressão.`, 'info')}
                          className="p-1.5 rounded border border-slate-300 bg-white text-slate-600 cursor-pointer"
                          title="Imprimir PDF"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => cancelFiscalDoc(doc.id)}
                          className="p-1.5 rounded bg-[#D9534F] text-white cursor-pointer"
                          title="Cancelar nota"
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
