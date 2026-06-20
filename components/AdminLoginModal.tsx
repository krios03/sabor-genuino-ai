
import React, { useState } from 'react';

interface AdminLoginModalProps {
  onClose: () => void;
  navigate: (path: string) => void;
}

const ADMIN_PASSWORD = process.env.ADMIN_DEFAULT_PASSWORD || 'admin123';

const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ onClose, navigate }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      navigate('/pos');
    } else {
      setError('Clave de acceso incorrecta.');
      setPassword('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white  shadow-xl p-8 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-2xl font-bold font-display text-primary mb-4 text-center">Acceso Administrativo</h2>
        <p className="text-center text-text-light mb-6">Ingrese la clave para acceder al panel de Punto de Venta (POS).</p>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="admin-password" className="sr-only">Clave</label>
              <input
                id="admin-password"
                type="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Clave de Acceso"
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
            <button type="button" onClick={onClose} className="bg-gray-200 text-text-main font-bold py-2 px-4  hover:bg-gray-300 w-full">
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLoginModal;