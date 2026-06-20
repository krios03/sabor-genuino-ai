

import React, { useState } from 'react';
import { useConfig } from '../../context/ConfigContext';
import { Tax } from '../../types';

const TaxManagement: React.FC = () => {
  const { taxes, addTax, deleteTax } = useConfig();
  const [newTax, setNewTax] = useState<{ name: string; rate: number }>({ name: '', rate: 0 });
  const [isEditing, setIsEditing] = useState<Tax | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (isEditing) {
        // This example does not include editing, but this is where you'd handle it
    } else {
        setNewTax(prev => ({
            ...prev,
            [name]: name === 'rate' ? parseFloat(value) : value,
        }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTax.name.trim() && newTax.rate >= 0) {
      addTax({ name: newTax.name.trim(), rate: newTax.rate / 100 }); // Store as decimal
      setNewTax({ name: '', rate: 0 });
    } else {
        alert("Por favor, ingrese un nombre y un porcentaje válido (0 o mayor).")
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold font-display text-primary mb-6">Gestión de Impuestos</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <form onSubmit={handleSubmit} className="bg-white p-4  shadow-md">
            <h2 className="text-xl font-bold mb-3">Añadir Nuevo Impuesto</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-bold text-text-main mb-1">Nombre del Impuesto</label>
                <input
                  type="text"
                  name="name"
                  value={newTax.name}
                  onChange={handleChange}
                  placeholder="Ej: ISV, Impuesto Turístico"
                  className="w-full p-2 border "
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-text-main mb-1">Tasa (%)</label>
                <input
                  type="number"
                  name="rate"
                  value={newTax.rate}
                  onChange={handleChange}
                  placeholder="Ej: 15"
                  className="w-full p-2 border "
                  required
                  step="0.01"
                />
              </div>
              <button type="submit" className="w-full bg-primary text-white font-bold py-2  hover:bg-slate-700">
                Añadir Impuesto
              </button>
            </div>
          </form>
        </div>
        <div className="md:col-span-2">
          <div className="bg-white p-4  shadow-md">
            <h2 className="text-xl font-bold mb-3">Impuestos Configurados</h2>
            <ul className="space-y-2">
              {taxes.length > 0 ? taxes.map(tax => (
                <li key={tax.id} className="flex justify-between items-center p-2 bg-gray-50 ">
                  <div>
                    <span className="font-semibold">{tax.name}</span>
                    <span className="text-sm text-text-light ml-2">({(tax.rate * 100).toFixed(2)}%)</span>
                  </div>
                  <button onClick={() => deleteTax(tax.id)} className="text-danger hover:text-red-700 font-semibold">
                    Eliminar
                  </button>
                </li>
              )) : <p className="text-text-light">No hay impuestos configurados.</p>}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaxManagement;