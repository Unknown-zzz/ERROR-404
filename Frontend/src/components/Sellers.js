import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import './Sellers.css';

const Sellers = () => {
  const { sellers, loadSellers, loading } = useApp();

  useEffect(() => {
    loadSellers();
  }, []);

  const handleContact = (seller, method) => {
    if (method === 'whatsapp' && seller.phone) {
      const message = `Hola ${seller.name}, me interesa conocer más sobre las propiedades que tienes disponibles.`;
      window.open(`https://wa.me/${seller.phone}?text=${encodeURIComponent(message)}`, '_blank');
    } else if (method === 'email' && seller.email) {
      window.open(`mailto:${seller.email}?subject=Consulta sobre propiedades&body=Hola ${seller.name}, me interesa conocer más sobre las propiedades disponibles.`, '_blank');
    } else if (method === 'phone' && seller.phone) {
      window.open(`tel:${seller.phone}`, '_blank');
    }
  };

  // Función para obtener la imagen de perfil o usar una por defecto
  const getProfileImage = (seller) => {
    // Como ahora no tenemos profile_image en users, usamos una imagen por defecto
    // Puedes agregar un campo profile_image a la tabla users si lo necesitas
    return 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face';
  };

  // Función para obtener la bio o descripción
  const getSellerBio = (seller) => {
    // Como no tenemos bio en users, generamos una basada en la información disponible
    if (seller.address) {
      return `Asesor inmobiliario especializado ${seller.address}. Con experiencia en el mercado boliviano.`;
    }
    return 'Asesor inmobiliario profesional con experiencia en el mercado boliviano.';
  };

  // Función para formatear el rol
  const getFormattedRole = (seller) => {
    return seller.role === 'seller' ? 'Asesor Inmobiliario' : 
           seller.role === 'admin' ? 'Administrador' : 
           'Usuario';
  };

  if (loading && sellers.length === 0) {
    return (
      <section id="sellers" className="section sellers-section">
        <div className="container">
          <div className="loading">
            <div className="spinner"></div>
            <p>Cargando asesores...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="sellers" className="section sellers-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Nuestro Equipo</h2>
          <p className="section-subtitle">
            Conoce a los expertos que te ayudarán a encontrar tu propiedad ideal
          </p>
        </div>

        <div className="sellers-grid grid-2">
          {sellers.map((seller) => (
            <div key={seller.id} className="seller-card card">
              <div className="seller-header">
                <img 
                  src={getProfileImage(seller)}
                  alt={seller.name}
                  className="seller-image"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face';
                  }}
                />
                <div className="seller-info">
                  <h3 className="seller-name">{seller.name}</h3>
                  <p className="seller-role">{getFormattedRole(seller)}</p>
                  <div className="seller-status">
                    <span className={`status-badge ${seller.is_active ? 'active' : 'inactive'}`}>
                      {seller.is_active ? '🟢 Activo' : '🔴 Inactivo'}
                    </span>
                  </div>
                </div>
              </div>

              <p className="seller-bio">{getSellerBio(seller)}</p>

              <div className="seller-contact">
                {seller.phone && (
                  <p className="contact-info">
                    <i className="fas fa-phone"></i>
                    {seller.phone}
                  </p>
                )}
                
                {seller.email && (
                  <p className="contact-info">
                    <i className="fas fa-envelope"></i>
                    {seller.email}
                  </p>
                )}
                
                {seller.address && (
                  <p className="contact-info">
                    <i className="fas fa-map-marker-alt"></i>
                    {seller.address}
                  </p>
                )}

                <div className="contact-actions">
                  {seller.phone && (
                    <button 
                      className="btn btn-primary"
                      onClick={() => handleContact(seller, 'whatsapp')}
                    >
                      <i className="fab fa-whatsapp"></i>
                      WhatsApp
                    </button>
                  )}
                  
                  {seller.email && (
                    <button 
                      className="btn btn-outline"
                      onClick={() => handleContact(seller, 'email')}
                    >
                      <i className="fas fa-envelope"></i>
                      Email
                    </button>
                  )}
                  
                  {seller.phone && (
                    <button 
                      className="btn btn-outline"
                      onClick={() => handleContact(seller, 'phone')}
                    >
                      <i className="fas fa-phone"></i>
                      Llamar
                    </button>
                  )}
                </div>
              </div>

              {/* Información adicional */}
              <div className="seller-meta">
                {seller.last_login && (
                  <p className="seller-last-login">
                    <small>
                      <i className="fas fa-clock"></i>
                      Última conexión: {new Date(seller.last_login).toLocaleDateString()}
                    </small>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {sellers.length === 0 && !loading && (
          <div className="no-sellers text-center">
            <i className="fas fa-users fa-3x mb-3"></i>
            <h3>No hay asesores disponibles</h3>
            <p>Vuelve más tarde para conocer a nuestro equipo</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default Sellers;