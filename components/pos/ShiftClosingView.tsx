
import React, { useState, useMemo, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { useFinance } from '../../context/FinanceContext';
import { useConfig } from '../../context/ConfigContext';
import { ShiftReport, Order, Expense } from '../../types';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' }).format(amount);
};

export const ShiftReportPrint: React.FC<{ report: ShiftReport, restaurantInfo: any }> = ({ report, restaurantInfo }) => (
    <div className="bg-white text-black p-4 font-mono text-xs w-[302px]">
        <div className="text-center mb-2">
            <h1 className="font-bold text-base">{restaurantInfo.name}</h1>
            <p className="font-bold">CIERRE DE TURNO</p>
        </div>
        <div className="border-t border-b border-dashed border-black py-2 my-2">
            <p>Cajero: {report.cashierName}</p>
            <p>Inicio: {new Date(report.startTime).toLocaleString()}</p>
            <p>Fin: {new Date(report.endTime).toLocaleString()}</p>
        </div>
        <h2 className="font-bold mt-2">RESUMEN DE VENTAS</h2>
        <div className="flex justify-between"><span>Venta en Efectivo:</span><span>{formatCurrency(report.salesByPaymentMethod.efectivo)}</span></div>
        <div className="flex justify-between"><span>Venta con Tarjeta:</span><span>{formatCurrency(report.salesByPaymentMethod.tarjeta)}</span></div>
        <div className="flex justify-between font-bold border-t border-black mt-1 pt-1"><span>Venta Total:</span><span>{formatCurrency(report.totalSales)}</span></div>

        <h2 className="font-bold mt-2">RESUMEN DE CAJA</h2>
        <div className="flex justify-between"><span>Fondo Inicial:</span><span>{formatCurrency(report.startingCash)}</span></div>
        <div className="flex justify-between"><span>(+) Efectivo de Ventas:</span><span>{formatCurrency(report.salesByPaymentMethod.efectivo)}</span></div>
        {report.expensesDuringShift.length > 0 && (
            <div className="flex justify-between">
                <span>(-) Gastos del Turno:</span>
                <span>{formatCurrency(report.expensesDuringShift.reduce((sum, e) => sum + e.amount, 0))}</span>
            </div>
        )}
        <div className="flex justify-between font-bold border-t border-black mt-1 pt-1"><span>Efectivo Esperado:</span><span>{formatCurrency(report.expectedCashInDrawer)}</span></div>
        <div className="flex justify-between"><span>Efectivo Contado:</span><span>{formatCurrency(report.actualCashInDrawer)}</span></div>
        <div className={`flex justify-between font-bold border-t border-black mt-1 pt-1 ${report.discrepancy !== 0 ? 'text-red-600' : ''}`}>
            <span>Diferencia:</span><span>{formatCurrency(report.discrepancy)}</span>
        </div>
        {report.notes && <p className="mt-2 text-xs">Notas: {report.notes}</p>}
        <p className="text-center mt-4">Firma: ____________________</p>
    </div>
);


