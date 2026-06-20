

import React, { useState, useEffect } from 'react';
import { useMenu } from '../../context/MenuContext';
import { useConfig } from '../../context/ConfigContext';
import { MenuItem } from '../../types';

interface MenuItemFormProps {
  item: MenuItem | null;
  onClose: () => void;
}

const MenuItemForm: React.FC<MenuItemFormProps> = ({ item, onClose }) => {
  const { addMenuItem, updateMenuItem } = useMenu();
  const { categories, updateCategories } = useConfig();
  const [formData, setFormData] = useState<Omit<MenuItem, 'id'>>({
    name: '',
    description: '',
    price: 0,
    category: categories[0] || '',
    image: '',
    detailsUrl: '',
  });

  useEffect(() => {
    if (item) {
      setFormData({
        name: item.name,
        description: item.description,
        price: item.price,
        category: item.category,
        image: item.image,
        detailsUrl: item.detailsUrl || '',
      });
    } else {
         setFormData({ name: '', description: '', price: 0, category: categories[0] || '', image: '', detailsUrl: '' });
    }
  }, [item]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' ? parseFloat(value) : value,
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Auto-register new category if it doesn't exist yet
    const trimmedCat = formData.category.trim();
    if (trimmedCat && !categories.includes(trimmedCat)) {
      updateCategories([...categories, trimmedCat]);
    }
    if (item) {
      updateMenuItem({ ...formData, id: item.id, category: trimmedCat });
    } else {
      addMenuItem({ ...formData, category: trimmedCat });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white  shadow-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold font-display text-primary mb-6">
          {item ? 'Editar Platillo' : 'Añadir Nuevo Platillo'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="font-bold text-text-main">Nombre del Platillo</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full mt-1 p-2 border "
              required
            />
          </div>
          <div>
            <label className="font-bold text-text-main">Descripción</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full mt-1 p-2 border "
              rows={3}
              required
            />
          </div>
           <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="font-bold text-text-main">Precio (L)</label>
                    <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full mt-1 p-2 border "
                    step="0.01"
                    required
                    />
                </div>
                <div>
                    <label className="font-bold text-text-main">Categoría</label>
                    <input
                      list="category-list"
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full mt-1 p-2 border "
                      placeholder="Ej: Bebidas"
                      required
                    />
                    <datalist id="category-list">
                      {categories.map(cat => (
                        <option key={cat} value={cat} />
                      ))}
                    </datalist>
                </div>
           </div>
          <div>
            <label className="font-bold text-text-main">Imagen del Platillo</label>
            <input
              type="file"
              name="image-upload"
              onChange={handleImageChange}
              accept="image/*"
              className="w-full mt-1 p-2 border "
            />
            {formData.image && <img src={formData.image} alt="Preview" className="mt-2  h-24 w-auto" />}
            <p className="text-xs text-text-light mt-1">O ingrese una URL de imagen abajo:</p>
            <input
              type="text"
              name="image"
              value={formData.image}
              onChange={handleChange}
              placeholder="https://ejemplo.com/imagen.jpg"
              className="w-full mt-1 p-2 border "
            />
          </div>
          <div>
            <label className="font-bold text-text-main">URL para Más Detalles (Opcional)</label>
            <input
              type="text"
              name="detailsUrl"
              value={formData.detailsUrl}
              onChange={handleChange}
              placeholder="https://ejemplo.com/mas-detalles"
              className="w-full mt-1 p-2 border "
            />
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="bg-gray-200 text-text-main font-bold py-2 px-4  hover:bg-gray-300">
              Cancelar
            </button>
            <button type="submit" className="bg-success text-white font-bold py-2 px-4  hover:bg-green-700">
              Guardar Cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MenuItemForm;