import React, { useMemo, useState } from 'react';
import {
  User,
  GraduationCap,
  Search,
  Filter,
  PlusCircle,
  RefreshCw,
  ExternalLink,
  Clock,
  PawPrint,
  ChevronDown,
  MessageCircle,
  Pencil,
  MoreVertical,
  X,
  Upload,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { Animal, Client } from '../types/clinic';
import { formatBRL } from '../utils/formatters';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';

export function ClientsModule() {
  const {
    clients,
    animals,
    addClient,
    updateClient,
    setSelectedClientIdForModal,
    setSelectedAnimalIdForModal,
    openWhatsAppModal,
    importCsvFile,
    addToast,
  } = useClinic();

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const [onlyActive, setOnlyActive] = useState(true);
  const [page, setPage] = useState(1);
  const [openPetDropdownId, setOpenPetDropdownId] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [howFound, setHowFound] = useState('Instagram');

  const pageSize = 20;

  // Build O(1) lookup map from clientId -> animals so filtering 3,683 clients x 8,744 animals stays instant
  const animalsByClientId = useMemo(() => {
    const map = new Map<number, Animal[]>();
    for (let i = 0; i < animals.length; i++) {
      const a = animals[i];
      if (!a.clientId) continue;
      const list = map.get(a.clientId);
      if (list) list.push(a);
      else map.set(a.clientId, [a]);
    }
    return map;
  }, [animals]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (onlyActive && c.status !== 'ATIVO') return false;
      if (q) {
        const clientPets = animalsByClientId.get(c.id) ?? [];
        return (
          c.name.toLowerCase().includes(q) ||
          c.cpfCnpj.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          String(c.id).includes(q) ||
          clientPets.some((a) => a.name.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [clients, animalsByClientId, onlyActive, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const openCreateModal = () => {
    setEditingClient(null);
    setName('');
    setCpfCnpj('');
    setPhone('');
    setEmail('');
    setAddress('');
    setHowFound('Instagram');
    setFormOpen(true);
  };

  const openEditModal = (c: Client) => {
    setEditingClient(c);
    setName(c.name);
    setCpfCnpj(c.cpfCnpj);
    setPhone(c.phone);
    setEmail(c.email);
    setAddress(c.address ?? '');
    setHowFound(c.howFound ?? 'Instagram');
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingClient) {
      updateClient(editingClient.id, {
        name: name.trim(),
        cpfCnpj: cpfCnpj.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        howFound,
      });
    } else {
      addClient({
        name: name.trim(),
        cpfCnpj: cpfCnpj.trim() || '000.000.000-00',
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        howFound,
        balance: 0,
        status: 'ATIVO',
      });
    }
    setFormOpen(false);
  };

  const totalDisplay = filtered.length;

  return (
    <div className="p-3.5 md:p-4 space-y-3">
      {/* Page Title */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
          <User className="w-4 h-4" />
        </div>
        <h1 className="text-[17px] font-medium text-[#333] flex items-center gap-2">
          Lista de Clientes
          <GraduationCap className="w-4 h-4 text-[#A94442]" />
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
            placeholder="Cliente, Animal, Telefone, Documento"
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
            onClick={() => setOnlyActive((v) => !v)}
            className="px-2.5 py-1.5 bg-white border border-l-0 border-slate-300 rounded-r text-slate-600 hover:bg-slate-50 cursor-pointer"
            title="Alternar ativos/todos"
          >
            <Filter className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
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
              void importCsvFile('clients', file);
              setPage(1);
            }
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="px-3 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
          title="Importar Lista de Clientes (.csv)"
        >
          <Upload className="w-3.5 h-3.5 text-[#337AB7]" /> Importar CSV
        </button>

        <button
          type="button"
          onClick={() => addToast(`${clients.length.toLocaleString('pt-BR')} clientes carregados.`, 'info')}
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
            Situação: Ativo <X className="w-3 h-3 text-[#337AB7]" />
          </button>
        )}
        <span className="px-2 py-0.5 rounded bg-[#F1F5F9] border border-slate-200 text-slate-700 inline-flex items-center gap-1">
          Data Cadastro: Qualquer <X className="w-3 h-3 text-[#337AB7]" />
        </span>
      </div>

      {/* Table matching screenshot 5 */}
      <div className="bg-white border border-slate-200 rounded overflow-visible">
        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px] text-left">
            <thead className="bg-white border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-3 font-medium">Nome</th>
                <th className="py-2.5 px-3 font-medium">CPF/CNPJ</th>
                <th className="py-2.5 px-3 font-medium">Contatos</th>
                <th className="py-2.5 px-3 font-medium">Cadastro</th>
                <th className="py-2.5 px-3 font-medium text-center">Animais</th>
                <th className="py-2.5 px-3 font-medium text-right">Conta</th>
                <th className="py-2.5 px-3 font-medium text-center">Situação</th>
                <th className="py-2.5 px-3 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.map((c, idx) => {
                const clientPets = animalsByClientId.get(c.id) ?? [];
                const petCount = clientPets.length > 0 ? clientPets.length : (c.animalCount ?? 0);
                return (
                  <tr key={c.id} className={idx % 2 === 0 ? 'bg-[#F8F9FA]' : 'bg-white'}>
                    <td className="py-2.5 px-3">
                      <div className="text-[10.5px] text-slate-500 tabular-nums">Cód: {c.id}</div>
                      <button
                        type="button"
                        onClick={() => setSelectedClientIdForModal(c.id)}
                        className="text-[#337AB7] hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <span>{c.name}</span>
                      </button>
                    </td>

                    <td className="py-2.5 px-3 tabular-nums text-slate-700 whitespace-nowrap">
                      {c.cpfCnpj}
                    </td>

                    <td className="py-2.5 px-3 text-[12px] text-slate-600 leading-snug">
                      <div>{c.phone}</div>
                      <div className="text-slate-500">{c.email}</div>
                      {c.secondaryPhone && <div className="text-slate-500">{c.secondaryPhone}</div>}
                    </td>

                    <td className="py-2.5 px-3 text-[11.5px] text-slate-500 leading-snug whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3" /> {c.createdBy}
                      </div>
                      <div className="flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" /> {c.createdAt}
                      </div>
                    </td>

                    <td className="py-2.5 px-3 text-center relative">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenPetDropdownId((prev) => (prev === c.id ? null : c.id))
                        }
                        className="px-2.5 py-1 rounded bg-[#5BC0DE] hover:bg-[#31B0D5] text-white text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer tabular-nums"
                      >
                        <PawPrint className="w-3.5 h-3.5 fill-white" />
                        {petCount}
                        <ChevronDown className="w-3 h-3" />
                      </button>

                      {openPetDropdownId === c.id && (
                        <div className="absolute right-4 top-10 w-52 bg-white border border-slate-200 rounded shadow-xl z-30 text-left py-1">
                          {clientPets.length === 0 ? (
                            <div className="px-3 py-2 text-[12px] text-slate-400">
                              Clique na ficha para vincular animais
                            </div>
                          ) : (
                            clientPets.map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => {
                                  setOpenPetDropdownId(null);
                                  setSelectedAnimalIdForModal(p.id);
                                }}
                                className="w-full px-3 py-1.5 text-left text-[12px] hover:bg-blue-50 text-[#337AB7] cursor-pointer"
                              >
                                {p.name} ({p.species})
                              </button>
                            ))
                          )}
                        </div>
                      )}
                    </td>

                    <td
                      className={`py-2.5 px-3 text-right font-medium tabular-nums whitespace-nowrap ${
                        c.balance > 0 ? 'text-[#C9302C]' : 'text-slate-600'
                      }`}
                    >
                      {formatBRL(c.balance)}
                    </td>

                    <td className="py-2.5 px-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold text-white ${
                          c.status === 'ATIVO' ? 'bg-[#5CB85C]' : 'bg-slate-400'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>

                    <td className="py-2.5 px-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            openWhatsAppModal({
                              recipientName: c.name,
                              phone: c.phone,
                              value: c.balance,
                              whereUsed: 'clientes',
                            })
                          }
                          className="w-7 h-7 rounded bg-[#4CAF50] hover:bg-[#43A047] text-white flex items-center justify-center cursor-pointer"
                          title="Enviar WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(c)}
                          className="w-7 h-7 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white flex items-center justify-center cursor-pointer"
                          title="Editar cliente"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedClientIdForModal(c.id)}
                          className="w-7 h-7 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center cursor-pointer"
                          title="Abrir ficha completa"
                        >
                          <MoreVertical className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Windowed Pagination */}
      <Pagination
        page={safePage}
        totalPages={totalPages}
        totalItems={filtered.length}
        pageSize={pageSize}
        onPageChange={setPage}
      />

      {/* Create / Edit Client Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingClient ? `Editar Cliente — ${editingClient.name}` : 'Incluir Novo Cliente'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Nome Completo *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">CPF / CNPJ</label>
              <input
                type="text"
                value={cpfCnpj}
                onChange={(e) => setCpfCnpj(e.target.value)}
                placeholder="000.000.000-00"
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Telefone / WhatsApp *</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(65) 99999-0000"
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">E-mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">Onde Conheceu</label>
              <select
                value={howFound}
                onChange={(e) => setHowFound(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
              >
                <option>Instagram</option>
                <option>Google</option>
                <option>Indicação</option>
                <option>Fachada</option>
                <option>WhatsApp</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Endereço</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-[#5CB85C] text-white font-medium cursor-pointer"
            >
              Salvar Cliente
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
