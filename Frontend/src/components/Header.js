import React, { useState, useEffect } from 'react';
import Auth from '../Auth/Login';
import UserProfileModal from './UserProfileModal';
import { usersAPI } from '../services/api';
import './Header.css';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showPhoneNotification, setShowPhoneNotification] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    // Verificar si hay usuario logueado al cargar el componente
    loadUserData();

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Cargar datos del usuario
  const loadUserData = async () => {
    try {
      const userData = localStorage.getItem('user');
      const token = localStorage.getItem('token');
      
      if (userData && token) {
        const userObj = JSON.parse(userData);
        setUser(userObj);
        checkMissingPhone(userObj);
        
        // Actualizar último login
        try {
          await usersAPI.updateLastLogin(userObj.id);
        } catch (error) {
          console.warn('No se pudo actualizar último login:', error);
        }
      }
    } catch (error) {
      console.error('Error al cargar datos del usuario:', error);
    }
  };

  // Escuchar cambios en el localStorage
  useEffect(() => {
    const handleStorageChange = () => {
      const userData = localStorage.getItem('user');
      const userObj = userData ? JSON.parse(userData) : null;
      setUser(userObj);
      if (userObj) {
        checkMissingPhone(userObj);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    // También escuchar cambios desde la misma pestaña
    const interval = setInterval(() => {
      const userData = localStorage.getItem('user');
      const currentUser = userData ? JSON.parse(userData) : null;
      if (JSON.stringify(currentUser) !== JSON.stringify(user)) {
        setUser(currentUser);
        if (currentUser) {
          checkMissingPhone(currentUser);
        }
      }
    }, 1000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [user]);

  // Verificar si falta el número de teléfono
  const checkMissingPhone = (userObj) => {
    if (userObj && (!userObj.phone || userObj.phone.trim() === '')) {
      setShowPhoneNotification(true);
    } else {
      setShowPhoneNotification(false);
    }
  };

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsMenuOpen(false);
    }
  };

  const handleLoginClick = () => {
    setAuthMode('login');
    setShowAuth(true);
    setIsMenuOpen(false);
  };

  const handleRegisterClick = () => {
    setAuthMode('register');
    setShowAuth(true);
    setIsMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      setIsLoading(true);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      setShowPhoneNotification(false);
      window.location.href = '/';
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    } finally {
      setIsLoading(false);
      setIsMenuOpen(false);
    }
  };

  const handleAuthClose = () => {
    setShowAuth(false);
    // Actualizar usuario después de cerrar auth
    loadUserData();
  };

  const handleProfileClick = () => {
    setShowProfileModal(true);
    setIsMenuOpen(false);
  };

  const handleProfileUpdate = (updatedUser) => {
    setUser(updatedUser);
    checkMissingPhone(updatedUser);
  };

  const handleClosePhoneNotification = () => {
    setShowPhoneNotification(false);
  };

  const handleAddPhoneClick = () => {
    setShowProfileModal(true);
    setShowPhoneNotification(false);
  };

  return (
    <>
      <header className={`header ${isScrolled ? 'scrolled' : ''}`}>
        <div className="container">
          <div className="header-content">
            <div className="logo">
              <i className="fas fa-home"></i>
              <span>TerraSale</span>
            </div>

            <nav className={`nav ${isMenuOpen ? 'nav-open' : ''}`}>
              <a href="#home" className="nav-link" onClick={() => scrollToSection('home')}>
                Inicio
              </a>
              <a href="#properties" className="nav-link" onClick={() => scrollToSection('properties')}>
                Propiedades
              </a>
              <a href="#services" className="nav-link" onClick={() => scrollToSection('services')}>
                Servicios
              </a>
              <a href="#sellers" className="nav-link" onClick={() => scrollToSection('sellers')}>
                Asesores
              </a>
              <a href="#testimonials" className="nav-link" onClick={() => scrollToSection('testimonials')}>
                Testimonios
              </a>
              <a href="#contact" className="nav-link" onClick={() => scrollToSection('contact')}>
                Contacto
              </a>
              
              {user ? (
                <div className="user-section">
                  <div className="user-info">
                    <span className="user-welcome">¡Hola, {user.name}!</span>
                    <div className="user-actions">
                      <button 
                        className="profile-btn" 
                        onClick={handleProfileClick}
                        disabled={isLoading}
                      >
                        <i className="fas fa-user-circle"></i>
                        Mi Perfil
                      </button>
                      <button 
                        className="logout-btn" 
                        onClick={handleLogout}
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <i className="fas fa-spinner fa-spin"></i>
                        ) : (
                          <i className="fas fa-sign-out-alt"></i>
                        )}
                        {isLoading ? 'Cerrando...' : 'Cerrar Sesión'}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="auth-buttons">
                  <button className="login-btn" onClick={handleLoginClick}>
                    <i className="fas fa-sign-in-alt"></i>
                    Iniciar Sesión
                  </button>
                  <button className="register-btn" onClick={handleRegisterClick}>
                    <i className="fas fa-user-plus"></i>
                    Registrarse
                  </button>
                </div>
              )}
            </nav>

            <button 
              className="mobile-menu-btn"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              disabled={isLoading}
            >
              <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
            </button>
          </div>
        </div>

        {/* Notificación de teléfono faltante */}
        {showPhoneNotification && (
          <div className="phone-notification">
            <div className="notification-content">
              <div className="notification-icon">
                <i className="fas fa-phone"></i>
              </div>
              <div className="notification-text">
                <strong>Completa tu perfil</strong>
                <p>Agrega tu número de teléfono para que los asesores puedan contactarte fácilmente.</p>
              </div>
              <div className="notification-actions">
                <button className="btn btn-primary btn-sm" onClick={handleAddPhoneClick}>
                  Agregar Teléfono
                </button>
                <button className="btn btn-outline btn-sm" onClick={handleClosePhoneNotification}>
                  Más tarde
                </button>
              </div>
              <button className="notification-close" onClick={handleClosePhoneNotification}>
                <i className="fas fa-times"></i>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Modal de autenticación */}
      {showAuth && (
        <Auth 
          onClose={handleAuthClose}
          initialMode={authMode}
        />
      )}

      {/* Modal de edición de perfil */}
      {showProfileModal && (
        <UserProfileModal
          isOpen={showProfileModal}
          onClose={() => setShowProfileModal(false)}
          onUpdate={handleProfileUpdate}
        />
      )}
    </>
  );
};

export default Header;