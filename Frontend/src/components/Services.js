import React from 'react';
import { services } from '../data';
import './Services.css';

const Services = () => {
  return (
    <section id="services" className="section services-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Nuestros Servicios</h2>
          <p className="section-subtitle">
            Soluciones integrales para todas tus necesidades inmobiliarias
          </p>
        </div>

        <div className="services-grid grid-2">
          {services.map((service, index) => (
            <div key={index} className="service-card card">
              <div className="service-icon">{service.icon}</div>
              <h3 className="service-title">{service.title}</h3>
              <p className="service-description">{service.description}</p>
              <button className="service-learn-more">
                Más información
                <i className="fas fa-arrow-right"></i>
              </button>
            </div>
          ))}
        </div>

        <div className="services-cta">
          <div className="cta-content">
            <h3>¿Necesitas asesoría personalizada?</h3>
            <p>Nuestros expertos están listos para ayudarte a encontrar la mejor solución</p>
            <button className="btn btn-primary btn-lg">
              <i className="fas fa-calendar"></i>
              Agendar Consulta
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Services;