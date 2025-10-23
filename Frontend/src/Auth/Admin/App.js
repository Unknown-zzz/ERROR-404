/**
 * TerraSale Admin - Panel de Administración Profesional
 * Gestión completa de vendedores, propiedades, ventas, analíticas e integraciones
 * VERSIÓN MOBILE-FIRST
 */

import React, { useState, useEffect } from 'react';
import './App.css';
import WhatsAppManager from './WhatsApp-Admin/WhatsAppManager';
const API_BASE_URL = 'https://deck-supervisor-lawyer-benz.trycloudflare.com/api';
import ChatAssistant from './WhatsApp-Admin/components/ChatAssistant';

// INICIO: Función para verificar autenticación y rol
const checkAuthAndRole = () => {
  const storedUser = localStorage.getItem('user');
  if (!storedUser) {
    return false;
  }

  try {
    const user = JSON.parse(storedUser);
    const allowedRoles = ['admin', 'seller', 'Super Admin'];
    if (!user.role || !allowedRoles.includes(user.role)) {
      return false;
    }
    return true;
  } catch (error) {
    console.error('Error parsing user data:', error);
    return false;
  }
};
// FIN: Función para verificar autenticación y rol

// Helper functions
function getSectionDisplayName(section) {
  const names = {
    dashboard: 'Dashboard',
    sellers: 'Vendedores',
    properties: 'Propiedades',
    sales: 'Ventas',
    analytics: 'Analíticas',
    contacts: 'Contactos',
    slack: 'Integraciones',
    whatsapp: 'WhatsApp Manager'
  };
  return names[section] || section;
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('es-BO', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount || 0);
}

function formatDate(dateString) {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

// Iconos SVG profesionales
const Icons = {
  Dashboard: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/>
    </svg>
  ),
  Sellers: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M16 4c0-1.11.89-2 2-2s2 .89 2 2-.89 2-2 2-2-.89-2-2zm4 18v-6h2.5l-2.54-7.63A1.5 1.5 0 0 0 18.56 7h-.12a1.5 1.5 0 0 0-1.42 1.03L14.5 16H17v6h3zm-7.5-10.5c.28 0 .5.22.5.5s-.22.5-.5.5-.5-.22-.5-.5.22-.5.5-.5zM9 12c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3zm0-4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm6.04 14.5h-8.08c-.38 0-.62-.4-.44-.74.95-1.76 2.74-3 4.78-3 2.04 0 3.83 1.24 4.78 3 .18.34-.06.74-.44.74z"/>
    </svg>
  ),
  Properties: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/>
    </svg>
  ),
  Sales: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/>
    </svg>
  ),
  Analytics: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/>
    </svg>
  ),
  Contacts: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
    </svg>
  ),
  Integrations: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17 18c-1.11 0-2 .89-2 2a2 2 0 0 0 2 2c1.11 0 2-.89 2-2a2 2 0 0 0-2-2zM7 18c-1.11 0-2 .89-2 2a2 2 0 0 0 2 2c1.11 0 2-.89 2-2a2 2 0 0 0-2-2zm10-4c.55 0 1-.45 1-1s-.45-1-1-1-1 .45-1 1 .45 1 1 1zM7 10c.55 0 1-.45 1-1s-.45-1-1-1-1 .45-1 1 .45 1 1 1zm10-4c.55 0 1-.45 1-1s-.45-1-1-1-1 .45-1 1 .45 1 1 1zM7 6c.55 0 1-.45 1-1s-.45-1-1-1-1 .45-1 1 .45 1 1 1z"/>
    </svg>
  ),
  Refresh: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
    </svg>
  ),
  Revenue: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.67v-1.93c-1.71-.36-3.16-1.46-3.27-3.4h1.96c.1 1.05.82 1.87 2.65 1.87 1.96 0 2.4-.98 2.4-1.59 0-.83-.44-1.61-2.67-2.14-2.48-.6-4.18-1.62-4.18-3.67 0-1.72 1.39-2.84 3.11-3.21V4h2.67v1.95c1.86.45 2.79 1.86 2.85 3.39H14.3c-.05-1.11-.64-1.87-2.22-1.87-1.5 0-2.4.68-2.4 1.64 0 .84.65 1.39 2.67 1.91s4.18 1.39 4.18 3.91c-.01 1.78-1.18 2.73-3.12 3.16z"/>
    </svg>
  ),
  PropertiesIcon: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/>
    </svg>
  ),
  SellersIcon: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M16 4c0-1.11.89-2 2-2s2 .89 2 2-.89 2-2 2-2-.89-2-2zm4 18v-6h2.5l-2.54-7.63A1.5 1.5 0 0 0 18.56 7h-.12a1.5 1.5 0 0 0-1.42 1.03L14.5 16H17v6h3zm-7.5-10.5c.28 0 .5.22.5.5s-.22.5-.5.5-.5-.22-.5-.5.22-.5.5-.5zM9 12c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3zm0-4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm6.04 14.5h-8.08c-.38 0-.62-.4-.44-.74.95-1.76 2.74-3 4.78-3 2.04 0 3.83 1.24 4.78 3 .18.34-.06.74-.44.74z"/>
    </svg>
  ),
  Commission: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/>
    </svg>
  ),
  User: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
    </svg>
  ),
  Add: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
    </svg>
  ),
  Edit: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
    </svg>
  ),
  Delete: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
    </svg>
  ),
  Print: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/>
    </svg>
  ),
  Email: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
    </svg>
  ),
  Phone: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
    </svg>
  ),
  Logout: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
    </svg>
  ),
  View: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
    </svg>
  ),
  Close: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
    </svg>
  ),
  Mail: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
    </svg>
  ),
  WhatsApp: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893c0-3.189-1.248-6.189-3.515-8.444"/>
    </svg>
  ),
  Menu: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
    </svg>
  )
};

