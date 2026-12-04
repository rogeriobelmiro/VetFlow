import React, { useEffect } from 'react';
import { ClinicProvider, useClinic } from './context/ClinicContext';
import { TopBar } from './components/layout/TopBar';
import { Sidebar } from './components/layout/Sidebar';
import { ToastContainer } from './components/common/Modal';
import { GlobalModals } from './components/common/GlobalModals';
import { DashboardModule } from './modules/DashboardModule';
import { PosModule } from './modules/PosModule';
import { AgendaModule } from './modules/AgendaModule';
import { AnimalsModule } from './modules/AnimalsModule';
import { ClientsModule } from './modules/ClientsModule';
import { HospitalizationModule } from './modules/HospitalizationModule';
import { GroomingModule } from './modules/GroomingModule';
import { CashRegistersModule } from './modules/CashRegistersModule';
import { CashFlowModule } from './modules/CashFlowModule';
import { CommissionsModule } from './modules/CommissionsModule';
import { FiscalModule } from './modules/FiscalModule';
import { PurchasesModule } from './modules/PurchasesModule';
import { ProductsModule } from './modules/ProductsModule';
import { QuotesModule } from './modules/QuotesModule';
import { ComplementsModule } from './modules/ComplementsModule';
import { SettingsModule } from './modules/SettingsModule';
import { MessagesModule } from './modules/MessagesModule';
import { ReportsModule } from './modules/ReportsModule';

function ClinicShell() {
  const { activeModule, setActiveModule } = useClinic();

  // Global Alt+V shortcut to open Frente de Caixa (PDV) as described in Complementos!
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        setActiveModule('frente-caixa');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setActiveModule]);

  const renderModule = () => {
    switch (activeModule) {
      case 'painel':
        return <DashboardModule />;
      case 'frente-caixa':
        return <PosModule />;
      case 'agenda':
        return <AgendaModule />;
      case 'animais':
        return <AnimalsModule />;
      case 'clientes':
        return <ClientsModule />;
      case 'internacao':
        return <HospitalizationModule />;
      case 'estetica':
        return <GroomingModule />;
      case 'financeiro-caixas':
        return <CashRegistersModule />;
      case 'financeiro-lancamentos':
        return <CashFlowModule />;
      case 'financeiro-comissoes':
        return <CommissionsModule />;
      case 'financeiro-fiscal':
        return <FiscalModule />;
      case 'estoque-compras':
        return <PurchasesModule />;
      case 'estoque-produtos':
        return <ProductsModule />;
      case 'orcamentos':
        return <QuotesModule />;
      case 'complementos':
        return <ComplementsModule />;
      case 'configuracoes':
        return <SettingsModule />;
      case 'mensagens-configurar':
        return <MessagesModule subView="configurar" />;
      case 'mensagens-enviadas':
        return <MessagesModule subView="enviadas" />;
      case 'mensagens-recargas':
        return <MessagesModule subView="recargas" />;
      case 'relatorios':
        return <ReportsModule />;
      default:
        return <DashboardModule />;
    }
  };

  return (
    <div className="min-h-screen h-screen flex flex-col bg-[#F4F6F9] overflow-hidden">
      <TopBar />
      <div className="flex-1 flex min-h-0 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto min-w-0 bg-[#F4F6F9]">{renderModule()}</main>
      </div>
      <GlobalModals />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ClinicProvider>
      <ClinicShell />
    </ClinicProvider>
  );
}
