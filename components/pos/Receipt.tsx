

import React from 'react';
import { useConfig } from '../../context/ConfigContext';
import { Order, OrderItem, Tax } from '../../types';

interface ReceiptProps {
  order: Order;
  itemsToPrint?: OrderItem[]; // For partial receipts
  paymentAmount?: number; // For partial receipts
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL',
    minimumFractionDigits: 2,
  }).format(amount);
};

const Receipt: React.FC<ReceiptProps> = ({ order, itemsToPrint, paymentAmount }) => {
  const { restaurantInfo, taxes } = useConfig();

  const isPartial = !!itemsToPrint && paymentAmount !== undefined;
  const items = isPartial ? itemsToPrint : order.items;
  
  // Recalculate necessary values for the receipt based on what's being printed
  const itemsWithSubtotals = items.map(item => {
    const itemPrice = item.priceOverride ?? item.menuItem.price;
    let itemTotal = itemPrice * item.quantity;
    if (item.discount) {
        if (item.discount.type === 'fixed') {
            itemTotal = Math.max(0, itemTotal - item.discount.value * item.quantity);
        } else {
            itemTotal *= (1 - item.discount.value / 100);
        }
    }
    return { ...item, subtotal: itemTotal };
  });

  const subtotalBeforeGlobalDiscount = itemsWithSubtotals.reduce((acc, item) => acc + item.subtotal, 0);

  let finalSubtotal = subtotalBeforeGlobalDiscount;
  // Apply global discount only if printing a full receipt
  if (!isPartial && order.discount) {
      if (order.discount.type === 'fixed') {
          finalSubtotal -= order.discount.value;
      } else {
          finalSubtotal *= (1 - order.discount.value / 100);
      }
  }
  
  const taxesApplied = new Map<string, { rate: number, amount: number }>();

  itemsWithSubtotals.forEach(item => {
    const proportionOfSubtotal = subtotalBeforeGlobalDiscount > 0 ? item.subtotal / subtotalBeforeGlobalDiscount : 0;
    const itemValueAfterGlobalDiscount = finalSubtotal * proportionOfSubtotal;
    const itemTaxIds = item.appliedTaxIds ?? order.appliedTaxIds;

    itemTaxIds.forEach(taxId => {
        const tax = taxes.find(t => t.id === taxId);
        if (tax) {
            const taxAmountForItem = itemValueAfterGlobalDiscount * tax.rate;
            const existing = taxesApplied.get(tax.name) || { rate: tax.rate, amount: 0 };
            taxesApplied.set(tax.name, { rate: tax.rate, amount: existing.amount + taxAmountForItem });
        }
    });
  });

  const total = isPartial ? paymentAmount : order.total;

  return (
    <div className="bg-white text-black p-4 font-mono text-xs w-[302px]">
      <div className="text-center mb-4">
        {restaurantInfo.logo && <img src={restaurantInfo.logo} alt="Logo" className="mx-auto h-16 w-auto mb-2" />}
        <h1 className="font-bold text-base">{restaurantInfo.name}</h1>
        <p>{restaurantInfo.address}</p>
        <p>Tel: {restaurantInfo.phone}</p>
        <p>RTN: {restaurantInfo.rtn}</p>
        <p>{restaurantInfo.email}</p>
        {isPartial && <p className="font-bold text-lg mt-2">--- PAGO PARCIAL ---</p>}
      </div>

      <div className="border-t border-b border-dashed border-black py-2 my-2">
        <div className="flex justify-between">
            <span>Fecha:</span>
            <span>{new Date(order.timestamp).toLocaleDateString()}</span>
        </div>
        <div className="flex justify-between">
            <span>Hora:</span>
            <span>{new Date(order.timestamp).toLocaleTimeString()}</span>
        </div>
        <div className="flex justify-between">
            <span>Pedido:</span>
            <span>{order.id}</span>
        </div>
         <div className="flex justify-between">
            <span>Cliente:</span>
            <span>{order.customerName}</span>
        </div>
      </div>

      <table className="w-full">
        <thead>
          <tr>
            <th className="text-left font-bold">Cant.</th>
            <th className="text-left font-bold">Descripción</th>
            <th className="text-right font-bold">Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={`${item.menuItem.id}-${index}`}>
                <td>{item.quantity}</td>
                <td>{item.menuItem.name}</td>
                <td className="text-right">{formatCurrency((item.priceOverride ?? item.menuItem.price) * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="border-t border-dashed border-black mt-2 pt-2">
        <div className="flex justify-between">
          <span>Subtotal:</span>
          <span>{formatCurrency(subtotalBeforeGlobalDiscount)}</span>
        </div>
        
        {Array.from(taxesApplied.entries()).map(([name, data]) => (
            <div key={name} className="flex justify-between">
                <span>{name} ({(data.rate * 100).toFixed(0)}%):</span>
                <span>{formatCurrency(data.amount)}</span>
            </div>
        ))}
        
        <div className="flex justify-between font-bold text-sm mt-1 border-t border-black pt-1">
          <span>TOTAL PAGADO:</span>
          <span>{formatCurrency(total)}</span>
        </div>

        {!isPartial && order.paidAmount > total &&
          <div className="flex justify-between font-bold text-sm text-green-700">
            <span>TOTAL PAGADO PREVIAMENTE:</span>
            <span>{formatCurrency(order.paidAmount - total)}</span>
          </div>
        }
        {!isPartial &&
          <div className="flex justify-between font-bold text-sm text-red-700">
            <span>SALDO RESTANTE:</span>
            <span>{formatCurrency(Math.max(0, order.total - order.paidAmount))}</span>
          </div>
        }
      </div>
      
      <div className="text-center mt-4">
        <p className="font-bold">¡Gracias por su compra!</p>
      </div>
    </div>
  );
};

export default Receipt;