// Componente principal de la aplicación
function App() {
  const [currentSection, setCurrentSection] = useState('dashboard');
  const [sellers, setSellers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [sales, setSales] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        const allowedRoles = ['admin', 'seller', 'Super Admin'];
        if (!userData.role || !allowedRoles.includes(userData.role)) {
          window.location.href = '/login';
          return null;
        }
        return userData;
      } catch (error) {
        console.error('Error parsing user data:', error);
        window.location.href = '/login';
        return null;
      }
    }
    window.location.href = '/login';
    return null;
  });

  // Verificar autenticación
  useEffect(() => {
    if (!checkAuthAndRole()) {
      window.location.href = '/login';
      return;
    }
  }, []);

  // Cargar datos según la sección
  useEffect(() => {
    if (!user || !checkAuthAndRole()) {
      window.location.href = '/login';
      return;
    }
    loadSectionData(currentSection);
  }, [currentSection, user]);

  const loadSectionData = async (section) => {
    setLoading(true);
    try {
      switch (section) {
        case 'dashboard':
          await loadDashboardData();
          break;
        case 'sellers':
          const sellersRes = await fetch(`${API_BASE_URL}/sellers`);
          const sellersData = await sellersRes.json();
          setSellers(sellersData.data || []);
          break;
        case 'properties':
          const propsRes = await fetch(`${API_BASE_URL}/properties?include_sold=true`);
          const propsData = await propsRes.json();
          setProperties(propsData.data || []);
          break;
        case 'sales':
          const salesRes = await fetch(`${API_BASE_URL}/sales`);
          const salesData = await salesRes.json();
          setSales(salesData.data || []);
          break;
        case 'analytics':
          await loadAnalyticsData();
          break;
        case 'contacts':
          const contactsRes = await fetch(`${API_BASE_URL}/contacts`);
          const contactsData = await contactsRes.json();
          setContacts(contactsData.data || []);
          break;
        case 'slack':
          break;
        case 'whatsapp':
          break;
        default:
          break;
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadDashboardData = async () => {
    try {
      const [sellersRes, propertiesRes, contactsRes, salesRes, statsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/sellers`),
        fetch(`${API_BASE_URL}/properties`),
        fetch(`${API_BASE_URL}/contacts`),
        fetch(`${API_BASE_URL}/sales`),
        fetch(`${API_BASE_URL}/sales/stats?period=month`)
      ]);

      const sellersData = await sellersRes.json();
      const propertiesData = await propertiesRes.json();
      const contactsData = await contactsRes.json();
      const salesData = await salesRes.json();
      const statsData = await statsRes.json();

      setStats({
        totalSellers: sellersData.data?.length || 0,
        totalProperties: propertiesData.data?.length || 0,
        totalContacts: contactsData.data?.length || 0,
        totalSales: salesData.data?.length || 0,
        ...statsData.data
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const loadAnalyticsData = async () => {
    try {
      const [statsRes, trendsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/sales/stats?period=year`),
        fetch(`${API_BASE_URL}/sales/trends`)
      ]);

      const statsData = await statsRes.json();
      const trendsData = await trendsRes.json();

      setStats({
        ...statsData.data,
        trends: trendsData.data || []
      });
    } catch (error) {
      console.error('Error loading analytics data:', error);
    }
  };

  const handleLogout = () => {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
  };

  const handleSectionChange = (section) => {
    setCurrentSection(section);
    setMobileMenuOpen(false);
  };

  // Verificaciones de usuario
  if (!user) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Verificando permisos...</p>
      </div>
    );
  }

  const allowedRoles = ['admin', 'seller', 'Super Admin'];
  if (!user.role || !allowedRoles.includes(user.role)) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>No tienes permisos para acceder a esta página. Redirigiendo...</p>
      </div>
    );
  }

  return (
    <div className="admin-container">
      {/* Mobile Header */}
      <div className="mobile-header">
        <button 
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <Icons.Menu />
        </button>
        <div className="mobile-logo">
          <div className="logo-icon">
            <Icons.PropertiesIcon />
          </div>
          <span>TerraSale</span>
        </div>
        <div className="mobile-user">
          <span>{user.name}</span>
        </div>
      </div>

      {/* Sidebar */}
<div className={`sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
  <div className="logo">
    <a 
      href="/" 
      className="logo-link"
      onClick={(e) => {
        // Opcional: prevenir comportamiento por defecto si usas React Router
        // e.preventDefault();
        // navigate('/');
      }}
    >
      <div className="logo-icon">
        <Icons.PropertiesIcon />
      </div>
      <div className="logo-text">
        <h2>TerraSale</h2>
        <span>Administración</span>
      </div>
    </a>
  </div>
        
        <div className="user-info-sidebar">
          <div className="user-avatar">
            <Icons.User />
          </div>
          <div className="user-details">
            <strong>{user.name}</strong>
            <span>{user.role}</span>
          </div>
        </div>
        
        <nav className="sidebar-nav">
          {[
            'dashboard', 
            'sellers', 
            'properties', 
            'sales', 
            'analytics', 
            'contacts', 
            'slack',
            'whatsapp'
          ].map(section => (
            <button
              key={section}
              className={`nav-btn ${currentSection === section ? 'active' : ''}`}
              onClick={() => handleSectionChange(section)}
            >
              <span className="nav-icon">
                {section === 'dashboard' && <Icons.Dashboard />}
                {section === 'sellers' && <Icons.Sellers />}
                {section === 'properties' && <Icons.Properties />}
                {section === 'sales' && <Icons.Sales />}
                {section === 'analytics' && <Icons.Analytics />}
                {section === 'contacts' && <Icons.Contacts />}
                {section === 'slack' && <Icons.Integrations />}
                {section === 'whatsapp' && <Icons.WhatsApp />}
              </span>
              <span className="nav-text">{getSectionDisplayName(section)}</span>
            </button>
          ))}
          
          <button
            className="nav-btn logout-btn"
            onClick={handleLogout}
          >
            <span className="nav-icon">
              <Icons.Logout />
            </span>
            <span className="nav-text">Cerrar Sesión</span>
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <header className="content-header">
          <div className="header-title">
            <h1>{getSectionDisplayName(currentSection)}</h1>
            <p>Gestión completa del sistema TerraSale</p>
          </div>
          <div className="header-actions">
            <button 
              className="btn-refresh"
              onClick={() => loadSectionData(currentSection)}
            >
              <Icons.Refresh />
              <span className="btn-text">Actualizar</span>
            </button>
            
            <button 
              className="btn-logout-header"
              onClick={handleLogout}
              title="Cerrar Sesión"
            >
              <Icons.Logout />
              <span className="btn-text">Salir</span>
            </button>
            
            <div className="user-badge">
              <span className="user-avatar-small">
                <Icons.User />
              </span>
              <span className="user-name">{user.name}</span>
            </div>
          </div>
        </header>

        <div className="content-area">
          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Cargando datos...</p>
            </div>
          ) : (
            <RenderSection 
              section={currentSection} 
              data={{ sellers, properties, sales, contacts, stats }}
              onRefresh={() => loadSectionData(currentSection)}
            />
          )}
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div 
          className="mobile-overlay"
          onClick={() => setMobileMenuOpen(false)}
        ></div>
      )}
    </div>
  );
}

// Componente para renderizar diferentes secciones
function RenderSection({ section, data, onRefresh }) {
  switch (section) {
    case 'dashboard':
      return <DashboardSection data={data} />;
    case 'sellers':
      return <SellersSection sellers={data.sellers} onRefresh={onRefresh} />;
    case 'properties':
      return <PropertiesSection properties={data.properties} onRefresh={onRefresh} />;
    case 'sales':
      return <SalesSection sales={data.sales} onRefresh={onRefresh} />;
    case 'analytics':
      return <AnalyticsSection stats={data.stats} />;
    case 'contacts':
      return <ContactsSection contacts={data.contacts} onRefresh={onRefresh} />;
    case 'slack':
      return <SlackSection />;
    case 'whatsapp':
      return <WhatsAppManager />;
    default:
      return <div>Sección no encontrada</div>;
  }
}

// Sección de Dashboard
function DashboardSection({ data }) {
  const stats = data.stats || {};

  return (
    <div className="dashboard">
      <div className="welcome-banner">
        <h2>Panel de Control</h2>
        <p>Resumen general del rendimiento de TerraSale</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon revenue">
              <Icons.Revenue />
            </div>
            <div className="stat-trend positive">+12%</div>
          </div>
          <h3>Ingresos Totales</h3>
          <div className="stat-number">{formatCurrency(stats.total_revenue)}</div>
          <div className="stat-subtitle">Este mes</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon sales">
              <Icons.PropertiesIcon />
            </div>
            <div className="stat-trend positive">+8%</div>
          </div>
          <h3>Ventas Realizadas</h3>
          <div className="stat-number">{stats.total_sales || 0}</div>
          <div className="stat-subtitle">Transacciones</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon sellers">
              <Icons.SellersIcon />
            </div>
            <div className="stat-trend positive">+3%</div>
          </div>
          <h3>Vendedores Activos</h3>
          <div className="stat-number">{data.stats?.active_sellers || 0}</div>
          <div className="stat-subtitle">En el sistema</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon commission">
              <Icons.Commission />
            </div>
            <div className="stat-trend positive">+15%</div>
          </div>
          <h3>Comisiones</h3>
          <div className="stat-number">{formatCurrency(stats.total_commission)}</div>
          <div className="stat-subtitle">Generadas</div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="recent-activity">
          <div className="section-card">
            <div className="card-header">
              <h3>Actividad Reciente</h3>
              <button className="btn-text">Ver todo</button>
            </div>
            <div className="activity-list">
              <div className="activity-item">
                <div className="activity-indicator sale"></div>
                <div className="activity-content">
                  <span className="activity-title">Nueva venta registrada</span>
                  <span className="activity-desc">Venta de propiedad en Zona Norte por $125,000</span>
                </div>
                <span className="activity-time">Hace 2 horas</span>
              </div>
              <div className="activity-item">
                <div className="activity-indicator seller"></div>
                <div className="activity-content">
                  <span className="activity-title">Nuevo vendedor agregado</span>
                  <span className="activity-desc">Carlos Rodríguez se unió al equipo</span>
                </div>
                <span className="activity-time">Hace 4 horas</span>
              </div>
              <div className="activity-item">
                <div className="activity-indicator property"></div>
                <div className="activity-content">
                  <span className="activity-title">Propiedad actualizada</span>
                  <span className="activity-desc">Terreno en Centro Histórico modificado</span>
                </div>
                <span className="activity-time">Hace 6 horas</span>
              </div>
            </div>
          </div>
        </div>

        <div className="performance-metrics">
          <div className="section-card">
            <div className="card-header">
              <h3>Métricas de Rendimiento</h3>
            </div>
            <div className="metrics-grid">
              <div className="metric-item">
                <span className="metric-label">Propiedades Totales</span>
                <span className="metric-value">{data.stats?.totalProperties || 0}</span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Contactos Nuevos</span>
                <span className="metric-value">{data.stats?.totalContacts || 0}</span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Venta Promedio</span>
                <span className="metric-value">{formatCurrency(data.stats?.average_sale)}</span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Venta Más Alta</span>
                <span className="metric-value">{formatCurrency(data.stats?.highest_sale)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
// Sección de Vendedores - CRUD Completo (Adaptado para tabla users)
function SellersSection({ sellers, onRefresh }) {
  const [showForm, setShowForm] = useState(false);
  const [editingSeller, setEditingSeller] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: '' // Solo para nuevos vendedores
  });

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      password: ''
    });
    setEditingSeller(null);
    setShowForm(false);
  };

  const handleEdit = (seller) => {
    setEditingSeller(seller);
    setFormData({
      name: seller.name,
      email: seller.email,
      phone: seller.phone || '',
      address: seller.address || '',
      password: '' // No mostramos la contraseña en edición
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let url, method, payload;

      if (editingSeller) {
        // Actualizar vendedor existente
        url = `${API_BASE_URL}/sellers/${editingSeller.id}`;
        method = 'PUT';
        payload = {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address
        };
      } else {
        // Crear nuevo vendedor
        url = `${API_BASE_URL}/sellers`;
        method = 'POST';
        payload = {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          password_hash: formData.password, // En un caso real, esto se hashearía en el backend
          role: 'seller' // Siempre se crea como seller
        };
      }
      
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      const result = await response.json();
      
      if (result.success) {
        resetForm();
        onRefresh();
      } else {
        alert(result.message || 'Error al guardar el vendedor');
      }
    } catch (error) {
      console.error('Error saving seller:', error);
      alert('Error de conexión al guardar el vendedor');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('¿Estás seguro de que quieres desactivar este vendedor? Se realizará una desactivación temporal.')) {
      try {
        const response = await fetch(`${API_BASE_URL}/sellers/${id}`, {
          method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
          onRefresh();
        } else {
          alert(result.message || 'Error al desactivar el vendedor');
        }
      } catch (error) {
        console.error('Error deleting seller:', error);
        alert('Error de conexión al desactivar el vendedor');
      }
    }
  };

  const handleActivate = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/sellers/${id}/activate`, {
        method: 'PUT'
      });
      
      const result = await response.json();
      
      if (result.success) {
        onRefresh();
      } else {
        alert(result.message || 'Error al activar el vendedor');
      }
    } catch (error) {
      console.error('Error activating seller:', error);
      alert('Error de conexión al activar el vendedor');
    }
  };

  // Función para obtener la imagen de perfil
  const getProfileImage = (seller) => {
    return 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face';
  };

  // Función para formatear el rol
  const getFormattedRole = (seller) => {
    return seller.role === 'seller' ? 'Asesor Inmobiliario' : 
           seller.role === 'admin' ? 'Administrador' : 
           'Usuario';
  };

  return (
    <div className="section-container">
      <div className="section-header">
        <div className="header-content">
          <h2>Gestión de Vendedores</h2>
          <p>Administra los vendedores del sistema TerraSale (basado en usuarios con rol seller)</p>
        </div>
        <div className="section-actions">
          <button className="btn-secondary" onClick={onRefresh}>
            <Icons.Refresh />
            <span className="btn-text">Actualizar</span>
          </button>
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            <Icons.Add />
            <span className="btn-text">Nuevo Vendedor</span>
          </button>
        </div>
      </div>

      {/* Modal de Formulario */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>{editingSeller ? 'Editar Vendedor' : 'Agregar Nuevo Vendedor'}</h3>
              <button className="modal-close" onClick={resetForm}>×</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Nombre completo *</label>
                <input
                  type="text"
                  placeholder="Ej: María González"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  placeholder="Ej: maria@terrasale.com"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Teléfono</label>
                  <input
                    type="tel"
                    placeholder="Ej: +59112345678"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
                
                {!editingSeller && (
                  <div className="form-group">
                    <label>Contraseña *</label>
                    <input
                      type="password"
                      placeholder="Contraseña para el nuevo vendedor"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      required={!editingSeller}
                    />
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label>Dirección</label>
                <textarea
                  placeholder="Dirección del vendedor..."
                  rows="2"
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                />
              </div>
              
              <div className="form-info">
                <p><strong>Nota:</strong> Los nuevos vendedores se crearán con rol "seller" automáticamente.</p>
                {editingSeller && (
                  <p><strong>Edición:</strong> Para cambiar la contraseña, usa la función específica de cambio de contraseña.</p>
                )}
              </div>
              
              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  {editingSeller ? 'Actualizar' : 'Crear'} Vendedor
                </button>
                <button type="button" className="btn-secondary" onClick={resetForm}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tabla de Vendedores */}
      <div className="table-container">
        {sellers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Icons.Sellers />
            </div>
            <h3>No hay vendedores registrados</h3>
            <p>Comienza agregando el primer vendedor al sistema</p>
            <button className="btn-primary" onClick={() => setShowForm(true)}>
              <Icons.Add />
              Agregar primer vendedor
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vendedor</th>
                  <th>Contacto</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Última Conexión</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {sellers.map(seller => (
                  <tr key={seller.id}>
                    <td>
                      <div className="user-info-cell">
                        <img 
                          src={getProfileImage(seller)} 
                          alt={seller.name}
                          className="user-avatar"
                        />
                        <div className="user-details">
                          <strong>{seller.name}</strong>
                          <span>{seller.email}</span>
                          {seller.address && <small>{seller.address}</small>}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="contact-info">
                        {seller.phone && (
                          <div className="contact-item">
                            <Icons.Phone />
                            {seller.phone}
                          </div>
                        )}
                        {!seller.phone && <span className="no-data">Sin teléfono</span>}
                      </div>
                    </td>
                    <td>
                      <span className="role-badge">
                        {getFormattedRole(seller)}
                      </span>
                    </td>
                    <td>
                      <span className={`status ${seller.is_active ? 'active' : 'inactive'}`}>
                        {seller.is_active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>
                      {seller.last_login ? (
                        <span className="last-login">
                          {new Date(seller.last_login).toLocaleDateString()}
                        </span>
                      ) : (
                        <span className="no-data">Nunca</span>
                      )}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-action edit"
                          onClick={() => handleEdit(seller)}
                          title="Editar"
                        >
                          <Icons.Edit />
                        </button>
                        
                        {seller.is_active ? (
                          <button 
                            className="btn-action delete"
                            onClick={() => handleDelete(seller.id)}
                            title="Desactivar"
                          >
                            <Icons.Delete />
                          </button>
                        ) : (
                          <button 
                            className="btn-action activate"
                            onClick={() => handleActivate(seller.id)}
                            title="Activar"
                          >
                            <Icons.Activate />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}// Sección de Propiedades - CRUD Completo
function PropertiesSection({ properties, onRefresh }) {
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [sellers, setSellers] = useState([]);
  const [showSoldProperties, setShowSoldProperties] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    size: '',
    price: '',
    description: '',
    property_type: 'land',
    seller_id: '',
    features: []
  });

  useEffect(() => {
    loadSellers();
  }, []);

  const loadSellers = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/sellers`);
      const data = await response.json();
      setSellers(data.data || []);
    } catch (error) {
      console.error('Error loading sellers:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      location: '',
      size: '',
      price: '',
      description: '',
      property_type: 'land',
      seller_id: '',
      features: []
    });
    setEditingProperty(null);
    setShowForm(false);
  };

  const handleEdit = (property) => {
    setEditingProperty(property);
    setFormData({
      title: property.title,
      location: property.location,
      size: property.size,
      price: property.price,
      description: property.description || '',
      property_type: property.property_type || 'land',
      seller_id: property.seller_id || '',
      features: property.features?.map(f => typeof f === 'object' ? f.feature : f) || []
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingProperty 
        ? `${API_BASE_URL}/properties/${editingProperty.id}`
        : `${API_BASE_URL}/properties`;
      
      const method = editingProperty ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price),
          size: formData.size.toString()
        }),
      });
      
      const result = await response.json();
      
      if (result.success) {
        resetForm();
        onRefresh();
      }
    } catch (error) {
      console.error('Error saving property:', error);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta propiedad?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/properties/${id}`, {
          method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
          onRefresh();
        }
      } catch (error) {
        console.error('Error deleting property:', error);
      }
    }
  };

  const addFeature = () => {
    setFormData({
      ...formData,
      features: [...formData.features, '']
    });
  };

  const updateFeature = (index, value) => {
    const newFeatures = [...formData.features];
    newFeatures[index] = value;
    setFormData({ ...formData, features: newFeatures });
  };

  const removeFeature = (index) => {
    const newFeatures = formData.features.filter((_, i) => i !== index);
    setFormData({ ...formData, features: newFeatures });
  };

  const filteredProperties = showSoldProperties 
    ? properties 
    : properties.filter(prop => prop.status === 'available');

  return (
    <div className="section-container">
      <div className="section-header">
        <div className="header-content">
          <h2>Gestión de Propiedades</h2>
          <p>Administra el inventario de propiedades disponibles</p>
        </div>
        <div className="section-actions">
          <div className="filter-toggle">
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={showSoldProperties}
                onChange={(e) => setShowSoldProperties(e.target.checked)}
              />
              <span className="toggle-slider"></span>
              <span className="toggle-text">Mostrar propiedades vendidas</span>
            </label>
          </div>
          <button className="btn-secondary" onClick={onRefresh}>
            <Icons.Refresh />
            <span className="btn-text">Actualizar</span>
          </button>
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            <Icons.Add />
            <span className="btn-text">Nueva Propiedad</span>
          </button>
        </div>
      </div>

      {/* Modal de Formulario */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal large">
            <div className="modal-header">
              <h3>{editingProperty ? 'Editar Propiedad' : 'Agregar Nueva Propiedad'}</h3>
              <button className="modal-close" onClick={resetForm}>×</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Título *</label>
                  <input
                    type="text"
                    placeholder="Ej: Terreno en Zona Norte"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Ubicación *</label>
                  <input
                    type="text"
                    placeholder="Ej: Zona Norte, Santa Cruz"
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Tamaño *</label>
                  <input
                    type="text"
                    placeholder="Ej: 500 m²"
                    value={formData.size}
                    onChange={(e) => setFormData({...formData, size: e.target.value})}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Precio *</label>
                  <input
                    type="number"
                    placeholder="Ej: 45000"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Tipo de Propiedad</label>
                  <select
                    value={formData.property_type}
                    onChange={(e) => setFormData({...formData, property_type: e.target.value})}
                  >
                    <option value="land">Terreno</option>
                    <option value="house">Casa</option>
                    <option value="apartment">Departamento</option>
                    <option value="commercial">Comercial</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Vendedor Asignado</label>
                  <select
                    value={formData.seller_id}
                    onChange={(e) => setFormData({...formData, seller_id: e.target.value})}
                  >
                    <option value="">Seleccionar vendedor</option>
                    {sellers.map(seller => (
                      <option key={seller.id} value={seller.id}>
                        {seller.name} - {seller.role}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Descripción</label>
                <textarea
                  placeholder="Descripción detallada de la propiedad..."
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Características</label>
                <div className="features-list">
                  {formData.features.map((feature, index) => (
                    <div key={index} className="feature-input">
                      <input
                        type="text"
                        placeholder="Ej: Agua, Luz, Cerca..."
                        value={feature}
                        onChange={(e) => updateFeature(index, e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn-sm btn-delete"
                        onClick={() => removeFeature(index)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <button type="button" className="btn-secondary" onClick={addFeature}>
                    + Agregar Característica
                  </button>
                </div>
              </div>
              
              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  {editingProperty ? 'Actualizar' : 'Crear'} Propiedad
                </button>
                <button type="button" className="btn-secondary" onClick={resetForm}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tabla de Propiedades */}
      <div className="table-container">
        {filteredProperties.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Icons.Properties />
            </div>
            <h3>No hay propiedades {showSoldProperties ? '' : 'disponibles'} registradas</h3>
            <p>Comienza agregando la primera propiedad al sistema</p>
            <button className="btn-primary" onClick={() => setShowForm(true)}>
              <Icons.Add />
              Agregar primera propiedad
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Propiedad</th>
                  <th>Ubicación</th>
                  <th>Tamaño</th>
                  <th>Precio</th>
                  <th>Vendedor</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredProperties.map(property => (
                  <tr key={property.id} className={property.status === 'sold' ? 'property-sold' : ''}>
                    <td>
                      <div className="property-info">
                        <img 
                          src={property.primary_image || '/api/placeholder/60/40'} 
                          alt={property.title}
                          className="property-thumb"
                        />
                        <div className="property-details">
                          <strong>{property.title}</strong>
                          <span>{property.property_type}</span>
                        </div>
                      </div>
                    </td>
                    <td>{property.location}</td>
                    <td>{property.size}</td>
                    <td>{formatCurrency(property.price)}</td>
                    <td>{property.seller_name || 'No asignado'}</td>
                    <td>
                      <span className={`status ${property.status === 'available' ? 'active' : 'sold'}`}>
                        {property.status === 'available' ? 'Disponible' : 'Vendida'}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-action edit"
                          onClick={() => handleEdit(property)}
                          disabled={property.status === 'sold'}
                          title="Editar"
                        >
                          <Icons.Edit />
                        </button>
                        <button 
                          className="btn-action delete"
                          onClick={() => handleDelete(property.id)}
                          disabled={property.status === 'sold'}
                          title="Eliminar"
                        >
                          <Icons.Delete />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// Sección de Ventas - CRUD Completo
function SalesSection({ sales, onRefresh }) {
  const [showForm, setShowForm] = useState(false);
  const [properties, setProperties] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [formData, setFormData] = useState({
    property_id: '',
    seller_id: '',
    buyer_name: '',
    buyer_email: '',
    buyer_phone: '',
    sale_amount: '',
    commission: '',
    sale_date: new Date().toISOString().split('T')[0],
    status: 'completed'
  });

  useEffect(() => {
    loadSelectData();
  }, []);

  const loadSelectData = async () => {
    try {
      const [propsRes, sellersRes] = await Promise.all([
        fetch(`${API_BASE_URL}/properties?status=available`),
        fetch(`${API_BASE_URL}/sellers`)
      ]);

      const propsData = await propsRes.json();
      const sellersData = await sellersRes.json();

      setProperties(propsData.data || []);
      setSellers(sellersData.data || []);
    } catch (error) {
      console.error('Error loading select data:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_BASE_URL}/sales`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          sale_amount: parseFloat(formData.sale_amount),
          commission: parseFloat(formData.commission)
        }),
      });
      
      const result = await response.json();
      
      if (result.success) {
        setShowForm(false);
        setFormData({
          property_id: '',
          seller_id: '',
          buyer_name: '',
          buyer_email: '',
          buyer_phone: '',
          sale_amount: '',
          commission: '',
          sale_date: new Date().toISOString().split('T')[0],
          status: 'completed'
        });
        onRefresh();
      }
    } catch (error) {
      console.error('Error saving sale:', error);
    }
  };

  const handleDeleteSale = async (id) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta venta?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/sales/${id}`, {
          method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
          onRefresh();
        }
      } catch (error) {
        console.error('Error deleting sale:', error);
      }
    }
  };

  return (
    <div className="section-container">
      <div className="section-header">
        <div className="header-content">
          <h2>Gestión de Ventas</h2>
          <p>Registro y seguimiento de transacciones</p>
        </div>
        <div className="section-actions">
          <button className="btn-secondary" onClick={onRefresh}>
            <Icons.Refresh />
            <span className="btn-text">Actualizar</span>
          </button>
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            <Icons.Add />
            <span className="btn-text">Nueva Venta</span>
          </button>
        </div>
      </div>

      {/* Modal de Nueva Venta */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal large">
            <div className="modal-header">
              <h3>Registrar Nueva Venta</h3>
              <button className="modal-close" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Propiedad *</label>
                  <select
                    value={formData.property_id}
                    onChange={(e) => setFormData({...formData, property_id: e.target.value})}
                    required
                  >
                    <option value="">Seleccionar propiedad</option>
                    {properties.filter(prop => prop.status === 'available').map(prop => (
                      <option key={prop.id} value={prop.id}>
                        {prop.title} - {formatCurrency(prop.price)}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Vendedor *</label>
                  <select
                    value={formData.seller_id}
                    onChange={(e) => setFormData({...formData, seller_id: e.target.value})}
                    required
                  >
                    <option value="">Seleccionar vendedor</option>
                    {sellers.map(seller => (
                      <option key={seller.id} value={seller.id}>
                        {seller.name} - {seller.role}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Comprador *</label>
                <input
                  type="text"
                  placeholder="Nombre completo del comprador"
                  value={formData.buyer_name}
                  onChange={(e) => setFormData({...formData, buyer_name: e.target.value})}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Email del Comprador</label>
                  <input
                    type="email"
                    placeholder="correo@ejemplo.com"
                    value={formData.buyer_email}
                    onChange={(e) => setFormData({...formData, buyer_email: e.target.value})}
                  />
                </div>
                
                <div className="form-group">
                  <label>Teléfono del Comprador</label>
                  <input
                    type="tel"
                    placeholder="+59112345678"
                    value={formData.buyer_phone}
                    onChange={(e) => setFormData({...formData, buyer_phone: e.target.value})}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Monto de Venta *</label>
                  <input
                    type="number"
                    placeholder="45000"
                    value={formData.sale_amount}
                    onChange={(e) => setFormData({...formData, sale_amount: e.target.value})}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Comisión *</label>
                  <input
                    type="number"
                    placeholder="2250"
                    value={formData.commission}
                    onChange={(e) => setFormData({...formData, commission: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Fecha de Venta *</label>
                <input
                  type="date"
                  value={formData.sale_date}
                  onChange={(e) => setFormData({...formData, sale_date: e.target.value})}
                  required
                />
              </div>
              
              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  Registrar Venta
                </button>
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tabla de Ventas */}
      <div className="table-container">
        {sales.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Icons.Sales />
            </div>
            <h3>No hay ventas registradas</h3>
            <p>Comienza registrando la primera venta del sistema</p>
            <button className="btn-primary" onClick={() => setShowForm(true)}>
              <Icons.Add />
              Registrar primera venta
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Propiedad</th>
                  <th>Comprador</th>
                  <th>Vendedor</th>
                  <th>Monto</th>
                  <th>Comisión</th>
                  <th>Fecha</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {sales.map(sale => (
                  <tr key={sale.id}>
                    <td>
                      <div className="property-info">
                        <strong>{sale.property_title}</strong>
                        <span>{sale.property_location}</span>
                      </div>
                    </td>
                    <td>
                      <div className="buyer-info">
                        <strong>{sale.buyer_name}</strong>
                        {sale.buyer_email && <span>{sale.buyer_email}</span>}
                        {sale.buyer_phone && <span>{sale.buyer_phone}</span>}
                      </div>
                    </td>
                    <td>
                      <div className="seller-info">
                        <strong>{sale.seller_name}</strong>
                        <span>{sale.seller_email}</span>
                      </div>
                    </td>
                    <td>{formatCurrency(sale.sale_amount)}</td>
                    <td>{formatCurrency(sale.commission)}</td>
                    <td>{formatDate(sale.sale_date)}</td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-action delete"
                          onClick={() => handleDeleteSale(sale.id)}
                          title="Eliminar"
                        >
                          <Icons.Delete />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// Sección de Analíticas
function AnalyticsSection({ stats }) {
  const trends = stats.trends || [];

  return (
    <div className="section-container">
      <div className="section-header">
        <div className="header-content">
          <h2>Analíticas y Reportes</h2>
          <p>Métricas detalladas del rendimiento del negocio</p>
        </div>
        <div className="section-actions">
          <button className="btn-primary" onClick={() => window.print()}>
            <Icons.Print />
            <span className="btn-text">Generar Reporte</span>
          </button>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="analytics-card">
          <h3>Resumen de Ventas</h3>
          <div className="metrics-grid">
            <div className="metric">
              <span className="metric-label">Ventas Totales</span>
              <span className="metric-value">{stats.total_sales || 0}</span>
            </div>
            <div className="metric">
              <span className="metric-label">Ingresos Totales</span>
              <span className="metric-value">{formatCurrency(stats.total_revenue)}</span>
            </div>
            <div className="metric">
              <span className="metric-label">Comisiones</span>
              <span className="metric-value">{formatCurrency(stats.total_commission)}</span>
            </div>
            <div className="metric">
              <span className="metric-label">Venta Promedio</span>
              <span className="metric-value">{formatCurrency(stats.average_sale)}</span>
            </div>
          </div>
        </div>

        <div className="analytics-card">
          <h3>Tendencias Mensuales</h3>
          <div className="trends-list">
            {trends.length > 0 ? (
              trends.map(trend => (
                <div key={trend.month} className="trend-item">
                  <span className="trend-month">{trend.month}</span>
                  <span className="trend-sales">{trend.sales_count} ventas</span>
                  <span className="trend-amount">{formatCurrency(trend.total_amount)}</span>
                </div>
              ))
            ) : (
              <p>No hay datos de tendencias disponibles</p>
            )}
          </div>
        </div>

        <div className="analytics-card full-width">
          <h3>Métricas de Desempeño</h3>
          <div className="performance-metrics">
            <div className="performance-item">
              <span className="performance-label">Vendedores Activos</span>
              <span className="performance-value">{stats.active_sellers || 0}</span>
            </div>
            <div className="performance-item">
              <span className="performance-label">Venta Más Alta</span>
              <span className="performance-value">{formatCurrency(stats.highest_sale)}</span>
            </div>
            <div className="performance-item">
              <span className="performance-label">Venta Más Baja</span>
              <span className="performance-value">{formatCurrency(stats.lowest_sale)}</span>
            </div>
            <div className="performance-item">
              <span className="performance-label">Tasa de Comisión</span>
              <span className="performance-value">5%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Sección de Contactos
function ContactsSection({ contacts, onRefresh }) {
  const [loading, setLoading] = useState(false);
  const [selectedContact, setSelectedContact] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleDeleteContact = async (id) => {
    if (confirm('¿Estás seguro de que quieres eliminar este contacto?')) {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/contacts/${id}`, {
          method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
          onRefresh();
          alert('Contacto eliminado correctamente');
        } else {
          alert(result.error || 'Error al eliminar contacto');
        }
      } catch (error) {
        console.error('Error deleting contact:', error);
        alert('Error al eliminar contacto: ' + error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/contacts/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });
      
      const result = await response.json();
      
      if (result.success) {
        onRefresh();
        alert(`Estado actualizado a ${getStatusLabel(newStatus)}`);
      } else {
        alert(result.error || 'Error al actualizar estado');
      }
    } catch (error) {
      console.error('Error updating contact:', error);
      alert('Error al actualizar estado: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (contact) => {
    setSelectedContact(contact);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedContact(null);
  };

  const getStatusLabel = (status) => {
    const statusLabels = {
      'new': 'Nuevo',
      'contacted': 'Contactado',
      'responded': 'Respondido',
      'closed': 'Cerrado',
      'rejected': 'Rechazado'
    };
    return statusLabels[status] || status;
  };

  const getStatusClass = (status) => {
    const statusClasses = {
      'new': 'status-new',
      'contacted': 'status-contacted',
      'responded': 'status-responded',
      'closed': 'status-closed',
      'rejected': 'status-rejected'
    };
    return statusClasses[status] || 'status-new';
  };

  const formatPhone = (phone) => {
    if (!phone) return '-';
    return phone.replace(/(\+\d{3})(\d{4})(\d{4})/, '$1 $2 $3');
  };

  return (
    <div className="section-container">
      <div className="section-header">
        <div className="header-content">
          <h2>Gestión de Contactos</h2>
          <p>Administra leads y consultas de clientes</p>
          <div className="stats-overview">
            <div className="stat-item">
              <span className="stat-number">{contacts.length}</span>
              <span className="stat-label">Total</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">
                {contacts.filter(c => c.status === 'new').length}
              </span>
              <span className="stat-label">Nuevos</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">
                {contacts.filter(c => c.status === 'contacted').length}
              </span>
              <span className="stat-label">Contactados</span>
            </div>
          </div>
        </div>
        <div className="header-actions">
          <button 
            className="btn-secondary" 
            onClick={onRefresh}
            disabled={loading}
          >
            <Icons.Refresh className={loading ? 'spinning' : ''} />
            {loading ? 'Actualizando...' : 'Actualizar'}
          </button>
        </div>
      </div>

      <div className="table-container">
        {contacts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Icons.Contacts />
            </div>
            <h3>No hay contactos registrados</h3>
            <p>Los contactos aparecerán aquí cuando los clientes se pongan en contacto</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Contacto</th>
                  <th>Propiedad</th>
                  <th>Mensaje</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map(contact => (
                  <tr key={contact.id} className="contact-row">
                    <td>
                      <div className="contact-name">
                        <strong>{contact.name}</strong>
                        {contact.contact_type && (
                          <span className="contact-type-badge">
                            {contact.contact_type}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="contact-info">
                        {contact.email && (
                          <div className="contact-email">
                            <Icons.Mail size={14} />
                            <a href={`mailto:${contact.email}`}>{contact.email}</a>
                          </div>
                        )}
                        {contact.phone && (
                          <div className="contact-phone">
                            <Icons.Phone size={14} />
                            <a href={`tel:${contact.phone}`}>{formatPhone(contact.phone)}</a>
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      {contact.property_title ? (
                        <div className="property-info">
                          <div className="property-title">{contact.property_title}</div>
                          <div className="property-location">{contact.property_location}</div>
                        </div>
                      ) : (
                        <span className="no-property">- Sin propiedad -</span>
                      )}
                    </td>
                    <td className="message-cell">
                      {contact.message ? (
                        <div 
                          className="message-preview"
                          onClick={() => handleViewDetails(contact)}
                          title="Haz clic para ver el mensaje completo"
                        >
                          {contact.message.length > 80 ? 
                            contact.message.substring(0, 80) + '...' : 
                            contact.message
                          }
                          {contact.message.length > 80 && (
                            <span className="view-more">Ver más</span>
                          )}
                        </div>
                      ) : (
                        <span className="no-message">- Sin mensaje -</span>
                      )}
                    </td>
                    <td>
                      <div className="date-info">
                        <div className="date">{formatDate(contact.created_at)}</div>
                        <div className="time">
                          {new Date(contact.created_at).toLocaleTimeString('es-BO', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                    </td>
                    <td>
                      <select 
                        value={contact.status || 'new'} 
                        onChange={(e) => handleStatusUpdate(contact.id, e.target.value)}
                        className={`status-select ${getStatusClass(contact.status)}`}
                        disabled={loading}
                      >
                        <option value="new">Nuevo</option>
                        <option value="contacted">Contactado</option>
                        <option value="responded">Respondido</option>
                        <option value="closed">Cerrado</option>
                        <option value="rejected">Rechazado</option>
                      </select>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-action view"
                          onClick={() => handleViewDetails(contact)}
                          title="Ver detalles"
                        >
                          <Icons.View />
                        </button>
                        <button 
                          className="btn-action delete"
                          onClick={() => handleDeleteContact(contact.id)}
                          title="Eliminar"
                          disabled={loading}
                        >
                          <Icons.Delete />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de detalles del contacto */}
      {showModal && selectedContact && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Detalles del Contacto</h3>
              <button className="modal-close" onClick={closeModal}>
                <Icons.Close />
              </button>
            </div>
            <div className="modal-body">
              <div className="contact-details">
                <div className="detail-section">
                  <h4>Información Personal</h4>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <label>Nombre:</label>
                      <span>{selectedContact.name}</span>
                    </div>
                    <div className="detail-item">
                      <label>Email:</label>
                      <span>
                        {selectedContact.email ? (
                          <a href={`mailto:${selectedContact.email}`}>{selectedContact.email}</a>
                        ) : '-'}
                      </span>
                    </div>
                    <div className="detail-item">
                      <label>Teléfono:</label>
                      <span>
                        {selectedContact.phone ? (
                          <a href={`tel:${selectedContact.phone}`}>{formatPhone(selectedContact.phone)}</a>
                        ) : '-'}
                      </span>
                    </div>
                    <div className="detail-item">
                      <label>Tipo:</label>
                      <span className="contact-type">{selectedContact.contact_type || 'general'}</span>
                    </div>
                  </div>
                </div>

                <div className="detail-section">
                  <h4>Información de la Propiedad</h4>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <label>Propiedad:</label>
                      <span>
                        {selectedContact.property_title || '- No especificada -'}
                      </span>
                    </div>
                    <div className="detail-item">
                      <label>Ubicación:</label>
                      <span>
                        {selectedContact.property_location || '-'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="detail-section">
                  <h4>Mensaje</h4>
                  <div className="message-full">
                    {selectedContact.message || '- Sin mensaje -'}
                  </div>
                </div>

                <div className="detail-section">
                  <h4>Información Adicional</h4>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <label>Estado:</label>
                      <span className={`status-badge ${getStatusClass(selectedContact.status)}`}>
                        {getStatusLabel(selectedContact.status)}
                      </span>
                    </div>
                    <div className="detail-item">
                      <label>Fecha de contacto:</label>
                      <span>{formatDate(selectedContact.created_at)}</span>
                    </div>
                    <div className="detail-item">
                      <label>Hora:</label>
                      <span>
                        {new Date(selectedContact.created_at).toLocaleTimeString('es-BO', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={closeModal}>
                Cerrar
              </button>
              {selectedContact.email && (
                <a 
                  href={`mailto:${selectedContact.email}?subject=Respuesta a tu consulta - TerraSale&body=Hola ${selectedContact.name},`}
                  className="btn-primary"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icons.Mail />
                  Responder por Email
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


// Sección de Slack
function SlackSection() {
  const [webhookUrl, setWebhookUrl] = useState('');
  const [channelName, setChannelName] = useState('#terrasale-notifications');
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ configured: false, loading: true });

  useEffect(() => {
    loadSlackConfig();
    checkSlackStatus();
  }, []);

  const loadSlackConfig = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/slack/config`);
      const result = await response.json();
      
      if (result.success && result.data) {
        setWebhookUrl(result.data.webhook_url || '');
        setChannelName(result.data.channel_name || '#terrasale-notifications');
      }
    } catch (error) {
      console.error('Error loading Slack config:', error);
    }
  };

  const checkSlackStatus = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/slack/status`);
      const result = await response.json();
      
      if (result.success) {
        setStatus({
          configured: result.slack_configured,
          loading: false,
          channelName: result.channel_name
        });
      }
    } catch (error) {
      console.error('Error checking Slack status:', error);
      setStatus({ configured: false, loading: false });
    }
  };

  const testSlack = async () => {
    if (!webhookUrl) {
      alert('Por favor ingresa el Webhook URL primero');
      return;
    }

    setTesting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/slack/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          webhook_url: webhookUrl,
          channel_name: channelName
        }),
      });
      const result = await response.json();
      
      if (result.success) {
        alert('✅ Mensaje de prueba enviado a Slack correctamente');
        // Actualizar estado después de prueba exitosa
        checkSlackStatus();
      } else {
        alert('❌ Error: ' + (result.error || 'No se pudo enviar el mensaje'));
      }
    } catch (error) {
      alert('❌ Error de conexión: ' + error.message);
    } finally {
      setTesting(false);
    }
  };

  const saveConfig = async () => {
    if (!webhookUrl) {
      alert('Por favor ingresa el Webhook URL de Slack');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/slack/webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          webhook_url: webhookUrl,
          channel_name: channelName
        }),
      });
      
      const result = await response.json();
      
      if (result.success) {
        alert('✅ Configuración de Slack guardada correctamente');
        // Actualizar estado
        setStatus({ configured: true, loading: false });
        // Recargar configuración
        loadSlackConfig();
      } else {
        alert('❌ Error: ' + (result.error || 'No se pudo guardar la configuración'));
      }
    } catch (error) {
      alert('❌ Error guardando configuración: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="section-container">
      <div className="section-header">
        <div className="header-content">
          <h2>Integraciones</h2>
          <p>Configuración de servicios externos</p>
        </div>
      </div>

      <div className="slack-config">
        <div className="config-card">
          <h3>Integración con Slack</h3>
          <p>Configura las notificaciones automáticas para recibir alertas en Slack.</p>
          
          <div className="form-group">
            <label>Webhook URL de Slack *</label>
            <input
              type="url"
              placeholder="https://hooks.slack.com/services/..."
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              className="full-width"
            />
            <small>
              Obtén este URL desde: Slack App → Incoming Webhooks → Add New Webhook
            </small>
          </div>
          
          <div className="form-group">
            <label>Canal de Slack</label>
            <input
              type="text"
              placeholder="#terrasale-notifications"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              className="full-width"
            />
          </div>
          
          <div className="form-actions">
            <button 
              className={`btn-primary ${saving ? 'loading' : ''}`}
              onClick={saveConfig}
              disabled={saving || !webhookUrl}
            >
              {saving ? 'Guardando...' : 'Guardar Configuración'}
            </button>
            
            <button 
              className={`btn-secondary ${testing ? 'loading' : ''}`}
              onClick={testSlack}
              disabled={testing || !webhookUrl}
            >
              {testing ? 'Enviando prueba...' : 'Probar Conexión'}
            </button>
          </div>
        </div>

        <div className="info-card">
          <h4>Notificaciones Automáticas</h4>
          <ul>
            <li>Nuevos contactos/leads</li>
            <li>Nuevos vendedores registrados</li>
            <li>Ventas registradas</li>
            <li>Propiedades agregadas</li>
            <li>Logs del sistema</li>
            <li>Alertas importantes</li>
          </ul>
          
          <div className="slack-status">
            <h5>Estado de la Integración</h5>
            {status.loading ? (
              <div className="status-indicator loading">Cargando...</div>
            ) : (
              <div className={`status-indicator ${status.configured ? 'connected' : 'disconnected'}`}>
                {status.configured ? '✅ Conectado' : '❌ Desconectado'}
              </div>
            )}
            {status.configured && channelName && (
              <small>Canal: {channelName}</small>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}



export default App;