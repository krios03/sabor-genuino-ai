



import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { DEFAULT_CATEGORIES, type Order, type OrderItem, type OrderStatus, type MenuItem, type Tax, type PaymentMethod } from '../types';
import { useConfig } from './ConfigContext';

const ORDERS_STORAGE_KEY = 'sabor-genuino-orders';

// Helper to calculate total based on items, discounts, and tax
const calculateTotal = (order: Omit<Order, 'total'>, allTaxes: Tax[]): number => {
    // 1. Calculate item subtotals after applying item-level discounts
    const itemsWithSubtotals = order.items.map(item => {
        const itemPrice = item.priceOverride ?? item.menuItem.price;
        let itemTotal = itemPrice * item.quantity;
        if (item.discount) {
            if (item.discount.type === 'fixed') {
                const totalDiscount = item.discount.value * item.quantity;
                itemTotal = Math.max(0, itemTotal - totalDiscount);
            } else { // percentage
                itemTotal *= (1 - item.discount.value / 100);
            }
        }
        return { ...item, subtotal: itemTotal };
    });

    // 2. Calculate order subtotal before applying global discount
    const subtotalBeforeGlobalDiscount = itemsWithSubtotals.reduce((acc, item) => acc + item.subtotal, 0);

    // 3. Apply global order discount
    let finalSubtotal = subtotalBeforeGlobalDiscount;
    if (order.discount) {
        if (order.discount.type === 'fixed') {
            finalSubtotal -= order.discount.value;
        } else { // percentage
            finalSubtotal *= (1 - order.discount.value / 100);
        }
    }
    finalSubtotal = Math.max(0, finalSubtotal);

    // 4. Calculate total tax amount based on each item's specific taxes, applied proportionally
    const totalTaxAmount = itemsWithSubtotals.reduce((taxAcc, item) => {
        // Determine the item's value after the global discount has been applied proportionally
        const proportionOfSubtotal = subtotalBeforeGlobalDiscount > 0 ? item.subtotal / subtotalBeforeGlobalDiscount : 0;
        const itemValueAfterGlobalDiscount = finalSubtotal * proportionOfSubtotal;

        const itemTaxIds = item.appliedTaxIds ?? order.appliedTaxIds; // Fallback to order's default taxes
        
        const itemTaxRate = itemTaxIds.reduce((rateAcc, taxId) => {
            const tax = allTaxes.find(t => t.id === taxId);
            return rateAcc + (tax ? tax.rate : 0);
        }, 0);

        return taxAcc + (itemValueAfterGlobalDiscount * itemTaxRate);
    }, 0);
    
    const delivery = order.deliveryCost || 0;
    
    return finalSubtotal + totalTaxAmount + delivery;
};


interface OrderContextType {
  orders: Order[];
  addOrder: (newOrderData: Omit<Order, 'id' | 'timestamp' | 'status' | 'total' | 'paidAmount' | 'waiterId'>, waiterId: number) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus, reason?: string, cashierId?: number) => void;
  applyDiscount: (orderId: string, discount: { name: string; type: 'percentage' | 'fixed'; value: number } | null) => void;
  updateOrderDefaultTaxes: (orderId: string, taxIds: number[]) => void;
  updateOrderItem: (orderId: string, updatedItem: OrderItem) => void;
  applyDiscountToItem: (orderId: string, menuItemId: number, discount: { name: string; type: 'percentage' | 'fixed'; value: number } | null) => void;
  updateOrderItemTaxes: (orderId: string, menuItemId: number, taxIds: number[]) => void; // NEW
  updateDeliveryCost: (orderId: string, cost: number) => void;
  toggleKitchenQuestion: (orderId: string) => void;
  addCustomItemToOrder: (orderId: string, name: string, price: number) => void;
  processPaymentForSelection: (
    orderId: string, 
    selection: { itemId: number; quantity: number; price: number }[],
    totalPayment: number,
    cashierId: number
  ) => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};

interface OrderProviderProps {
  children: ReactNode;
}

