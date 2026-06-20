

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ConfigTab } from '../../types';
import MenuManagement from './MenuManagement';
import EmployeeManagement from './EmployeeManagement';
import DiscountManagement from './DiscountManagement';
import TaxManagement from './TaxManagement';
import KnowledgeBaseManagement from './KnowledgeBaseManagement';
import DeliveryManagement from './DeliveryManagement';
import PersonalizationManagement from './PersonalizationManagement';
import PermissionsManagement from './PermissionsManagement'; // NEW

const TABS: { id: ConfigTab; label: string; component: React.ComponentType; adminOnly?: boolean }[] = [
    { id: 'menu', label: 'Menú', component: MenuManagement },
    { id: 'employees', label: 'Empleados', component: EmployeeManagement },
    { id: 'discounts', label: 'Descuentos', component: DiscountManagement },
    { id: 'taxes', label: 'Impuestos', component: TaxManagement },
    { id: 'delivery', label: 'Envíos', component: DeliveryManagement },
    { id: 'assistant', label: 'Asistente IA', component: KnowledgeBaseManagement },
    { id: 'personalization', label: 'Personalización', component: PersonalizationManagement },
    { id: 'permissions', label: 'Permisos', component: PermissionsManagement, adminOnly: true },
];

const ConfigurationMode: React.FC = () => {
  const { currentUser, checkConfigPermission } = useAuth();
  
  const availableTabs = TABS.filter(tab => {
    if (!currentUser) return false;
    if (currentUser.role === 'admin') return true;
    if (tab.adminOnly) return false;
    return checkConfigPermission(tab.id);
  });
  
  const [activeTab, setActiveTab] = useState<ConfigTab>(availableTabs.length > 0 ? availableTabs[0].id : 'menu');

  const ActiveComponent = TABS.find(tab => tab.id === activeTab)?.component || null;

  const TabButton: React.FC<{ tab: ConfigTab; label: string }> = ({ tab, label }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`px-4 py-2 text-lg font-bold -lg transition-colors whitespace-nowrap ${
        activeTab === tab
          ? 'bg-white text-primary border-b-2 border-primary'
          : 'bg-transparent text-text-light hover:text-primary'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="p-6 bg-gray-100 min-h-full">
      <div className="flex border-b border-gray-300 mb-6 overflow-x-auto whitespace-nowrap">
        {availableTabs.map(tab => (
            <TabButton key={tab.id} tab={tab.id} label={tab.label} />
        ))}
      </div>
      <div>
        {ActiveComponent ? <ActiveComponent /> : <p>No tienes permiso para ver esta sección.</p>}
      </div>
    </div>
  );
};

export default ConfigurationMode;