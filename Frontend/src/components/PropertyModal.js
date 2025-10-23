import React, { useEffect, useState } from 'react';
import { contactsAPI } from '../services/api';
import './PropertyModal.css';

const PropertyModal = ({ property, onClose }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [activeTab, setActiveTab] = useState('details'); // 'details' o 'location'

  // Verificar si hay sesión iniciada
  useEffect(() => {
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (userData && token) {
      setIsLoggedIn(true);
      setUser(JSON.parse(userData));
    }
  }, []);

  // Función para enviar información de contacto
  const handleContactRequest = async () => {
    if (!user || !property) return;

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const contactData = {
        name: user.name || user.username || 'Usuario',
        email: user.email,
        phone: user.phone || '',
        message: `Me interesa la propiedad: "${property.title}" en ${property.location}. Precio: $${property.price}. ${property.description ? `Descripción: ${property.description.substring(0, 200)}...` : ''}`,
        property_id: property.id,
        contact_type: 'property_inquiry',
        status: 'new'
      };

      console.log('Enviando datos de contacto:', contactData);
      
      const response = await contactsAPI.create(contactData);
      
      console.log('Respuesta del servidor:', response);

      setSubmitStatus({
        type: 'success',
        message: '¡Solicitud enviada correctamente! Un asesor se contactará contigo pronto.'
      });

    } catch (error) {
      console.error('Error completo al enviar contacto:', error);
      setSubmitStatus({
        type: 'error',
        message: error.message || 'Error al enviar la solicitud. Por favor, intenta nuevamente.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Si no hay sesión, mostrar mensaje
  if (!isLoggedIn) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div
          className="modal-content"
          onClick={(e) => e.stopPropagation()}
          style={{ textAlign: 'center', padding: '2rem' }}
        >
          <button className="modal-close" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
          <h2>Inicia sesión para continuar</h2>
          <p>Debes iniciar sesión antes de poder ver los detalles de esta propiedad.</p>
          <button
            className="btn btn-primary"
            onClick={() => window.location.href = '/login'}
          >
            Ir al inicio de sesión
          </button>
        </div>
      </div>
    );
  }

  // Si no hay propiedad seleccionada, no mostrar nada
  if (!property) return null;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-BO', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const handleContact = () => {
    const message = `Hola, me interesa la propiedad: ${property.title} - ${property.location}`;
    window.open(`https://wa.me/${property.seller_phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const getPrimaryImage = () => {
    if (property.primary_image) return property.primary_image;
    if (property.images && property.images[0]) return property.images[0];
    return 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&h=400&fit=crop';
  };

  const getFeatures = () => {
    if (!property.features) return [];
    if (property.features[0] && typeof property.features[0] === 'object') {
      return property.features.map((item) => item.feature);
    }
    return property.features;
  };

  // Función para generar el embed de Google Maps
  const getMapEmbedUrl = () => {
    if (property.latitude && property.longitude) {
      // Usar coordenadas exactas si están disponibles
      return `https://maps.google.com/maps?q=${property.latitude},${property.longitude}&z=15&output=embed`;
    } else if (property.location) {
      // Usar la dirección como fallback
      return `https://maps.google.com/maps?q=${encodeURIComponent(property.location)}&z=15&output=embed`;
    }
    return `https://maps.google.com/maps?q=Santa+Cruz+Bolivia&z=10&output=embed`;
  };

  // Función para abrir en Google Maps app
  const openInGoogleMaps = () => {
    if (property.latitude && property.longitude) {
      window.open(`https://www.google.com/maps/search/?api=1&query=${property.latitude},${property.longitude}`, '_blank');
    } else if (property.location) {
      window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.location)}`, '_blank');
    }
  };

  const features = getFeatures();

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content property-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <i className="fas fa-times"></i>
        </button>

        <div className="property-gallery">
          <img
            src={getPrimaryImage()}
            alt={property.title}
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&h=400&fit=crop';
            }}
          />
        </div>

        {/* Tabs de navegación */}
        <div className="property-tabs">
          <button 
            className={`tab-button ${activeTab === 'details' ? 'active' : ''}`}
            onClick={() => setActiveTab('details')}
          >
            <i className="fas fa-info-circle"></i>
            Detalles
          </button>
          <button 
            className={`tab-button ${activeTab === 'location' ? 'active' : ''}`}
            onClick={() => setActiveTab('location')}
          >
            <i className="fas fa-map-marker-alt"></i>
            Ubicación
          </button>
        </div>

        <div className="property-details">
          <div className="property-header">
            <h2>{property.title}</h2>
            <p className="property-location">
              <i className="fas fa-map-marker-alt"></i> {property.location}
            </p>
          </div>

          {activeTab === 'details' && (
            <>
              <div className="property-meta">
                <div className="meta-item">
                  <span className="meta-label">Precio</span>
                  <span className="meta-value">{formatPrice(property.price)}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Tamaño</span>
                  <span className="meta-value">{property.size}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Tipo</span>
                  <span className="meta-value">
                    {property.property_type === 'land'
                      ? 'Terreno'
                      : property.property_type === 'house'
                      ? 'Casa'
                      : 'Propiedad'}
                  </span>
                </div>

                {property.rooms > 0 && (
                  <div className="meta-item">
                    <span className="meta-label">Habitaciones</span>
                    <span className="meta-value">
                      <i className="fas fa-bed"></i> {property.rooms}
                    </span>
                  </div>
                )}

                {property.bathrooms > 0 && (
                  <div className="meta-item">
                    <span className="meta-label">Baños</span>
                    <span className="meta-value">
                      <i className="fas fa-bath"></i> {property.bathrooms}
                    </span>
                  </div>
                )}

                <div className="meta-item">
                  <span className="meta-label">Estado</span>
                  <span className="meta-value">
                    <span className={`status-${property.status || 'available'}`}>
                      {property.status === 'available' ? 'Disponible' : 'No Disponible'}
                    </span>
                  </span>
                </div>
              </div>

              <div className="property-description">
                <h3>Descripción</h3>
                <p>{property.description}</p>
              </div>

              {features.length > 0 && (
                <div className="property-features-section">
                  <h3>Características</h3>
                  <div className="features-grid">
                    {features.map((feature, index) => (
                      <div key={index} className="feature-item">
                        <i className="fas fa-check"></i>
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="property-seller-info">
                <h3>Información del Vendedor</h3>
                <div className="seller-details">
                  <p><strong>Nombre:</strong> {property.seller_name}</p>
                  <p><strong>Teléfono:</strong> {property.seller_phone}</p>
                  <p><strong>Email:</strong> {property.seller_email}</p>
                </div>
              </div>
            </>
          )}

          {activeTab === 'location' && (
            <div className="property-location-section">
              <h3>
                <i className="fas fa-map-marker-alt"></i>
                Ubicación en el Mapa
              </h3>
              
              <div className="map-container">
                <iframe
                  src={getMapEmbedUrl()}
                  width="100%"
                  height="300"
                  style={{ border: 0, borderRadius: '8px' }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={`Mapa de ${property.title}`}
                ></iframe>
              </div>

              <div className="location-actions">
                <button 
                  className="btn btn-outline"
                  onClick={openInGoogleMaps}
                >
                  <i className="fab fa-google"></i>
                  Abrir en Google Maps
                </button>
                
                {(property.latitude && property.longitude) && (
                  <div className="coordinates-info">
                    <p>
                      <strong>Coordenadas:</strong><br />
                      Lat: {property.latitude}<br />
                      Lng: {property.longitude}
                    </p>
                  </div>
                )}
              </div>

              <div className="location-details">
                <h4>Información de la Zona</h4>
                <p>
                  {property.location_description || 
                   'Ubicación estratégica con fácil acceso a servicios básicos y vías principales.'}
                </p>
                
                {property.nearby_amenities && (
                  <div className="amenities-list">
                    <h5>Servicios Cercanos:</h5>
                    <ul>
                      {property.nearby_amenities.split(',').map((amenity, index) => (
                        <li key={index}>
                          <i className="fas fa-check"></i>
                          {amenity.trim()}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Mensaje de estado */}
          {submitStatus && (
            <div className={`alert alert-${submitStatus.type} fade-in`}>
              <i className={`fas ${submitStatus.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
              {submitStatus.message}
            </div>
          )}

          <div className="contact-actions">
            <button className="btn btn-primary btn-lg" onClick={handleContact}>
              <i className="fab fa-whatsapp"></i> Contactar por WhatsApp
            </button>
            <button 
              className="btn btn-outline btn-lg" 
              onClick={handleContactRequest}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  Enviando...
                </>
              ) : (
                <>
                  <i className="fas fa-info-circle"></i>
                  Pedir Información
                </>
              )}
            </button>
          </div>

          {/* Información del usuario que enviará */}
          <div className="user-contact-info">
            <p>
              <strong>Tu información de contacto:</strong><br />
              Nombre: {user?.name || user?.username} | Email: {user?.email} {user?.phone && `| Teléfono: ${user.phone}`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyModal;