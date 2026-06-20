
import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { RESTAURANT_WHATSAPP_NUMBER } from '../constants';
import { useMenu } from '../context/MenuContext';
import { useConfig } from '../context/ConfigContext';
import { useOrders } from '../context/OrderContext';
import { MenuItem, OrderItem, OrderType, PaymentMethod, Order } from '../types';
import { LogoIcon } from '../components/icons/LogoIcon';
import Chatbot from '../components/chatbot/Chatbot';
import { calculateDrivingDistance, loadGoogleMapsScript } from '../services/mapsService';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' }).format(amount);
};

const CustomerMenuItemCard: React.FC<{ item: MenuItem, onAddToCart: (item: MenuItem) => void }> = ({ item, onAddToCart }) => (
  <div className="bg-white shadow-lg overflow-hidden flex flex-col">
    <img src={item.image} alt={item.name} className="w-full h-48 object-cover" />
    <div className="p-4 flex flex-col flex-grow">
      <h3 className="text-xl font-bold font-display uppercase tracking-wide text-primary">{item.name}</h3>
      <p className="text-text-main/70 text-sm my-2 flex-grow">{item.description}</p>
      <div className="flex justify-between items-center mt-4">
        <span className="text-lg font-bold text-primary">{formatCurrency(item.price)}</span>
        <button onClick={() => onAddToCart(item)} className="bg-primary text-secondary font-bold py-2 px-4 uppercase tracking-wider hover:bg-primary-hover transition-colors">
          Añadir
        </button>
      </div>
    </div>
  </div>
);

interface CustomerOrderingPageProps {
  navigate: (path: string) => void;
}

