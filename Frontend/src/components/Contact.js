import React, { useState } from 'react';
import { contactsAPI } from '../services/api';
import './Contact.css';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    propertyType: 'land',
    budget: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre es requerido';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'El email es requerido';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'El formato del email no es válido';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'El teléfono es requerido';
    } else if (!/^\+?[\d\s-()]+$/.test(formData.phone)) {
      newErrors.phone = 'El formato del teléfono no es válido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitStatus(null);

    if (!validateForm()) {
      setSubmitStatus({
        type: 'error',
        message: 'Por favor, corrige los errores en el formulario.'
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const contactData = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        message: `Tipo de propiedad: ${formData.propertyType}, Presupuesto: ${formData.budget}. Mensaje: ${formData.message}`,
        contact_type: 'buyer',
        property_id: null,
        status: 'new'
      };

      console.log('Enviando datos:', contactData);
      
      const response = await contactsAPI.create(contactData);
      
      console.log('Respuesta del servidor:', response);

      setSubmitStatus({
        type: 'success',
        message: '¡Gracias por tu mensaje! Un asesor se contactará contigo pronto.'
      });

      // Reset form
      setFormData({
        name: '',
        email: '',
        phone: '',
        propertyType: 'land',
        budget: '',
        message: ''
      });

    } catch (error) {
      console.error('Error completo:', error);
      setSubmitStatus({
        type: 'error',
        message: error.message || 'Error al enviar el mensaje. Por favor, intenta nuevamente.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section contact-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Contáctanos</h2>
          <p className="section-subtitle">
            Estamos aquí para ayudarte a encontrar tu propiedad ideal
          </p>
        </div>

        <div className="contact-content">
          <div className="contact-info">
            <h3>Información de Contacto</h3>
            
            <div className="contact-methods">
              <div className="contact-method">
                <div className="method-icon">
                  <i className="fas fa-phone"></i>
                </div>
                <div className="method-info">
                  <h4>Teléfono</h4>
                  <p>+591 1234 5678</p>
                  <a href="tel:+59112345678" className="method-link">Llamar ahora</a>
                </div>
              </div>

              <div className="contact-method">
                <div className="method-icon">
                  <i className="fab fa-whatsapp"></i>
                </div>
                <div className="method-info">
                  <h4>WhatsApp</h4>
                  <p>+591 6503 7136</p>
                  <a 
                    href="https://wa.me/+59165037136" 
                    className="method-link"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Escribir mensaje
                  </a>
                </div>
              </div>

              <div className="contact-method">
                <div className="method-icon">
                  <i className="fas fa-envelope"></i>
                </div>
                <div className="method-info">
                  <h4>Email</h4>
                  <p>info@terrasale.com</p>
                  <a href="mailto:info@terrasale.com" className="method-link">
                    Enviar correo
                  </a>
                </div>
              </div>

              <div className="contact-method">
                <div className="method-icon">
                  <i className="fas fa-clock"></i>
                </div>
                <div className="method-info">
                  <h4>Horario de Atención</h4>
                  <p>Lunes - Viernes: 9:00 - 18:00</p>
                  <p>Sábados: 9:00 - 13:00</p>
                </div>
              </div>
            </div>
          </div>

          <div className="contact-form-container">
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <h3>Solicitar Información</h3>
              
              {submitStatus && (
                <div className={`alert alert-${submitStatus.type} fade-in`}>
                  <i className={`fas ${submitStatus.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
                  {submitStatus.message}
                </div>
              )}
              
              <div className="form-group">
                <label htmlFor="name" className="required">
                  Nombre completo
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Tu nombre completo"
                  disabled={isSubmitting}
                  className={errors.name ? 'error' : ''}
                />
                {errors.name && <span className="error-message">{errors.name}</span>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="email" className="required">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="tu@email.com"
                    disabled={isSubmitting}
                    className={errors.email ? 'error' : ''}
                  />
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="phone" className="required">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    placeholder="+591 1234 5678"
                    disabled={isSubmitting}
                    className={errors.phone ? 'error' : ''}
                  />
                  {errors.phone && <span className="error-message">{errors.phone}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="propertyType">
                    Tipo de propiedad
                  </label>
                  <select
                    id="propertyType"
                    name="propertyType"
                    value={formData.propertyType}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  >
                    <option value="land">Terreno</option>
                    <option value="house">Casa</option>
                    <option value="apartment">Departamento</option>
                    <option value="commercial">Comercial</option>
                    <option value="office">Oficina</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="budget">
                    Presupuesto aproximado
                  </label>
                  <select
                    id="budget"
                    name="budget"
                    value={formData.budget}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  >
                    <option value="">Seleccionar</option>
                    <option value="0-25000">$0 - $25,000</option>
                    <option value="25000-50000">$25,000 - $50,000</option>
                    <option value="50000-100000">$50,000 - $100,000</option>
                    <option value="100000-200000">$100,000 - $200,000</option>
                    <option value="200000+">$200,000+</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="message">
                  Mensaje o requisitos específicos
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows="5"
                  placeholder="Cuéntanos más sobre lo que buscas: ubicación preferida, características específicas, plazo de compra, etc."
                  disabled={isSubmitting}
                ></textarea>
                <div className="char-count">
                  {formData.message.length}/500 caracteres
                </div>
              </div>

              <div className="form-footer">
                <p className="required-fields">
                  * Campos obligatorios
                </p>
                <button 
                  type="submit" 
                  className={`btn btn-primary btn-lg w-100 ${isSubmitting ? 'submitting' : ''}`}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i>
                      Enviando...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-paper-plane"></i>
                      Enviar Mensaje
                    </>
                  )}
                </button>
                <p className="privacy-notice">
                  Al enviar este formulario, aceptas nuestra{' '}
                  <a href="/politica-privacidad" target="_blank" rel="noopener noreferrer">
                    política de privacidad
                  </a>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;