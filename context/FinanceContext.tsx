import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import type { Expense, ShiftReport } from '../types';

interface FinanceContextType {
  expenses: Expense[];
  shiftReports: ShiftReport[];
  // FIX: Update type to reflect that employeeId is passed as a separate argument.
  addExpense: (expenseData: Omit<Expense, 'id' | 'timestamp' | 'employeeId'>, employeeId: number) => void;
  addShiftReport: (reportData: Omit<ShiftReport, 'id'>) => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};

interface FinanceProviderProps {
  children: ReactNode;
}

const FINANCE_STORAGE_KEY = 'sabor-genuino-finance';

const initialFinanceData = {
    expenses: [],
    shiftReports: [],
};

export const FinanceProvider: React.FC<FinanceProviderProps> = ({ children }) => {
    const [financeData, setFinanceData] = useState<{ expenses: Expense[], shiftReports: ShiftReport[] }>(() => {
        try {
            const storedData = window.localStorage.getItem(FINANCE_STORAGE_KEY);
            return storedData ? JSON.parse(storedData) : initialFinanceData;
        } catch (error) {
            console.error("Error reading finance data from localStorage", error);
            return initialFinanceData;
        }
    });

    useEffect(() => {
        try {
            window.localStorage.setItem(FINANCE_STORAGE_KEY, JSON.stringify(financeData));
        } catch (error) {
            console.error("Error saving finance data to localStorage", error);
        }
    }, [financeData]);

    const addExpense = (expenseData: Omit<Expense, 'id' | 'timestamp' | 'employeeId'>, employeeId: number) => {
        const newExpense: Expense = {
            ...expenseData,
            id: `EXP-${Date.now()}`,
            timestamp: Date.now(),
            employeeId,
        };
        setFinanceData(prev => ({ ...prev, expenses: [...prev.expenses, newExpense] }));
    };

    const addShiftReport = (reportData: Omit<ShiftReport, 'id'>) => {
        const newReport: ShiftReport = {
            ...reportData,
            id: `SHIFT-${Date.now()}`,
        };
        setFinanceData(prev => ({ ...prev, shiftReports: [...prev.shiftReports, newReport] }));
    };

    const value: FinanceContextType = {
        expenses: financeData.expenses,
        shiftReports: financeData.shiftReports,
        addExpense,
        addShiftReport,
    };

    return (
        <FinanceContext.Provider value={value}>
            {children}
        </FinanceContext.Provider>
    );
};