
import React, { useState, useMemo, useRef } from 'react';
import { useOrders } from '../../context/OrderContext';
import { Order, OrderItem } from '../../types';
import Receipt from './Receipt';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' }).format(amount);
};

const ReceiptModal: React.FC<{ order: Order, onClose: () => void }> = ({ order, onClose }) => {
    const receiptRef = useRef<HTMLDivElement>(null);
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
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white  p-6 flex flex-col items-center">
                <h2 className="text-xl font-bold font-display text-primary mb-4">Recibo del Pedido</h2>
                <div className="border p-2 bg-gray-100 overflow-y-auto max-h-96">
                   <div ref={receiptRef}><Receipt order={order} /></div>
                </div>
                <div className="flex gap-4 mt-4">
                    <button onClick={handlePrint} className="bg-info text-white font-bold py-2 px-4 ">Imprimir</button>
                    <button onClick={onClose} className="bg-primary text-white font-bold py-2 px-4 ">Cerrar</button>
                </div>
            </div>
        </div>
    )
}

const OrderHistoryView: React.FC = () => {
    const { orders } = useOrders();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    const archivedOrders = useMemo(() => {
        return [...orders]
            .filter(o => ['pagado', 'completado', 'cancelado'].includes(o.status))
            .sort((a, b) => b.timestamp - a.timestamp);
    }, [orders]);
    
    const filteredOrders = useMemo(() => {
        if (!searchTerm) return archivedOrders;
        const lowercasedFilter = searchTerm.toLowerCase();
        return archivedOrders.filter(order =>
            order.id.toLowerCase().includes(lowercasedFilter) ||
            order.customerName.toLowerCase().includes(lowercasedFilter)
        );
    }, [archivedOrders, searchTerm]);

    return (
        <div className="p-6 bg-gray-100 min-h-full">
            <h1 className="text-3xl font-bold font-display text-primary mb-4">Historial de Pedidos</h1>
            <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por ID de orden o nombre de cliente..."
                className="w-full max-w-lg p-3 mb-6 border-2 "
            />
            <div className="bg-white shadow-md  overflow-hidden">
                <table className="min-w-full leading-normal">
                    <thead>
                        <tr className="bg-gray-100 text-left text-gray-600 uppercase text-sm">
                            <th className="px-5 py-3">Fecha</th>
                            <th className="px-5 py-3">ID Pedido</th>
                            <th className="px-5 py-3">Cliente</th>
                            <th className="px-5 py-3">Total</th>
                            <th className="px-5 py-3">Estado</th>
                            <th className="px-5 py-3">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOrders.map(order => (
                            <tr key={order.id} className="hover:bg-gray-50 border-b">
                                <td className="px-5 py-4 text-sm">{new Date(order.timestamp).toLocaleString()}</td>
                                <td className="px-5 py-4 text-sm font-mono">{order.id}</td>
                                <td className="px-5 py-4 text-sm">{order.customerName}</td>
                                <td className="px-5 py-4 text-sm font-semibold">{formatCurrency(order.total)}</td>
                                <td className="px-5 py-4 text-sm">
                                    <span className={`font-bold px-2 py-1  text-xs ${order.status === 'cancelado' ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'}`}>
                                        {order.status}
                                    </span>
                                </td>
                                <td className="px-5 py-4 text-sm">
                                    <button onClick={() => setSelectedOrder(order)} className="text-info font-bold hover:underline">Reimprimir</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {selectedOrder && <ReceiptModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />}
        </div>
    );
};

export default OrderHistoryView;
