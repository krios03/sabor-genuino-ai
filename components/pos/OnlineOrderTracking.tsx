

import React, { useMemo, useEffect, useState, useRef } from 'react';
import { useOrders } from '../../context/OrderContext';
import { Order, OrderStatus } from '../../types';
import { NOTIFICATION_SOUND_URL } from '../../constants';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' }).format(amount);
};

// --- ICONS ---
const QuestionIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
  </svg>
);

const DeliveryIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.125-.504 1.125-1.125V14.25m-17.25 4.5v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 2.25 12v-1.5a3.375 3.375 0 0 0 3.375-3.375H15M12 14.25h-1.5a3.375 3.375 0 0 0-3.375-3.375V12m-4.5-3.375v-1.875a3.375 3.375 0 0 1 3.375-3.375h1.5A1.125 1.125 0 0 1 11.25 6v1.875m-1.5 3.375V6.375m0 3.375h1.5a3.375 3.375 0 0 0 3.375-3.375V6.375m0 3.375-1.5-1.5m1.5 1.5-1.5-1.5m0 0h3m-3 0h-3m3 0h-3m-3 0h3m3 0h3" />
    </svg>
);

const PickupIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.658-.463 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
    </svg>
);


const ChangeStatusModal: React.FC<{
  order: Order;
  onClose: () => void;
  onSave: (orderId: string, newStatus: OrderStatus, reason: string) => void;
}> = ({ order, onClose, onSave }) => {
  const [newStatus, setNewStatus] = useState<OrderStatus>(order.status);
  const [reason, setReason] = useState('');

  const allStatuses: { value: OrderStatus; label: string }[] = [
    { value: 'nuevo', label: 'Nuevo' },
    { value: 'en preparacion', label: 'En Preparación' },
    { value: 'listo para recoger', label: 'Listo para Recoger' },
    { value: 'enviado', label: 'Enviado' },
    { value: 'completado', label: 'Completado' },
    { value: 'cancelado', label: 'Cancelado' },
    { value: 'en espera', label: 'En Espera (Cocina)' },
    { value: 'listo', label: 'Listo (Cocina)' },
    { value: 'servido', label: 'Servido' },
    { value: 'pagado', label: 'Pagado' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      alert('Por favor, ingrese el motivo del cambio.');
      return;
    }
    onSave(order.id, newStatus, reason);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white  shadow-xl p-6 w-full max-w-md">
        <h3 className="text-xl font-bold font-display text-primary mb-4">Cambiar Estado del Pedido</h3>
        <p className="text-sm mb-4">Pedido de: <span className="font-semibold">{order.customerName}</span></p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="status-select" className="font-bold text-text-main">Nuevo Estado</label>
            <select
              id="status-select"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
              className="w-full mt-1 p-2 border  bg-white"
            >
              {allStatuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="reason-textarea" className="font-bold text-text-main">Motivo del Cambio</label>
            <textarea
              id="reason-textarea"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full mt-1 p-2 border "
              placeholder="Ej: El cliente llamó para cancelar."
              rows={3}
              required
            />
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="bg-gray-200 text-text-main font-bold py-2 px-4  hover:bg-gray-300">Cancelar</button>
            <button type="submit" className="bg-primary text-white font-bold py-2 px-4  hover:bg-slate-700">Guardar Cambios</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const OrderCard: React.FC<{ 
    order: Order, 
    isArchived: boolean,
    onUpdateStatus: (id: string, status: OrderStatus, reason?: string) => void,
    onUpdateDeliveryCost: (id: string, cost: number) => void,
    onOpenStatusModal: (order: Order) => void
}> = ({ order, isArchived, onUpdateStatus, onUpdateDeliveryCost, onOpenStatusModal }) => {
    const totalTimeSince = Math.round((Date.now() - order.timestamp) / 60000);
    const currentStatusEntry = order.statusHistory?.slice(-1)[0];
    const timeInCurrentStatus = currentStatusEntry ? Math.round((Date.now() - currentStatusEntry.timestamp) / 60000) : totalTimeSince;

    const [isEditingCost, setIsEditingCost] = useState(false);
    const [newCost, setNewCost] = useState(order.deliveryCost || 0);
    
    const nextActions: { status: OrderStatus, label: string, color: string }[] = useMemo(() => {
        switch (order.status) {
            case 'nuevo':
                return [{ status: 'en preparacion', label: 'Aceptar y Preparar', color: 'bg-info hover:bg-blue-700' }];
            case 'en preparacion':
                if (order.orderType === 'domicilio') {
                    return [{ status: 'enviado', label: 'Marcar como Enviado', color: 'bg-purple-600 hover:bg-purple-700' }];
                }
                return [{ status: 'listo para recoger', label: 'Listo para Recoger', color: 'bg-amber-500 hover:bg-amber-600' }];
            case 'enviado':
            case 'listo para recoger':
                 return [{ status: 'completado', label: 'Completar Pedido', color: 'bg-success hover:bg-green-700' }];
            default:
                return [];
        }
    }, [order.status, order.orderType]);
    
    const handleUpdateCost = () => {
        onUpdateDeliveryCost(order.id, newCost);
        setIsEditingCost(false);
    }

    return (
        <div className={`relative bg-white  shadow-md border-l-4 border-primary p-4 space-y-3 transition-all duration-300 ${isArchived ? 'opacity-60 grayscale' : ''}`}>
            {order.hasKitchenQuestion && (
              <div className="absolute top-2 right-2 text-amber-500" title="La cocina tiene una duda sobre este pedido">
                <span className="animate-ping absolute inline-flex h-full w-full  bg-amber-400 opacity-75"></span>
                <QuestionIcon className="relative h-6 w-6"/>
              </div>
            )}
            <div className="flex justify-between items-start">
                <div>
                    <div className="flex items-center gap-2">
                        {order.orderType === 'domicilio' ? <DeliveryIcon className="h-6 w-6 text-blue-600 flex-shrink-0" /> : <PickupIcon className="h-6 w-6 text-green-600 flex-shrink-0" />}
                        <h3 className="font-bold text-lg">{order.recipientName || order.customerName}</h3>
                    </div>
                    {order.recipientName && <p className="text-xs text-gray-500 pl-8">Pedido por: {order.customerName}</p>}
                    
                    <div className="flex items-center flex-wrap gap-2 mt-1 pl-8">
                        <span className={`text-xs font-bold px-2 py-0.5  ${order.orderType === 'domicilio' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                            {order.orderType === 'domicilio' ? 'A Domicilio' : 'Para Recoger'}
                        </span>
                        {isArchived && (
                            <span className={`text-xs font-bold px-2 py-0.5  ${order.status === 'completado' ? 'bg-success text-white' : 'bg-danger text-white'}`}>
                                {order.status === 'completado' ? 'Completado' : 'Cancelado'}
                            </span>
                        )}
                    </div>
                </div>
                <div className="text-right flex flex-col items-end flex-shrink-0 ml-2">
                    <div className="text-xs text-text-light">
                      <p>Total: {totalTimeSince} min</p>
                      <p className="font-semibold text-text-main">Estado: {timeInCurrentStatus} min</p>
                    </div>
                    {!isArchived &&
                        <button onClick={() => onOpenStatusModal(order)} className="text-xs text-info font-semibold hover:underline mt-1">
                          Cambiar estado
                        </button>
                    }
                </div>
            </div>
             {order.address && (
                <div className="text-sm bg-gray-100 p-2 ">
                    <p className="font-bold">Dirección:</p>
                    <p>{order.address}</p>
                    <p className="font-semibold">{order.recipientPhone || order.customerPhone}</p>
                </div>
            )}
            <ul className="text-sm border-t border-b py-2 space-y-1">
                {order.items.map(item => (
                    <li key={item.menuItem.id} className="flex justify-between">
                        <span>{item.quantity}x {item.menuItem.name}</span>
                        <span className="font-semibold">{formatCurrency((item.priceOverride ?? item.menuItem.price) * item.quantity)}</span>
                    </li>
                ))}
            </ul>

            {order.orderType === 'domicilio' && (
                <div className="text-sm bg-gray-100 p-2 ">
                    <div className="flex justify-between items-center">
                        <p className="font-bold">Costo de Envío:</p>
                        {isEditingCost ? (
                            <div className="flex items-center gap-1">
                                <span className="font-bold">L</span>
                                <input 
                                    type="number" 
                                    value={newCost}
                                    onChange={(e) => setNewCost(parseFloat(e.target.value) || 0)}
                                    className="w-20 p-1 border  text-right"
                                    autoFocus
                                    onKeyDown={(e) => e.key === 'Enter' && handleUpdateCost()}
                                />
                            </div>
                        ) : (
                            <p className="font-semibold">{formatCurrency(order.deliveryCost || 0)}</p>
                        )}
                    </div>
                    {!isArchived && (isEditingCost ? (
                        <div className="flex justify-end gap-2 mt-2">
                            <button onClick={() => setIsEditingCost(false)} className="text-xs font-semibold hover:underline">Cancelar</button>
                            <button onClick={handleUpdateCost} className="text-xs bg-success text-white font-semibold px-2 py-0.5  hover:bg-green-700">Guardar</button>
                        </div>
                    ) : (
                        <div className="flex justify-end mt-1">
                            <button onClick={() => setIsEditingCost(true)} className="text-xs text-info font-semibold hover:underline">
                                {order.deliveryCost ? 'Editar Costo' : 'Añadir Costo'}
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <p className="font-bold text-right">Total: {formatCurrency(order.total)}</p>
            {!isArchived && 
                <div className="flex flex-col gap-2 pt-2">
                    {nextActions.map(action => (
                        <button key={action.status} onClick={() => onUpdateStatus(order.id, action.status)} className={`w-full text-white font-bold py-2  transition-colors ${action.color}`}>
                            {action.label}
                        </button>
                    ))}
                    <button onClick={() => onUpdateStatus(order.id, 'cancelado', 'Cancelado desde panel de seguimiento')} className="w-full bg-gray-200 text-danger font-bold py-1 text-sm  hover:bg-gray-300">
                        Cancelar
                    </button>
                </div>
            }
        </div>
    );
};

const OnlineOrderTracking: React.FC = () => {
    const { orders, updateOrderStatus, updateDeliveryCost } = useOrders();
    const notificationAudio = useRef<HTMLAudioElement | null>(null);
    const seenNewOrders = useRef<Set<string>>(new Set());
    const [editingStatusOrder, setEditingStatusOrder] = useState<Order | null>(null);

    const onlineOrders = useMemo(() => {
        return orders.filter(o => (o.orderType === 'recoger' || o.orderType === 'domicilio') && o.status !== 'pagado')
            .sort((a, b) => a.timestamp - b.timestamp);
    }, [orders]);

    useEffect(() => {
      notificationAudio.current = new Audio(NOTIFICATION_SOUND_URL);
      // Populate seen orders on initial load to prevent sound on refresh
      onlineOrders.forEach(o => seenNewOrders.current.add(o.id));
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const newOrders = onlineOrders.filter(o => o.status === 'nuevo' && !seenNewOrders.current.has(o.id));
        if (newOrders.length > 0) {
            notificationAudio.current?.play().catch(e => console.error("Error playing notification sound:", e));
            newOrders.forEach(o => seenNewOrders.current.add(o.id));
        }
    }, [onlineOrders]);


    const columns: { title: string, statuses: OrderStatus[] }[] = [
        { title: 'Nuevos Pedidos', statuses: ['nuevo'] },
        { title: 'En Preparación', statuses: ['en preparacion'] },
        { title: 'Listos / Enviados', statuses: ['listo para recoger', 'enviado'] },
        { title: 'Completados / Cancelados', statuses: ['completado', 'cancelado'] }
    ];

    return (
        <>
            <div className="h-[calc(100vh-64px)] flex overflow-x-auto bg-gray-100 p-2 md:p-4 space-x-4">
                {columns.map(column => {
                    const isArchivedColumn = column.statuses.includes('completado') || column.statuses.includes('cancelado');
                    const filteredOrders = onlineOrders.filter(o => column.statuses.includes(o.status));
                    return (
                        <div key={column.title} className="bg-slate-200  p-3 w-72 md:w-96 flex-shrink-0 flex flex-col">
                            <h2 className="font-bold text-xl text-primary mb-4 sticky top-0">{column.title} ({filteredOrders.length})</h2>
                            <div className="space-y-4 overflow-y-auto flex-grow pr-1">
                                {filteredOrders.map(order => (
                                <OrderCard 
                                        key={order.id} 
                                        order={order} 
                                        isArchived={isArchivedColumn}
                                        onUpdateStatus={updateOrderStatus} 
                                        onUpdateDeliveryCost={updateDeliveryCost}
                                        onOpenStatusModal={setEditingStatusOrder}
                                    />
                                ))}
                            </div>
                        </div>
                    )
                })}
            </div>
            {editingStatusOrder && (
                <ChangeStatusModal
                    order={editingStatusOrder}
                    onClose={() => setEditingStatusOrder(null)}
                    onSave={updateOrderStatus}
                />
            )}
        </>
    );
};

export default OnlineOrderTracking;
