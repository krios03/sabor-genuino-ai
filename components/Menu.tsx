import React, { useState } from 'react';
import { MENU_ITEMS } from '../constants';
import { useConfig } from '../context/ConfigContext';
import MenuItemCard from './MenuItemCard';

const Menu: React.FC = () => {
  const [filter, setFilter] = useState<string | 'all'>('all');

  const { categories } = useConfig(); const filterCategories = ['all', ...categories];

  const filteredItems = filter === 'all' 
    ? MENU_ITEMS 
    : MENU_ITEMS.filter(item => item.category === filter);

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-6">
        <h2 className="text-4xl md:text-5xl font-display font-bold text-center text-primary mb-12">Nuestro Menú</h2>
        
        <div className="flex justify-center flex-wrap gap-2 md:gap-4 mb-12">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setFilter(category as string | 'all')}
              className={`px-4 py-2 text-sm md:text-base font-semibold  transition-all duration-300 ${
                filter === category
                  ? 'bg-primary text-white shadow-lg'
                  : 'bg-white text-text-main hover:bg-gray-200'
              }`}
            >
              {category === 'all' ? 'Todos' : category}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredItems.map(item => (
            // FIX: Add the required 'onSelect' prop to MenuItemCard.
            // This implementation shows an alert with item details, which is a sensible default for a static menu display.
            <MenuItemCard 
              key={item.id} 
              item={item} 
              onSelect={(selectedItem) => {
                alert(`${selectedItem.name}\n\n${selectedItem.description}\n\nPrecio: L ${selectedItem.price.toFixed(2)}`);
              }} 
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Menu;
