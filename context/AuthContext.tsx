


import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import type { Employee, EmployeeRole, ConfigTab } from '../types';
import { useConfig } from './ConfigContext';

type View = 'waiter' | 'cashier' | 'kitchen' | 'online' | 'config' | 'finance' | 'shift' | 'history';

interface AuthContextType {
  currentUser: Employee | null;
  login: (employeeId: number, password?: string) => boolean;
  logout: () => void;
  checkPermission: (view: View) => boolean;
  checkConfigPermission: (tab: ConfigTab) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const PERMISSIONS: Record<EmployeeRole, View[]> = {
  admin: ['waiter', 'cashier', 'kitchen', 'online', 'config', 'finance', 'shift', 'history'],
  cajero: ['cashier', 'waiter', 'online', 'kitchen', 'shift', 'history'],
  mesero: ['waiter', 'online', 'kitchen'],
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<Employee | null>(null);
  const { employees, tempPermissions } = useConfig();

  useEffect(() => {
    try {
      const storedUser = sessionStorage.getItem('currentUser');
      if (storedUser) {
        const user: Employee = JSON.parse(storedUser);
        // Verify user still exists in config
        if (employees.some(e => e.id === user.id)) {
            setCurrentUser(user);
        } else {
            sessionStorage.removeItem('currentUser');
        }
      }
    } catch (error) {
      console.error("Error reading user from sessionStorage", error);
      sessionStorage.removeItem('currentUser');
    }
  }, [employees]);

  const login = (employeeId: number, password?: string): boolean => {
    const employee = employees.find(e => e.id === employeeId);
    // In a real app, passwords should be hashed and compared securely.
    // For this demo, we do a simple string comparison.
    // If an employee has no password set, any password will work for the first login.
    if (employee && (employee.password === password || !employee.password)) {
      setCurrentUser(employee);
      sessionStorage.setItem('currentUser', JSON.stringify(employee));
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem('currentUser');
    window.location.hash = '/pos';
  };
  
  const checkPermission = (view: View) => {
    if (!currentUser) return false;
    return PERMISSIONS[currentUser.role]?.includes(view) || false;
  };

  const checkConfigPermission = (tab: ConfigTab): boolean => {
      if (!currentUser) return false;
      const { role } = currentUser;
      
      if (role === 'admin') return true;
      
      const rolePermissions = tempPermissions[role] || [];
      return rolePermissions.includes(tab);
  }

  const value = {
    currentUser,
    login,
    logout,
    checkPermission,
    checkConfigPermission,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};