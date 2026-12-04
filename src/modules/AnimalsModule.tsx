import React, { useMemo, useState } from 'react';
import {
  PawPrint,
  GraduationCap,
  Settings,
  Search,
  Filter,
  PlusCircle,
  RefreshCw,
  X,
  Cake,
  ClipboardList,
  ArrowLeftRight,
  Plus,
  ThumbsDown,
  User,
  Scale,
  ChevronDown,
  Upload,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { Animal } from '../types/clinic';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';

export function AnimalsModule() {
  const {
    animals,
    clients,
    addAnimal,
    setSelectedAnimalIdForModal,
    setSelectedClientIdForModal,
    setActiveModule,
    importCsvFile,
    addToast,
  } = useClinic();

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const [onlyActive, setOnlyActive] = useState(true);
  const [speciesFilter, setSpeciesFilter] = useState<string>('Todas');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [tutorSearch, setTutorSearch] = useState('');

  // Create form
  const [name, setName] = useState('');
  const [clientId, setClientId] = useState<number>(clients[0]?.id ?? 3683);
  const [species, setSpecies] = useState<Animal['species']>('Canino');
  const [breed, setBreed] = useState('SRD');
  const [sex, setSex] = useState<Animal['sex']>('Fêmea');
  const [ageText, setAgeText] = useState('1 ano');
  const [size, setSize] = useState<Animal['size']>('Porte Pequeno');
  const [coat, setCoat] = useState('Pelagem Bicolor');
  const [weight, setWeight] = useState('');

  const pageSize = 24;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return animals.filter((a) => {
      if (onlyActive && a.status !== 'ATIVO') return false;
      if (speciesFilter !== 'Todas' && a.species !== speciesFilter) return false;
      if (q) {
        return (
          a.name.toLowerCase().includes(q) ||
          a.clientName.toLowerCase().includes(q) ||
          a.breed.toLowerCase().includes(q) ||
          (a.tutorContact?.toLowerCase().includes(q) ?? false) ||
          String(a.id).includes(q)
        );
      }
      return true;
    });
  }, [animals, onlyActive, speciesFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const tutorOptions = useMemo(() => {
    const q = tutorSearch.trim().toLowerCase();
    if (!q) return clients.slice(0, 120);
    const matches = [];
    for (let i = 0; i < clients.length && matches.length < 120; i++) {
      const c = clients[i];
      if (c.name.toLowerCase().includes(q) || String(c.id).includes(q)) {
        matches.push(c);
      }
    }
    return matches;
  }, [clients, tutorSearch]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const tutor = clients.find((c) => c.id === clientId);
    if (!name.trim() || !tutor) return;
    addAnimal({
      name: name.trim(),
      clientId: tutor.id,
      clientName: tutor.name,
      species,
      breed: breed.trim() || 'SRD',
      sex,
      ageText: ageText.trim() || '1 ano',
      size,
      coat: coat.trim() || 'Pelagem Mista',
      weightKg: weight ? parseFloat(weight.replace(',', '.')) : undefined,
      weightDate: weight ? '03/12/26' : undefined,
      status: 'ATIVO',
    });
    setName('');
    setWeight('');
    setCreateOpen(false);
  };

  const totalDisplay = filtered.length;

  return (
    <div className="p-3.5 md:p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
          <PawPrint className="w-4 h-4" />
        </div>
        <h1 className="text-[17px] font-medium text-[#333] flex items-center gap-2">
          Lista de Animais
          <GraduationCap className="w-4 h-4 text-[#A94442]" />
          <Settings className="w-4 h-4 text-slate-600" />
        </h1>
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
            placeholder="Animal, Tutor, Raça, Código ou Contato"
            className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-l text-[12.5px] focus:outline-none focus:border-[#3B82C4]"
          />
          <button
            type="button"
            className="px-2.5 py-1.5 bg-white border border-l-0 border-slate-300 text-slate-600 cursor-pointer"
            title="Buscar"
          >
            <Search className="w-4 h-4" />
          </button>
          <select
            value={speciesFilter}
            onChange={(e) => {
              setSpeciesFilter(e.target.value);
              setPage(1);
            }}
            className="px-2 py-1.5 bg-white border border-l-0 border-slate-300 rounded-r text-[12px] text-slate-600 cursor-pointer"
            title="Filtrar por espécie"
          >
            <option value="Todas">+ Espécie</option>
            <option value="Canino">Canino</option>
            <option value="Felino">Felino</option>
            <option value="Ave">Ave</option>
            <option value="Roedor">Roedor</option>
            <option value="Exótico">Exótico</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setClientId(clients[0]?.id ?? 3683);
            setTutorSearch('');
            setCreateOpen(true);
          }}
          className="px-3.5 py-1.5 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" /> Incluir
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              void importCsvFile('animals', file);
              setPage(1);
            }
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="px-3 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
          title="Importar Lista de Animais (.csv)"
        >
          <Upload className="w-3.5 h-3.5 text-[#337AB7]" /> Importar CSV
        </button>

        <button
          type="button"
          onClick={() => addToast(`${animals.length.toLocaleString('pt-BR')} animais carregados.`, 'info')}
          className="p-2 rounded bg-[#337AB7] hover:bg-[#286090] text-white cursor-pointer"
          title="Atualizar"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        <span className="px-2.5 py-1.5 rounded bg-[#EEEEEE] border border-slate-200 text-[12px] text-slate-600 tabular-nums">
          {totalDisplay.toLocaleString('pt-BR')} registros
        </span>
      </div>

      {/* Applied Filters */}
      <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-slate-500">
        <span>Filtros Aplicados:</span>
        {onlyActive && (
          <button
            type="button"
            onClick={() => setOnlyActive(false)}
            className="px-2 py-0.5 rounded bg-[#F1F5F9] border border-slate-200 text-slate-700 inline-flex items-center gap-1 cursor-pointer"
          >
            Visualizar: Somente ativos <X className="w-3 h-3 text-[#337AB7]" />
          </button>
        )}
        {speciesFilter !== 'Todas' && (
          <button
            type="button"
            onClick={() => setSpeciesFilter('Todas')}
            className="px-2 py-0.5 rounded bg-[#F1F5F9] border border-slate-200 text-slate-700 inline-flex items-center gap-1 cursor-pointer"
          >
            Espécie: {speciesFilter} <X className="w-3 h-3 text-[#337AB7]" />
          </button>
        )}
        <span className="px-2 py-0.5 rounded bg-[#F1F5F9] border border-slate-200 text-slate-700 inline-flex items-center gap-1">
          Data Cadastro: Qualquer <Filter className="w-3 h-3 text-[#337AB7]" />
        </span>
      </div>

      {/* 3-Column Animal Cards Grid matching screenshot 4 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {paginated.map((a) => {
          const isFemale = a.sex.toLowerCase().includes('fêmea');
          return (
            <div
              key={a.id}
              className="bg-white border border-slate-200 rounded p-3 flex flex-col justify-between gap-2.5 hover:border-[#3B82C4]/60 transition-colors"
            >
              <div className="flex items-start gap-3">
                {/* Square Paw Avatar with gender-coded border */}
                <button
                  type="button"
                  onClick={() => setSelectedAnimalIdForModal(a.id)}
                  className={`w-[54px] h-[54px] rounded border-2 flex items-center justify-center shrink-0 bg-white cursor-pointer ${
                    isFemale ? 'border-[#C89EC4]' : 'border-[#3B82C4]'
                  }`}
                  title="Abrir prontuário"
                >
                  <PawPrint className="w-8 h-8 text-[#777777] fill-[#777777]" />
                </button>

                <div className="min-w-0 flex-1 leading-snug">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {a.isBirthdayToday && (
                      <Cake className="w-3.5 h-3.5 text-[#C9302C] shrink-0" aria-label="Aniversariante" />
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedAnimalIdForModal(a.id)}
                      className="text-[14px] font-medium text-[#333] hover:text-[#337AB7] hover:underline cursor-pointer truncate"
                    >
                      {a.name}
                    </button>
                    <span className="text-[11px] text-slate-400 tabular-nums">(Cód: {a.id})</span>
                  </div>

                  <div className="text-[11.5px] text-slate-600 truncate mt-0.5">
                    Tutor(a):{' '}
                    <button
                      type="button"
                      onClick={() => {
                        if (a.clientId > 0) setSelectedClientIdForModal(a.clientId);
                        else addToast(`Tutor(a): ${a.clientName}${a.tutorContact ? ` — ${a.tutorContact}` : ''}`, 'info');
                      }}
                      className="hover:text-[#337AB7] hover:underline cursor-pointer"
                    >
                      {a.clientName}
                    </button>
                  </div>

                  <div className="text-[11.5px] text-slate-500 mt-1 line-clamp-2">
                    {a.species}, {a.breed}, {a.sex}, {a.ageText}, {a.size},{' '}
                    {a.weightKg
                      ? `${a.weightKg.toFixed(3).replace('.', ',')}kg em ${a.weightDate ?? '03/12/26'}`
                      : a.coat}
                  </div>
                </div>
              </div>

              {/* Bottom Action Buttons matching screenshot 4 */}
              <div className="flex items-center justify-end gap-1 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedAnimalIdForModal(a.id)}
                  className="w-7 h-7 rounded border border-slate-300 bg-white hover:bg-blue-50 flex items-center justify-center text-[#3B82C4] cursor-pointer"
                  title="Prontuário / Atendimentos"
                >
                  <ClipboardList className="w-3.5 h-3.5" />
                </button>
                {a.weightKg && (
                  <button
                    type="button"
                    onClick={() => setSelectedAnimalIdForModal(a.id)}
                    className="w-7 h-7 rounded border border-slate-300 bg-white hover:bg-blue-50 flex items-center justify-center text-[#337AB7] cursor-pointer"
                    title="Controle de Peso"
                  >
                    <Scale className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedAnimalIdForModal(a.id)}
                  className="w-7 h-7 rounded border border-slate-300 bg-white hover:bg-amber-50 flex items-center justify-center text-[#F0AD4E] cursor-pointer"
                  title="Protocolos / Retornos"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModule('internacao')}
                  className="w-7 h-7 rounded border border-slate-300 bg-white hover:bg-red-50 flex items-center justify-center text-[#D9534F] cursor-pointer"
                  title="Internar / Emergência"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[3]" />
                </button>
                <button
                  type="button"
                  onClick={() => addToast(`Restrições / alertas de ${a.name} verificados.`, 'info')}
                  className="w-7 h-7 rounded border border-slate-300 bg-white hover:bg-red-50 flex items-center justify-center text-[#D9534F] cursor-pointer"
                  title="Alertas clínicos"
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedClientIdForModal(a.clientId)}
                  className="h-7 px-2 rounded border border-slate-300 bg-white hover:bg-slate-50 flex items-center gap-1 text-slate-600 cursor-pointer"
                  title="Ficha do Tutor"
                >
                  <User className="w-3.5 h-3.5" />
                  <ChevronDown className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Windowed Pagination */}
      <Pagination
        page={safePage}
        totalPages={totalPages}
        totalItems={filtered.length}
        pageSize={pageSize}
        onPageChange={setPage}
      />

      {/* Create Animal Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Incluir Novo Animal" size="md">
        <form onSubmit={handleCreate} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Nome do Animal *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Tutor(a) *</label>
              <input
                type="text"
                value={tutorSearch}
                onChange={(e) => setTutorSearch(e.target.value)}
                placeholder="Filtrar tutor por nome ou código..."
                className="w-full px-2.5 py-1 mb-1 border border-slate-200 rounded text-[12px]"
              />
              <select
                value={clientId}
                onChange={(e) => setClientId(Number(e.target.value))}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              >
                {tutorOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Cód: {c.id})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Espécie</label>
              <select
                value={species}
                onChange={(e) => setSpecies(e.target.value as Animal['species'])}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              >
                <option>Canino</option>
                <option>Felino</option>
                <option>Ave</option>
                <option>Roedor</option>
                <option>Exótico</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Raça</label>
              <input
                type="text"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Sexo</label>
              <select
                value={sex}
                onChange={(e) => setSex(e.target.value as Animal['sex'])}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              >
                <option>Fêmea</option>
                <option>Fêmea Esterilizada</option>
                <option>Macho</option>
                <option>Macho Castrado</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Idade</label>
              <input
                type="text"
                value={ageText}
                onChange={(e) => setAgeText(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Porte</label>
              <select
                value={size}
                onChange={(e) => setSize(e.target.value as Animal['size'])}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              >
                <option>Porte Pequeno</option>
                <option>Porte Médio</option>
                <option>Porte Grande</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Pelagem</label>
              <input
                type="text"
                value={coat}
                onChange={(e) => setCoat(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Peso (kg)</label>
              <input
                type="text"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="ex: 4,500"
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px] tabular-nums"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-[#5CB85C] text-white font-medium cursor-pointer"
            >
              Salvar Animal
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
