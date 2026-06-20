
import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import type { MenuItem } from '../types';
import { MENU_ITEMS as initialMenu } from '../constants';

interface MenuContextType {
  menuItems: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (item: MenuItem) => void;
  deleteMenuItem: (itemId: number) => void;
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);

export const useMenu = () => {
  const context = useContext(MenuContext);
  if (!context) {
    throw new Error('useMenu must be used within a MenuProvider');
  }
  return context;
};

interface MenuProviderProps {
  children: ReactNode;
}

const MENU_STORAGE_KEY = 'sabor-genuino-menu';

export const MenuProvider: React.FC<MenuProviderProps> = ({ children }) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    try {
      const storedMenu = window.localStorage.getItem(MENU_STORAGE_KEY);
      return storedMenu ? JSON.parse(storedMenu) : initialMenu;
    } catch (error) {
      console.error("Error reading menu from localStorage", error);
      return initialMenu;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(menuItems));
    } catch (error) {
        console.error("Error saving menu to localStorage", error);
    }
  }, [menuItems]);

  const addMenuItem = (itemData: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...itemData,
      id: Date.now(), // Simple unique ID generation
    };
    setMenuItems(prevItems => [...prevItems, newItem]);
  };

  const updateMenuItem = (updatedItem: MenuItem) => {
    setMenuItems(prevItems =>
      prevItems.map(item =>
        item.id === updatedItem.id ? updatedItem : item
      )
    );
  };

  const deleteMenuItem = (itemId: number) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar este platillo del menú?")) {
        setMenuItems(prevItems => prevItems.filter(item => item.id !== itemId));
    }
  };

  return (
    <MenuContext.Provider value={{ menuItems, addMenuItem, updateMenuItem, deleteMenuItem }}>
      {children}
    </MenuContext.Provider>
  );
};
