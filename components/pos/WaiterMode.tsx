

import React, { useState, useMemo, useEffect } from 'react';
import { MenuItem, OrderItem, OrderType, Tax } from '../../types';
import { useOrders } from '../../context/OrderContext';
import { useMenu } from '../../context/MenuContext';
import { useAuth } from '../../context/AuthContext'; // NEW
import { useConfig } from '../../context/ConfigContext'; // NEW
import { DELIVERY_ZONES } from '../../data/deliveryZones';
import MenuItemCard from '../MenuItemCard';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL',
    minimumFractionDigits: 2,
  }).format(amount);
};

const ChevronUpIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" />
    </svg>
);

const ChevronDownIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
    </svg>
);


const WaiterMode: React.FC = () => {
  const { addOrder } = useOrders();
  const { menuItems } = useMenu();
  const { currentUser } = useAuth();
  const { taxes, categories } = useConfig();
  
  const [currentOrderItems, setCurrentOrderItems] = useState<OrderItem[]>([]);
  const [orderType, setOrderType] = useState<OrderType>('en-restaurante');
  const [tableNumber, setTableNumber] = useState<number | ''>('');
  const [accountName, setAccountName] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');

  const [filter, setFilter] = useState<string | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // State for editing an item
  const [editingItem, setEditingItem] = useState<OrderItem | null>(null);

  // State for collapsible order panel on mobile
  const [isDetailsPanelExpanded, setIsDetailsPanelExpanded] = useState(false);

  // Delivery state
  const [deliveryMethod, setDeliveryMethod] = useState<'list' | 'manual'>('list');
  const [deliveryDetails, setDeliveryDetails] = useState<{ cost: number | null }>({ cost: null });


  const resetForm = () => {
    setCurrentOrderItems([]);
    setTableNumber('');
    setAccountName('');
    setCustomerName('');
    setCustomerPhone('');
    setAddress('');
    setDeliveryDetails({ cost: null });
    setDeliveryMethod('list');
  };

  const handleAddItem = (item: MenuItem) => {
    setCurrentOrderItems(prevItems => {
      const existingItem = prevItems.find(orderItem => orderItem.menuItem.id === item.id && !orderItem.notes && !orderItem.priceOverride);
      if (existingItem) {
        return prevItems.map(orderItem =>
          orderItem.menuItem.id === item.id
            ? { ...orderItem, quantity: orderItem.quantity + 1 }
            : orderItem
        );
      }
      const defaultTaxIds = taxes.length > 0 ? [taxes[0].id] : [];
      return [...prevItems, { menuItem: item, quantity: 1, paidQuantity: 0, notes: '', appliedTaxIds: defaultTaxIds }];
    });
  };

  const handleUpdateItem = (updatedItem: OrderItem) => {
      if (updatedItem.quantity <= 0) {
        setCurrentOrderItems(prevItems => prevItems.filter(item => item.menuItem.id !== updatedItem.menuItem.id));
      } else {
        setCurrentOrderItems(prevItems =>
            prevItems.map(item =>
            item.menuItem.id === updatedItem.menuItem.id ? updatedItem : item
            )
        );
      }
  }
  
  const isFormValid = () => {
    if (currentOrderItems.length === 0) return false;
    if (orderType === 'en-restaurante') return !!tableNumber;
    if (orderType === 'recoger') return customerName.trim() !== '';
    if (orderType === 'domicilio') return customerName.trim() !== '' && address.trim() !== '' && deliveryDetails.cost !== null;
    return false;
  };

  const handleSubmitOrder = () => {
    if (!isFormValid()) {
      alert('Por favor, complete la información necesaria para el pedido, incluyendo el cálculo de envío si es a domicilio.');
      return;
    }
    
    if (!currentUser) {
        alert('Error: No se ha identificado al usuario. Por favor, inicie sesión de nuevo.');
        return;
    }
    
    const defaultTaxIds = taxes.length > 0 ? [taxes[0].id] : [];
    let orderDetails: any = {
      items: currentOrderItems,
      orderType,
      customerName: orderType === 'en-restaurante' ? (accountName.trim() ? `Mesa ${tableNumber} - ${accountName.trim()}` : `Mesa ${tableNumber}`) : customerName,
      appliedTaxIds: defaultTaxIds,
    };
    
    if (orderType === 'en-restaurante') {
      orderDetails.tableNumber = tableNumber as number;
      if (accountName.trim()) orderDetails.accountName = accountName.trim();
    }
    if (orderType !== 'en-restaurante') orderDetails.customerPhone = customerPhone;
    if (orderType === 'domicilio') {
      orderDetails.address = address;
      orderDetails.deliveryCost = deliveryDetails.cost;
    }

    addOrder(orderDetails, currentUser.id);
    resetForm();
  };

    const currentTotal = useMemo(() => {
        const subtotal = currentOrderItems.reduce((total, item) => {
            return total + (item.priceOverride ?? item.menuItem.price) * item.quantity;
        }, 0);

        const totalTaxAmount = currentOrderItems.reduce((taxAcc, item) => {
            const itemTotal = (item.priceOverride ?? item.menuItem.price) * item.quantity;
            const itemTaxIds = item.appliedTaxIds ?? [];
            const itemTaxRate = taxes.reduce((rateAcc, tax) => {
                return itemTaxIds.includes(tax.id) ? rateAcc + tax.rate : rateAcc;
            }, 0);
            return taxAcc + (itemTotal * itemTaxRate);
        }, 0);
        
        return subtotal + totalTaxAmount + (deliveryDetails.cost || 0);
    }, [currentOrderItems, deliveryDetails.cost, taxes]);
  
  const filteredMenuItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesCategory = filter === 'all' || item.category === filter;
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [filter, searchTerm, menuItems]);
  
  useEffect(() => {
    if (orderType !== 'domicilio') {
      setDeliveryDetails({ cost: null });
    } else {
        setDeliveryMethod('list');
        setDeliveryDetails({ cost: null });
        setAddress('');
    }
  }, [orderType]);


  const filterCategories = ['all', ...categories];
  const orderTypes: { id: OrderType, label: string }[] = [
    { id: 'en-restaurante', label: 'En Restaurante' },
    { id: 'recoger', label: 'Para Recoger' },
    { id: 'domicilio', label: 'A Domicilio' }
  ];

  return (
    <>
    <div className="flex flex-col md:flex-row h-[calc(100vh-64px)]">
      {/* Menu Selection */}
      <div className="w-full md:w-3/5 p-4 overflow-y-auto flex-1 pb-24 md:pb-4">
         <div className="sticky top-0 bg-background/80 backdrop-blur-sm z-10 py-4">
            <input
                type="text"
                placeholder="Buscar platillo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-3 mb-4 border-2 border-gray-300  shadow-sm focus:ring-secondary focus:border-secondary"
            />
            <div className="flex gap-2 overflow-x-auto whitespace-nowrap pb-2">
                {filterCategories.map(cat => (
                <button
                    key={cat}
                    onClick={() => setFilter(cat as string | 'all')}
                    className={`px-3 py-1.5 text-sm font-semibold  transition-all duration-200 flex-shrink-0 ${
                        filter === cat ? 'bg-primary text-white shadow' : 'bg-white text-text-main hover:bg-gray-200'
                    }`}
                >
                    {cat === 'all' ? 'Todos' : cat}
                </button>
                ))}
            </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
          {filteredMenuItems.map(item => (
            <MenuItemCard key={item.id} item={item} onSelect={handleAddItem} />
          ))}
        </div>
      </div>

      {/* Current Order */}
      <div className={`w-full bg-white border-t-2 md:border-t-0 md:border-l border-gray-200 flex flex-col flex-shrink-0 md:w-2/5 md:h-full transition-all duration-300 ease-in-out md:relative sticky bottom-0 z-20 ${isDetailsPanelExpanded ? 'h-[85%]' : 'h-24'}`}>
        {/* Panel Header (always visible on mobile) */}
        <div className="p-4 border-b flex justify-between items-center cursor-pointer md:cursor-auto" onClick={() => window.innerWidth < 768 && setIsDetailsPanelExpanded(!isDetailsPanelExpanded)}>
            <div>
                 <h2 className="text-2xl font-bold font-display text-primary select-none">Detalles del Pedido</h2>
                 <span className={`font-bold text-lg text-text-main transition-opacity duration-300 md:hidden ${isDetailsPanelExpanded ? 'opacity-0 h-0' : 'opacity-100'}`}>Total: {formatCurrency(currentTotal)}</span>
            </div>
            <div className="md:hidden p-2">
                {isDetailsPanelExpanded ? <ChevronDownIcon /> : <ChevronUpIcon />}
            </div>
        </div>
        
        {/* Collapsible Content */}
        <div className={`flex flex-col flex-grow overflow-hidden ${isDetailsPanelExpanded ? 'flex' : 'hidden'} md:flex`}>
            <div className="p-4 border-b overflow-y-auto">
              <div className="flex bg-gray-200  p-1 my-3">
                  {orderTypes.map(type => (
                    <button
                      key={type.id}
                      onClick={() => setOrderType(type.id)}
                      className={`w-full text-center text-sm font-bold p-2  transition-colors ${
                        orderType === type.id ? 'bg-secondary text-primary shadow' : 'text-text-light hover:bg-gray-300'
                      }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              <div className="space-y-2 mt-2">
                {orderType === 'en-restaurante' && (
                  <div className="space-y-2">
                    <div>
                      <label htmlFor="tableNumber" className="text-sm font-bold text-text-main">Mesa N°:</label>
                      <input id="tableNumber" type="number" value={tableNumber} onChange={(e) => setTableNumber(e.target.value === '' ? '' : parseInt(e.target.value, 10))} className="w-full mt-1 p-2 border " placeholder="Ej: 5" />
                    </div>
                    <div>
                      <label htmlFor="accountName" className="text-sm font-bold text-text-main">Nombre del Titular:</label>
                      <input id="accountName" type="text" value={accountName} onChange={(e) => setAccountName(e.target.value)} className="w-full mt-1 p-2 border " placeholder="Ej: Juan Pérez" />
                    </div>
                  </div>
                )}
                { (orderType === 'recoger' || orderType === 'domicilio') && (
                  <>
                    <div>
                      <label htmlFor="customerName" className="text-sm font-bold text-text-main">Nombre Cliente:</label>
                      <input id="customerName" type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full mt-1 p-2 border " placeholder="Ej: Juan Pérez" />
                    </div>
                    <div>
                      <label htmlFor="customerPhone" className="text-sm font-bold text-text-main">Teléfono:</label>
                      <input id="customerPhone" type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="w-full mt-1 p-2 border " placeholder="Ej: 9988-7766" />
                    </div>
                  </>
                )}
                {orderType === 'domicilio' && (
                    <div className="p-3 border  bg-slate-50 mt-2">
                        <h3 className="font-bold mb-2 text-sm text-text-main">Costo de Envío</h3>
                        <div className="flex bg-gray-200  p-1 my-2">
                            {[{id: 'list', label: 'Seleccionar Zona'}, {id: 'manual', label: 'Ingreso Manual'}].map(method => (
                                <button type="button" key={method.id} onClick={() => setDeliveryMethod(method.id as 'list' | 'manual')} className={`w-full text-center text-xs font-bold p-1.5  transition-colors ${deliveryMethod === method.id ? 'bg-secondary text-primary shadow' : 'text-text-light hover:bg-gray-300'}`}>
                                    {method.label}
                                </button>
                            ))}
                        </div>
                        {deliveryMethod === 'list' ? (
                            <div>
                                <label htmlFor="zone-search" className="text-sm font-bold text-text-main">Buscar Barrio o Colonia:</label>
                                <input
                                    id="zone-search"
                                    list="zones-datalist"
                                    className="w-full mt-1 p-2 border "
                                    placeholder="Escriba para buscar..."
                                    onInput={(e) => {
                                        const selectedZoneName = (e.target as HTMLInputElement).value;
                                        const zone = DELIVERY_ZONES.find(z => z.name === selectedZoneName);
                                        setAddress(selectedZoneName);
                                        if (zone) {
                                            setDeliveryDetails({ cost: zone.price });
                                        }
                                    }}
                                    onChange={(e) => {
                                        if (e.target.value === '') {
                                            setAddress('');
                                            setDeliveryDetails({ cost: null });
                                        }
                                    }}
                                />
                                <datalist id="zones-datalist">
                                    {DELIVERY_ZONES.map(zone => (
                                        <option key={zone.name} value={zone.name} />
                                    ))}
                                </datalist>
                            </div>
                        ) : (
                            <div className="space-y-2 mt-2">
                                <div>
                                    <label htmlFor="manual-address" className="text-sm font-bold text-text-main">Dirección (Barrio/Colonia):</label>
                                    <input id="manual-address" type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full mt-1 p-2 border " placeholder="Colonia, calle, n° de casa..." />
                                </div>
                                <div>
                                    <label htmlFor="manual-cost" className="text-sm font-bold text-text-main">Costo de Envío (L):</label>
                                    <input
                                        id="manual-cost"
                                        type="number"
                                        className="w-full mt-1 p-2 border "
                                        placeholder="Ej: 60.00"
                                        onChange={(e) => {
                                            const cost = parseFloat(e.target.value);
                                            setDeliveryDetails({ cost: isNaN(cost) ? null : cost });
                                        }}
                                    />
                                    <p className="text-xs text-text-light mt-1">Para áreas lejanas, el costo sugerido es L 60.00 en adelante.</p>
                                </div>
                            </div>
                        )}
                        {deliveryDetails.cost !== null && (
                            <div className="mt-2 text-sm">
                                <p className="font-bold">Costo de Envío: {formatCurrency(deliveryDetails.cost)}</p>
                            </div>
                        )}
                    </div>
                )}
              </div>
            </div>
            <div className="flex-grow p-4 overflow-y-auto">
              {currentOrderItems.length === 0 ? (
                <p className="text-text-light text-center mt-8">Añada productos al pedido.</p>
              ) : (
                <ul className="space-y-3">
                  {currentOrderItems.map((item, index) => (
                    <li key={`${item.menuItem.id}-${index}`} className="flex items-center justify-between hover:bg-gray-50 p-2 ">
                      <div className="flex-grow cursor-pointer" onClick={() => setEditingItem(item)}>
                        <p className="font-bold">{item.menuItem.name}</p>
                        <p className="text-sm text-text-light">
                          L {(item.priceOverride ?? item.menuItem.price).toFixed(2)}
                          {item.priceOverride && <span className="text-danger ml-2">(Modificado)</span>}
                        </p>
                        {item.notes && <p className="text-xs text-info italic">Nota: {item.notes}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleUpdateItem({ ...item, quantity: item.quantity - 1 })} className="w-6 h-6  bg-gray-200 font-bold">-</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => handleUpdateItem({ ...item, quantity: item.quantity + 1 })} className="w-6 h-6  bg-gray-200 font-bold">+</button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="p-4 bg-gray-50 border-t">
              <div className="flex justify-between font-bold text-xl mb-4">
                <span>Total:</span>
                <span>{formatCurrency(currentTotal)}</span>
              </div>
              <button
                onClick={handleSubmitOrder}
                disabled={!isFormValid()}
                className="w-full bg-success text-white font-bold py-3  disabled:bg-gray-400 hover:bg-green-700 transition-colors"
              >
                Enviar Pedido a Cocina
              </button>
            </div>
        </div>
      </div>
    </div>
    {editingItem && (
        <EditItemModal 
            item={editingItem}
            allTaxes={taxes}
            onClose={() => setEditingItem(null)}
            onSave={(updatedItem) => {
                handleUpdateItem(updatedItem);
                setEditingItem(null);
            }}
        />
    )}
    </>
  );
};

// Modal Component
const EditItemModal: React.FC<{item: OrderItem, allTaxes: Tax[], onClose: () => void, onSave: (item: OrderItem) => void}> = ({ item, allTaxes, onClose, onSave }) => {
    const [price, setPrice] = useState(item.priceOverride ?? item.menuItem.price);
    const [notes, setNotes] = useState(item.notes ?? '');
    const [appliedTaxIds, setAppliedTaxIds] = useState(item.appliedTaxIds ?? []);

    const handleSave = () => {
        onSave({
            ...item,
            priceOverride: price !== item.menuItem.price ? price : undefined,
            notes,
            appliedTaxIds,
        });
    };

    const handleTaxToggle = (taxId: number) => {
        setAppliedTaxIds(prev => 
            prev.includes(taxId) ? prev.filter(id => id !== taxId) : [...prev, taxId]
        );
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white  shadow-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <h3 className="text-2xl font-bold font-display text-primary mb-4">Editar: {item.menuItem.name}</h3>
                <div className="space-y-4">
                    <div>
                        <label className="font-bold text-text-main">Precio (L)</label>
                        <input 
                            type="number" 
                            value={price}
                            onChange={(e) => setPrice(parseFloat(e.target.value))}
                            className="w-full mt-1 p-2 border "
                        />
                    </div>
                     <div>
                        <label className="font-bold text-text-main">Notas para Cocina</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="w-full mt-1 p-2 border "
                            placeholder="Ej: Sin cebolla, extra picante..."
                        />
                    </div>
                    <div>
                        <label className="font-bold text-text-main">Impuestos Aplicables</label>
                        <div className="mt-2 space-y-2 p-2 border  max-h-40 overflow-y-auto">
                            {allTaxes.map(tax => (
                                <label key={tax.id} className="flex items-center gap-3 cursor-pointer p-1">
                                    <input 
                                        type="checkbox" 
                                        checked={appliedTaxIds.includes(tax.id)}
                                        onChange={() => handleTaxToggle(tax.id)}
                                        className="h-5 w-5 rounded border-gray-300 text-primary focus:ring-secondary"
                                    />
                                    <span>{tax.name} ({(tax.rate * 100).toFixed(0)}%)</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-3">
                    <button onClick={onClose} className="bg-gray-200 text-text-main font-bold py-2 px-4  hover:bg-gray-300">Cancelar</button>
                    <button onClick={handleSave} className="bg-primary text-white font-bold py-2 px-4  hover:bg-slate-700">Guardar</button>
                </div>
            </div>
        </div>
    )
}


export default WaiterMode;