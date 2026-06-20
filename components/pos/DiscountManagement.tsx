
import React, { useState } from 'react';
import { useConfig } from '../../context/ConfigContext';
import { DiscountPreset } from '../../types';

const DiscountManagement: React.FC = () => {
  const { discountPresets, addDiscountPreset, deleteDiscountPreset } = useConfig();
  const [newPreset, setNewPreset] = useState<Omit<DiscountPreset, 'id'>>({
    name: '',
    type: 'fixed',
    value: 0
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewPreset(prev => ({
      ...prev,
      [name]: name === 'value' ? parseFloat(value) : value
    }));
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(newPreset.name.trim() && newPreset.value > 0) {
        addDiscountPreset(newPreset);
        setNewPreset({ name: '', type: 'fixed', value: 0 });
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold font-display text-primary mb-6">Gestión de Descuentos</h1>
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <form onSubmit={handleSubmit} className="bg-white p-4  shadow-md">
            <h2 className="text-xl font-bold mb-3">Crear Descuento</h2>
            <div className="space-y-3">
              <input
                type="text"
                name="name"
                value={newPreset.name}
                onChange={handleChange}
                placeholder="Nombre (ej: Cupón de L 50)"
                className="w-full p-2 border "
                required
              />
               <input
                type="number"
                name="value"
                value={newPreset.value}
                onChange={handleChange}
                placeholder="Valor"
                className="w-full p-2 border "
                required
                step="0.01"
              />
              <select
                name="type"
                value={newPreset.type}
                onChange={handleChange}
                className="w-full p-2 border  bg-white"
              >
                  <option value="fixed">Monto Fijo (L)</option>
                  <option value="percentage">Porcentaje (%)</option>
              </select>
              <button type="submit" className="w-full bg-primary text-white font-bold py-2  hover:bg-slate-700">
                Añadir
              </button>
            </div>
          </form>
        </div>
        <div className="md:col-span-2">
          <div className="bg-white p-4  shadow-md">
             <h2 className="text-xl font-bold mb-3">Descuentos Guardados</h2>
            <ul className="space-y-2">
              {discountPresets.length > 0 ? discountPresets.map(preset => (
                <li key={preset.id} className="flex justify-between items-center p-2 bg-gray-50 ">
                  <div>
                    <span className="font-semibold">{preset.name}</span>
                    <span className="text-sm text-text-light ml-2">({preset.value}{preset.type === 'percentage' ? '%' : ' L'})</span>
                  </div>
                  <button onClick={() => deleteDiscountPreset(preset.id)} className="text-danger hover:text-red-700 font-semibold">
                    Eliminar
                  </button>
                </li>
              )) : <p className="text-text-light">No hay descuentos predefinidos.</p>}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiscountManagement;
