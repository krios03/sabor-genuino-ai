

export type DishCategory = string;

export const DEFAULT_CATEGORIES: DishCategory[] = [
  "Pollos",
  "Combos Familiares",
  "Complementos",
  "Parrilladas",
  "Mixtos Asados",
  "Antojos",
  "Desayunos",
  "Cenas",
  "Varios",
  "Postres",
  "Bebidas",
  "Granitas",
  "Vinos",
  "Especiales",
  "Sopas",
];

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number; // Changed to number for calculations
  category: DishCategory;
  image: string; // Can be a URL or a Base64 data string
  detailsUrl?: string; // Optional URL for more details about the dish
}

export interface OrderItem {
  menuItem: MenuItem;
  quantity: number;
  notes?: string;
  priceOverride?: number; // For custom prices per order
  discount?: {
    name: string; // e.g., "Descuento VIP", "Item a mitad de precio"
    type: 'percentage' | 'fixed';
    value: number;
  };
  paidQuantity: number; // NEW: To track split payments
  isCustom?: boolean; // NEW: To identify items added on the fly
  appliedTaxIds?: number[]; // NEW: Array of IDs for applied taxes for this item
}

export type OrderStatus = 'nuevo' | 'en espera' | 'listo' | 'servido' | 'pagado' | 'cancelado' | 'en preparacion' | 'enviado' | 'listo para recoger' | 'completado';
export type OrderType = 'en-restaurante' | 'recoger' | 'domicilio' | 'venta-rapida';
export type PaymentMethod = 'efectivo' | 'tarjeta';


export interface Order {
  id: string;
  tableNumber?: number; // Optional for non-dine-in orders
  accountName?: string; // Nombre del titular de la cuenta (para restaurante)
  items: OrderItem[];
  status: OrderStatus;
  timestamp: number;
  
  // New fields for online/takeout orders
  orderType: OrderType;
  customerName: string;
  customerPhone?: string;
  address?: string; // For delivery
  paymentMethod?: PaymentMethod;
  deliveryCost?: number; // For delivery cost

  // NEW: Fields for recipient if the order is a gift
  recipientName?: string;
  recipientPhone?: string;

  // New fields for financial flexibility
  discount?: {
    name: string; // e.g., "Descuento Tercera Edad"
    type: 'percentage' | 'fixed';
    value: number;
  };
  appliedTaxIds: number[]; // Array of IDs for applied taxes (acts as default for new items)
  total: number; // Total will now be calculated considering discounts and tax
  paidAmount: number; // NEW: To track total amount paid for split payments

  // NEW: Field for status change history
  statusHistory?: {
    status: OrderStatus;
    timestamp: number;
    reason: string;
  }[];

  // NEW: Field for kitchen communication
  hasKitchenQuestion?: boolean;

  // NEW: Fields for financial tracking
  waiterId?: number;
  cashierId?: number;
}

// FIX: Define and export the AIRecommendation interface.
export interface AIRecommendation {
  dishName: string;
  description: string;
  reasonForRecommendation: string;
}

// New types for Configuration
export type EmployeeRole = 'mesero' | 'cajero' | 'admin';

export interface Employee {
    id: number;
    name: string;
    role: EmployeeRole;
    password?: string; // NEW: Password for login
}

export interface DiscountPreset {
    id: number;
    name: string;
    type: 'percentage' | 'fixed';
    value: number;
}

export interface RestaurantLocation {
  lat: number;
  lng: number;
}

export interface DeliveryPricingTier {
  id: number;
  fromKm: number;
  toKm: number;
  cost: number;
}

// New type for Siguatepeque delivery zones
export interface DeliveryZone {
  name: string;
  price: number;
}

// New type for Chatbot
export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot';
}


// NEW Interfaces for Personalization
export interface RestaurantInfo {
  name:string;
  logo: string; // Base64 or URL
  rtn: string;
  address: string;
  phone: string;
  email: string;
}

export interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  textMain: string;
  textLight: string;
  danger: string;
  success: string;
  info: string;
}

export interface ChatbotBranding {
  name: string;
  subtitle: string;
  subtitleWhatsApp: string;
}

export interface ChatbotColors {
  headerBg: string;
  headerText: string;
  botBg: string;
  botText: string;
  userBg: string;
  userText: string;
  messageAreaBg: string;
  inputBg: string;
  buttonBg: string;
}

// NEW: Interface for multiple tax types
export interface Tax {
    id: number;
    name: string;
    rate: number; // Stored as a decimal, e.g., 0.15 for 15%
}

// NEW: Type for configuration tabs for permissions
export type ConfigTab = 'menu' | 'employees' | 'discounts' | 'taxes' | 'delivery' | 'assistant' | 'personalization' | 'permissions';

// NEW: Types for Finance Module
export type ExpenseCategory = 'Proveedores' | 'Sueldos' | 'Alquiler' | 'Servicios' | 'Marketing' | 'Varios';

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: ExpenseCategory;
  timestamp: number;
  employeeId: number; // Who registered it
}

export interface ShiftReport {
    id: string;
    cashierId: number;
    cashierName: string;
    startTime: number;
    endTime: number;
    startingCash: number;
    totalSales: number;
    salesByPaymentMethod: { efectivo: number; tarjeta: number };
    expensesDuringShift: Expense[];
    expectedCashInDrawer: number;
    actualCashInDrawer: number;
    discrepancy: number;
    notes?: string;
}