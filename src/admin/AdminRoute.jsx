import React, { useState, useEffect } from 'react';
import AdminLogin from './AdminLogin';

export default function AdminRoute({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const hasAuth = sessionStorage.getItem('pixelit_admin_auth') === 'true';
    const hasToken = !!localStorage.getItem('pixelit_admin_token');
    return hasAuth && hasToken;
  });

  useEffect(() => {
    const checkAuth = () => {
      const hasAuth = sessionStorage.getItem('pixelit_admin_auth') === 'true';
      const hasToken = !!localStorage.getItem('pixelit_admin_token');
      setIsAuthenticated(hasAuth && hasToken);
    };

    window.addEventListener('storage', checkAuth);
    window.addEventListener('pixelit_auth_failed', checkAuth);
    window.addEventListener('pixelit_logout', checkAuth);

    return () => {
      window.removeEventListener('storage', checkAuth);
      window.removeEventListener('pixelit_auth_failed', checkAuth);
      window.removeEventListener('pixelit_logout', checkAuth);
    };
  }, []);

  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return children;
}
