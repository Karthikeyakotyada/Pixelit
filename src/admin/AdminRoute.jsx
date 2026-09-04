import React, { useState, useEffect } from 'react';
import AdminLogin from './AdminLogin';

export default function AdminRoute({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('pixelit_admin_auth') === 'true';
  });

  useEffect(() => {
    const checkAuth = () => {
      setIsAuthenticated(sessionStorage.getItem('pixelit_admin_auth') === 'true');
    };

    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return children;
}
