import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import PropertyModal from './PropertyModal';
import './Properties.css';

const Properties = () => {
  const { properties, loadProperties, loading } = useApp();
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filteredProperties, setFilteredProperties] = useState([]);
  const [displayedProperties, setDisplayedProperties] = useState([]);
  const [filters, setFilters] = useState({
    type: 'all',
    status: 'all',
    priceRange: 'all',
    location: 'all'
  });

  useEffect(() => {
    loadProperties();
  }, []);

  useEffect(() => {
    let filtered = properties;
    
    // Aplicar filtros
    if (filters.type !== 'all') {
      filtered = filtered.filter(prop => prop.type === filters.type);
    }
    
    if (filters.status !== 'all') {
      filtered = filtered.filter(prop => prop.status === filters.status);
    }
    
    if (filters.priceRange !== 'all') {
      switch (filters.priceRange) {
        case '0-50000':
          filtered = filtered.filter(prop => prop.price <= 50000);
          break;
        case '50000-100000':
          filtered = filtered.filter(prop => prop.price > 50000 && prop.price <= 100000);
          break;
        case '100000-200000':
          filtered = filtered.filter(prop => prop.price > 100000 && prop.price <= 200000);
          break;
        case '200000+':
          filtered = filtered.filter(prop => prop.price > 200000);
          break;
        default:
          break;
      }
    }
    
    if (filters.location !== 'all') {
      filtered = filtered.filter(prop => 
        prop.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }
    
    setFilteredProperties(filtered);
    // Mostrar solo las primeras 7 propiedades
    setDisplayedProperties(filtered.slice(0, 7));
  }, [properties, filters]);

  const openModal = (property) => {
    setSelectedProperty(property);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedProperty(null);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-BO', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const getPropertyTypeLabel = (type) => {
    const types = {
      land: 'Terreno',
      house: 'Casa',
      apartment: 'Departamento',
      commercial: 'Comercial'
    };
    return types[type] || type;
  };

  // Obtener ubicaciones únicas para el filtro
  const getUniqueLocations = () => {
    const locations = properties.map(prop => prop.location).filter(Boolean);
    return [...new Set(locations)].slice(0, 10); // Máximo 10 ubicaciones
  };

  const showAllProperties = () => {
    setDisplayedProperties(filteredProperties);
  };

  const showLimitedProperties = () => {
    setDisplayedProperties(filteredProperties.slice(0, 7));
  };

  if (loading && properties.length === 0) {
    return (
      <section id="properties" className="section properties-section">
        <div className="container">
          <div className="loading">
            <div className="spinner"></div>
            <p>Cargando propiedades...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="properties" className="section properties-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Propiedades Destacadas</h2>
          <p className="section-subtitle">
            Descubre nuestras mejores oportunidades de inversión en el mercado inmobiliario
          </p>
        </div>

        {/* Filtros Mejorados */}
        <div className="properties-filters">
          <div className="filter-group">
            <label>Tipo de propiedad:</label>
            <select 
              value={filters.type} 
              onChange={(e) => setFilters({...filters, type: e.target.value})}
            >
              <option value="all">Todos los tipos</option>
              <option value="land">Terrenos</option>
              <option value="house">Casas</option>
              <option value="apartment">Departamentos</option>
              <option value="commercial">Comercial</option>
            </select>
          </div>
          
          
          <div className="filter-group">
            <label>Rango de precio:</label>
            <select 
              value={filters.priceRange} 
              onChange={(e) => setFilters({...filters, priceRange: e.target.value})}
            >
              <option value="all">Todos los precios</option>
              <option value="0-50000">Hasta $50,000</option>
              <option value="50000-100000">$50,000 - $100,000</option>
              <option value="100000-200000">$100,000 - $200,000</option>
              <option value="200000+">Más de $200,000</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Ubicación:</label>
            <select 
              value={filters.location} 
              onChange={(e) => setFilters({...filters, location: e.target.value})}
            >
              <option value="all">Todas las ubicaciones</option>
              {getUniqueLocations().map((location, index) => (
                <option key={index} value={location}>
                  {location}
                </option>
              ))}
            </select>
          </div>

          <button 
            className="btn btn-outline filter-reset"
            onClick={() => setFilters({
              type: 'all',
              status: 'all',
              priceRange: 'all',
              location: 'all'
            })}
          >
            <i className="fas fa-times"></i>
            Limpiar Filtros
          </button>
        </div>

        {/* Contador de resultados */}
        <div className="results-info">
          <p>
            Mostrando {displayedProperties.length} de {filteredProperties.length} propiedades
            {filteredProperties.length > 7 && displayedProperties.length === 7 && 
              " (mostrando solo las 7 primeras)"}
          </p>
        </div>

        {/* Grid de propiedades */}
        <div className="properties-grid grid-3">
          {displayedProperties.map((property) => (
            <div 
              key={property.id} 
              className="property-card card"
              onClick={() => openModal(property)}
            >
              <div className="property-image">
                <img 
                  src={property.images && property.images[0] 
                    ? property.images[0] 
                    : 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=400&h=300&fit=crop'
                  } 
                  alt={property.title}
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=400&h=300&fit=crop';
                  }}
                />
                <div className="property-type">{getPropertyTypeLabel(property.type)}</div>
                <div className={`property-status ${property.status}`}>
                  {property.status === 'available' ? 'Disponible' : 
                   property.status === 'sold' ? 'Vendido' : 'Reservado'}
                </div>
              </div>
              
              <div className="property-content">
                <h3 className="property-title">{property.title}</h3>
                <p className="property-location">
                  <i className="fas fa-map-marker-alt"></i>
                  {property.location}
                </p>
                <p className="property-size">
                  <i className="fas fa-expand-arrows-alt"></i>
                  {property.size}
                </p>
                <div className="property-price">{formatPrice(property.price)}</div>
                
                <div className="property-features">
                  {property.features && property.features.slice(0, 3).map((feature, index) => (
                    <span key={index} className="feature-tag">
                      {typeof feature === 'object' ? feature.feature : feature}
                    </span>
                  ))}
                  {property.features && property.features.length > 3 && (
                    <span className="feature-tag more">
                      +{property.features.length - 3}
                    </span>
                  )}
                </div>
                
                <button className="btn btn-primary w-100 mt-3">
                  Ver Detalles
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredProperties.length === 0 && (
          <div className="no-properties text-center">
            <i className="fas fa-home fa-3x mb-3"></i>
            <h3>No se encontraron propiedades</h3>
            <p>Intenta con otros filtros o vuelve más tarde</p>
          </div>
        )}

        {/* Botones para mostrar más/menos propiedades */}
        <div className="properties-actions text-center mt-4">
          {filteredProperties.length > 7 && displayedProperties.length === 7 && (
            <button className="btn btn-primary btn-lg" onClick={showAllProperties}>
              <i className="fas fa-eye"></i>
              Ver Todas las Propiedades ({filteredProperties.length})
            </button>
          )}
          
          {displayedProperties.length > 7 && (
            <button className="btn btn-outline btn-lg" onClick={showLimitedProperties}>
              <i className="fas fa-compress"></i>
              Mostrar Solo 7 Propiedades
            </button>
          )}

          <button className="btn btn-outline btn-lg ml-2" onClick={loadProperties}>
            <i className="fas fa-refresh"></i>
            Actualizar Listado
          </button>
        </div>

        {isModalOpen && (
          <PropertyModal 
            property={selectedProperty}
            onClose={closeModal}
          />
        )}
      </div>
    </section>
  );
};

export default Properties;