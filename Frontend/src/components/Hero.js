import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import './Hero.css';

const Hero = () => {
  const { stats, loadStats } = useApp();

  useEffect(() => {
    loadStats();
  }, []);

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className="hero">
      <div className="hero-background"></div>
      <div className="hero-overlay">
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge">DESCUBRE TU SUEÑO</div>
            <h1 className="hero-title">
              Encuentra Tu <span className="highlight">Propiedad Ideal</span>
            </h1>
            <p className="hero-description">
              Con más de 10 años de experiencia, en TerraSale te ayudamos a encontrar 
              la propiedad perfecta. Desde terrenos hasta casas, tenemos la solución 
              inmobiliaria que necesitas.
            </p>
            <div className="hero-actions">
              <button 
                className="btn btn-primary btn-lg"
                onClick={() => scrollToSection('properties')}
              >
                <i className="fas fa-search"></i>
                Explorar Propiedades
              </button>
              <button 
                className="btn btn-outline btn-lg"
                onClick={() => scrollToSection('contact')}
              >
                <i className="fas fa-phone"></i>
                Contactar Asesor
              </button>
            </div>
            <div className="hero-stats">
              <div className="stat">
                <div className="stat-number">{stats.total_sales || '500+'}</div>
                <div className="stat-label">Ventas Realizadas</div>
              </div>
              <div className="stat">
                <div className="stat-number">{stats.active_sellers || '10+'}</div>
                <div className="stat-label">Asesores Activos</div>
              </div>
              <div className="stat">
                <div className="stat-number">
                  {stats.total_revenue ? `$${(stats.total_revenue / 1000).toFixed(0)}K` : '$125K'}
                </div>
                <div className="stat-label">En Transacciones</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;