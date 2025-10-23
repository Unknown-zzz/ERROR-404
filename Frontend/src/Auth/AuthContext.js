// AuthContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = () => {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setIsAuthenticated(true);
        setUser(parsedUser);
      } catch (error) {
        console.error('Error parsing user data:', error);
        clearAuth();
      }
    }
    setLoading(false);
  };

  // Función para verificar si el usuario tiene rol permitido para Admin
  const hasAdminAccess = () => {
    if (!user || !user.role) return false;
    
    const allowedRoles = ['admin', 'seller', 'Super Admin'];
    return allowedRoles.includes(user.role);
  };

  // Función para verificar acceso a rutas de admin
  const canAccessAdmin = () => {
    return isAuthenticated && hasAdminAccess();
  };

  // Función para verificar y redirigir desde rutas de admin
  const protectAdminRoute = (navigate) => {
    if (!canAccessAdmin()) {
      navigate('/');
      return false;
    }
    return true;
  };

  const login = async (email, password) => {
    try {
      // Simulación de login - reemplaza con tu API real
      if (email === 'admin@terrasale.com' && password === 'admin123') {
        const userData = {
          id: 1,
          name: 'Administrador TerraSale',
          email: 'admin@terrasale.com',
          role: 'Super Admin'
        };
        const token = 'mock-jwt-token-' + Date.now();
        
        localStorage.setItem('authToken', token);
        localStorage.setItem('userData', JSON.stringify(userData));
        setIsAuthenticated(true);
        setUser(userData);
        return { success: true };
      } else if (email === 'seller@terrasale.com' && password === 'seller123') {
        // Ejemplo de usuario seller
        const userData = {
          id: 2,
          name: 'Vendedor TerraSale',
          email: 'seller@terrasale.com',
          role: 'seller'
        };
        const token = 'mock-jwt-token-' + Date.now();
        
        localStorage.setItem('authToken', token);
        localStorage.setItem('userData', JSON.stringify(userData));
        setIsAuthenticated(true);
        setUser(userData);
        return { success: true };
      } else if (email === 'user@terrasale.com' && password === 'user123') {
        // Ejemplo de usuario normal (sin acceso a admin)
        const userData = {
          id: 3,
          name: 'Usuario Normal',
          email: 'user@terrasale.com',
          role: 'user'
        };
        const token = 'mock-jwt-token-' + Date.now();
        
        localStorage.setItem('authToken', token);
        localStorage.setItem('userData', JSON.stringify(userData));
        setIsAuthenticated(true);
        setUser(userData);
        return { success: true };
      } else {
        return { success: false, error: 'Credenciales inválidas' };
      }
    } catch (error) {
      return { success: false, error: 'Error en el servidor' };
    }
  };

  const logout = () => {
    clearAuth();
    setIsAuthenticated(false);
    setUser(null);
  };

  const clearAuth = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
  };

  const value = {
    isAuthenticated,
    user,
    login,
    logout,
    loading,
    hasAdminAccess,
    canAccessAdmin,
    protectAdminRoute
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};