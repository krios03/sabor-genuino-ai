

import React, { useState } from 'react';
import { useConfig } from '../../context/ConfigContext';
import { EmployeeRole } from '../../types';

const EmployeeManagement: React.FC = () => {
  const { employees, addEmployee, updateEmployeePassword, deleteEmployee } = useConfig();
  const [name, setName] = useState('');
  const [role, setRole] = useState<EmployeeRole>('mesero');
  const [password, setPassword] = useState('');
  const [editingPasswordId, setEditingPasswordId] = useState<number | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && password.trim()) {
      addEmployee({ name: name.trim(), role, password });
      setName('');
      setRole('mesero');
      setPassword('');
    } else {
      alert("Por favor, complete todos los campos.");
    }
  };
  
  const roleLabels: Record<EmployeeRole, string> = {
      mesero: 'Mesero',
      cajero: 'Cajero',
      admin: 'Administrador'
  };

  return (
    <div>
      <h1 className="text-3xl font-bold font-display text-primary mb-6">Gestión de Empleados</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <form onSubmit={handleSubmit} className="bg-white p-4  shadow-md">
            <h2 className="text-xl font-bold mb-3">Añadir Empleado</h2>
            <div className="space-y-3">
              <div>
                <label htmlFor="employeeName" className="block text-sm font-bold text-text-main mb-1">Nombre</label>
                <input
                  id="employeeName"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nombre completo"
                  className="w-full p-2 border "
                  required
                />
              </div>
              <div>
                <label htmlFor="employeeRole" className="block text-sm font-bold text-text-main mb-1">Rol</label>
                <select 
                    id="employeeRole"
                    value={role}
                    onChange={(e) => setRole(e.target.value as EmployeeRole)}
                    className="w-full p-2 border  bg-white"
                >
                    <option value="mesero">Mesero</option>
                    <option value="cajero">Cajero</option>
                    <option value="admin">Administrador</option>
                </select>
              </div>
              <div>
                <label htmlFor="employeePassword" className="block text-sm font-bold text-text-main mb-1">Contraseña</label>
                <input
                  id="employeePassword"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Contraseña de acceso"
                  className="w-full p-2 border "
                  required
                />
                <p className="text-xs text-text-light mt-1">Nota: Las contraseñas se guardan localmente. Por seguridad, use contraseñas únicas y no las reutilice.</p>
              </div>
              <button type="submit" className="w-full bg-primary text-white font-bold py-2  hover:bg-slate-700">
                Añadir
              </button>
            </div>
          </form>
        </div>
        <div className="md:col-span-2">
          <div className="bg-white p-4  shadow-md">
             <h2 className="text-xl font-bold mb-3">Lista de Empleados</h2>
            <ul className="space-y-2">
              {employees.length > 0 ? employees.map(emp => (
                <li key={emp.id} className="flex justify-between items-center p-2 bg-gray-50 ">
                  <div>
                    <span className="font-semibold">{emp.name}</span>
                    <span className="text-xs bg-info text-white font-semibold ml-2 px-2 py-0.5 ">{roleLabels[emp.role]}</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditingPasswordId(emp.id); setNewPassword(''); }} className="text-primary hover:text-primary-hover font-semibold text-sm">
                      Cambiar Clave
                    </button>
                    <button onClick={() => deleteEmployee(emp.id)} className="text-danger hover:text-red-700 font-semibold">
                      Eliminar
                    </button>
                  </div>
                </li>
              )) : <p className="text-text-light">No hay empleados registrados.</p>}
            </ul>
          </div>
        </div>
      </div>

      {editingPasswordId !== null && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setEditingPasswordId(null)}>
          <div className="bg-white shadow-xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold font-display text-primary mb-4">Cambiar Contraseña</h3>
            <p className="text-sm text-text-light mb-4">
              {employees.find(e => e.id === editingPasswordId)?.name}
            </p>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (newPassword.trim()) {
                updateEmployeePassword(editingPasswordId, newPassword.trim());
                setEditingPasswordId(null);
                setNewPassword('');
              }
            }}>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Nueva contraseña"
                className="w-full p-2 border mb-4"
                required
                autoFocus
              />
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setEditingPasswordId(null)} className="bg-gray-200 text-text-main font-bold py-2 px-4 hover:bg-gray-300">
                  Cancelar
                </button>
                <button type="submit" className="bg-primary text-white font-bold py-2 px-4 hover:bg-primary-hover">
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeManagement;