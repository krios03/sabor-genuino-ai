



import React, { useState, useMemo, useEffect } from 'react';
import { useOrders } from '../../context/OrderContext';
import { useConfig } from '../../context/ConfigContext';
import { useAuth } from '../../context/AuthContext';
import { Order, OrderItem, Tax, DiscountPreset } from '../../types';
import Receipt from './Receipt';
import Calculator from './Calculator';
import QuickSaleModal from './QuickSaleModal';

// --- ICONS ---
const TagIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6Z" /></svg>
);
const CalculatorIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 15.75V18m-7.5-6.75h.008v.008H8.25v-.008Zm0 3h.008v.008H8.25v-.008Zm0 3h.008v.008H8.25v-.008Zm3-6h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm3-6h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm3-9h.008v.008h-.008V9Zm-12 0h.008v.008H8.25V9Zm3 0h.008v.008h-.008V9Zm3 0h.008v.008h-.008V9Zm-9 3.75h.008v.008H8.25v-.008Zm12 0h.008v.008h-.008v-.008Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M3 3h18M3 21h18M9 3v18M15 3v18" /></svg>
);
const TaxIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>
);


const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' }).format(amount);
};

const getOrderTitle = (order: Order) => {
  switch(order.orderType) {
    case 'en-restaurante': return order.accountName ? `Mesa ${order.tableNumber} - ${order.accountName}` : `Mesa ${order.tableNumber}`;
    case 'recoger': return `Recoger: ${order.customerName}`;
    case 'domicilio': return `Domicilio: ${order.customerName}`;
    case 'venta-rapida': return `Venta Rápida: ${order.id.slice(-4)}`;
    default: return `Pedido ${order.id.slice(-4)}`;
  }
}

const CashierMode: React.FC = () => {
  const { orders, updateOrderStatus, addCustomItemToOrder, processPaymentForSelection, applyDiscount, applyDiscountToItem, updateOrderDefaultTaxes, updateOrderItemTaxes } = useOrders();
  const { taxes, discountPresets } = useConfig();
  const { currentUser } = useAuth();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selection, setSelection] = useState<Record<number, number>>({});

  // State for modals
  const [isCustomItemModalOpen, setCustomItemModalOpen] = useState(false);
  const [isQuickSaleModalOpen, setQuickSaleModalOpen] = useState(false);
  const [isCalculatorOpen, setCalculatorOpen] = useState(false);
  const [isReceiptModalOpen, setReceiptModalOpen] = useState(false);
  const [receiptData, setReceiptData] = useState<{order: Order, items: OrderItem[], paymentAmount: number} | null>(null);
  const [isDiscountModalOpen, setDiscountModalOpen] = useState(false);
  const [itemForDiscount, setItemForDiscount] = useState<OrderItem | null>(null);
  const [isTaxModalOpen, setTaxModalOpen] = useState(false);
  const [itemForTaxes, setItemForTaxes] = useState<OrderItem | null>(null);

  useEffect(() => {
    if (selectedOrder) {
      const updatedOrder = orders.find(o => o.id === selectedOrder.id);
      setSelectedOrder(updatedOrder || null);
      if (!updatedOrder || updatedOrder.status === 'pagado') {
        setSelectedOrder(null);
      }
    }
  }, [orders, selectedOrder?.id]);
  
  const openOrders = useMemo(() => {
    return orders.filter(o => !['pagado', 'cancelado', 'completado'].includes(o.status));
  }, [orders]);

  const handleSelectOrder = (order: Order) => {
    setSelectedOrder(order);
    setSelection({});
  };

  const handleSelectionChange = (itemId: number, quantity: number) => {
    const orderItem = selectedOrder?.items.find(i => i.menuItem.id === itemId);
    if (!orderItem) return;
    
    const maxSelectable = orderItem.quantity - (orderItem.paidQuantity || 0);
    const newQuantity = Math.max(0, Math.min(quantity, maxSelectable));

    setSelection(prev => {
      const newSelection = {...prev};
      if (newQuantity > 0) {
        newSelection[itemId] = newQuantity;
      } else {
        delete newSelection[itemId];
      }
      return newSelection;
    });
  };

  const paymentSummary = useMemo(() => {
    if (!selectedOrder) return { subtotal: 0, tax: 0, total: 0, items: [] };

    const isPayingAll = Object.keys(selection).length === 0;
    
    const itemsForSummary = isPayingAll
      ? selectedOrder.items
          .filter(item => item.quantity - item.paidQuantity > 0)
          .map(item => ({ ...item, quantity: item.quantity - item.paidQuantity }))
      : selectedOrder.items
          .filter(item => selection[item.menuItem.id] > 0)
          .map(item => ({ ...item, quantity: selection[item.menuItem.id] }));

    if (itemsForSummary.length === 0) return { subtotal: 0, tax: 0, total: 0, items: [] };
    
    // 1. Calculate subtotal after item-level discounts
    const subtotalAfterItemDiscounts = itemsForSummary.reduce((acc, item) => {
        let itemPrice = item.priceOverride ?? item.menuItem.price;
        let itemTotal = itemPrice * item.quantity;
        if (item.discount) {
            if (item.discount.type === 'fixed') itemTotal = Math.max(0, itemTotal - item.discount.value * item.quantity);
            else itemTotal *= (1 - item.discount.value / 100);
        }
        return acc + itemTotal;
    }, 0);

    // 2. Apply global discount only when paying for all remaining items
    let totalAfterGlobalDiscount = subtotalAfterItemDiscounts;
    if (isPayingAll && selectedOrder.discount) {
        if (selectedOrder.discount.type === 'fixed') totalAfterGlobalDiscount -= selectedOrder.discount.value;
        else totalAfterGlobalDiscount *= (1 - selectedOrder.discount.value / 100);
    }
    
    // 3. Calculate taxes based on item-specific tax rules
    const totalTaxAmount = itemsForSummary.reduce((taxAcc, item) => {
        // Calculate this item's subtotal after its discount
        let itemSubtotal = (item.priceOverride ?? item.menuItem.price) * item.quantity;
         if (item.discount) {
            if (item.discount.type === 'fixed') itemSubtotal = Math.max(0, itemSubtotal - item.discount.value * item.quantity);
            else itemSubtotal *= (1 - item.discount.value / 100);
        }
        
        let itemValueForTax = itemSubtotal;
        // If paying all and there's a global discount, apply it proportionally
        if (isPayingAll && selectedOrder.discount) {
            const proportion = subtotalAfterItemDiscounts > 0 ? itemSubtotal / subtotalAfterItemDiscounts : 0;
            itemValueForTax = totalAfterGlobalDiscount * proportion;
        }

        const itemTaxIds = item.appliedTaxIds ?? selectedOrder.appliedTaxIds;
        const itemTaxRate = taxes.reduce((rateAcc, tax) => {
            return itemTaxIds.includes(tax.id) ? rateAcc + tax.rate : rateAcc;
        }, 0);

        return taxAcc + (itemValueForTax * itemTaxRate);
    }, 0);

    const total = totalAfterGlobalDiscount + totalTaxAmount;
    
    return { subtotal: subtotalAfterItemDiscounts, tax: totalTaxAmount, total, items: itemsForSummary };
  }, [selectedOrder, selection, taxes]);

  const handleProcessPayment = () => {
    if (!selectedOrder || paymentSummary.items.length === 0 || !currentUser) return;
    
    const itemsToPay = paymentSummary.items.map(i => ({
      itemId: i.menuItem.id,
      quantity: i.quantity,
      price: i.priceOverride ?? i.menuItem.price,
    }));

    processPaymentForSelection(selectedOrder.id, itemsToPay, paymentSummary.total, currentUser.id);
    setReceiptData({ order: selectedOrder, items: paymentSummary.items, paymentAmount: paymentSummary.total });
    setReceiptModalOpen(true);
    setSelection({});
  };
  
  const handleOpenDiscountModal = (item: OrderItem | null = null) => {
      setItemForDiscount(item);
      setDiscountModalOpen(true);
  }
  
  const handleOpenTaxModal = (item: OrderItem | null = null) => {
      setItemForTaxes(item);
      setTaxModalOpen(true);
  }

  const handleSaveTaxes = (taxIds: number[]) => {
      if (!selectedOrder) return;
      if (itemForTaxes) {
          updateOrderItemTaxes(selectedOrder.id, itemForTaxes.menuItem.id, taxIds);
      } else {
          updateOrderDefaultTaxes(selectedOrder.id, taxIds);
      }
      setTaxModalOpen(false);
  }

  const handleSaleComplete = (data: {order: Order, items: OrderItem[], paymentAmount: number}) => {
    setQuickSaleModalOpen(false);
    setReceiptData(data);
    setReceiptModalOpen(true);
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-40">
        <button onClick={() => setCalculatorOpen(true)} className="bg-primary text-white  p-4 shadow-lg hover:bg-slate-700">
           <CalculatorIcon className="w-6 h-6" />
        </button>
      </div>
      <div className="flex flex-col md:flex-row h-[calc(100vh-64px)]">
        {/* Order List */}
        <div className="w-full md:w-1/3 p-4 border-b md:border-b-0 md:border-r bg-white overflow-y-auto h-1/3 md:h-full">
          <h2 className="text-2xl font-bold font-display text-primary mb-4">Cuentas Abiertas</h2>
          <div className="space-y-3">
            {openOrders.length > 0 ? (
              openOrders.map(order => (
                <button
                  key={order.id}
                  onClick={() => handleSelectOrder(order)}
                  className={`w-full p-3  text-left transition-colors ${selectedOrder?.id === order.id ? 'bg-secondary text-primary shadow' : 'bg-gray-100 hover:bg-gray-200'}`}
                >
                  <div className="font-bold">{getOrderTitle(order)}</div>
                  <div className="flex justify-between text-sm">
                    <span>Saldo: {formatCurrency(order.total - order.paidAmount)}</span>
                    <span className="font-semibold">{order.status}</span>
                  </div>
                </button>
              ))
            ) : <p className="text-text-light">No hay cuentas pendientes.</p>}
          </div>
        </div>

        {/* Payment Details */}
        <div className="w-full md:w-2/3 p-4 md:p-6 flex flex-col bg-gray-50 overflow-y-auto h-2/3 md:h-full">
          {selectedOrder && currentUser ? (
            <>
              <div className="flex flex-wrap gap-2 justify-between items-center mb-4">
                  <h2 className="text-2xl md:text-3xl font-bold font-display text-primary">{getOrderTitle(selectedOrder)}</h2>
                  <div className="flex gap-2">
                    <button onClick={() => handleOpenDiscountModal()} className="bg-amber-500 text-white font-bold py-2 px-3 text-sm ">Descuento</button>
                    <button onClick={() => handleOpenTaxModal()} className="bg-cyan-600 text-white font-bold py-2 px-3 text-sm ">Impuestos</button>
                    <button onClick={() => setCustomItemModalOpen(true)} className="bg-info text-white font-bold py-2 px-3 text-sm ">Añadir Ítem</button>
                    <button onClick={() => setQuickSaleModalOpen(true)} className="bg-purple-600 text-white font-bold py-2 px-3 text-sm ">Venta Rápida</button>
                  </div>
              </div>
              
              <div className="flex-grow bg-white p-4  shadow-inner overflow-y-auto">
                  {selectedOrder.items.map(item => {
                      const remainingQty = item.quantity - item.paidQuantity;
                      if (remainingQty <= 0) {
                          return (
                              <div key={item.menuItem.id} className="flex items-center p-2  bg-gray-200 opacity-50 my-1">
                                  <input type="checkbox" className="h-5 w-5 mr-3" disabled checked/>
                                  <div className="flex-grow">
                                      <p className="font-bold text-gray-500 line-through">{item.menuItem.name}</p>
                                      <p className="text-sm text-gray-500">{item.quantity}x {formatCurrency(item.priceOverride ?? item.menuItem.price)} (Pagado)</p>
                                  </div>
                              </div>
                          )
                      }
                      return (
                          <div key={item.menuItem.id} className="flex items-center p-2  hover:bg-gray-50 my-1">
                              <input 
                                type="checkbox" 
                                className="h-5 w-5 mr-3 cursor-pointer"
                                checked={!!selection[item.menuItem.id]}
                                onChange={(e) => handleSelectionChange(item.menuItem.id, e.target.checked ? remainingQty : 0)}
                              />
                              <div className="flex-grow">
                                  <div className="flex items-center gap-2">
                                    <p className="font-bold">{item.menuItem.name}</p>
                                    <button onClick={() => handleOpenDiscountModal(item)} className="text-amber-600 hover:text-amber-800" title="Aplicar descuento al ítem"><TagIcon className="w-4 h-4"/></button>
                                    <button onClick={() => handleOpenTaxModal(item)} className="text-cyan-600 hover:text-cyan-800" title="Configurar impuestos del ítem"><TaxIcon className="w-4 h-4"/></button>
                                  </div>
                                  <p className="text-sm text-text-light">{item.quantity}x {formatCurrency(item.priceOverride ?? item.menuItem.price)} ({remainingQty} pendiente)</p>
                                  {item.discount && <p className="text-xs text-amber-700 font-semibold">Descuento: {item.discount.name}</p>}
                                  {(item.appliedTaxIds && item.appliedTaxIds.length > 0) && <p className="text-xs text-cyan-700 font-semibold">Impuestos: {item.appliedTaxIds.map(id => taxes.find(t=>t.id===id)?.name).join(', ')}</p>}
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm">Pagar:</span>
                                <input 
                                  type="number" 
                                  min="1"
                                  max={remainingQty}
                                  value={selection[item.menuItem.id] || ''}
                                  onChange={(e) => handleSelectionChange(item.menuItem.id, parseInt(e.target.value, 10))}
                                  className="w-16 p-1 border  text-center"
                                />
                              </div>
                          </div>
                      )
                  })}
              </div>

              {/* Order and Payment Summary */}
              <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="bg-white p-4  shadow-md">
                      <h3 className="font-bold text-lg mb-2">
                          {Object.keys(selection).length > 0 ? "Resumen de Pago (Selección)" : "Resumen de Pago (Total)"}
                      </h3>
                      <div className="space-y-1">
                          {selectedOrder.discount && Object.keys(selection).length === 0 && <div className="flex justify-between text-amber-700"><span>Desc. General:</span><span>{selectedOrder.discount.name}</span></div>}
                          <div className="flex justify-between"><span>Subtotal:</span><span>{formatCurrency(paymentSummary.subtotal)}</span></div>
                          <div className="flex justify-between"><span>Impuestos:</span><span>{formatCurrency(paymentSummary.tax)}</span></div>
                          <div className="flex justify-between font-bold text-xl border-t pt-2 mt-2"><span>Total a Pagar:</span><span>{formatCurrency(paymentSummary.total)}</span></div>
                      </div>
                      <button onClick={handleProcessPayment} className="w-full mt-4 bg-success text-white font-bold py-3  text-lg hover:bg-green-700">
                          {Object.keys(selection).length > 0 ? "Pagar Selección" : "Pagar Saldo Completo"}
                      </button>
                  </div>
                  <div className="bg-white p-4  shadow-md">
                      <h3 className="font-bold text-lg mb-2">Totales de la Orden</h3>
                      <div className="space-y-1 text-lg">
                        <div className="flex justify-between"><span>Total General:</span><span>{formatCurrency(selectedOrder.total)}</span></div>
                        <div className="flex justify-between text-success"><span>Total Pagado:</span><span>{formatCurrency(selectedOrder.paidAmount)}</span></div>
                        <div className="flex justify-between font-bold text-xl border-t pt-2 mt-2 text-danger"><span>Saldo Restante:</span><span>{formatCurrency(selectedOrder.total - selectedOrder.paidAmount)}</span></div>
                      </div>
                      { (selectedOrder.total - selectedOrder.paidAmount) < 0.01 &&
                          <button onClick={() => updateOrderStatus(selectedOrder.id, 'pagado', 'Orden cerrada desde caja', currentUser.id)} className="w-full mt-4 bg-primary text-white font-bold py-2  hover:bg-slate-700">Cerrar Orden</button>
                      }
                  </div>
              </div>
            </>
          ) : <div className="flex items-center justify-center h-full"><p className="text-xl text-text-light">Seleccione una cuenta para procesar el pago.</p></div>}
        </div>
      </div>
      {isCustomItemModalOpen && selectedOrder && <CustomItemModal orderId={selectedOrder.id} onSave={addCustomItemToOrder} onClose={() => setCustomItemModalOpen(false)} />}
      {isQuickSaleModalOpen && <QuickSaleModal onClose={() => setQuickSaleModalOpen(false)} onSaleComplete={handleSaleComplete} />}
      {isCalculatorOpen && <Calculator onClose={() => setCalculatorOpen(false)} />}
      {isReceiptModalOpen && receiptData && <ReceiptModal receiptData={receiptData} onClose={() => { setReceiptModalOpen(false); setReceiptData(null); }} />}
      {isDiscountModalOpen && selectedOrder && <DiscountModal order={selectedOrder} item={itemForDiscount} presets={discountPresets} onApply={itemForDiscount ? applyDiscountToItem : applyDiscount} onClose={() => setDiscountModalOpen(false)} />}
      {isTaxModalOpen && selectedOrder && <TaxModal order={selectedOrder} item={itemForTaxes} allTaxes={taxes} onSave={handleSaveTaxes} onClose={() => setTaxModalOpen(false)} />}
    </>
  );
};

// --- MODALS ---

const CustomItemModal: React.FC<{orderId: string, onClose: () => void, onSave: (orderId: string, name: string, price: number) => void}> = ({ orderId, onClose, onSave }) => {
    const [name, setName] = useState('');
    const [price, setPrice] = useState(0);
    const handleSave = () => {
        if (name.trim() && price > 0) {
            onSave(orderId, name, price);
            onClose();
        }
    };
    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"><div className="bg-white  p-6 w-96">
            <h3 className="text-xl font-bold mb-4">Añadir Ítem Personalizado</h3>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Nombre del ítem" className="w-full p-2 border rounded mb-2" />
            <input type="number" value={price} onChange={e => setPrice(parseFloat(e.target.value))} placeholder="Precio" className="w-full p-2 border rounded mb-4" />
            <div className="flex justify-end gap-2"><button onClick={onClose} className="bg-gray-200 py-2 px-4 rounded">Cancelar</button><button onClick={handleSave} className="bg-primary text-white py-2 px-4 rounded">Guardar</button></div>
        </div></div>
    );
};

const ReceiptModal: React.FC<{receiptData: {order: Order, items: OrderItem[], paymentAmount: number}, onClose: () => void}> = ({ receiptData, onClose }) => {
  const receiptRef = React.useRef<HTMLDivElement>(null);
  const handlePrint = () => {
    const printContents = receiptRef.current?.innerHTML;
    if (printContents) {
      const printWindow = window.open('', '_blank');
      printWindow?.document.write(`<html><head><title>Recibo</title></head><body>${printContents}</body></html>`);
      printWindow?.document.close();
      printWindow?.print();
    }
  };
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"><div className="bg-white  p-6">
        <h2 className="text-2xl font-bold font-display text-success mb-4">Pago Procesado</h2>
        <div className="hidden"><div ref={receiptRef}><Receipt order={receiptData.order} itemsToPrint={receiptData.items} paymentAmount={receiptData.paymentAmount} /></div></div>
        <div className="flex gap-4">
          <button onClick={handlePrint} className="bg-info text-white font-bold py-3 px-4 ">Imprimir Recibo</button>
          <button onClick={onClose} className="bg-primary text-white font-bold py-3 px-4 ">Cerrar</button>
        </div>
    </div></div>
  )
}

