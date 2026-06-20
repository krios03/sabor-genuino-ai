
import React from 'react';
import { useConfig } from '../../context/ConfigContext';
import type { EmployeeRole, ConfigTab } from '../../types';

const PERMISSIONABLE_TABS: { id: ConfigTab, label: string }[] = [
    { id: 'menu', label: 'Gestión de Menú' },
    { id: 'employees', label: 'Gestión de Empleados' },
    { id: 'discounts', label: 'Gestión de Descuentos' },
    { id: 'taxes', label: 'Gestión de Impuestos' },
    { id: 'delivery', label: 'Gestión de Envíos' },
    { id: 'assistant', label: 'Asistente IA' },
    { id: 'personalization', label: 'Personalización' },
];

const ROLES_TO_MANAGE: { role: EmployeeRole, label: string }[] = [
    { role: 'cajero', label: 'Cajeros' },
    { role: 'mesero', label: 'Meseros' },
];

const PermissionsManagement: React.FC = () => {
    const { tempPermissions, grantTempPermission, revokeTempPermission } = useConfig();

    const handlePermissionChange = (role: EmployeeRole, tab: ConfigTab, checked: boolean) => {
        if (checked) {
            grantTempPermission(role, tab);
        } else {
            revokeTempPermission(role, tab);
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold font-display text-primary mb-2">Gestión de Permisos Temporales</h1>
            <p className="text-text-light mb-6 max-w-2xl">
                Otorga acceso temporal a secciones de la configuración para otros roles. 
                Estos permisos se guardan en el navegador y pueden ser revocados en cualquier momento.
                Útil para permitir que un cajero actualice el menú durante su turno, por ejemplo.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {ROLES_TO_MANAGE.map(({ role, label }) => (
                    <div key={role} className="bg-white p-6  shadow-md">
                        <h2 className="text-xl font-bold mb-4">Permisos para {label}</h2>
                        <div className="space-y-3">
                            {PERMISSIONABLE_TABS.map(tab => (
                                <label key={tab.id} className="flex items-center justify-between p-3 bg-gray-50  hover:bg-gray-100">
                                    <span className="font-semibold text-text-main">{tab.label}</span>
                                    <input
                                        type="checkbox"
                                        className="h-5 w-5 rounded border-gray-300 text-primary focus:ring-secondary cursor-pointer"
                                        checked={tempPermissions[role]?.includes(tab.id) || false}
                                        onChange={(e) => handlePermissionChange(role, tab.id, e.target.checked)}
                                    />
                                </label>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PermissionsManagement;