const ShiftClosingView: React.FC = () => {
    const { currentUser } = useAuth();
    const { orders } = useOrders();
    const { expenses, shiftReports, addShiftReport } = useFinance();
    const { restaurantInfo } = useConfig();

    const [startingCash, setStartingCash] = useState<number | ''>('');
    const [actualCashInDrawer, setActualCashInDrawer] = useState<number | ''>('');
    const [notes, setNotes] = useState('');
    const [generatedReport, setGeneratedReport] = useState<ShiftReport | null>(null);

    const printRef = useRef<HTMLDivElement>(null);

    const lastShiftReport = useMemo(() => {
        if (!currentUser) return null;
        return [...shiftReports]
            .filter(r => r.cashierId === currentUser.id)
            .sort((a, b) => b.endTime - a.endTime)[0];
    }, [shiftReports, currentUser]);

    const shiftData = useMemo(() => {
        if (!currentUser) return null;
        const shiftStartTime = lastShiftReport ? lastShiftReport.endTime : 0;
        
        const ordersInShift = orders.filter(o =>
            o.cashierId === currentUser.id &&
            o.timestamp >= shiftStartTime &&
            o.status === 'pagado'
        );

        const expensesInShift = expenses.filter(e =>
            e.employeeId === currentUser.id &&
            e.timestamp >= shiftStartTime
        );

        const salesByPaymentMethod = ordersInShift.reduce(
            (acc, order) => {
                if (order.paymentMethod === 'efectivo') acc.efectivo += order.total;
                else if (order.paymentMethod === 'tarjeta') acc.tarjeta += order.total;
                else acc.efectivo += order.total; // Default to cash if not specified
                return acc;
            },
            { efectivo: 0, tarjeta: 0 }
        );

        const totalSales = salesByPaymentMethod.efectivo + salesByPaymentMethod.tarjeta;

        return {
            shiftStartTime,
            ordersInShift,
            expensesInShift,
            salesByPaymentMethod,
            totalSales,
        };
    }, [currentUser, orders, expenses, lastShiftReport]);

    const handleGenerateReport = () => {
        if (startingCash === '' || actualCashInDrawer === '' || !currentUser || !shiftData) return;
        
        const totalExpenses = shiftData.expensesInShift.reduce((sum, e) => sum + e.amount, 0);
        const expectedCash = Number(startingCash) + shiftData.salesByPaymentMethod.efectivo - totalExpenses;
        const discrepancy = Number(actualCashInDrawer) - expectedCash;

        const report: Omit<ShiftReport, 'id'> = {
            cashierId: currentUser.id,
            cashierName: currentUser.name,
            startTime: shiftData.shiftStartTime,
            endTime: Date.now(),
            startingCash: Number(startingCash),
            totalSales: shiftData.totalSales,
            salesByPaymentMethod: shiftData.salesByPaymentMethod,
            expensesDuringShift: shiftData.expensesInShift,
            expectedCashInDrawer: expectedCash,
            actualCashInDrawer: Number(actualCashInDrawer),
            discrepancy,
            notes,
        };
        
        addShiftReport(report);
        setGeneratedReport({ ...report, id: `TEMP-${Date.now()}` });
    };

    const handlePrint = () => {
        const printContent = printRef.current?.innerHTML;
        if (printContent) {
            const printWindow = window.open('', '_blank');
            printWindow?.document.write(`<html><head><title>Cierre de Turno</title></head><body>${printContent}</body></html>`);
            printWindow?.document.close();
            printWindow?.print();
        }
    };
    
    if (!currentUser || !shiftData) return <p>Cargando...</p>;
    
    if (generatedReport) {
        return (
             <div className="p-6 bg-gray-100 min-h-full flex flex-col items-center">
                 <h1 className="text-3xl font-bold font-display text-primary mb-4">Reporte de Turno Generado</h1>
                 <div className="bg-white p-4 shadow-lg">
                    <ShiftReportPrint report={generatedReport} restaurantInfo={restaurantInfo} />
                 </div>
                 <div className="mt-4 flex gap-4">
                     <button onClick={handlePrint} className="bg-info text-white font-bold py-2 px-6 ">Imprimir</button>
                     <button onClick={() => setGeneratedReport(null)} className="bg-gray-500 text-white font-bold py-2 px-6 ">Cerrar</button>
                 </div>
                 <div className="hidden"><div ref={printRef}><ShiftReportPrint report={generatedReport} restaurantInfo={restaurantInfo} /></div></div>
             </div>
        )
    }

    return (
        <div className="p-6 bg-gray-100 min-h-full">
            <h1 className="text-3xl font-bold font-display text-primary mb-2">Cierre de Turno</h1>
            <p className="text-text-light mb-6">Último cierre: {lastShiftReport ? new Date(lastShiftReport.endTime).toLocaleString() : 'Ninguno'}</p>

            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white p-6  shadow-md">
                    <h2 className="text-xl font-bold mb-4">1. Resumen del Turno</h2>
                    <div className="space-y-2">
                        <div className="flex justify-between"><span>Venta en Efectivo:</span><span className="font-semibold">{formatCurrency(shiftData.salesByPaymentMethod.efectivo)}</span></div>
                        <div className="flex justify-between"><span>Venta con Tarjeta:</span><span className="font-semibold">{formatCurrency(shiftData.salesByPaymentMethod.tarjeta)}</span></div>
                        <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2"><span>Venta Total:</span><span>{formatCurrency(shiftData.totalSales)}</span></div>
                        <div className="flex justify-between text-red-600"><span>Gastos Registrados:</span><span className="font-semibold">{formatCurrency(shiftData.expensesInShift.reduce((s, e) => s + e.amount, 0))}</span></div>
                    </div>
                </div>

                <div className="bg-white p-6  shadow-md">
                    <h2 className="text-xl font-bold mb-4">2. Conteo de Caja</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="font-bold">Fondo de Caja Inicial (L)</label>
                            <input type="number" value={startingCash} onChange={e => setStartingCash(e.target.value === '' ? '' : parseFloat(e.target.value))} className="w-full p-2 border rounded mt-1" placeholder="Ej: 1500" />
                        </div>
                        <div>
                            <label className="font-bold">Efectivo Contado al Final (L)</label>
                            <input type="number" value={actualCashInDrawer} onChange={e => setActualCashInDrawer(e.target.value === '' ? '' : parseFloat(e.target.value))} className="w-full p-2 border rounded mt-1" placeholder="Contar todo el efectivo" />
                        </div>
                        <div>
                            <label className="font-bold">Notas Adicionales</label>
                            <textarea value={notes} onChange={e => setNotes(e.target.value)} className="w-full p-2 border rounded mt-1" rows={2} placeholder="Cualquier observación importante..."></textarea>
                        </div>
                    </div>
                </div>
            </div>
            <div className="max-w-4xl mx-auto mt-6">
                <button 
                    onClick={handleGenerateReport} 
                    disabled={startingCash === '' || actualCashInDrawer === ''}
                    className="w-full bg-success text-white font-bold py-3 text-lg  disabled:bg-gray-400"
                >
                    Generar Reporte y Cerrar Turno
                </button>
            </div>
        </div>
    );
};

export default ShiftClosingView;
