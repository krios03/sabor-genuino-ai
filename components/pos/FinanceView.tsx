
import React, { useState, useMemo, useRef } from 'react';
import { useOrders } from '../../context/OrderContext';
import { useFinance } from '../../context/FinanceContext';
import { useConfig } from '../../context/ConfigContext';
import { useAuth } from '../../context/AuthContext';
import { Order, Expense, ExpenseCategory, ShiftReport } from '../../types';
import { ShiftReportPrint } from './ShiftClosingView';

type FinanceTab = 'dashboard' | 'expenses' | 'reports' | 'history';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' }).format(amount);
};

const exportToCSV = (data: any[], filename: string) => {
  if (data.length === 0) {
    alert("No hay datos para exportar.");
    return;
  }
  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','),
    ...data.map(row =>
      headers.map(fieldName => JSON.stringify(row[fieldName])).join(',')
    )
  ];
  const blob = new Blob([csvRows.join('\r\n')], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('hidden', '');
  a.setAttribute('href', url);
  a.setAttribute('download', `${filename}.csv`);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

// --- Sub-components for each tab ---

const Dashboard: React.FC<{ orders: Order[]; expenses: Expense[] }> = ({ orders, expenses }) => {
    const [timeRange, setTimeRange] = useState<'day' | 'month' | 'year'>('day');

    const filteredData = useMemo(() => {
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
        const startOfYear = new Date(now.getFullYear(), 0, 1).getTime();

        let startTime = startOfDay;
        if (timeRange === 'month') startTime = startOfMonth;
        if (timeRange === 'year') startTime = startOfYear;

        const filteredOrders = orders.filter(o => o.status === 'pagado' && o.timestamp >= startTime);
        const filteredExpenses = expenses.filter(e => e.timestamp >= startTime);
        
        return { orders: filteredOrders, expenses: filteredExpenses };
    }, [orders, expenses, timeRange]);

    const totalSales = filteredData.orders.reduce((sum, order) => sum + order.total, 0);
    const totalExpenses = filteredData.expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const profit = totalSales - totalExpenses;

    return (
        <div>
            <div className="flex justify-end mb-4">
                <select value={timeRange} onChange={e => setTimeRange(e.target.value as any)} className="p-2 border  bg-white">
                    <option value="day">Hoy</option>
                    <option value="month">Este Mes</option>
                    <option value="year">Este Año</option>
                </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-100 p-4 ">
                    <h3 className="text-lg font-bold text-green-800">Ventas Totales</h3>
                    <p className="text-3xl font-bold text-green-900">{formatCurrency(totalSales)}</p>
                </div>
                <div className="bg-red-100 p-4 ">
                    <h3 className="text-lg font-bold text-red-800">Gastos Totales</h3>
                    <p className="text-3xl font-bold text-red-900">{formatCurrency(totalExpenses)}</p>
                </div>
                <div className="bg-blue-100 p-4 ">
                    <h3 className="text-lg font-bold text-blue-800">Ganancia Neta</h3>
                    <p className="text-3xl font-bold text-blue-900">{formatCurrency(profit)}</p>
                </div>
            </div>
            {/* Chart could go here */}
        </div>
    );
};

const ExpenseTracker: React.FC = () => {
    const { expenses, addExpense } = useFinance();
    const { currentUser } = useAuth();
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState<number | ''>('');
    const [category, setCategory] = useState<ExpenseCategory>('Varios');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!description || !amount || !currentUser) return;
        addExpense({ description, amount: Number(amount), category }, currentUser.id);
        setDescription('');
        setAmount('');
    };
    
    const categories: ExpenseCategory[] = ['Proveedores', 'Sueldos', 'Alquiler', 'Servicios', 'Marketing', 'Varios'];

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <form onSubmit={handleSubmit} className="bg-white p-4  shadow-md md:col-span-1">
                <h3 className="text-xl font-bold mb-3">Registrar Gasto</h3>
                <div className="space-y-3">
                    <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="Descripción" className="w-full p-2 border rounded" required />
                    <input type="number" value={amount} onChange={e => setAmount(e.target.value === '' ? '' : parseFloat(e.target.value))} placeholder="Monto (L)" className="w-full p-2 border rounded" required />
                    <select value={category} onChange={e => setCategory(e.target.value as ExpenseCategory)} className="w-full p-2 border rounded bg-white">
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <button type="submit" className="w-full bg-primary text-white font-bold py-2 ">Añadir Gasto</button>
                </div>
            </form>
            <div className="bg-white p-4  shadow-md md:col-span-2">
                <h3 className="text-xl font-bold mb-3">Historial de Gastos</h3>
                <div className="max-h-96 overflow-y-auto">
                    <ul className="space-y-2">
                        {[...expenses].reverse().map(exp => (
                            <li key={exp.id} className="flex justify-between items-center p-2 bg-gray-50 ">
                                <div>
                                    <p className="font-semibold">{exp.description}</p>
                                    <p className="text-xs text-text-light">{new Date(exp.timestamp).toLocaleString()} - {exp.category}</p>
                                </div>
                                <span className="font-bold text-danger">{formatCurrency(exp.amount)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

const PerformanceReports: React.FC = () => {
    const { orders } = useOrders();
    const { employees } = useConfig();
    
    const paidOrders = orders.filter(o => o.status === 'pagado');
    
    const salesByWaiter = useMemo(() => {
        const sales: Record<number, { name: string; total: number; count: number }> = {};
        for (const order of paidOrders) {
            if (order.waiterId) {
                if (!sales[order.waiterId]) {
                    const employee = employees.find(e => e.id === order.waiterId);
                    sales[order.waiterId] = { name: employee?.name || 'Desconocido', total: 0, count: 0 };
                }
                sales[order.waiterId].total += order.total;
                sales[order.waiterId].count += 1;
            }
        }
        return Object.values(sales).sort((a, b) => b.total - a.total);
    }, [paidOrders, employees]);

    const salesByCashier = useMemo(() => {
         const sales: Record<number, { name: string; total: number; count: number }> = {};
        for (const order of paidOrders) {
            if (order.cashierId) {
                if (!sales[order.cashierId]) {
                    const employee = employees.find(e => e.id === order.cashierId);
                    sales[order.cashierId] = { name: employee?.name || 'Desconocido', total: 0, count: 0 };
                }
                sales[order.cashierId].total += order.total;
                sales[order.cashierId].count += 1;
            }
        }
        return Object.values(sales).sort((a, b) => b.total - a.total);
    }, [paidOrders, employees]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-4  shadow-md">
                <h3 className="text-xl font-bold mb-3">Ventas por Mesero</h3>
                <ul>{salesByWaiter.map(w => <li key={w.name} className="flex justify-between p-1"><span>{w.name}</span> <span className="font-semibold">{formatCurrency(w.total)} ({w.count} ord.)</span></li>)}</ul>
            </div>
            <div className="bg-white p-4  shadow-md">
                <h3 className="text-xl font-bold mb-3">Ventas por Cajero</h3>
                <ul>{salesByCashier.map(c => <li key={c.name} className="flex justify-between p-1"><span>{c.name}</span> <span className="font-semibold">{formatCurrency(c.total)} ({c.count} ord.)</span></li>)}</ul>
            </div>
        </div>
    );
};

const ShiftReportHistory: React.FC = () => {
    const { shiftReports } = useFinance();
    const { restaurantInfo } = useConfig();
    const [selectedReport, setSelectedReport] = useState<ShiftReport | null>(null);
    const printRef = useRef<HTMLDivElement>(null);

    const handlePrint = () => {
        const printContent = printRef.current?.innerHTML;
        if (printContent) {
            const printWindow = window.open('', '_blank');
            printWindow?.document.write(`<html><head><title>Cierre de Turno</title></head><body>${printContent}</body></html>`);
            printWindow?.document.close();
            printWindow?.print();
        }
    };

    return (
        <>
            <div className="bg-white p-4  shadow-md">
                <h3 className="text-xl font-bold mb-3">Historial de Cierres de Turno</h3>
                <div className="max-h-96 overflow-y-auto">
                    <ul className="space-y-2">
                        {[...shiftReports].reverse().map(report => (
                            <li key={report.id} className="grid grid-cols-4 items-center gap-2 p-2 bg-gray-50 ">
                                <div>
                                    <p className="font-semibold">{report.cashierName}</p>
                                    <p className="text-xs text-text-light">{new Date(report.endTime).toLocaleString()}</p>
                                </div>
                                <div className={report.discrepancy !== 0 ? 'text-danger font-bold' : ''}>
                                    {formatCurrency(report.discrepancy)}
                                </div>
                                <div>{formatCurrency(report.totalSales)}</div>
                                <button onClick={() => setSelectedReport(report)} className="text-info font-semibold justify-self-end">Ver Detalles</button>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            {selectedReport && (
                 <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                     <div className="bg-white  p-6 flex flex-col items-center">
                        <h2 className="text-xl font-bold font-display text-primary mb-4">Detalle de Cierre</h2>
                        <div className="border p-2 bg-gray-100"><ShiftReportPrint report={selectedReport} restaurantInfo={restaurantInfo} /></div>
                        <div className="flex gap-4 mt-4">
                            <button onClick={handlePrint} className="bg-info text-white font-bold py-2 px-4 ">Imprimir</button>
                            <button onClick={() => setSelectedReport(null)} className="bg-gray-500 text-white font-bold py-2 px-4 ">Cerrar</button>
                        </div>
                     </div>
                     <div className="hidden"><div ref={printRef}><ShiftReportPrint report={selectedReport} restaurantInfo={restaurantInfo} /></div></div>
                 </div>
            )}
        </>
    );
};

const FinanceView: React.FC = () => {
    const [activeTab, setActiveTab] = useState<FinanceTab>('dashboard');
    const { orders } = useOrders();
    const { expenses } = useFinance();

    const handleExportSales = () => {
        const dataToExport = orders
            .filter(o => o.status === 'pagado')
            .map(o => ({
                ID_Orden: o.id,
                Fecha: new Date(o.timestamp).toLocaleDateString(),
                Total: o.total,
                Tipo: o.orderType,
                Cliente: o.customerName,
                ID_Mesero: o.waiterId,
                ID_Cajero: o.cashierId
            }));
        exportToCSV(dataToExport, 'reporte_ventas');
    };

    const handleExportExpenses = () => {
        const dataToExport = expenses.map(e => ({
            ID_Gasto: e.id,
            Fecha: new Date(e.timestamp).toLocaleDateString(),
            Monto: e.amount,
            Categoria: e.category,
            Descripcion: e.description,
            ID_Empleado: e.employeeId,
        }));
        exportToCSV(dataToExport, 'reporte_gastos');
    }

    const renderTabContent = () => {
        switch(activeTab) {
            case 'dashboard': return <Dashboard orders={orders} expenses={expenses} />;
            case 'expenses': return <ExpenseTracker />;
            case 'reports': return <PerformanceReports />;
            case 'history': return <ShiftReportHistory />;
            default: return null;
        }
    };
    
    return (
        <div className="p-6 bg-gray-100 min-h-full">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold font-display text-primary">Finanzas</h1>
                <div className="flex gap-2">
                    <button onClick={handleExportSales} className="bg-green-600 text-white font-bold py-2 px-3 text-sm ">Exportar Ventas</button>
                    <button onClick={handleExportExpenses} className="bg-blue-600 text-white font-bold py-2 px-3 text-sm ">Exportar Gastos</button>
                </div>
            </div>

            <div className="flex border-b border-gray-300 mb-6 overflow-x-auto">
                <button onClick={() => setActiveTab('dashboard')} className={`px-4 py-2 text-lg font-bold -lg whitespace-nowrap ${activeTab === 'dashboard' ? 'bg-white text-primary' : 'text-text-light'}`}>Dashboard</button>
                <button onClick={() => setActiveTab('expenses')} className={`px-4 py-2 text-lg font-bold -lg whitespace-nowrap ${activeTab === 'expenses' ? 'bg-white text-primary' : 'text-text-light'}`}>Gastos</button>
                <button onClick={() => setActiveTab('reports')} className={`px-4 py-2 text-lg font-bold -lg whitespace-nowrap ${activeTab === 'reports' ? 'bg-white text-primary' : 'text-text-light'}`}>Reportes</button>
                <button onClick={() => setActiveTab('history')} className={`px-4 py-2 text-lg font-bold -lg whitespace-nowrap ${activeTab === 'history' ? 'bg-white text-primary' : 'text-text-light'}`}>Historial de Cierres</button>
            </div>

            <div>{renderTabContent()}</div>
        </div>
    );
};

export default FinanceView;
