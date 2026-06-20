

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import type { Employee, DiscountPreset, EmployeeRole, RestaurantLocation, DeliveryPricingTier, RestaurantInfo, ThemeColors, ChatbotColors, ChatbotBranding, Tax, ConfigTab } from '../types';
import { DEFAULT_CATEGORIES } from '../types';

interface DeliveryConfig {
  baseFee: number;
  tiers: DeliveryPricingTier[];
  outOfZoneMessage: string;
}

interface ConfigContextType {
  employees: Employee[];
  addEmployee: (employeeData: Omit<Employee, 'id'>) => void;
  updateEmployeePassword: (id: number, newPassword: string) => void;
  deleteEmployee: (id: number) => void;
  discountPresets: DiscountPreset[];
  addDiscountPreset: (preset: Omit<DiscountPreset, 'id'>) => void;
  deleteDiscountPreset: (id: number) => void;
  taxes: Tax[];
  addTax: (tax: Omit<Tax, 'id'>) => void;
  deleteTax: (id: number) => void;
  knowledgeBase: string;
  updateKnowledgeBase: (text: string) => void;
  restaurantLocation: RestaurantLocation;
  updateRestaurantLocation: (location: RestaurantLocation) => void;
  deliveryConfig: DeliveryConfig;
  updateDeliveryConfig: (config: Partial<DeliveryConfig>) => void;
  addDeliveryTier: (tier: Omit<DeliveryPricingTier, 'id'>) => void;
  deleteDeliveryTier: (id: number) => void;
  restaurantInfo: RestaurantInfo;
  updateRestaurantInfo: (info: Partial<RestaurantInfo>) => void;
  themeColors: ThemeColors;
  updateThemeColors: (colors: Partial<ThemeColors>) => void;
  chatbotColors: ChatbotColors;
  updateChatbotColors: (colors: Partial<ChatbotColors>) => void;
  chatbotBranding: ChatbotBranding;
  updateChatbotBranding: (branding: Partial<ChatbotBranding>) => void;
  categories: string[];
  updateCategories: (categories: string[]) => void;
  // NEW: Permissions Management
  tempPermissions: Record<EmployeeRole, ConfigTab[]>;
  grantTempPermission: (role: EmployeeRole, tab: ConfigTab) => void;
  revokeTempPermission: (role: EmployeeRole, tab: ConfigTab) => void;
}

const ConfigContext = createContext<ConfigContextType | undefined>(undefined);

export const useConfig = () => {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
};

interface ConfigProviderProps {
  children: ReactNode;
}

const CONFIG_STORAGE_KEY = 'sabor-genuino-config';

const initialConfig = {
    employees: [
        { id: 1, name: 'Admin', role: 'admin', password: process.env.ADMIN_DEFAULT_PASSWORD || 'admin123' },
        { id: 2, name: 'Cajero 1', role: 'cajero', password: 'caja' },
        { id: 3, name: 'Mesero 1', role: 'mesero', password: 'mesero' },
    ],
    discountPresets: [
        { id: 1, name: 'Descuento 10%', type: 'percentage', value: 10 },
        { id: 2, name: 'Cupón L 50', type: 'fixed', value: 50 },
    ],
    taxes: [
        { id: 1, name: 'ISV', rate: 0.15 },
        { id: 2, name: 'Servicio', rate: 0.10 }
    ],
    knowledgeBase: `Horario: Martes - Sábado: 13:00 - 16:00, 20:00 - 23:30. Domingo: 13:00 - 16:00. Lunes: Cerrado.
Ubicación: Barrio El Centro, frente al parque, Siguatepeque, Comayagua, Honduras.
Teléfono: +504 1234-5678
Email: info@saborgenuino.hn
Historia: SiguaPollos & Asados es un restaurante familiar hondureño especializado en pollos asados, parrilladas y comida costeña. Utilizamos ingredientes frescos y recetas tradicionales catrachas.`,
    restaurantLocation: { lat: 14.4860, lng: -87.8310 }, // Siguatepeque, Honduras
    deliveryConfig: {
      baseFee: 30,
      tiers: [
        { id: 1, fromKm: 0, toKm: 3, cost: 50 },
        { id: 2, fromKm: 3, toKm: 5, cost: 70 },
      ],
      outOfZoneMessage: 'Lo sentimos, tu ubicación está fuera de nuestra área de entrega.',
    },
    restaurantInfo: {
        name: 'SiguaPollos',
        logo: '',
        rtn: '0801-1990-123456',
        address: 'Siguatepeque, Honduras',
        phone: '+504 1234-5678',
        email: 'info@saborgenuino.hn'
    },
    themeColors: {
        primary: '#AF3F27',
        secondary: '#F4EDE1',
        background: '#FFFFFF',
        textMain: '#212529',
        textLight: '#6C757D',
        danger: '#DC2626',
        success: '#16A34A',
        info: '#2563EB',
    },
    chatbotColors: {
        headerBg: '#AF3F27',
        headerText: '#FFFFFF',
        botBg: '#AF3F27',
        botText: '#FFFFFF',
        userBg: '#F4EDE1',
        userText: '#AF3F27',
        messageAreaBg: '#2B2B2B',
        inputBg: '#FFFFFF',
        buttonBg: '#AF3F27',
    },
    chatbotBranding: {
        name: 'Geni • Asistente',
        subtitle: 'Chatbot generado por Krea Publicidad',
        subtitleWhatsApp: '+50432478786',
    },
    categories: [...DEFAULT_CATEGORIES],
    tempPermissions: { // NEW
        admin: [],
        cajero: [],
        mesero: [],
    }
};

