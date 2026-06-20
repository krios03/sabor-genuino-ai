
import React, { useState } from 'react';
import { useMenu } from '../../context/MenuContext';
import { useConfig } from '../../context/ConfigContext';
import { MenuItem } from '../../types';
import MenuItemForm from './MenuItemForm';

const MenuManagement: React.FC = () => {
  const { menuItems, deleteMenuItem } = useMenu();
  const { categories, updateCategories } = useConfig();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [newCategory, setNewCategory] = useState('');

  const handleAddNew = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleEdit = (item: MenuItem) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingItem(null);
  };

  const handleAddCategory = () => {
    const trimmed = newCategory.trim();
    if (!trimmed || categories.includes(trimmed)) return;
    updateCategories([...categories, trimmed]);
    setNewCategory('');
  };

  const handleDeleteCategory = (cat: string) => {
    const inUse = menuItems.some(item => item.category === cat);
    if (inUse) {
      alert(`No se puede eliminar "${cat}" porque hay platillos que la usan. Cambiá la categoría de esos platillos primero.`);
      return;
    }
    if (categories.length <= 1) {
      alert('Debe haber al menos una categoría.');
      return;
    }
    updateCategories(categories.filter(c => c !== cat));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold font-display text-primary">Gestión del Menú</h1>
        <button
          onClick={handleAddNew}
          className="bg-primary text-white font-bold py-2 px-4 rounded hover:bg-primary-hover transition-colors"
        >
          Añadir Platillo
        </button>
      </div>

      {/* Category Management */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-bold mb-3">📂 Categorías</h2>
        <div className="flex flex-wrap gap-2 mb-3">
          {categories.map(cat => (
            <span key={cat} className="inline-flex items-center gap-1 bg-gray-100 px-3 py-1 rounded-full text-sm">
              {cat}
              <button
                onClick={() => handleDeleteCategory(cat)}
                className="text-danger hover:text-red-700 ml-1 font-bold"
                title="Eliminar categoría"
              >×</button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
            placeholder="Nueva categoría..."
            className="flex-grow p-2 border rounded text-sm"
          />
          <button
            onClick={handleAddCategory}
            disabled={!newCategory.trim()}
            className="bg-success text-white font-bold py-2 px-4 rounded text-sm hover:bg-green-700 disabled:opacity-50"
          >
            Agregar
          </button>
        </div>
        <p className="text-xs text-text-light mt-2">
          Las categorías se usan para agrupar platillos. Podés escribir categorías nuevas directamente al crear/editar un platillo.
        </p>
      </div>

      {/* Mobile-first card view */}
      <div className="md:hidden space-y-4">
        {menuItems.map(item => (
          <div key={item.id} className="bg-white rounded shadow p-4">
            <div className="flex gap-4">
              <img className="w-20 h-20 rounded object-cover flex-shrink-0" src={item.image} alt={item.name} />
              <div className="flex-grow">
                <p className="font-bold text-gray-900">{item.name}</p>
                <p className="text-sm text-gray-600">{item.category}</p>
                <p className="text-sm font-semibold text-gray-800 mt-1">L {item.price.toFixed(2)}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 mt-3 pt-3 border-t">
              <button onClick={() => handleEdit(item)} className="text-info hover:text-blue-700 font-semibold text-sm">Editar</button>
              <button onClick={() => deleteMenuItem(item.id)} className="text-danger hover:text-red-700 font-semibold text-sm">Eliminar</button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table view */}
      <div className="hidden md:block bg-white shadow-md rounded overflow-hidden">
        <table className="min-w-full leading-normal">
          <thead>
            <tr className="bg-gray-100 text-left text-gray-600 uppercase text-sm">
              <th className="px-5 py-3 border-b-2 border-gray-200">Platillo</th>
              <th className="px-5 py-3 border-b-2 border-gray-200">Categoría</th>
              <th className="px-5 py-3 border-b-2 border-gray-200">Precio</th>
              <th className="px-5 py-3 border-b-2 border-gray-200">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {menuItems.map(item => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-5 py-4 border-b border-gray-200 text-sm">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 w-12 h-12">
                      <img className="w-full h-full rounded object-cover" src={item.image} alt={item.name} />
                    </div>
                    <div className="ml-3">
                      <p className="text-gray-900 font-semibold whitespace-no-wrap">{item.name}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 border-b border-gray-200 text-sm">
                  <span className="relative inline-block px-3 py-1 font-semibold text-green-900 leading-tight">
                    <span aria-hidden className="absolute inset-0 bg-green-200 opacity-50 rounded"></span>
                    <span className="relative">{item.category}</span>
                  </span>
                </td>
                <td className="px-5 py-4 border-b border-gray-200 text-sm">
                  <p className="text-gray-900 whitespace-no-wrap font-semibold">L {item.price.toFixed(2)}</p>
                </td>
                <td className="px-5 py-4 border-b border-gray-200 text-sm">
                  <div className="flex items-center gap-2">
                     <button onClick={() => handleEdit(item)} className="text-info hover:text-blue-700 font-semibold">Editar</button>
                     <button onClick={() => deleteMenuItem(item.id)} className="text-danger hover:text-red-700 font-semibold">Eliminar</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isFormOpen && (
        <MenuItemForm
          item={editingItem}
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
};

export default MenuManagement;