const CustomerOrderingPage: React.FC<CustomerOrderingPageProps> = ({ navigate }) => {
  const { menuItems } = useMenu();
  const { taxes, restaurantLocation, deliveryConfig, categories } = useConfig();
  const { addOrder } = useOrders();
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [view, setView] = useState<'menu' | 'checkout' | 'confirmation'>('menu');
  const [filter, setFilter] = useState<string | 'all'>('all');

  // Checkout form state
  const [orderType, setOrderType] = useState<OrderType>('recoger');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('efectivo');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [whatsappLink, setWhatsappLink] = useState('');

  // Recipient state
  const [isForSomeoneElse, setIsForSomeoneElse] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  
  // Delivery state
  const [deliveryMethod, setDeliveryMethod] = useState<'auto' | 'manual'>('auto');
  const [deliveryDetails, setDeliveryDetails] = useState<{ distance: number | null, cost: number | null, duration: string | null }>({ distance: null, cost: null, duration: null });
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [manualLocation, setManualLocation] = useState<{lat: number, lng: number} | null>(null);

  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null); // google.maps.Map
  const markerInstance = useRef<any>(null); // google.maps.Marker
  const autocompleteInputRef = useRef<HTMLInputElement>(null);
  const autocompleteInstance = useRef<any>(null); // google.maps.places.Autocomplete


  const handleAddToCart = (item: MenuItem, quantityToAdd: number = 1) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(i => i.menuItem.id === item.id);
      if (existingItem) {
        return prevCart.map(i => i.menuItem.id === item.id ? { ...i, quantity: i.quantity + quantityToAdd } : i);
      }
      return [...prevCart, { menuItem: item, quantity: quantityToAdd, paidQuantity: 0 }];
    });
  };

  const handleAddToCartByName = (itemName: string, quantity: number = 1): string => {
    const itemToAdd = menuItems.find(item => item.name.trim().toLowerCase() === itemName.trim().toLowerCase());
    if (itemToAdd) {
        handleAddToCart(itemToAdd, quantity);
        return `He añadido ${quantity}x ${itemToAdd.name} a tu carrito.`;
    } else {
        const availableItems = menuItems.map(i => i.name).join(', ');
        return `Lo siento, no pude encontrar "${itemName}" en el menú. Los platos disponibles son: ${availableItems}. ¿Puedes verificar el nombre?`;
    }
  };


  const handleUpdateQuantity = (itemId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      setCart(prevCart => prevCart.filter(item => item.menuItem.id !== itemId));
    } else {
      setCart(prevCart =>
        prevCart.map(item =>
          item.menuItem.id === itemId ? { ...item, quantity: newQuantity } : item
        )
      );
    }
  };
  
  const primaryTax = useMemo(() => taxes.find(t => t.name.toUpperCase().includes('ISV')) || taxes[0] || { id: 0, rate: 0, name: 'Impuesto' }, [taxes]);

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0), [cart]);
  const taxAmount = subtotal * primaryTax.rate;
  const total = subtotal + taxAmount + (deliveryDetails.cost || 0);

  const nonEmptyCategories = useMemo(() =>
    categories.filter(cat => menuItems.some(item => item.category === cat)),
  [categories, menuItems]);

  const filteredItems = useMemo(() => 
    filter === 'all' ? menuItems : menuItems.filter(item => item.category === filter),
  [filter, menuItems]);

  const calculateDeliveryCost = useCallback(async (location: {lat: number, lng: number}) => {
    setIsLocating(true);
    setLocationError('');
    setDeliveryDetails({ distance: null, cost: null, duration: null });
    
    try {
      const { distanceKm, durationText } = await calculateDrivingDistance(location, restaurantLocation);
      const sortedTiers = [...deliveryConfig.tiers].sort((a,b) => a.fromKm - b.fromKm);
      const matchingTier = sortedTiers.find(tier => distanceKm > tier.fromKm && distanceKm <= tier.toKm);
      let cost: number | null = null;
      if (matchingTier) cost = matchingTier.cost;
      else if (sortedTiers.length > 0 && distanceKm <= sortedTiers[0].fromKm) cost = deliveryConfig.baseFee;
      
      if (cost !== null) {
        setDeliveryDetails({ distance: distanceKm, cost, duration: durationText });
      } else {
        setLocationError(deliveryConfig.outOfZoneMessage);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error desconocido.';
      setLocationError(`Error al calcular la ruta: ${errorMessage}`);
      console.error(error);
    } finally {
      setIsLocating(false);
    }
  }, [restaurantLocation, deliveryConfig]);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('La geolocalización no es soportada por tu navegador.');
      return;
    }

    setIsLocating(true);
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        calculateDeliveryCost({ lat: latitude, lng: longitude });
      },
      (error) => {
        setIsLocating(false);
        let message = 'No se pudo obtener tu ubicación. ';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message += 'Has denegado el permiso de ubicación. Por favor, actívalo en la configuración de tu navegador y vuelve a intentarlo.';
            break;
          case error.POSITION_UNAVAILABLE:
            message += 'No pudimos detectar tu ubicación automáticamente. Esto puede ser por falta de señal GPS o Wi-Fi. Por favor, usa la opción de ingresar tu dirección manualmente.';
            setDeliveryMethod('manual');
            break;
          case error.TIMEOUT:
            message += 'La solicitud para obtener la ubicación ha caducado. Por favor, intenta de nuevo o ingresa tu dirección manualmente.';
            setDeliveryMethod('manual');
            break;
          default:
            message += 'Ocurrió un error desconocido. Intenta ingresando tu dirección manualmente.';
            setDeliveryMethod('manual');
            break;
        }
        setLocationError(message);
      }
    );
  };

  const initMap = useCallback(async () => {
    try {
        await loadGoogleMapsScript();
        if (mapRef.current && window.google && !mapInstance.current) { // Prevent re-initialization
            mapInstance.current = new window.google.maps.Map(mapRef.current, {
                center: restaurantLocation,
                zoom: 15,
                disableDefaultUI: true,
            });

            markerInstance.current = new window.google.maps.Marker({
                map: mapInstance.current,
                position: restaurantLocation,
                draggable: true,
            });

            markerInstance.current.addListener('dragend', () => {
                const newPos = markerInstance.current.getPosition();
                setManualLocation({ lat: newPos.lat(), lng: newPos.lng() });
                if (autocompleteInputRef.current) autocompleteInputRef.current.value = 'Ubicación seleccionada en el mapa';
            });

            if (autocompleteInputRef.current) {
                autocompleteInstance.current = new window.google.maps.places.Autocomplete(
                    autocompleteInputRef.current,
                    { types: ['address'], componentRestrictions: { country: 'hn' } }
                );

                autocompleteInstance.current.addListener('place_changed', () => {
                    const place = autocompleteInstance.current.getPlace();
                    if (place.geometry) {
                        mapInstance.current.setCenter(place.geometry.location);
                        markerInstance.current.setPosition(place.geometry.location);
                        setManualLocation({
                            lat: place.geometry.location.lat(),
                            lng: place.geometry.location.lng()
                        });
                    }
                });
            }
        }
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error desconocido.';
        setLocationError(`Error al cargar el mapa: ${errorMessage}`);
        console.error(error);
    }
  }, [restaurantLocation]);

  useEffect(() => {
      if (orderType === 'domicilio' && deliveryMethod === 'manual') {
          initMap();
      }
  }, [orderType, deliveryMethod, initMap]);


  const generateWhatsAppLink = () => {
    const orderTypeLabels = { 'recoger': 'Pasar a Recoger', 'domicilio': 'A Domicilio', 'en-restaurante': 'Consumir en Restaurante' };
    const paymentMethodLabels = { 'efectivo': 'Efectivo', 'tarjeta': 'Tarjeta' };

    let message = `¡Hola SiguaPollos! 👋 Me gustaría hacer el siguiente pedido:\n\n`;
    message += `*Cliente (quien ordena):* ${customerName}\n`;
    message += `*Teléfono:* ${customerPhone}\n`;
    message += `*Tipo de Pedido:* ${orderTypeLabels[orderType]}\n`;
    if (orderType === 'domicilio') {
      if(isForSomeoneElse){
          message += `\n*-- DATOS DE ENTREGA --*\n`
          message += `*Recibe:* ${recipientName}\n`;
          if(recipientPhone) message += `*Teléfono (recibe):* ${recipientPhone}\n`;
      }
      message += `*Dirección:* ${address}\n`;
    }
    message += `\n*MI PEDIDO:*\n`;
    message += cart.map(item => `   - ${item.quantity}x ${item.menuItem.name}`).join('\n');
    message += `\n\n--------------------\n`;
    message += `*Subtotal:* ${formatCurrency(subtotal)}\n`;
    message += `*${primaryTax.name} (${(primaryTax.rate * 100).toFixed(0)}%):* ${formatCurrency(taxAmount)}\n`;
    
    if (orderType === 'domicilio') {
      if (deliveryDetails.cost !== null && deliveryDetails.cost > 0) {
        message += `*Envío (${deliveryDetails.distance?.toFixed(1)} km):* ${formatCurrency(deliveryDetails.cost)}\n`;
      } else {
        message += `*Costo de Envío:* _Será calculado y añadido al total. Le contactaremos para confirmar._\n`;
      }
    }

    message += `*TOTAL A PAGAR:* *${formatCurrency(total)}*\n`;
    if (orderType === 'domicilio' && (deliveryDetails.cost === null || deliveryDetails.cost === 0)) {
        message += `_(Total no incluye envío)_\n`;
    }
    message += `*Método de Pago:* ${paymentMethodLabels[paymentMethod]}\n\n`;
    message += `¡Muchas gracias! Espero su confirmación.`;

    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${RESTAURANT_WHATSAPP_NUMBER}?text=${encodedMessage}`;
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if(cart.length === 0) return;

    const newOrder: Omit<Order, 'total'> & {total?: number} = {
        id: `WEB-${Date.now()}`,
        orderType,
        customerName,
        customerPhone,
        address: orderType === 'domicilio' ? address : undefined,
        paymentMethod,
        items: cart,
        status: 'nuevo',
        timestamp: Date.now(),
        appliedTaxIds: primaryTax.id ? [primaryTax.id] : [],
        deliveryCost: deliveryDetails.cost ?? undefined,
        recipientName: isForSomeoneElse ? recipientName : undefined,
        recipientPhone: isForSomeoneElse ? recipientPhone : undefined,
        paidAmount: 0,
    };
    
    const calculatedTotal = subtotal + taxAmount + (deliveryDetails.cost || 0);
    const finalOrder: Order = { ...newOrder, total: calculatedTotal };

    addOrder(finalOrder, 0);

    const link = generateWhatsAppLink();
    setWhatsappLink(link);
    setView('confirmation');
  };

  const cartItemCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  if (view === 'checkout' || view === 'confirmation') {
    return (
       <div className="bg-background min-h-screen">
        <header className="bg-primary text-white p-4 shadow-lg">
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
                <LogoIcon className="h-8 w-8 text-secondary" />
                <span className="text-xl font-display font-bold">
                    {view === 'checkout' ? 'Confirmar Pedido' : 'Pedido Enviado'}
                </span>
            </div>
            {view === 'checkout' && (
                <button 
                    onClick={() => setView('menu')} 
                    className="bg-slate-700 text-white font-bold py-2 px-4  hover:bg-slate-600 transition-colors flex items-center gap-2"
                    aria-label="Volver al menú"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
                    </svg>
                    <span>Volver al Menú</span>
                </button>
            )}
          </div>
        </header>
        <main className="container mx-auto p-4 md:p-8">
            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Order Summary */}
                <div className="bg-white p-6  shadow-md md:sticky md:top-24 h-fit">
                     <h2 className="text-2xl font-bold font-display text-primary border-b pb-2 mb-4">Resumen del Pedido</h2>
                     <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                        {cart.map(item => (
                            <div key={item.menuItem.id} className="flex justify-between items-center">
                                <div>
                                    <p className="font-bold">{item.menuItem.name}</p>
                                    <p className="text-sm text-gray-600">{formatCurrency(item.menuItem.price)}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                     <button onClick={() => handleUpdateQuantity(item.menuItem.id, item.quantity - 1)} className="w-6 h-6  bg-gray-200 font-bold">-</button>
                                     <span>{item.quantity}</span>
                                     <button onClick={() => handleUpdateQuantity(item.menuItem.id, item.quantity + 1)} className="w-6 h-6  bg-gray-200 font-bold">+</button>
                                </div>
                            </div>
                        ))}
                     </div>
                     <div className="border-t mt-4 pt-4 space-y-2 font-semibold">
                        <div className="flex justify-between"><span>Subtotal:</span><span>{formatCurrency(subtotal)}</span></div>
                        <div className="flex justify-between"><span>{primaryTax.name} ({(primaryTax.rate * 100).toFixed(0)}%):</span><span>{formatCurrency(taxAmount)}</span></div>
                        {deliveryDetails.cost !== null && <div className="flex justify-between"><span>Envío:</span><span>{formatCurrency(deliveryDetails.cost)}</span></div>}
                        <div className="flex justify-between text-xl font-bold text-primary"><span>Total:</span><span>{formatCurrency(total)}</span></div>
                     </div>
                </div>

                {/* Form or Confirmation */}
                <div className="bg-white p-6  shadow-md">
                    {view === 'checkout' ? (
                        <form onSubmit={handleSubmitOrder}>
                            <h2 className="text-2xl font-bold font-display text-primary mb-4">Tus Datos</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="font-bold">Tipo de Pedido</label>
                                    <select value={orderType} onChange={e => { setOrderType(e.target.value as OrderType); setDeliveryDetails({ distance: null, cost: null, duration: null }); setLocationError('') }} className="w-full mt-1 p-2 border ">
                                        <option value="recoger">Pasar a Recoger</option>
                                        <option value="domicilio">A Domicilio</option>
                                    </select>
                                </div>
                                 <div>
                                    <label className="font-bold">Tu Nombre (para el recibo)</label>
                                    <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Nombre y Apellido" className="w-full mt-1 p-2 border " required />
                                </div>
                                <div>
                                    <label className="font-bold">Tu Teléfono (WhatsApp)</label>
                                    <input type="tel" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="9988-7766" className="w-full mt-1 p-2 border " required />
                                </div>

                                {orderType === 'domicilio' && (
                                    <>
                                        <div className="p-4 border  bg-slate-50">
                                            <h3 className="font-bold mb-2">Dirección de Entrega</h3>
                                            <div className="flex bg-gray-200  p-1 my-2">
                                                {[{id: 'auto', label: 'Mi Ubicación Actual'}, {id: 'manual', label: 'Ingresar Dirección'}].map(method => (
                                                    <button type="button" key={method.id} onClick={() => setDeliveryMethod(method.id as 'auto' | 'manual')} className={`w-full text-center text-sm font-bold p-2  transition-colors ${deliveryMethod === method.id ? 'bg-secondary text-primary shadow' : 'text-gray-700 hover:bg-gray-300'}`}>
                                                        {method.label}
                                                    </button>
                                                ))}
                                            </div>

                                            {deliveryMethod === 'auto' ? (
                                                <button type="button" onClick={handleGetLocation} disabled={isLocating} className="w-full bg-info text-white font-semibold py-2 px-3  hover:bg-blue-700 disabled:bg-gray-400 mt-2">
                                                    {isLocating ? 'Obteniendo...' : 'Usar mi Ubicación Actual'}
                                                </button>
                                            ) : (
                                                <div className="space-y-2 mt-2">
                                                    <input ref={autocompleteInputRef} type="text" placeholder="Buscar dirección..." className="w-full p-2 border " />
                                                    <div ref={mapRef} className="w-full h-48 bg-gray-300 "></div>
                                                    <button type="button" onClick={() => manualLocation && calculateDeliveryCost(manualLocation)} disabled={isLocating || !manualLocation} className="w-full bg-info text-white font-semibold py-2 px-3  hover:bg-blue-700 disabled:bg-gray-400">
                                                        {isLocating ? 'Calculando...' : 'Confirmar Dirección y Calcular'}
                                                    </button>
                                                </div>
                                            )}

                                            {deliveryDetails.cost !== null && (
                                                <div className="mt-2 text-sm">
                                                    <p>Distancia: ~{deliveryDetails.distance?.toFixed(1)} km (<span className="font-semibold">{deliveryDetails.duration}</span>)</p>
                                                    <p className="font-bold">Costo de Envío: {formatCurrency(deliveryDetails.cost)}</p>
                                                </div>
                                            )}
                                            {locationError && <p className="text-danger text-xs mt-1">{locationError}</p>}
                                        </div>
                                        <div>
                                            <label className="font-bold">Dirección Escrita (para referencia)</label>
                                            <input type="text" value={address} onChange={e => setAddress(e.target.value)} placeholder="Colonia, calle, n° de casa..." className="w-full mt-1 p-2 border " required />
                                        </div>
                                    </>
                                )}

                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="checkbox" checked={isForSomeoneElse} onChange={(e) => setIsForSomeoneElse(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-secondary"/>
                                        <span className="font-semibold">Este pedido es para otra persona</span>
                                    </label>
                                    {isForSomeoneElse && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-amber-50 ">
                                             <div>
                                                <label className="font-bold text-sm">Nombre de quien recibe</label>
                                                <input type="text" value={recipientName} onChange={e => setRecipientName(e.target.value)} className="w-full mt-1 p-2 border " required={isForSomeoneElse} />
                                            </div>
                                             <div>
                                                <label className="font-bold text-sm">Teléfono (opcional)</label>
                                                <input type="tel" value={recipientPhone} onChange={e => setRecipientPhone(e.target.value)} className="w-full mt-1 p-2 border " />
                                            </div>
                                        </div>
                                    )}
                                </div>
                                
                                <div>
                                    <label className="font-bold">Método de Pago</label>
                                    <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value as PaymentMethod)} className="w-full mt-1 p-2 border ">
                                        <option value="efectivo">Efectivo</option>
                                        <option value="tarjeta">Tarjeta (POS a domicilio/restaurante)</option>
                                    </select>
                                </div>
                                <button type="submit" className="w-full bg-success text-white font-bold py-3  text-lg hover:bg-green-700 transition-colors">Confirmar y Enviar Pedido</button>
                            </div>
                        </form>
                    ) : (
                        <div className="text-center flex flex-col justify-center h-full">
                             <h2 className="text-2xl font-bold font-display text-success mb-4">¡Pedido Recibido!</h2>
                             <p className="text-gray-600 mb-6">Hemos enviado tu pedido a nuestro sistema. Si deseas, tambien puedes enviarlo a nuestro WhatsApp para confirmacion directa.</p>
                             <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="w-full bg-green-500 text-white font-bold py-4 px-6  text-lg hover:bg-green-600 transition-colors inline-block">
                                Enviar Copia por WhatsApp
                             </a>
                             <button type="button" onClick={() => { setView('menu'); setCart([]); setDeliveryDetails({distance: null, cost: null, duration: null}); }} className="w-full text-center mt-4 text-gray-600 hover:text-primary">Hacer un nuevo pedido</button>
                        </div>
                    )}
                </div>
            </div>
        </main>
       </div>
    )
  }

  return (
    <div className="bg-surface-dark min-h-screen">
      <header className="bg-surface-dark text-secondary p-4 shadow-lg sticky top-0 z-20 border-b-2 border-primary">
        <div className="container mx-auto flex justify-between items-center">
            <div className="flex items-center gap-2">
                <LogoIcon className="h-8 w-8 text-primary" />
                <img src="/logo-siguapollos.png" alt="SiguaPollos" className="h-10 w-10 object-cover inline mr-2" /><span className="text-secondary text-xl font-display font-bold uppercase tracking-wide">SiguaPollos</span>
            </div>
            <button onClick={() => setView('checkout')} className="relative bg-primary text-secondary font-bold py-2 px-4 uppercase tracking-wider hover:bg-primary-hover transition-all duration-300">
                <span>Ver Carrito</span>
                {cartItemCount > 0 && <span className="absolute -top-2 -right-2 bg-danger text-white text-xs font-bold h-6 w-6 flex items-center justify-center">{cartItemCount}</span>}
            </button>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-8">
        <div className="text-center mb-12">
            <h1 className="text-5xl md:text-7xl font-display font-bold uppercase tracking-wider text-primary mb-2">Nuestro Menú</h1>
            <p className="text-lg text-secondary/90">Elige tus platos favoritos y ordena en línea.</p>
        </div>
        
        <div className="flex justify-center flex-wrap gap-2 md:gap-4 mb-12">
          {['all', ...nonEmptyCategories].map(category => (
            <button
              key={category}
              onClick={() => setFilter(category as string | 'all')}
              className={`px-4 py-2 text-sm md:text-base font-semibold uppercase tracking-wide transition-all duration-300 ${
                filter === category ? 'bg-primary text-secondary' : 'bg-white/15 text-secondary hover:bg-white/25'
              }`}
            >
              {category === 'all' ? 'Todos' : category}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map(item => (
                <CustomerMenuItemCard key={item.id} item={item} onAddToCart={() => handleAddToCart(item, 1)} />
            ))}
        </div>
      </main>
       <footer className="bg-primary text-secondary/60 text-center p-4 mt-8">
            <p>&copy; {new Date().getFullYear()} SiguaPollos. Todos los derechos reservados.</p>
            <button 
              onClick={() => navigate('/pos')}
              className="text-xs text-secondary/60 hover:text-secondary underline"
            >
              Acceso Personal
            </button>
        </footer>
        <Chatbot addToCartByName={handleAddToCartByName} />
    </div>
  );
};

export default CustomerOrderingPage;