export const ConfigProvider: React.FC<ConfigProviderProps> = ({ children }) => {
  const [config, setConfig] = useState(() => {
    try {
      const storedConfig = window.localStorage.getItem(CONFIG_STORAGE_KEY);
      const parsedConfig = storedConfig ? JSON.parse(storedConfig) : {};
      
      // Deep merge to ensure nested objects have defaults
      const mergedConfig = {
          ...initialConfig,
          ...parsedConfig,
          employees: parsedConfig.employees || initialConfig.employees,
          restaurantLocation: { ...initialConfig.restaurantLocation, ...parsedConfig.restaurantLocation },
          deliveryConfig: { ...initialConfig.deliveryConfig, ...parsedConfig.deliveryConfig },
          restaurantInfo: { ...initialConfig.restaurantInfo, ...parsedConfig.restaurantInfo },
          themeColors: { ...initialConfig.themeColors, ...parsedConfig.themeColors },
          chatbotColors: { ...initialConfig.chatbotColors, ...parsedConfig.chatbotColors },
          chatbotBranding: { ...initialConfig.chatbotBranding, ...parsedConfig.chatbotBranding },
          categories: parsedConfig.categories || initialConfig.categories,
          tempPermissions: { ...initialConfig.tempPermissions, ...parsedConfig.tempPermissions },
      };

      // Ensure the default admin user always exists
      const adminUserExists = mergedConfig.employees.some((emp: Employee) => emp.id === 1);
      if (!adminUserExists) {
          const defaultAdmin = initialConfig.employees.find(emp => emp.id === 1);
          if (defaultAdmin) {
              mergedConfig.employees = [defaultAdmin, ...mergedConfig.employees];
          }
      }

      return mergedConfig;

    } catch (error) {
      console.error("Error reading config from localStorage", error);
      return initialConfig;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch (error) {
        console.error("Error saving config to localStorage", error);
    }
  }, [config]);
  
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', config.themeColors.primary);
    root.style.setProperty('--color-secondary', config.themeColors.secondary);
    root.style.setProperty('--color-background', config.themeColors.background);
    root.style.setProperty('--color-text-main', config.themeColors.textMain);
    root.style.setProperty('--color-text-light', config.themeColors.textLight);
    root.style.setProperty('--color-danger', config.themeColors.danger);
    root.style.setProperty('--color-success', config.themeColors.success);
    root.style.setProperty('--color-info', config.themeColors.info);
    root.style.setProperty('--color-surface-dark', '#2B2B2B');
    root.style.setProperty('--color-primary-hover', '#8B3220');
    // Forzar corrección de contraste bajo (WCAG AA)
    if (config.themeColors.textLight === '#ADB5BD') {
      root.style.setProperty('--color-text-light', '#6C757D');
    }
  }, [config.themeColors]);

  const addEmployee = (employeeData: Omit<Employee, 'id'>) => {
    const newEmployee: Employee = { ...employeeData, id: Date.now() };
    setConfig(prev => ({ ...prev, employees: [...prev.employees, newEmployee] }));
  };

  const updateEmployeePassword = (id: number, newPassword: string) => {
    setConfig(prev => ({
      ...prev,
      employees: prev.employees.map(emp =>
        emp.id === id ? { ...emp, password: newPassword } : emp
      ),
    }));
  };

  const deleteEmployee = (id: number) => {
    // Prevent admin deletion
    if (id === 1) {
        alert("No se puede eliminar al usuario Administrador principal.");
        return;
    }
    setConfig(prev => ({ ...prev, employees: prev.employees.filter(emp => emp.id !== id) }));
  };

  const addDiscountPreset = (preset: Omit<DiscountPreset, 'id'>) => {
    const newPreset: DiscountPreset = { ...preset, id: Date.now() };
    setConfig(prev => ({ ...prev, discountPresets: [...prev.discountPresets, newPreset] }));
  };
  
  const deleteDiscountPreset = (id: number) => {
    setConfig(prev => ({ ...prev, discountPresets: prev.discountPresets.filter(p => p.id !== id) }));
  };

  const addTax = (taxData: Omit<Tax, 'id'>) => {
    const newTax: Tax = { ...taxData, id: Date.now() };
    setConfig(prev => ({ ...prev, taxes: [...prev.taxes, newTax] }));
  };

  const deleteTax = (id: number) => {
    setConfig(prev => ({ ...prev, taxes: prev.taxes.filter(t => t.id !== id) }));
  };

  const updateKnowledgeBase = (text: string) => {
    setConfig(prev => ({ ...prev, knowledgeBase: text }));
  };

  const updateRestaurantLocation = (location: RestaurantLocation) => {
    setConfig(prev => ({...prev, restaurantLocation: location }));
  }

  const updateDeliveryConfig = (newConfig: Partial<DeliveryConfig>) => {
    setConfig(prev => ({
        ...prev,
        deliveryConfig: { ...prev.deliveryConfig, ...newConfig }
    }));
  };
  
  const addDeliveryTier = (tier: Omit<DeliveryPricingTier, 'id'>) => {
      const newTier: DeliveryPricingTier = { ...tier, id: Date.now() };
      setConfig(prev => ({
          ...prev,
          deliveryConfig: { ...prev.deliveryConfig, tiers: [...prev.deliveryConfig.tiers, newTier] }
      }));
  };

  const deleteDeliveryTier = (id: number) => {
      setConfig(prev => ({
          ...prev,
          deliveryConfig: { ...prev.deliveryConfig, tiers: prev.deliveryConfig.tiers.filter(t => t.id !== id) }
      }));
  };
  
  const updateRestaurantInfo = (info: Partial<RestaurantInfo>) => {
    setConfig(prev => ({
        ...prev,
        restaurantInfo: { ...prev.restaurantInfo, ...info }
    }));
  }

  const updateThemeColors = (colors: Partial<ThemeColors>) => {
    setConfig(prev => ({
        ...prev,
        themeColors: { ...prev.themeColors, ...colors }
    }));
  }

  const updateChatbotColors = (colors: Partial<ChatbotColors>) => {
    setConfig(prev => ({
        ...prev,
        chatbotColors: { ...prev.chatbotColors, ...colors }
    }));
  }

  const updateChatbotBranding = (branding: Partial<ChatbotBranding>) => {
    setConfig(prev => ({
        ...prev,
        chatbotBranding: { ...prev.chatbotBranding, ...branding }
    }));
  }

  const updateCategories = (categories: string[]) => {
    setConfig(prev => ({ ...prev, categories }));
  }

  // NEW: Permission functions
  const grantTempPermission = (role: EmployeeRole, tab: ConfigTab) => {
    setConfig(prev => {
        const currentPermissions = prev.tempPermissions[role] || [];
        if (currentPermissions.includes(tab)) return prev;
        return {
            ...prev,
            tempPermissions: {
                ...prev.tempPermissions,
                [role]: [...currentPermissions, tab]
            }
        };
    });
  };

  const revokeTempPermission = (role: EmployeeRole, tab: ConfigTab) => {
      setConfig(prev => {
        const currentPermissions = prev.tempPermissions[role] || [];
        return {
            ...prev,
            tempPermissions: {
                ...prev.tempPermissions,
                [role]: currentPermissions.filter(p => p !== tab)
            }
        };
      });
  };

  const value: ConfigContextType = {
    employees: config.employees,
    addEmployee,
    updateEmployeePassword,
    deleteEmployee,
    discountPresets: config.discountPresets,
    addDiscountPreset,
    deleteDiscountPreset,
    taxes: config.taxes,
    addTax,
    deleteTax,
    knowledgeBase: config.knowledgeBase,
    updateKnowledgeBase,
    restaurantLocation: config.restaurantLocation,
    updateRestaurantLocation,
    deliveryConfig: config.deliveryConfig,
    updateDeliveryConfig,
    addDeliveryTier,
    deleteDeliveryTier,
    restaurantInfo: config.restaurantInfo,
    updateRestaurantInfo,
    themeColors: config.themeColors,
    updateThemeColors,
    chatbotColors: config.chatbotColors,
    updateChatbotColors,
    chatbotBranding: config.chatbotBranding,
    updateChatbotBranding,
    categories: config.categories,
    updateCategories,
    tempPermissions: config.tempPermissions,
    grantTempPermission,
    revokeTempPermission,
  };

  return (
    <ConfigContext.Provider value={value}>
      {children}
    </ConfigContext.Provider>
  );
};
