import React, { useState, useMemo } from 'react';
import { useOrders } from '../../context/OrderContext';
import { useConfig } from '../../context/ConfigContext';
import { useAuth } from '../../context/AuthContext';
import { Order, OrderItem, PaymentMethod } from '../../types';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' }).format(amount);
};

interface QuickSaleModalProps {
  onClose: () => void;
  onSaleComplete: (receiptData: { order: Order, items: OrderItem[], paymentAmount: number }) => void;
}

const QuickSaleModal: React.FC<QuickSaleModalProps> = ({ onClose, onSaleComplete }) => {
  const { addOrder, processPaymentForSelection } = useOrders();
  const { taxes } = useConfig();
  const { currentUser } = useAuth();

  const [items, setItems] = useState<{ description: string; price: number; quantity: number }[]>([]);
  const [newItem, setNewItem] = useState({ description: '', price: '' });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('efectivo');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(newItem.price);
    if (newItem.description.trim() && !isNaN(price) && price > 0) {
      setItems(prev => [...prev, { description: newItem.description, price, quantity: 1 }]);
      setNewItem({ description: '', price: '' });
    }
  };

  const handleUpdateQuantity = (index: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      setItems(prev => prev.filter((_, i) => i !== index));
    } else {
      setItems(prev => prev.map((item, i) => i === index ? { ...item, quantity: newQuantity } : item));
    }
  };

  const primaryTax = useMemo(() => taxes.find(t => t.name.toUpperCase().includes('ISV')) || taxes[0] || { id: 0, rate: 0, name: 'Impuesto' }, [taxes]);

  const summary = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const taxAmount = subtotal * primaryTax.rate;
    const total = subtotal + taxAmount;
    return { subtotal, taxAmount, total };
  }, [items, primaryTax]);

  const handleProcessSale = async () => {
    if (items.length === 0 || !currentUser) return;
    setIsProcessing(true);

    const customOrderItems: OrderItem[] = items.map((item, index) => ({
      menuItem: {
        id: Date.now() + index,
        name: item.description,
        price: item.price,
        description: 'Venta rápida',
        category: "Varios",
        image: '',
      },
      quantity: item.quantity,
      paidQuantity: 0,
      isCustom: true,
    }));

    const newOrder = addOrder({
      orderType: 'venta-rapida',
      customerName: 'Venta Rápida',
      items: customOrderItems,
      paymentMethod,
      // FIX: Add missing 'appliedTaxIds' property.
      appliedTaxIds: primaryTax.id ? [primaryTax.id] : [],
    }, currentUser.id);

    const selection = newOrder.items.map(i => ({
        itemId: i.menuItem.id,
        quantity: i.quantity,
        price: i.menuItem.price,
    }));
    
    processPaymentForSelection(newOrder.id, selection, newOrder.total, currentUser.id);
    
    // The order state in context might not be updated yet, but we have all we need from `newOrder`.
    // The payment processing will catch up in the next render.
    onSaleComplete({
        order: { ...newOrder, status: 'pagado', paidAmount: newOrder.total }, // Simulate final state for receipt
        items: newOrder.items,
        paymentAmount: newOrder.total
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white  shadow-xl p-6 w-full max-w-md flex flex-col max-h-[90vh]">
        <h2 className="text-2xl font-bold font-display text-primary mb-4">Venta Rápida / Varios</h2>
        
        <div className="flex-grow overflow-y-auto pr-2 space-y-2 mb-4">
            {items.length === 0 ? (
                <p className="text-text-light text-center py-8">Añada un artículo para empezar.</p>
            ) : items.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 ">
                    <div>
                        <p className="font-semibold">{item.description}</p>
                        <p className="text-sm">{formatCurrency(item.price)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={() => handleUpdateQuantity(index, item.quantity - 1)} className="w-6 h-6  bg-gray-200 font-bold">-</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => handleUpdateQuantity(index, item.quantity + 1)} className="w-6 h-6  bg-gray-200 font-bold">+</button>
                    </div>
                </div>
            ))}
        </div>

        <form onSubmit={handleAddItem} className="flex gap-2 mb-4">
          <input
            type="text"
            value={newItem.description}
            onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Descripción del artículo"
            className="flex-grow p-2 border "
            required
          />
          <input
            type="number"
            value={newItem.price}
            onChange={(e) => setNewItem(prev => ({ ...prev, price: e.target.value }))}
            placeholder="Precio"
            className="w-24 p-2 border "
            step="0.01"
            required
          />
          <button type="submit" className="bg-info text-white font-bold px-3  hover:bg-blue-700">+</button>
        </form>

        <div className="border-t pt-4">
             <div className="space-y-1 font-semibold">
                <div className="flex justify-between"><span>Subtotal:</span><span>{formatCurrency(summary.subtotal)}</span></div>
                <div className="flex justify-between"><span>{primaryTax.name}:</span><span>{formatCurrency(summary.taxAmount)}</span></div>
                <div className="flex justify-between text-xl font-bold text-primary"><span>Total:</span><span>{formatCurrency(summary.total)}</span></div>
             </div>
             <div className="mt-4 flex justify-end gap-3">
                <button onClick={onClose} className="bg-gray-200 text-text-main font-bold py-2 px-4  hover:bg-gray-300">Cancelar</button>
                <button 
                    onClick={handleProcessSale} 
                    disabled={isProcessing || items.length === 0}
                    className="bg-success text-white font-bold py-2 px-6  hover:bg-green-700 disabled:bg-gray-400"
                >
                    {isProcessing ? 'Procesando...' : 'Cobrar'}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default QuickSaleModal;
