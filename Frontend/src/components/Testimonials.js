import React from 'react';
import { testimonials } from '../data';
import './Testimonials.css';

const Testimonials = () => {
  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <i 
        key={index}
        className={`fas fa-star ${index < rating ? 'active' : ''}`}
      ></i>
    ));
  };

  return (
    <section id="testimonials" className="section testimonials-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Lo Que Dicen Nuestros Clientes</h2>
          <p className="section-subtitle">
            Experiencias reales de personas que confiaron en nosotros
          </p>
        </div>

        <div className="testimonials-grid grid-3">
          {testimonials.map((testimonial) => (
            <div key={testimonial.id} className="testimonial-card card">
              <div className="testimonial-rating">
                {renderStars(testimonial.rating)}
              </div>
              
              <blockquote className="testimonial-content">
                "{testimonial.content}"
              </blockquote>
              
              <div className="testimonial-author">
                <img 
                  src={testimonial.image} 
                  alt={testimonial.name}
                  className="testimonial-image"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=80&h=80&fit=crop&crop=face';
                  }}
                />
                <div className="author-info">
                  <h4 className="author-name">{testimonial.name}</h4>
                  <p className="author-role">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="testimonials-cta text-center mt-5">
          <h3>¿Listo para vivir tu propia experiencia de éxito?</h3>
          <p>Únete a los cientos de clientes satisfechos que han encontrado su propiedad ideal con nosotros</p>
          <button className="btn btn-primary btn-lg mt-3">
            Comenzar Ahora
          </button>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;