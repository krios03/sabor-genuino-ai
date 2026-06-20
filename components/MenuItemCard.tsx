import React from 'react';
import type { MenuItem } from '../types';

interface MenuItemCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL',
    minimumFractionDigits: 2,
  }).format(amount);
};

const MenuItemCard: React.FC<MenuItemCardProps> = ({ item, onSelect }) => {
  return (
    <button 
      onClick={() => onSelect(item)}
      className="bg-white  shadow-md overflow-hidden text-left h-full flex flex-col hover:shadow-xl hover:ring-2 hover:ring-secondary transition-all duration-200"
      aria-label={`Añadir ${item.name} al pedido`}
    >
      <div className="relative h-32">
        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
      </div>
      <div className="p-3 flex-grow flex flex-col justify-between">
        <h3 className="font-bold text-base text-text-main leading-tight">{item.name}</h3>
        <span className="text-sm font-semibold text-info whitespace-nowrap">{formatCurrency(item.price)}</span>
      </div>
    </button>
  );
};

export default MenuItemCard;
