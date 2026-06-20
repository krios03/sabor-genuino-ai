
import React, { useState } from 'react';
import { useConfig } from '../../context/ConfigContext';
import { useAuth } from '../../context/AuthContext';
import type { Employee } from '../../types';
import { LogoIcon } from '../icons/LogoIcon';

const UserIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
  </svg>
);

const POSLogin: React.FC = () => {
  const { employees } = useConfig();
  const { login } = useAuth();
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedEmployee) {
      const success = login(selectedEmployee.id, password);
      if (!success) {
        setError('Contraseña incorrecta. Inténtelo de nuevo.');
        setPassword('');
      }
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col items-center justify-center p-4">
      <div className="text-center mb-8">
        <LogoIcon className="h-16 w-16 text-primary mx-auto" />
        <h1 className="text-4xl font-bold font-display text-primary mt-2">SiguaPollos POS</h1>
        <p className="text-text-light">Seleccione su perfil para iniciar sesión</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
        {employees.map((employee) => (
          <button
            key={employee.id}
            onClick={() => { setSelectedEmployee(employee); setError(''); setPassword(''); }}
            className="flex flex-col items-center p-6 bg-white  shadow-md hover:shadow-xl hover:ring-2 hover:ring-secondary transition-all"
          >
            <div className="w-20 h-20 bg-gray-200  flex items-center justify-center mb-3">
              <UserIcon className="w-12 h-12 text-gray-500" />
            </div>
            <span className="font-bold text-text-main">{employee.name}</span>
            <span className="text-xs text-text-light capitalize">{employee.role}</span>
          </button>
        ))}
      </div>

      {selectedEmployee && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setSelectedEmployee(null)}>
          <div className="bg-white  shadow-xl p-8 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold font-display text-primary mb-2 text-center">Hola, {selectedEmployee.name}</h2>
            <p className="text-center text-text-light mb-6">Ingrese su contraseña para continuar</p>
            <form onSubmit={handleLogin}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="password-input" className="sr-only">Contraseña</label>
                  <input
                    id="password-input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Contraseña"
                    className="w-full p-3 border-2 border-gray-300  shadow-sm focus:ring-secondary focus:border-secondary text-center"
                    required
                    autoFocus
                  />
                </div>
                {error && <p className="text-danger text-sm text-center">{error}</p>}
              </div>
              <div className="mt-6 flex flex-col gap-3">
                <button type="submit" className="bg-primary text-white font-bold py-3 px-4  hover:bg-slate-700 transition-colors w-full">
                  Ingresar
                </button>
                <button type="button" onClick={() => setSelectedEmployee(null)} className="bg-gray-200 text-text-main font-bold py-2 px-4  hover:bg-gray-300 w-full">
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default POSLogin;