const DiscountModal: React.FC<{
    order: Order;
    item: OrderItem | null;
    presets: DiscountPreset[];
    onApply: (orderId: string, itemIdOrDiscount: any, discount?: any) => void;
    onClose: () => void;
}> = ({ order, item, presets, onApply, onClose }) => {
    const currentDiscount = item ? item.discount : order.discount;

    const handleApply = (preset: DiscountPreset | null) => {
        if (item) {
            onApply(order.id, item.menuItem.id, preset);
        } else {
            onApply(order.id, preset);
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white  p-6 w-full max-w-sm">
                <h3 className="text-xl font-bold mb-4">Aplicar Descuento a {item ? `"${item.menuItem.name}"` : "la Orden"}</h3>
                {currentDiscount && (
                    <div className="mb-4 p-2 bg-amber-100  text-center">
                        <p className="font-semibold">Descuento Actual: {currentDiscount.name}</p>
                        <button onClick={() => handleApply(null)} className="text-danger font-bold text-sm hover:underline">Quitar Descuento</button>
                    </div>
                )}
                <div className="space-y-2 max-h-60 overflow-y-auto">
                    {presets.map(p => (
                        <button key={p.id} onClick={() => handleApply(p)} className="w-full text-left p-3 bg-gray-100 hover:bg-gray-200 ">
                            <p className="font-bold">{p.name}</p>
                            <p className="text-sm">{p.value}{p.type === 'percentage' ? '%' : ' L'}</p>
                        </button>
                    ))}
                </div>
                <button onClick={onClose} className="w-full mt-4 bg-gray-200 py-2  font-semibold">Cancelar</button>
            </div>
        </div>
    );
};

const TaxModal: React.FC<{
    order: Order,
    item: OrderItem | null,
    allTaxes: Tax[],
    onSave: (taxIds: number[]) => void,
    onClose: () => void
}> = ({ order, item, allTaxes, onSave, onClose }) => {
    const initialTaxIds = item ? (item.appliedTaxIds ?? order.appliedTaxIds) : order.appliedTaxIds;
    const [selectedIds, setSelectedIds] = useState<number[]>(initialTaxIds);

    const handleToggle = (taxId: number) => {
        setSelectedIds(prev => prev.includes(taxId) ? prev.filter(id => id !== taxId) : [...prev, taxId]);
    };

    const handleSave = () => {
        onSave(selectedIds);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white  p-6 w-full max-w-sm">
                <h3 className="text-xl font-bold mb-4">
                    Configurar Impuestos {item ? `para "${item.menuItem.name}"` : "de la Orden"}
                </h3>
                <p className="text-xs text-text-light mb-4">
                    {item ? "Estos impuestos se aplicarán solo a este artículo." : "Estos serán los impuestos por defecto para nuevos artículos en esta orden."}
                </p>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                    {allTaxes.map(tax => (
                        <label key={tax.id} className="flex items-center gap-3 p-3 bg-gray-100  cursor-pointer">
                            <input type="checkbox" checked={selectedIds.includes(tax.id)} onChange={() => handleToggle(tax.id)} className="h-5 w-5"/>
                            <span className="font-semibold">{tax.name} ({(tax.rate * 100).toFixed(0)}%)</span>
                        </label>
                    ))}
                </div>
                <div className="flex gap-2 mt-4">
                    <button onClick={onClose} className="w-full bg-gray-200 py-2  font-semibold">Cancelar</button>
                    <button onClick={handleSave} className="w-full bg-primary text-white py-2  font-semibold">Guardar</button>
                </div>
            </div>
        </div>
    )
}


export default CashierMode;