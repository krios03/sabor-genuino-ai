


import React, { useState, useEffect } from 'react';
import { OrderProvider } from './context/OrderContext';
import { MenuProvider } from './context/MenuContext';
import { ConfigProvider } from './context/ConfigContext';
import { AuthProvider } from './context/AuthContext';
import { FinanceProvider } from './context/FinanceContext'; // NEW
import POSInterface from './components/pos/POSInterface';
import CustomerOrderingPage from './pages/CustomerOrderingPage';


const App: React.FC = () => {
  // Use hash for routing to prevent "Cannot GET /pos" on refresh
  const getRouteFromHash = () => window.location.hash.slice(1) || '/';
  const [route, setRoute] = useState(getRouteFromHash());

  const navigate = (path: string) => {
    window.location.hash = path;
  };

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(getRouteFromHash());
    };

    window.addEventListener('hashchange', handleHashChange);

    // Set initial route
    setRoute(getRouteFromHash());

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const isPosRoute = route.startsWith('/pos');

  return (
    <ConfigProvider>
      <MenuProvider>
        <OrderProvider>
          <FinanceProvider>
            <AuthProvider>
              {isPosRoute ? <POSInterface /> : <CustomerOrderingPage navigate={navigate} />}
            </AuthProvider>
          </FinanceProvider>
        </OrderProvider>
      </MenuProvider>
    </ConfigProvider>
  );
};

export default App;