export const OrderProvider: React.FC<OrderProviderProps> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
        const storedOrders = window.localStorage.getItem(ORDERS_STORAGE_KEY);
        return storedOrders ? JSON.parse(storedOrders) : [];
    } catch (error) {
        console.error("Error reading orders from localStorage", error);
        return [];
    }
  });

  const { taxes } = useConfig();

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch (error) {
      console.error("Error saving orders to localStorage", error);
    }
  }, [orders]);

  const addOrder = (newOrderData: Omit<Order, 'id' | 'timestamp' | 'status' | 'total' | 'paidAmount' | 'waiterId'>, waiterId: number): Order => {
    const defaultTaxIds = newOrderData.appliedTaxIds || (taxes.length > 0 ? [taxes[0].id] : []);
    const status: OrderStatus = 'nuevo';
    const initialHistory = [{ status, timestamp: Date.now(), reason: 'Pedido creado' }];
    
    // Add paidQuantity and appliedTaxIds to each item
    const itemsWithDetails = newOrderData.items.map(item => ({
        ...item,
        paidQuantity: 0,
        appliedTaxIds: item.appliedTaxIds ?? defaultTaxIds, // Inherit order taxes if not specified
    }));

    const orderBase: Omit<Order, 'total'> = {
      ...newOrderData,
      items: itemsWithDetails,
      id: `ORD-${Date.now()}-${newOrderData.tableNumber || newOrderData.customerName.slice(0, 3)}`,
      status,
      timestamp: Date.now(),
      appliedTaxIds: defaultTaxIds,
      statusHistory: initialHistory,
      hasKitchenQuestion: false,
      paidAmount: 0,
      waiterId,
    };
    const newOrder: Order = {
      ...orderBase,
      total: calculateTotal(orderBase, taxes),
    };
    setOrders(prevOrders => [...prevOrders, newOrder]);
    return newOrder;
  };

  const updateOrder = (orderId: string, updates: Partial<Omit<Order, 'id' | 'timestamp'>>) => {
    setOrders(prevOrders =>
      prevOrders.map(order => {
        if (order.id === orderId) {
          const updatedOrderBase = { ...order, ...updates };
          return {
            ...updatedOrderBase,
            total: calculateTotal(updatedOrderBase, taxes)
          };
        }
        return order;
      })
    );
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus, reason?: string, cashierId?: number) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const newHistoryEntry = {
        status,
        timestamp: Date.now(),
        reason: reason || 'Transición de estado estándar',
    };
    const newStatusHistory = [...(order.statusHistory || []), newHistoryEntry];
    
    const updates: Partial<Order> = { status, statusHistory: newStatusHistory };
    if (status === 'pagado' && cashierId) {
      updates.cashierId = cashierId;
    }

    updateOrder(orderId, updates);

    if (status === 'listo' && order.orderType === 'en-restaurante') {
       setTimeout(() => {
           updateOrderStatus(orderId, 'servido');
       }, 30000); // Automatically move to 'servido' after 30 seconds for dine-in
    }
  };
  
  const applyDiscount = (orderId: string, discount: { name: string; type: 'percentage' | 'fixed'; value: number } | null) => {
    updateOrder(orderId, { discount: discount || undefined });
  };
  
  const updateOrderDefaultTaxes = (orderId: string, taxIds: number[]) => {
    updateOrder(orderId, { appliedTaxIds: taxIds });
  };

  const updateOrderItem = (orderId: string, updatedItem: OrderItem) => {
    const order = orders.find(o => o.id === orderId);
    if(order) {
        const newItems = order.items.map(item => 
            item.menuItem.id === updatedItem.menuItem.id ? updatedItem : item
        );
        updateOrder(orderId, { items: newItems });
    }
  }
  
  const applyDiscountToItem = (orderId: string, menuItemId: number, discount: { name: string; type: 'percentage' | 'fixed'; value: number } | null) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        const newItems = order.items.map(item => {
            if (item.menuItem.id === menuItemId) {
                return { ...item, discount: discount || undefined };
            }
            return item;
        });
        updateOrder(orderId, { items: newItems });
    }
  };

  const updateOrderItemTaxes = (orderId: string, menuItemId: number, taxIds: number[]) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        const newItems = order.items.map(item => {
            if (item.menuItem.id === menuItemId) {
                return { ...item, appliedTaxIds: taxIds };
            }
            return item;
        });
        updateOrder(orderId, { items: newItems });
    }
  };
  
  const updateDeliveryCost = (orderId: string, cost: number) => {
    updateOrder(orderId, { deliveryCost: cost });
  };

  const toggleKitchenQuestion = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    updateOrder(orderId, { hasKitchenQuestion: !order.hasKitchenQuestion });
  };

  const addCustomItemToOrder = (orderId: string, name: string, price: number) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    const customItemId = Date.now();
    const customItem: OrderItem = {
      menuItem: {
        id: customItemId,
        name,
        price,
        description: 'Ítem personalizado',
        category: DEFAULT_CATEGORIES[0],
        image: '',
      },
      quantity: 1,
      paidQuantity: 0,
      isCustom: true,
      appliedTaxIds: order.appliedTaxIds, // Inherit default taxes from order
    };
    updateOrder(orderId, { items: [...order.items, customItem] });
  };

  const processPaymentForSelection = (
    orderId: string,
    selection: { itemId: number; quantity: number; price: number }[],
    totalPayment: number,
    cashierId: number
  ) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const newItems = order.items.map(item => {
      const paidItem = selection.find(s => s.itemId === item.menuItem.id);
      if (paidItem) {
        return {
          ...item,
          paidQuantity: item.paidQuantity + paidItem.quantity,
        };
      }
      return item;
    });

    const newPaidAmount = (order.paidAmount || 0) + totalPayment;
    const isFullyPaid = newPaidAmount >= order.total - 0.01; // Tolerance for floating point

    const updates: Partial<Order> = {
        items: newItems, 
        paidAmount: newPaidAmount,
        status: isFullyPaid ? 'pagado' : order.status 
    };

    if (isFullyPaid) {
        updates.cashierId = cashierId;
    }

    updateOrder(orderId, updates);
  };


  return (
    <OrderContext.Provider value={{ orders, addOrder, updateOrderStatus, applyDiscount, updateOrderDefaultTaxes, updateOrderItem, applyDiscountToItem, updateOrderItemTaxes, updateDeliveryCost, toggleKitchenQuestion, addCustomItemToOrder, processPaymentForSelection }}>
      {children}
    </OrderContext.Provider>
  );
};