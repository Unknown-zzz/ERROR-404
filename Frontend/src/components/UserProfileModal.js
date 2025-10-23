import React, { useState, useEffect } from 'react';
import { usersAPI } from '../services/api';
import './UserProfileModal.css';

const UserProfileModal = ({ isOpen, onClose, onUpdate }) => {
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [errors, setErrors] = useState({});
  const [originalData, setOriginalData] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Cargar datos del usuario al abrir el modal
  useEffect(() => {
    if (isOpen) {
      loadUserData();
    } else {
      // Resetear estado cuando se cierra el modal
      setUserData({ name: '', email: '', phone: '', address: '' });
      setOriginalData({});
      setSubmitStatus(null);
      setErrors({});
    }
  }, [isOpen]);

  const loadUserData = async () => {
    try {
      setIsLoading(true);
      const user = JSON.parse(localStorage.getItem('user'));
      const token = localStorage.getItem('token');
      
      if (!user || !token) {
        throw new Error('No se encontró la sesión del usuario');
      }

      console.log('Cargando datos para usuario ID:', user.id);
      
      // Obtener datos actualizados del usuario desde la API
      const response = await usersAPI.getById(user.id);
      
      console.log('Respuesta de la API:', response);
      
      if (response.success && response.data) {
        const apiUserData = response.data;
        const userFormData = {
          name: apiUserData.name || '',
          email: apiUserData.email || '',
          phone: apiUserData.phone || '',
          address: apiUserData.address || ''
        };
        
        console.log('Datos del usuario desde API:', userFormData);
        
        setUserData(userFormData);
        setOriginalData(userFormData);
      } else {
        throw new Error(response.error || 'Error al cargar datos del usuario');
      }
    } catch (error) {
      console.error('Error al cargar datos del usuario:', error);
      
      // Si falla la API, usar datos del localStorage como fallback
      const user = JSON.parse(localStorage.getItem('user'));
      if (user) {
        console.log('Usando datos del localStorage como fallback:', user);
        const userFormData = {
          name: user.name || '',
          email: user.email || '',
          phone: user.phone || '',
          address: user.address || ''
        };
        setUserData(userFormData);
        setOriginalData(userFormData);
      } else {
        setSubmitStatus({
          type: 'error',
          message: 'No se pudieron cargar los datos del usuario'
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Limpiar error cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!userData.name.trim()) {
      newErrors.name = 'El nombre es requerido';
    }

    if (!userData.email.trim()) {
      newErrors.email = 'El email es requerido';
    } else if (!/\S+@\S+\.\S+/.test(userData.email)) {
      newErrors.email = 'El formato del email no es válido';
    }

    if (userData.phone && userData.phone.trim() !== '' && !/^\+?[\d\s-()]{8,}$/.test(userData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'El formato del teléfono no es válido (mínimo 10 dígitos)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const hasChanges = () => {
    return JSON.stringify(userData) !== JSON.stringify(originalData);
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

    if (!hasChanges()) {
      setSubmitStatus({
        type: 'info',
        message: 'No hay cambios para guardar.'
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const token = localStorage.getItem('token');

      if (!user || !token) {
        throw new Error('No se encontró la sesión del usuario');
      }

      // Preparar datos para enviar - convertir empty strings a null
      const updateData = {
        name: userData.name.trim(),
        email: userData.email.trim(),
        phone: userData.phone.trim() || null, // Convertir empty string a null
        address: userData.address.trim() || null // Convertir empty string a null
      };

      console.log('Enviando datos de actualización:', updateData);
      
      const response = await usersAPI.update(user.id, updateData);
      
      console.log('Respuesta del servidor:', response);

      if (response.success && response.data) {
        // Actualizar localStorage con los nuevos datos completos del servidor
        const updatedUser = {
          ...user,
          ...response.data
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));

        setSubmitStatus({
          type: 'success',
          message: '¡Datos actualizados correctamente!'
        });

        // Actualizar originalData con los nuevos datos
        setOriginalData({
          name: response.data.name || '',
          email: response.data.email || '',
          phone: response.data.phone || '',
          address: response.data.address || ''
        });

        // Notificar al componente padre que se actualizaron los datos
        if (onUpdate) {
          onUpdate(updatedUser);
        }

        // Cerrar modal después de 2 segundos
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        throw new Error(response.error || 'Error al actualizar los datos');
      }

    } catch (error) {
      console.error('Error completo al actualizar usuario:', error);
      setSubmitStatus({
        type: 'error',
        message: error.message || 'Error al actualizar los datos. Por favor, intenta nuevamente.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (hasChanges() && !window.confirm('Tienes cambios sin guardar. ¿Estás seguro de que quieres cerrar?')) {
      return;
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay user-profile-modal-overlay" onClick={handleClose}>
      <div className="modal-content user-profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Editar Perfil</h2>
          <button className="modal-close" onClick={handleClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        <form className="user-profile-form" onSubmit={handleSubmit}>
          <div className="form-section">
            <h3>Información Personal</h3>
            
            {isLoading && (
              <div className="loading-message">
                <i className="fas fa-spinner fa-spin"></i>
                Cargando datos del usuario...
              </div>
            )}
            
            {submitStatus && (
              <div className={`alert alert-${submitStatus.type} fade-in`}>
                <i className={`fas ${
                  submitStatus.type === 'success' ? 'fa-check-circle' :
                  submitStatus.type === 'error' ? 'fa-exclamation-circle' :
                  'fa-info-circle'
                }`}></i>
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
                value={userData.name}
                onChange={handleChange}
                required
                placeholder="Tu nombre completo"
                disabled={isSubmitting || isLoading}
                className={errors.name ? 'error' : ''}
              />
              {errors.name && <span className="error-message">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="email" className="required">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={userData.email}
                onChange={handleChange}
                required
                placeholder="tu@email.com"
                disabled={isSubmitting || isLoading}
                className={errors.email ? 'error' : ''}
              />
              {errors.email && <span className="error-message">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="phone">
                Teléfono
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={userData.phone}
                onChange={handleChange}
                placeholder="1234 5678"
                disabled={isSubmitting || isLoading}
                className={errors.phone ? 'error' : ''}
              />
              {errors.phone && <span className="error-message">{errors.phone}</span>}
              <div className="field-help">
                Opcional - Para que los asesores puedan contactarte
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="address">
                Dirección
              </label>
              <textarea
                id="address"
                name="address"
                value={userData.address}
                onChange={handleChange}
                rows="3"
                placeholder="Tu dirección completa"
                disabled={isSubmitting || isLoading}
              ></textarea>
              <div className="field-help">
                Opcional
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleClose}
              disabled={isSubmitting || isLoading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting || isLoading || !hasChanges()}
            >
              {isSubmitting ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  Guardando...
                </>
              ) : (
                <>
                  <i className="fas fa-save"></i>
                  Guardar Cambios
                </>
              )}
            </button>
          </div>

          {hasChanges() && !isLoading && (
            <div className="changes-notice">
              <i className="fas fa-exclamation-circle"></i>
              Tienes cambios sin guardar
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default UserProfileModal;