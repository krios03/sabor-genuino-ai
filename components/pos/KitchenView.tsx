


import React, { useMemo, useState, useEffect } from 'react';
import { useOrders } from '../../context/OrderContext';
import { Order, OrderStatus } from '../../types';
import { useAuth } from '../../context/AuthContext';

const ClockIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
  </svg>
);

const Clock = () => {
  const [time, setTime] = useState(new Date());
  const [isVisible, setIsVisible] = useState(() => {
    try {
      const saved = localStorage.getItem('kitchenClockVisible');
      return saved !== null ? JSON.parse(saved) : false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const timerId = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

  useEffect(() => {
    localStorage.setItem('kitchenClockVisible', JSON.stringify(isVisible));
  }, [isVisible]);

  return (
    <div className="fixed bottom-4 right-4 z-20 flex items-end gap-2">
      {isVisible && (
        <div className="bg-black/70 text-white px-4 py-2  shadow-lg">
          <p className="text-3xl font-bold font-display tabular-nums select-none">
            {time.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </p>
        </div>
      )}
      <button
        onClick={() => setIsVisible(!isVisible)}
        className={`p-2  shadow-lg transition-colors ${isVisible ? 'bg-black/70 text-white hover:bg-black/80' : 'bg-white text-primary hover:bg-gray-100'}`}
        title={isVisible ? "Ocultar reloj" : "Mostrar reloj"}
      >
        <ClockIcon className="w-6 h-6" />
      </button>
    </div>
  );
};


const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'nuevo':
        return 'bg-danger/80';
      case 'en espera':
      case 'en preparacion': // Added to style online orders in preparation
        return 'bg-info/80';
      case 'listo':
        return 'bg-success/80';
      default:
        return 'bg-gray-400';
    }
  };

const getOrderTitleForKitchen = (order: Order) => {
  switch(order.orderType) {
    case 'en-restaurante':
      return order.accountName ? `Mesa ${order.tableNumber} - ${order.accountName}` : `Mesa ${order.tableNumber}`;
    case 'recoger':
      return `PARA LLEVAR`;
    case 'domicilio':
      return `DOMICILIO`;
    default:
      return "Pedido";
  }
}

const OrderTicket: React.FC<{ 
  order: Order; 
  onUpdateStatus: (id: string, status: OrderStatus) => void;
  onToggleQuestion: (id: string) => void;
}> = ({ order, onUpdateStatus, onToggleQuestion }) => {
    const { currentUser } = useAuth();
    const timeSince = Math.round((Date.now() - order.timestamp) / 60000);
    
    const getNextAction = () => {
      switch (order.status) {
        case 'nuevo':
          return { handler: () => onUpdateStatus(order.id, 'en espera'), label: 'Preparar', className: 'bg-info hover:bg-blue-700' };
        case 'en espera':
          return { handler: () => onUpdateStatus(order.id, 'listo'), label: '¡Listo!', className: 'bg-success hover:bg-green-700' };
        case 'en preparacion':
          return { handler: () => onUpdateStatus(order.id, 'listo para recoger'), label: '¡Listo!', className: 'bg-success hover:bg-green-700' };
        default:
          return null;
      }
    };
    const nextAction = getNextAction();

    return (
        <div className={`bg-white shadow-xl  flex flex-col h-full transition-all duration-300 ${order.hasKitchenQuestion ? 'ring-4 ring-yellow-400 animate-pulse' : ''}`}>
            <header className={`p-3 -lg text-white font-bold flex justify-between items-center ${getStatusColor(order.status)}`}>
                <div>
                  <div className="text-xl">{getOrderTitleForKitchen(order)}</div>
                  {order.orderType !== 'en-restaurante' && <div className="text-sm font-normal">{order.customerName}</div>}
                </div>
                <div className="text-base text-right">Hace {timeSince} min</div>
            </header>
            <div className="p-4 flex-grow overflow-y-auto">
                <ul className="space-y-2">
                    {order.items.map(item => (
                        <li key={item.menuItem.id} className="border-b pb-2">
                            <p className="text-xl font-bold text-text-main">
                                {item.quantity}<span className="font-normal text-lg">x</span> {item.menuItem.name}
                            </p>
                            {item.notes && <p className="text-danger font-semibold text-base ml-6">** {item.notes}</p>}
                        </li>
                    ))}
                </ul>
            </div>
            {currentUser?.role !== 'mesero' && (
              <footer className="p-3 border-t flex gap-2">
                  <button 
                    onClick={() => onToggleQuestion(order.id)} 
                    className="flex-1 bg-yellow-400 text-black font-bold py-3  text-base md:text-lg hover:bg-yellow-500 transition-colors"
                    title="Marcar este pedido con una duda para que un mesero/gerente venga a aclarar."
                  >
                    {order.hasKitchenQuestion ? 'Duda Marcada' : 'Dudas'}
                  </button>
                  
                  {nextAction && (
                    <button 
                      onClick={nextAction.handler} 
                      className={`flex-1 text-white font-bold py-3  text-base md:text-lg transition-colors ${nextAction.className}`}
                    >
                      {nextAction.label}
                    </button>
                  )}
              </footer>
            )}
        </div>
    )
}

const KitchenView: React.FC = () => {
  const { orders, updateOrderStatus, toggleKitchenQuestion } = useOrders();

  const activeOrders = useMemo(() => {
    return orders
        .filter(o => 
            // Show dine-in orders that are new or in progress
            (o.orderType === 'en-restaurante' && (o.status === 'nuevo' || o.status === 'en espera')) ||
            // Only show online orders that have been accepted and are in preparation
            (o.orderType !== 'en-restaurante' && o.status === 'en preparacion')
        )
        .sort((a, b) => a.timestamp - b.timestamp);
  }, [orders]);
  
  return (
    <div className="relative p-4 h-[calc(100vh-64px)] overflow-y-auto bg-gray-200">
       <Clock />
       {activeOrders.length > 0 ? (
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {activeOrders.map(order => (
                <OrderTicket key={order.id} order={order} onUpdateStatus={updateOrderStatus} onToggleQuestion={toggleKitchenQuestion} />
            ))}
        </div>
       ) : (
        <div className="relative z-10 flex items-center justify-center h-full">
            <p className="text-3xl text-text-light text-center">No hay pedidos pendientes en la cocina.</p>
        </div>
       )}
    </div>
  );
};

export default KitchenView;