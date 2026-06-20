

import React, { useState } from 'react';
import WaiterMode from './WaiterMode';
import CashierMode from './CashierMode';
import KitchenView from './KitchenView';
import ConfigurationMode from './ConfigurationMode';
import OnlineOrderTracking from './OnlineOrderTracking';
import POSLogin from './POSLogin';
import FinanceView from './FinanceView'; // NEW
import ShiftClosingView from './ShiftClosingView'; // NEW
import OrderHistoryView from './OrderHistoryView'; // NEW
import { useAuth } from '../../context/AuthContext';
import { LogoIcon } from '../icons/LogoIcon';

type View = 'waiter' | 'cashier' | 'kitchen' | 'online' | 'config' | 'finance' | 'shift' | 'history';

// --- ICONS for new views ---
const FinanceIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
  </svg>
);
const ShiftIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 11.667 0l3.181-3.183m-4.991-2.691v4.992" />
  </svg>
);
const HistoryIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
  </svg>
);


const POSInterface: React.FC = () => {
  const { currentUser, logout, checkPermission } = useAuth();
  const [currentView, setCurrentView] = useState<View>('waiter');

  if (!currentUser) {
    return <POSLogin />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'waiter':
        return <WaiterMode />;
      case 'cashier':
        return <CashierMode />;
      case 'kitchen':
        return <KitchenView />;
      case 'online':
        return <OnlineOrderTracking />;
      case 'config':
        return <ConfigurationMode />;
      case 'finance':
        return <FinanceView />;
      case 'shift':
        return <ShiftClosingView />;
      case 'history':
        return <OrderHistoryView />;
      default:
        return <WaiterMode />;
    }
  };
  
  const NavButton: React.FC<{ view: View; label: string }> = ({ view, label }) => (
    <button
      onClick={() => setCurrentView(view)}
      className={`px-3 py-2  text-sm font-bold transition-colors whitespace-nowrap ${
        currentView === view
          ? 'bg-secondary text-primary shadow-md'
          : 'text-white hover:bg-primary/50'
      }`}
    >
      {label}
    </button>
  );

  return (
      <div className="flex flex-col h-screen bg-background">
        <header className="bg-primary text-white p-3 shadow-lg z-30">
          <div className="container mx-auto flex justify-between items-center flex-wrap gap-y-2">
             <a href="/#/" className="flex items-center gap-2 hover:opacity-80 transition-opacity" title="Volver a la vista del cliente">
                <LogoIcon className="h-7 w-7 text-secondary"/>
                <img src="/logo-siguapollos.png" alt="SiguaPollos" className="h-10 w-10  object-cover inline mr-2" /><span className="text-white text-lg font-display font-bold">SiguaPollos POS</span>
            </a>
            <nav className="flex items-center justify-center flex-grow flex-wrap gap-2">
              {checkPermission('waiter') && <NavButton view="waiter" label="Tomar Orden" />}
              {checkPermission('online') && <NavButton view="online" label="Pedidos Online" />}
              {checkPermission('cashier') && <NavButton view="cashier" label="Caja" />}
              {checkPermission('kitchen') && <NavButton view="kitchen" label="Cocina" />}
              {checkPermission('history') && <NavButton view="history" label="Historial" />}
              {checkPermission('shift') && <NavButton view="shift" label="Cierre Turno" />}
              {checkPermission('finance') && <NavButton view="finance" label="Finanzas" />}
              {checkPermission('config') && <NavButton view="config" label="Configuración" />}
            </nav>
            <div className="flex items-center gap-2">
                <span className="text-sm text-gray-300 hidden sm:block">
                    Bienvenido, <span className="font-bold">{currentUser.name}</span>
                </span>
                <button
                    onClick={logout}
                    className="bg-danger/80 text-white font-bold py-1 px-3  text-sm hover:bg-danger"
                    title="Cerrar Sesión"
                >
                    Salir
                </button>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          {renderView()}
        </main>
      </div>
  );
};

export default POSInterface;