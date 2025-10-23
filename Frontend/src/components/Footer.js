import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();
   const navigate = useNavigate();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <div className="footer-logo">
              <i className="fas fa-home"></i>
              <span>TerraSale</span>
            </div>
            <p className="footer-description">
              Tu socio confiable en bienes raíces. Conectamos personas con sus propiedades ideales desde 2014.
            </p>
            <div className="social-links">
              <a href="#" className="social-link">
                <i className="fab fa-facebook-f"></i>
              </a>
              <a href="#" className="social-link">
                <i className="fab fa-instagram"></i>
              </a>
              <a href="#" className="social-link">
                <i className="fab fa-linkedin-in"></i>
              </a>
              <a href="#" className="social-link">
                <i className="fab fa-whatsapp"></i>
              </a>
            </div>
          </div>

          <div className="footer-section">
            <h4>Enlaces Rápidos</h4>
            <ul className="footer-links">
              <li>
                <a href="#home" onClick={() => scrollToSection('home')}>Inicio</a>
              </li>
              <li>
                <a href="#properties" onClick={() => scrollToSection('properties')}>Propiedades</a>
              </li>
              <li>
                <a href="#services" onClick={() => scrollToSection('services')}>Servicios</a>
              </li>
              <li>
                <a href="#sellers" onClick={() => scrollToSection('sellers')}>Asesores</a>
              </li>
              <li>
                <a href="#testimonials" onClick={() => scrollToSection('testimonials')}>Testimonios</a>
              </li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Servicios</h4>
            <ul className="footer-links">
              <li><a href="#">Venta de Propiedades</a></li>
              <li><a href="#">Asesoría en Inversiones</a></li>
              <li><a href="#">Tasaciones Profesionales</a></li>
              <li><a href="#">Asesoría Legal</a></li>
              <li><a href="#">Gestión de Alquileres</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Contacto</h4>
            <div className="contact-info">
              <div className="contact-item">
                <i className="fas fa-map-marker-alt"></i>
                <span>Av. Principal #123, Santa Cruz</span>
              </div>
              <div className="contact-item">
                <i className="fas fa-phone"></i>
                <span>+591 1234 5678</span>
              </div>
              <div className="contact-item">
                <i className="fas fa-envelope"></i>
                <span>info@terrasale.com</span>
              </div>
              <div className="contact-item">
                <i className="fas fa-clock"></i>
                <span>Lun-Vie: 8:00 - 18:00</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-bottom-content">
            <p>&copy; {currentYear} TerraSale. Todos los derechos reservados.</p>
            <div className="footer-bottom-links">
              <a href="#">Política de Privacidad</a>
              <a href="#">Términos de Servicio</a>
              <a href="#" onClick={scrollToTop} className="back-to-top">
                <i className="fas fa-arrow-up"></i>
                Volver arriba
              </a>
               
               {/* Botón de administración */}
            <button 
              onClick={() => navigate('/Login')}
              className="footer-button"
              style={{
                background: 'none',
                border: 'none',
                color: 'inherit',
                textDecoration: 'underline',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 'inherit',
                padding: 0,
                margin: '0 10px'
              }}
            >
              🛠️ Panel de Administración
            </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;