import React, { useMemo, useRef, useState } from 'react';
import {
  HeartPulse,
  GraduationCap,
  PlusCircle,
  RefreshCw,
  Pill,
  MoreVertical,
  ChevronDown,
  ClipboardPlus,
  Stethoscope,
  Home,
  CheckCircle2,
  ArrowRightLeft,
  History,
  Search,
  Upload,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { HospitalizationBox } from '../types/clinic';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';

export function HospitalizationModule() {
  const {
    boxes,
    hospitalizationRecords,
    animals,
    admitAnimalToBox,
    dischargeBox,
    transferBox,
    addPrescriptionToBox,
    markPrescriptionAdministered,
    addEvolutionToBox,
    setSelectedAnimalIdForModal,
    setSelectedClientIdForModal,
    importCsvFile,
    addToast,
  } = useClinic();

  const [mainTab, setMainTab] = useState<'boxes' | 'history'>('boxes');
  const [histSearch, setHistSearch] = useState('');
  const [histSpecies, setHistSpecies] = useState('Todas');
  const [histBox, setHistBox] = useState('Todos');
  const [histPage, setHistPage] = useState(1);
  const histFileRef = useRef<HTMLInputElement | null>(null);
  const histPageSize = 25;

  const [situationFilter, setSituationFilter] = useState<'Todas' | 'Estável' | 'Observação' | 'Crítico'>('Todas');
  const [admitModalBox, setAdmitModalBox] = useState<number | null>(null);
  const [admitAnimalId, setAdmitAnimalId] = useState<number>(animals[0]?.id ?? 8727);
  const [admitDiagnosis, setAdmitDiagnosis] = useState('');
  const [admitSituation, setAdmitSituation] = useState<'Estável' | 'Observação' | 'Crítico'>('Estável');

  const [activeBoxNumber, setActiveBoxNumber] = useState<number | null>(null);
  const [boxModalTab, setBoxModalTab] = useState<'prescricoes' | 'evolucao' | 'acoes'>('prescricoes');
  const [prescriptionMapOpen, setPrescriptionMapOpen] = useState(false);

  // Prescription form
  const [medName, setMedName] = useState('');
  const [medDose, setMedDose] = useState('');
  const [medRoute, setMedRoute] = useState('IV');
  const [medFreq, setMedFreq] = useState('8/8h');
  const [medTime, setMedTime] = useState('22:00');

  // Evolution form
  const [evoTemp, setEvoTemp] = useState('');
  const [evoHr, setEvoHr] = useState('');
  const [evoRr, setEvoRr] = useState('');
  const [evoNotes, setEvoNotes] = useState('');

  // Transfer box
  const [transferTarget, setTransferTarget] = useState<number>(3);

  const occupiedCount = boxes.filter((b) => b.occupied).length;
  const freeCount = boxes.length - occupiedCount;

  // Sort occupied boxes first like screenshot 6 (Box 01, Box 02, Box 13, then Box 03..Box 17)
  const orderedBoxes = useMemo(() => {
    const occupied = boxes
      .filter((b) => b.occupied && (situationFilter === 'Todas' || b.situation === situationFilter))
      .sort((a, b) => a.boxNumber - b.boxNumber);
    const free = boxes.filter((b) => !b.occupied).sort((a, b) => a.boxNumber - b.boxNumber);
    return [...occupied, ...free];
  }, [boxes, situationFilter]);

  const activeBox: HospitalizationBox | null =
    boxes.find((b) => b.boxNumber === activeBoxNumber) ?? null;

  const freeBoxes = boxes.filter((b) => !b.occupied);

  const handleAdmit = (e: React.FormEvent) => {
    e.preventDefault();
    const boxNum = admitModalBox ?? freeBoxes[0]?.boxNumber;
    const animal = animals.find((a) => a.id === admitAnimalId);
    if (!boxNum || !animal) return;
    admitAnimalToBox(boxNum, animal, admitDiagnosis, admitSituation);
    setAdmitDiagnosis('');
    setAdmitModalBox(null);
  };

  const historyMeta = useMemo(() => {
    const speciesSet = new Set<string>();
    const boxSet = new Set<string>();
    const uniqueAnimals = new Set<number>();
    for (const r of hospitalizationRecords) {
      if (r.species) speciesSet.add(r.species);
      if (r.boxLabel) boxSet.add(r.boxLabel);
      if (r.animalId) uniqueAnimals.add(r.animalId);
    }
    return {
      species: Array.from(speciesSet).sort((a, b) => a.localeCompare(b, 'pt-BR')),
      boxes: Array.from(boxSet).sort((a, b) => a.localeCompare(b, 'pt-BR')),
      uniqueAnimalsCount: uniqueAnimals.size,
    };
  }, [hospitalizationRecords]);

  const filteredHistory = useMemo(() => {
    const q = histSearch.trim().toLowerCase();
    return hospitalizationRecords.filter((r) => {
      if (histSpecies !== 'Todas' && r.species !== histSpecies) return false;
      if (histBox !== 'Todos' && r.boxLabel !== histBox) return false;
      if (q) {
        return (
          r.animalName.toLowerCase().includes(q) ||
          r.clientName.toLowerCase().includes(q) ||
          String(r.animalId).includes(q) ||
          String(r.clientId).includes(q) ||
          r.boxLabel.toLowerCase().includes(q) ||
          r.admittedBy.toLowerCase().includes(q) ||
          r.dischargedBy.toLowerCase().includes(q) ||
          r.breed.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [hospitalizationRecords, histSearch, histSpecies, histBox]);

  const histTotalPages = Math.max(1, Math.ceil(filteredHistory.length / histPageSize));
  const histSafePage = Math.min(histPage, histTotalPages);
  const paginatedHistory = filteredHistory.slice(
    (histSafePage - 1) * histPageSize,
    histSafePage * histPageSize
  );

  return (
    <div className="p-3.5 md:p-4 space-y-3">
      <input
        ref={histFileRef}
        type="file"
        accept=".csv,text/csv"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          await importCsvFile('hospitalizations', file);
          setHistPage(1);
        }}
        className="hidden"
      />

      {/* Header + View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
            <HeartPulse className="w-4 h-4" />
          </div>
          <h1 className="text-[17px] font-medium text-[#333] flex items-center gap-2">
            Internação
            <GraduationCap className="w-4 h-4 text-[#A94442]" />
          </h1>
        </div>

        <div className="inline-flex rounded border border-slate-300 bg-white overflow-hidden text-[12.5px]">
          <button
            type="button"
            onClick={() => setMainTab('boxes')}
            className={`px-3 py-1.5 font-medium flex items-center gap-1.5 cursor-pointer ${
              mainTab === 'boxes' ? 'bg-[#337AB7] text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Home className="w-3.5 h-3.5" /> Alojamentos Ativos ({boxes.length})
          </button>
          <button
            type="button"
            onClick={() => setMainTab('history')}
            className={`px-3 py-1.5 font-medium flex items-center gap-1.5 border-l border-slate-300 cursor-pointer ${
              mainTab === 'history' ? 'bg-[#337AB7] text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <History className="w-3.5 h-3.5" /> Histórico de Internações (
            {hospitalizationRecords.length.toLocaleString('pt-BR')})
          </button>
        </div>
      </div>

      {mainTab === 'boxes' ? (
        <>
          {/* Toolbar matching screenshot 6 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAdmitModalBox(freeBoxes[0]?.boxNumber ?? 3)}
            className="px-3.5 py-1.5 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Internar
          </button>

          <button
            type="button"
            onClick={() => addToast('Mapa de internação atualizado.', 'info')}
            className="p-2 rounded bg-[#337AB7] hover:bg-[#286090] text-white cursor-pointer"
            title="Atualizar"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setPrescriptionMapOpen(true)}
            className="px-3 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[12.5px] flex items-center gap-1.5 cursor-pointer"
          >
            <Pill className="w-3.5 h-3.5 text-slate-600" /> Mapa de Prescrições
          </button>

          <button
            type="button"
            onClick={() => addToast('Exibindo todos os 17 alojamentos cadastrados.', 'info')}
            className="p-2 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
          >
            <MoreVertical className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Middle Situações filter */}
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center border border-slate-300 rounded bg-white px-2.5 py-1 text-[12.5px] gap-1.5">
            <span>Situações</span>
            <span className="px-1.5 rounded bg-[#337AB7] text-white text-[11px] font-bold tabular-nums">
              3
            </span>
            <select
              value={situationFilter}
              onChange={(e) => setSituationFilter(e.target.value as typeof situationFilter)}
              className="bg-transparent focus:outline-none text-slate-700 cursor-pointer"
            >
              <option value="Todas">Todas</option>
              <option value="Estável">Estável</option>
              <option value="Observação">Observação</option>
              <option value="Crítico">Crítico</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none -ml-4" />
          </div>
        </div>

        {/* Right Occupancy Summary matching screenshot 6 */}
        <div className="flex items-center gap-1 bg-[#F4F6F9] border border-slate-200 rounded px-2 py-1 text-[11.5px] tabular-nums">
          <span className="text-slate-600 px-1.5">{boxes.length} alojamentos</span>
          <span className="px-2 py-0.5 rounded bg-[#D9534F] text-white font-semibold">
            {occupiedCount} ocupados
          </span>
          <span className="px-2 py-0.5 rounded bg-[#5CB85C] text-white font-semibold">
            {freeCount} livres
          </span>
        </div>
      </div>

      {/* 4-Column Grid of 17 Boxes */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        {orderedBoxes.map((box) => (
          <div
            key={box.boxNumber}
            className="relative bg-white border border-slate-200 rounded min-h-[132px] p-3 flex flex-col justify-between shadow-2xs"
          >
            {/* Top-right Box tag */}
            <span
              className={`absolute top-0 right-0 px-2.5 py-0.5 rounded-bl rounded-tr text-[11px] font-semibold text-white tabular-nums ${
                box.occupied ? 'bg-[#1D5CA8]' : 'bg-[#8C969E]'
              }`}
            >
              {box.label}
            </span>

            {box.occupied ? (
              <>
                <div className="pr-14 space-y-0.5">
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => box.animalId && setSelectedAnimalIdForModal(box.animalId)}
                      className="text-[13.5px] font-medium text-[#337AB7] hover:underline cursor-pointer"
                    >
                      {box.animalName}
                    </button>
                    <span className="text-[10.5px] text-slate-400 tabular-nums">
                      (Cód: {box.animalId})
                    </span>
                  </div>
                  <div className="text-[11.5px] text-slate-600 leading-snug">
                    {box.animalSummary},{' '}
                    <span className="text-[#337AB7] font-medium tabular-nums">
                      {box.weightKg?.toFixed(3).replace('.', ',')} kg
                    </span>
                  </div>
                  <div className="text-[11.5px] text-slate-600">
                    Tutor(a):{' '}
                    <button
                      type="button"
                      onClick={() => box.clientId && setSelectedClientIdForModal(box.clientId)}
                      className="text-[#337AB7] hover:underline cursor-pointer"
                    >
                      {box.clientName}
                    </button>
                  </div>
                </div>

                <div className="flex items-end justify-between pt-3">
                  <div className="leading-tight">
                    <div className="text-[10.5px] text-slate-400">Internado há</div>
                    <div className="text-[13px] font-medium text-slate-700">{box.durationText}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveBoxNumber(box.boxNumber);
                        setBoxModalTab('prescricoes');
                      }}
                      className="w-7 h-7 rounded border border-[#5BC0DE] bg-white hover:bg-sky-50 text-[#337AB7] flex items-center justify-center cursor-pointer"
                      title="Prescrições"
                    >
                      <ClipboardPlus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveBoxNumber(box.boxNumber);
                        setBoxModalTab('evolucao');
                      }}
                      className="w-7 h-7 rounded border border-[#5CB85C] bg-white hover:bg-emerald-50 text-[#4CAF50] flex items-center justify-center cursor-pointer"
                      title="Evolução / Parâmetros Clínicos"
                    >
                      <Stethoscope className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveBoxNumber(box.boxNumber);
                        setBoxModalTab('acoes');
                        setTransferTarget(freeBoxes[0]?.boxNumber ?? 3);
                      }}
                      className="w-7 h-7 rounded border border-slate-300 bg-white hover:bg-slate-50 text-[#1D5CA8] flex items-center justify-center cursor-pointer"
                      title="Transferir Box / Dar Alta"
                    >
                      <Home className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveBoxNumber(box.boxNumber);
                        setBoxModalTab('prescricoes');
                      }}
                      className="w-7 h-7 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center cursor-pointer"
                      title="Mais opções"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setAdmitModalBox(box.boxNumber)}
                  className="px-4 py-2 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 text-[13px] flex items-center gap-1.5 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4 text-slate-500" /> internar aqui
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
        </>
      ) : (
        <div className="space-y-3">
          {/* History Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="flex items-center flex-1 min-w-[240px] max-w-[380px]">
                <input
                  type="text"
                  value={histSearch}
                  onChange={(e) => {
                    setHistSearch(e.target.value);
                    setHistPage(1);
                  }}
                  placeholder="Animal, tutor, código, raça, box ou responsável..."
                  className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-l text-[12.5px] focus:outline-none focus:border-[#3B82C4]"
                />
                <span className="px-2.5 py-1.5 bg-white border border-l-0 border-slate-300 rounded-r text-slate-500">
                  <Search className="w-4 h-4" />
                </span>
              </div>

              <select
                value={histSpecies}
                onChange={(e) => {
                  setHistSpecies(e.target.value);
                  setHistPage(1);
                }}
                className="px-2.5 py-1.5 bg-white border border-slate-300 rounded text-[12px] text-slate-700 cursor-pointer"
              >
                <option value="Todas">Todas espécies</option>
                {historyMeta.species.map((sp) => (
                  <option key={sp} value={sp}>
                    {sp}
                  </option>
                ))}
              </select>

              <select
                value={histBox}
                onChange={(e) => {
                  setHistBox(e.target.value);
                  setHistPage(1);
                }}
                className="px-2.5 py-1.5 bg-white border border-slate-300 rounded text-[12px] text-slate-700 cursor-pointer"
              >
                <option value="Todos">Todos alojamentos</option>
                {historyMeta.boxes.map((bx) => (
                  <option key={bx} value={bx}>
                    {bx}
                  </option>
                ))}
              </select>

              <span className="px-2.5 py-1.5 rounded bg-[#EEEEEE] border border-slate-200 text-[12px] text-slate-600 tabular-nums">
                {filteredHistory.length.toLocaleString('pt-BR')} internações ·{' '}
                {historyMeta.uniqueAnimalsCount.toLocaleString('pt-BR')} pacientes
              </span>
            </div>

            <button
              type="button"
              onClick={() => histFileRef.current?.click()}
              className="px-3 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[12px] flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[#337AB7]" /> Importar CSV
            </button>
          </div>

          {/* History Table */}
          <div className="bg-white border border-slate-200 rounded overflow-x-auto">
            <table className="w-full text-[12.5px] text-left">
              <thead className="bg-[#F8F9FA] border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3 font-medium">#</th>
                  <th className="py-2.5 px-3 font-medium">Paciente</th>
                  <th className="py-2.5 px-2 font-medium">Espécie / Raça</th>
                  <th className="py-2.5 px-2 font-medium text-right">Peso</th>
                  <th className="py-2.5 px-3 font-medium">Tutor(a)</th>
                  <th className="py-2.5 px-2 font-medium">Alojamento</th>
                  <th className="py-2.5 px-2 font-medium">Admissão</th>
                  <th className="py-2.5 px-3 font-medium">Alta / Óbito</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedHistory.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      Nenhum registro de internação encontrado.
                    </td>
                  </tr>
                ) : (
                  paginatedHistory.map((rec, idx) => (
                    <tr key={rec.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F8F9FA]'}>
                      <td className="py-2 px-3 text-slate-500 tabular-nums">{rec.id}</td>
                      <td className="py-2 px-3">
                        <button
                          type="button"
                          onClick={() => rec.animalId > 0 && setSelectedAnimalIdForModal(rec.animalId)}
                          className="text-[#337AB7] hover:underline font-medium text-left cursor-pointer"
                        >
                          {rec.animalName}
                        </button>
                        <div className="text-[10.5px] text-slate-400 tabular-nums">Cód: {rec.animalId}</div>
                      </td>
                      <td className="py-2 px-2">
                        <div className="text-slate-700">{rec.species}</div>
                        <div className="text-[11px] text-slate-500">
                          {rec.breed}
                          {rec.size && rec.size !== '—' ? ` · ${rec.size}` : ''}
                        </div>
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums text-slate-700 whitespace-nowrap">
                        {rec.weightKg ? `${rec.weightKg.toFixed(2).replace('.', ',')} kg` : '—'}
                      </td>
                      <td className="py-2 px-3">
                        <button
                          type="button"
                          onClick={() => rec.clientId > 0 && setSelectedClientIdForModal(rec.clientId)}
                          className="text-[#337AB7] hover:underline text-left cursor-pointer"
                        >
                          {rec.clientName}
                        </button>
                        <div className="text-[10.5px] text-slate-400 tabular-nums">Cód: {rec.clientId}</div>
                      </td>
                      <td className="py-2 px-2 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-[#1D5CA8] text-white text-[11px] font-semibold">
                          {rec.boxLabel}
                        </span>
                      </td>
                      <td className="py-2 px-2 tabular-nums leading-tight whitespace-nowrap">
                        <div className="text-slate-700">{rec.admittedAt || '—'}</div>
                        <div className="text-[10.5px] text-slate-500">por {rec.admittedBy}</div>
                      </td>
                      <td className="py-2 px-3 tabular-nums leading-tight whitespace-nowrap">
                        <div className="text-slate-700">{rec.dischargedAt || 'Em andamento'}</div>
                        <div className="text-[10.5px] text-slate-500">por {rec.dischargedBy}</div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            page={histSafePage}
            totalPages={histTotalPages}
            totalItems={filteredHistory.length}
            pageSize={histPageSize}
            onPageChange={setHistPage}
          />
        </div>
      )}

      {/* Admit Animal Modal */}
      <Modal
        open={admitModalBox !== null}
        onClose={() => setAdmitModalBox(null)}
        title={`Internar Paciente — Box ${String(admitModalBox ?? 1).padStart(2, '0')}`}
        size="md"
      >
        <form onSubmit={handleAdmit} className="space-y-3">
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Selecione o Animal *</label>
            <select
              value={admitAnimalId}
              onChange={(e) => setAdmitAnimalId(Number(e.target.value))}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            >
              {animals.slice(0, 150).map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.species}) — Tutor(a): {a.clientName}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Box / Alojamento</label>
              <select
                value={admitModalBox ?? 3}
                onChange={(e) => setAdmitModalBox(Number(e.target.value))}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              >
                {freeBoxes.map((b) => (
                  <option key={b.boxNumber} value={b.boxNumber}>
                    {b.label} (Livre)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Situação Clínica</label>
              <select
                value={admitSituation}
                onChange={(e) => setAdmitSituation(e.target.value as typeof admitSituation)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              >
                <option>Estável</option>
                <option>Observação</option>
                <option>Crítico</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Motivo / Suspeita Diagnóstica
            </label>
            <textarea
              rows={2}
              value={admitDiagnosis}
              onChange={(e) => setAdmitDiagnosis(e.target.value)}
              placeholder="Ex: Fluidoterapia, observação pós-operatória..."
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAdmitModalBox(null)}
              className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-[#5CB85C] text-white font-medium cursor-pointer"
            >
              Confirmar Internação
            </button>
          </div>
        </form>
      </Modal>

      {/* Occupied Box Detail Modal */}
      <Modal
        open={Boolean(activeBox && activeBox.occupied)}
        onClose={() => setActiveBoxNumber(null)}
        title={activeBox ? `${activeBox.label} — ${activeBox.animalName} (${activeBox.clientName})` : ''}
        size="lg"
      >
        {activeBox && activeBox.occupied && (
          <div className="space-y-4">
            <div className="bg-[#F8F9FA] border border-slate-200 rounded p-3 text-[12.5px] flex flex-wrap justify-between gap-2">
              <div>
                <div className="font-semibold text-slate-800">{activeBox.animalSummary}</div>
                <div className="text-slate-600">Diagnóstico: {activeBox.diagnosis || 'Em avaliação'}</div>
              </div>
              <div className="text-right">
                <span className="px-2 py-0.5 rounded bg-[#337AB7] text-white text-[11px] font-semibold">
                  {activeBox.situation || 'Estável'}
                </span>
                <div className="text-[11px] text-slate-500 mt-1">Admitido: {activeBox.admittedAt}</div>
              </div>
            </div>

            <div className="flex border-b border-slate-200 gap-1 text-[12.5px]">
              <button
                type="button"
                onClick={() => setBoxModalTab('prescricoes')}
                className={`px-3.5 py-2 border-b-2 font-medium cursor-pointer ${
                  boxModalTab === 'prescricoes'
                    ? 'border-[#3B82C4] text-[#3B82C4]'
                    : 'border-transparent text-slate-600'
                }`}
              >
                Prescrições ({activeBox.prescriptions.length})
              </button>
              <button
                type="button"
                onClick={() => setBoxModalTab('evolucao')}
                className={`px-3.5 py-2 border-b-2 font-medium cursor-pointer ${
                  boxModalTab === 'evolucao'
                    ? 'border-[#3B82C4] text-[#3B82C4]'
                    : 'border-transparent text-slate-600'
                }`}
              >
                Evolução Clínica ({activeBox.evolutions.length})
              </button>
              <button
                type="button"
                onClick={() => setBoxModalTab('acoes')}
                className={`px-3.5 py-2 border-b-2 font-medium cursor-pointer ${
                  boxModalTab === 'acoes'
                    ? 'border-[#3B82C4] text-[#3B82C4]'
                    : 'border-transparent text-slate-600'
                }`}
              >
                Transferir / Dar Alta
              </button>
            </div>

            {boxModalTab === 'prescricoes' && (
              <div className="space-y-3">
                <div className="divide-y divide-slate-100 border border-slate-200 rounded">
                  {activeBox.prescriptions.length === 0 ? (
                    <div className="p-4 text-center text-slate-400 text-[12.5px]">
                      Nenhuma prescrição cadastrada para este paciente.
                    </div>
                  ) : (
                    activeBox.prescriptions.map((p) => (
                      <div key={p.id} className="p-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-slate-800">
                            {p.medication} — {p.dosage} ({p.route})
                          </div>
                          <div className="text-[12px] text-slate-500">
                            Frequência: {p.frequency} · Próxima dose: {p.nextTime}
                            {p.administeredTimes.length > 0 && (
                              <span className="text-[#2E7D32] ml-2">
                                Aplicadas: {p.administeredTimes.join(', ')}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => markPrescriptionAdministered(activeBox.boxNumber, p.id)}
                          className="px-3 py-1 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white text-[12px] font-medium flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Checar Aplicação
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Add new prescription */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!medName.trim()) return;
                    addPrescriptionToBox(activeBox.boxNumber, {
                      medication: medName.trim(),
                      dosage: medDose.trim() || '1 dose',
                      route: medRoute,
                      frequency: medFreq,
                      nextTime: medTime,
                    });
                    setMedName('');
                    setMedDose('');
                  }}
                  className="bg-slate-50 border border-slate-200 rounded p-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-end"
                >
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Medicamento</label>
                    <input
                      type="text"
                      required
                      value={medName}
                      onChange={(e) => setMedName(e.target.value)}
                      placeholder="Ex: Dipirona 500mg"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-[12.5px]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Dose</label>
                    <input
                      type="text"
                      value={medDose}
                      onChange={(e) => setMedDose(e.target.value)}
                      placeholder="0,5 ml"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-[12.5px]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Via</label>
                    <select
                      value={medRoute}
                      onChange={(e) => setMedRoute(e.target.value)}
                      className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded text-[12.5px]"
                    >
                      <option>IV</option>
                      <option>SC</option>
                      <option>IM</option>
                      <option>VO</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Freq.</label>
                    <input
                      type="text"
                      value={medFreq}
                      onChange={(e) => setMedFreq(e.target.value)}
                      className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded text-[12.5px]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full py-1.5 rounded bg-[#337AB7] text-white text-[12.5px] font-medium cursor-pointer"
                    >
                      + Prescrever
                    </button>
                  </div>
                </form>
              </div>
            )}

            {boxModalTab === 'evolucao' && (
              <div className="space-y-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!evoNotes.trim()) return;
                    addEvolutionToBox(activeBox.boxNumber, {
                      temp: evoTemp,
                      hr: evoHr,
                      rr: evoRr,
                      notes: evoNotes.trim(),
                    });
                    setEvoTemp('');
                    setEvoHr('');
                    setEvoRr('');
                    setEvoNotes('');
                  }}
                  className="bg-slate-50 border border-slate-200 rounded p-3 space-y-2"
                >
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={evoTemp}
                      onChange={(e) => setEvoTemp(e.target.value)}
                      placeholder="Temp (ex: 38,5 °C)"
                      className="px-2.5 py-1.5 bg-white border border-slate-300 rounded text-[12.5px]"
                    />
                    <input
                      type="text"
                      value={evoHr}
                      onChange={(e) => setEvoHr(e.target.value)}
                      placeholder="FC (ex: 110 bpm)"
                      className="px-2.5 py-1.5 bg-white border border-slate-300 rounded text-[12.5px]"
                    />
                    <input
                      type="text"
                      value={evoRr}
                      onChange={(e) => setEvoRr(e.target.value)}
                      placeholder="FR (ex: 24 mpm)"
                      className="px-2.5 py-1.5 bg-white border border-slate-300 rounded text-[12.5px]"
                    />
                  </div>
                  <textarea
                    rows={2}
                    required
                    value={evoNotes}
                    onChange={(e) => setEvoNotes(e.target.value)}
                    placeholder="Relate a evolução clínica, alimentação, diurese e comportamento..."
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-[12.5px]"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded bg-[#5CB85C] text-white text-[12.5px] font-medium cursor-pointer"
                    >
                      Registrar Evolução
                    </button>
                  </div>
                </form>

                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {activeBox.evolutions.map((ev) => (
                    <div key={ev.id} className="border border-slate-200 rounded p-2.5 bg-white text-[12.5px]">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                        <span className="font-semibold text-slate-700">{ev.user}</span>
                        <span className="tabular-nums">{ev.dateTime}</span>
                      </div>
                      {(ev.temp || ev.hr || ev.rr) && (
                        <div className="text-[11.5px] text-[#337AB7] font-medium mb-1">
                          {ev.temp && `Temp: ${ev.temp} · `}
                          {ev.hr && `FC: ${ev.hr} · `}
                          {ev.rr && `FR: ${ev.rr}`}
                        </div>
                      )}
                      <p className="text-slate-700">{ev.notes}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {boxModalTab === 'acoes' && (
              <div className="space-y-4">
                <div className="border border-slate-200 rounded p-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-slate-800">Transferir para outro Box</div>
                    <div className="text-[12px] text-slate-500">
                      Move o paciente com todas as prescrições e histórico.
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={transferTarget}
                      onChange={(e) => setTransferTarget(Number(e.target.value))}
                      className="px-2.5 py-1.5 border border-slate-300 rounded text-[12.5px]"
                    >
                      {freeBoxes.map((b) => (
                        <option key={b.boxNumber} value={b.boxNumber}>
                          {b.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        transferBox(activeBox.boxNumber, transferTarget);
                        setActiveBoxNumber(null);
                      }}
                      className="px-3 py-1.5 rounded bg-[#337AB7] text-white text-[12.5px] font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5" /> Transferir
                    </button>
                  </div>
                </div>

                <div className="border border-red-200 bg-red-50/40 rounded p-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-red-800">Encerrar Internação / Dar Alta</div>
                    <div className="text-[12px] text-red-700">
                      Libera o {activeBox.label} imediatamente para novas admissões.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      dischargeBox(activeBox.boxNumber);
                      setActiveBoxNumber(null);
                    }}
                    className="px-4 py-1.5 rounded bg-[#D9534F] hover:bg-[#C9302C] text-white text-[12.5px] font-medium cursor-pointer"
                  >
                    Confirmar Alta
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Mapa de Prescrições Modal */}
      <Modal
        open={prescriptionMapOpen}
        onClose={() => setPrescriptionMapOpen(false)}
        title="Mapa Geral de Prescrições — Pacientes Internados"
        size="xl"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px] text-left">
            <thead className="bg-[#F8F9FA] border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2 px-3">Box</th>
                <th className="py-2 px-3">Paciente</th>
                <th className="py-2 px-3">Medicamento</th>
                <th className="py-2 px-3">Dose / Via</th>
                <th className="py-2 px-3">Frequência</th>
                <th className="py-2 px-3">Próxima</th>
                <th className="py-2 px-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {boxes
                .filter((b) => b.occupied)
                .flatMap((b) =>
                  b.prescriptions.map((p) => (
                    <tr key={`${b.boxNumber}-${p.id}`} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-semibold text-[#1D5CA8]">{b.label}</td>
                      <td className="py-2 px-3 font-medium">{b.animalName}</td>
                      <td className="py-2 px-3">{p.medication}</td>
                      <td className="py-2 px-3">
                        {p.dosage} ({p.route})
                      </td>
                      <td className="py-2 px-3">{p.frequency}</td>
                      <td className="py-2 px-3 tabular-nums font-medium">{p.nextTime}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => markPrescriptionAdministered(b.boxNumber, p.id)}
                          className="px-2.5 py-1 rounded bg-[#5CB85C] text-white text-[11.5px] font-medium cursor-pointer"
                        >
                          Aplicar Agora
                        </button>
                      </td>
                    </tr>
                  ))
                )}
            </tbody>
          </table>
        </div>
      </Modal>
    </div>
  );
}
