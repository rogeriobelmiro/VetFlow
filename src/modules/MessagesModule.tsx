import React, { useMemo, useState } from 'react';
import {
  Send,
  GraduationCap,
  Smartphone,
  Mail,
  MessageCircle,
  Search,
  PlusCircle,
  RefreshCw,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { MessageTemplate } from '../types/clinic';
import { Modal } from '../components/common/Modal';

interface MessagesModuleProps {
  subView: 'configurar' | 'enviadas' | 'recargas';
}

export function MessagesModule({ subView }: MessagesModuleProps) {
  const {
    settings,
    messageTemplates,
    sentMessages,
    addMessageTemplate,
    updateMessageTemplate,
    deleteMessageTemplate,
    addCredits,
    addToast,
  } = useClinic();

  const [channel, setChannel] = useState<'WhatsApp' | 'SMS' | 'E-mail'>('WhatsApp');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<MessageTemplate | null>(null);

  const [tplName, setTplName] = useState('');
  const [tplWhere, setTplWhere] = useState('agenda');
  const [tplContent, setTplContent] = useState('');

  const filteredTemplates = useMemo(() => {
    return messageTemplates.filter((m) => {
      if (m.channel !== channel) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          m.name.toLowerCase().includes(q) ||
          m.whereUsed.toLowerCase().includes(q) ||
          m.content.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [messageTemplates, channel, search]);

  const openCreate = () => {
    setEditing(null);
    setTplName('');
    setTplWhere('agenda');
    setTplContent('Olá {tutor}, ');
    setFormOpen(true);
  };

  const openEdit = (tpl: MessageTemplate) => {
    setEditing(tpl);
    setTplName(tpl.name);
    setTplWhere(tpl.whereUsed);
    setTplContent(tpl.content);
    setFormOpen(true);
  };

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplName.trim()) return;
    if (editing) {
      updateMessageTemplate(editing.id, {
        name: tplName.trim(),
        whereUsed: tplWhere,
        content: tplContent.trim(),
      });
    } else {
      addMessageTemplate({
        channel,
        name: tplName.trim(),
        whereUsed: tplWhere,
        content: tplContent.trim(),
        status: 'ATIVO',
      });
    }
    setFormOpen(false);
  };

  if (subView === 'enviadas') {
    return (
      <div className="p-3.5 md:p-4 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
            <Send className="w-4 h-4" />
          </div>
          <h1 className="text-[17px] font-medium text-[#333]">Mensagens Enviadas</h1>
        </div>

        <div className="bg-white border border-slate-200 rounded overflow-x-auto">
          <table className="w-full text-[12.5px] text-left">
            <thead className="bg-white border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-3 font-medium">Data / Hora</th>
                <th className="py-2.5 px-3 font-medium">Canal</th>
                <th className="py-2.5 px-3 font-medium">Destinatário</th>
                <th className="py-2.5 px-3 font-medium">Modelo</th>
                <th className="py-2.5 px-3 font-medium">Conteúdo</th>
                <th className="py-2.5 px-3 font-medium">Usuário</th>
                <th className="py-2.5 px-3 font-medium text-center">Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sentMessages.map((m, idx) => (
                <tr key={m.id} className={idx % 2 === 0 ? 'bg-[#F8F9FA]' : 'bg-white'}>
                  <td className="py-2 px-3 tabular-nums whitespace-nowrap">{m.dateTime}</td>
                  <td className="py-2 px-3 font-medium text-[#2E7D32]">{m.channel}</td>
                  <td className="py-2 px-3">
                    <div className="font-medium text-slate-800">{m.recipient}</div>
                    <div className="text-[11px] text-slate-500">{m.contact}</div>
                  </td>
                  <td className="py-2 px-3">{m.templateName}</td>
                  <td className="py-2 px-3 max-w-md text-slate-600">{m.content}</td>
                  <td className="py-2 px-3">{m.user}</td>
                  <td className="py-2 px-3 text-center">
                    <span className="px-2 py-0.5 rounded bg-[#5CB85C] text-white text-[10px] font-bold">
                      {m.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (subView === 'recargas') {
    return (
      <div className="p-3.5 md:p-4 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
            <CreditCard className="w-4 h-4" />
          </div>
          <h1 className="text-[17px] font-medium text-[#333]">Recargas de SMS e E-mail</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
          <div className="bg-white border border-slate-200 rounded p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[14px] text-slate-800 flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#D9534F]" /> Créditos SMS
              </span>
              <span className="px-2.5 py-0.5 rounded bg-[#D9534F] text-white font-bold tabular-nums">
                Saldo: {settings.smsCredits}
              </span>
            </div>
            <p className="text-[12.5px] text-slate-600">
              Utilize créditos de SMS para lembretes automáticos de consultas, retornos e vacinas vencidas.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => addCredits('SMS', 100)}
                className="px-3 py-1.5 rounded bg-[#337AB7] text-white text-[12.5px] font-medium cursor-pointer"
              >
                + 100 SMS
              </button>
              <button
                type="button"
                onClick={() => addCredits('SMS', 500)}
                className="px-3 py-1.5 rounded bg-[#5CB85C] text-white text-[12.5px] font-medium cursor-pointer"
              >
                + 500 SMS
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[14px] text-slate-800 flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#D9534F]" /> Créditos E-mail
              </span>
              <span className="px-2.5 py-0.5 rounded bg-[#D9534F] text-white font-bold tabular-nums">
                Saldo: {settings.emailCredits}
              </span>
            </div>
            <p className="text-[12.5px] text-slate-600">
              Envie receitas, orçamentos, exames e parabenizações automáticas por e-mail para seus tutores.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => addCredits('E-mail', 500)}
                className="px-3 py-1.5 rounded bg-[#337AB7] text-white text-[12.5px] font-medium cursor-pointer"
              >
                + 500 E-mails
              </button>
              <button
                type="button"
                onClick={() => addCredits('E-mail', 2000)}
                className="px-3 py-1.5 rounded bg-[#5CB85C] text-white text-[12.5px] font-medium cursor-pointer"
              >
                + 2.000 E-mails
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default: Mensagens -> Configurar matching screenshot 16
  return (
    <div className="p-3.5 md:p-4 space-y-3">
      {/* Header with red credit counters */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-[#4A4F55] text-white flex items-center justify-center">
            <Send className="w-4 h-4" />
          </div>
          <h1 className="text-[17px] font-medium text-[#333] flex items-center gap-2">
            Configurar
            <GraduationCap className="w-4 h-4 text-[#A94442]" />
          </h1>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded bg-[#D9534F] text-white text-[11.5px] font-bold inline-flex items-center gap-1.5 tabular-nums">
            <Smartphone className="w-3.5 h-3.5" />
            <span className="px-1.5 rounded-full bg-white text-[#D9534F]">{settings.smsCredits}</span>
          </span>
          <span className="px-2.5 py-1 rounded bg-[#D9534F] text-white text-[11.5px] font-bold inline-flex items-center gap-1.5 tabular-nums">
            <Mail className="w-3.5 h-3.5" />
            <span className="px-1.5 rounded-full bg-white text-[#D9534F]">{settings.emailCredits}</span>
          </span>
        </div>
      </div>

      {/* Tabs: WhatsApp, SMS, E-mail */}
      <div className="flex border-b border-slate-200 text-[13px]">
        {(['WhatsApp', 'SMS', 'E-mail'] as const).map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => setChannel(ch)}
            className={`px-4 py-2 -mb-[1px] border rounded-t flex items-center gap-1.5 cursor-pointer ${
              channel === ch
                ? 'bg-white border-slate-200 border-b-white border-t-2 border-t-[#337AB7] font-semibold text-slate-800'
                : 'border-transparent text-slate-600 hover:text-slate-800'
            }`}
          >
            {ch === 'WhatsApp' && <MessageCircle className="w-3.5 h-3.5" />}
            {ch === 'SMS' && <Smartphone className="w-3.5 h-3.5" />}
            {ch === 'E-mail' && <Mail className="w-3.5 h-3.5" />}
            {ch}
          </button>
        ))}
      </div>

      {/* Warning Notice matching screenshot 16 */}
      {channel === 'WhatsApp' && (
        <div className="bg-[#F2DEDE] border border-[#EBCCD1] rounded px-4 py-3 text-[#A94442] text-[12.5px] leading-relaxed">
          Atenção! O envio de mensagens via WhatsApp <span className="underline">não é automático</span>. Nesta tela você
          pode cadastrar mensagens que serão usadas em atalhos no sistema para envio de mensagem via WhatsApp. Basta
          clicar no ícone do WhatsApp e clicar na mensagem que deseja enviar. O aplicativo WhatsApp Web será chamado e
          você enviará a mensagem ao destinatário.
        </div>
      )}

      {/* Search & Action Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center flex-1 min-w-[240px] max-w-[380px]">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Digite qualquer palavra para pesquisar"
            className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-l text-[12.5px] focus:outline-none focus:border-[#3B82C4]"
          />
          <button
            type="button"
            className="px-2.5 py-1.5 bg-white border border-l-0 border-slate-300 rounded-r text-slate-600"
          >
            <Search className="w-4 h-4" />
          </button>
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
          onClick={() => addToast('Modelos atualizados.', 'info')}
          className="p-2 rounded bg-[#337AB7] hover:bg-[#286090] text-white cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        <span className="px-2.5 py-1.5 rounded bg-[#EEEEEE] border border-slate-200 text-[12px] text-slate-600 tabular-nums">
          {filteredTemplates.length} registros
        </span>
      </div>

      {/* Templates Table matching screenshot 16 */}
      <div className="bg-white border border-slate-200 rounded overflow-x-auto">
        <table className="w-full text-[12.5px] text-left">
          <thead className="bg-white border-b border-slate-200 text-slate-600">
            <tr>
              <th className="py-2.5 px-3 font-medium">Identificação</th>
              <th className="py-2.5 px-3 font-medium">Onde usar</th>
              <th className="py-2.5 px-3 font-medium text-center">Situação</th>
              <th className="py-2.5 px-3 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredTemplates.map((tpl, idx) => (
              <tr key={tpl.id} className={idx % 2 === 0 ? 'bg-[#F8F9FA]' : 'bg-white'}>
                <td className="py-2.5 px-3">
                  <button
                    type="button"
                    onClick={() => openEdit(tpl)}
                    className="text-[#337AB7] hover:underline font-medium cursor-pointer text-left"
                  >
                    {tpl.name}
                  </button>
                </td>
                <td className="py-2.5 px-3 text-slate-600 font-mono text-[12px]">{tpl.whereUsed}</td>
                <td className="py-2.5 px-3 text-center">
                  <span className="px-2 py-0.5 rounded bg-[#5CB85C] text-white text-[10px] font-bold">
                    {tpl.status}
                  </span>
                </td>
                <td className="py-2.5 px-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(tpl)}
                      className="w-7 h-7 rounded bg-[#5CB85C] hover:bg-[#449D44] text-white flex items-center justify-center cursor-pointer"
                      title="Editar modelo"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMessageTemplate(tpl.id)}
                      className="w-7 h-7 rounded bg-[#D9534F] hover:bg-[#C9302C] text-white flex items-center justify-center cursor-pointer"
                      title="Excluir modelo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center gap-1 pt-1">
        <button type="button" className="w-8 h-8 rounded border border-slate-300 bg-white flex items-center justify-center text-slate-500">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button type="button" className="w-8 h-8 rounded bg-[#337AB7] text-white text-[12.5px] font-medium">
          1
        </button>
        <button type="button" className="w-8 h-8 rounded border border-slate-300 bg-white text-slate-600 text-[12.5px]">
          2
        </button>
        <button type="button" className="w-8 h-8 rounded border border-slate-300 bg-white flex items-center justify-center text-slate-500">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Create / Edit Template Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Editar Modelo — ${editing.name}` : `Novo Modelo (${channel})`}
        size="md"
      >
        <form onSubmit={handleSaveTemplate} className="space-y-3">
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Identificação *</label>
            <input
              type="text"
              required
              value={tplName}
              onChange={(e) => setTplName(e.target.value)}
              placeholder="Ex: Lembrete de retorno pós-operatório"
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">Onde usar</label>
            <select
              value={tplWhere}
              onChange={(e) => setTplWhere(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
            >
              <option value="agenda">agenda</option>
              <option value="animais">animais</option>
              <option value="animais_imunizacoes">animais_imunizacoes</option>
              <option value="clientes">clientes</option>
              <option value="estetica">estetica</option>
              <option value="orcamentos">orcamentos</option>
              <option value="cad_planos">cad_planos</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Texto da Mensagem (variáveis: {'{tutor}'}, {'{animal}'}, {'{data}'}, {'{hora}'}, {'{valor}'})
            </label>
            <textarea
              rows={4}
              required
              value={tplContent}
              onChange={(e) => setTplContent(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded text-[13px]"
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
            <button type="submit" className="px-4 py-1.5 rounded bg-[#5CB85C] text-white font-medium cursor-pointer">
              Salvar Modelo
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
