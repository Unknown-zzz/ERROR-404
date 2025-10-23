import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Auth.css';

const Auth = ({ onClose, initialMode = 'login' }) => {
    const [isLogin, setIsLogin] = useState(initialMode === 'login');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const API_BASE_URL = 'https://deck-supervisor-lawyer-benz.trycloudflare.com/api';

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError('');
        setSuccess('');
    };

    const validateForm = () => {
        if (!isLogin) {
            if (formData.name.length < 2) {
                setError('El nombre debe tener al menos 2 caracteres');
                return false;
            }
            if (formData.password !== formData.confirmPassword) {
                setError('Las contraseñas no coinciden');
                return false;
            }
            if (formData.password.length < 6) {
                setError('La contraseña debe tener al menos 6 caracteres');
                return false;
            }
        }
        
        if (!formData.email || !formData.password) {
            setError('Email y contraseña son requeridos');
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError('Por favor ingresa un email válido');
            return false;
        }

        return true;
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);
        setError('');

        try {
            console.log('Enviando datos de login:', {
                email: formData.email,
                password: formData.password
            });

            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password
                }),
            });

            const data = await response.json();
            console.log('Respuesta del servidor:', data);

            if (response.ok) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                
                // Actualizar último login
                try {
                    await fetch(`${API_BASE_URL}/users/${data.user.id}/update-login`, {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${data.token}`,
                            'Content-Type': 'application/json'
                        }
                    });
                } catch (updateError) {
                    console.log('Error actualizando último login:', updateError);
                }

                // Cerrar ventana modal después de login exitoso
                if (onClose) {
                    onClose();
                }

                // Redirección según rol
                if (data.user.role === 'cliente') {
                    navigate('/client-dashboard');
                } else if (data.user.role === 'admin' || data.user.role === 'seller') {
                    navigate('/Admin');
                } else {
                    navigate('/');
                }
            } else {
                setError(data.message || data.error || 'Error al iniciar sesión');
            }
        } catch (error) {
            console.error('Error completo:', error);
            setError('Error de conexión. Verifica que el servidor esté funcionando.');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);
        setError('');

        try {
            console.log('Enviando datos de registro:', {
                name: formData.name,
                email: formData.email,
                password: formData.password
            });

            const response = await fetch(`${API_BASE_URL}/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    password: formData.password
                }),
            });

            const data = await response.json();
            console.log('Respuesta del registro:', data);

            if (response.ok) {
                setSuccess('¡Cuenta creada exitosamente! Ahora puedes iniciar sesión.');
                setFormData({
                    name: '',
                    email: '',
                    password: '',
                    confirmPassword: ''
                });
                setTimeout(() => {
                    setIsLogin(true);
                    setSuccess('');
                }, 3000);
            } else {
                setError(data.message || data.error || 'Error al crear la cuenta');
            }
        } catch (error) {
            console.error('Error en registro:', error);
            setError('Error de conexión. Verifica que el servidor esté funcionando.');
        } finally {
            setLoading(false);
        }
    };

    const toggleMode = () => {
        setIsLogin(!isLogin);
        setError('');
        setSuccess('');
        setFormData({
            name: '',
            email: '',
            password: '',
            confirmPassword: ''
        });
    };

    const handleSubmit = (e) => {
        if (isLogin) {
            handleLogin(e);
        } else {
            handleRegister(e);
        }
    };

    return (
        <div className="auth-modal-overlay">
            <div className="auth-modal">
                <div className="auth-modal-header">
                    <div className="auth-modal-title">
                        <i className="fas fa-leaf"></i>
                        <span>TerraSale - {isLogin ? 'Iniciar Sesión' : 'Registro'}</span>
                    </div>
                    <button className="auth-close-btn" onClick={onClose}>
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                <div className="auth-modal-content">
                    <div className="auth-card">
                        <div className="auth-header">
                            <div className="logo">
                                <div className="logo-icon">
                                    <i className="fas fa-leaf"></i>
                                </div>
                                <div className="logo-text">
                                    <h2>TerraSale</h2>
                                    <span>Admin Panel</span>
                                </div>
                            </div>
                            <h1>{isLogin ? 'Iniciar Sesión' : 'Crear Cuenta'}</h1>
                            <p>
                                {isLogin 
                                    ? 'Bienvenido de vuelta al panel de administración' 
                                    : 'Únete al panel de administración de TerraSale'
                                }
                            </p>
                        </div>

                        <div className="auth-tabs">
                            <button 
                                className={`tab ${isLogin ? 'active' : ''}`}
                                onClick={() => setIsLogin(true)}
                                disabled={loading}
                            >
                                Iniciar Sesión
                            </button>
                            <button 
                                className={`tab ${!isLogin ? 'active' : ''}`}
                                onClick={() => setIsLogin(false)}
                                disabled={loading}
                            >
                                Registrarse
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="auth-form">
                            {error && (
                                <div className="alert alert-error">
                                    <i className="fas fa-exclamation-circle"></i>
                                    <span>{error}</span>
                                </div>
                            )}

                            {success && (
                                <div className="alert alert-success">
                                    <i className="fas fa-check-circle"></i>
                                    <span>{success}</span>
                                </div>
                            )}

                            {!isLogin && (
                                <div className="form-group">
                                    <label htmlFor="name">Nombre Completo</label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Tu nombre completo"
                                        required={!isLogin}
                                        disabled={loading}
                                    />
                                </div>
                            )}

                            <div className="form-group">
                                <label htmlFor="email">Email</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="tu@email.com"
                                    required
                                    disabled={loading}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="password">Contraseña</label>
                                <input
                                    type="password"
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    required
                                    disabled={loading}
                                    minLength="6"
                                />
                                {!isLogin && <small>Mínimo 6 caracteres</small>}
                            </div>

                            {!isLogin && (
                                <div className="form-group">
                                    <label htmlFor="confirmPassword">Confirmar Contraseña</label>
                                    <input
                                        type="password"
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                        required={!isLogin}
                                        disabled={loading}
                                    />
                                </div>
                            )}

                            <button 
                                type="submit" 
                                className={`btn-primary full-width ${loading ? 'loading' : ''}`}
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <i className="fas fa-spinner fa-spin"></i>
                                        {isLogin ? 'Iniciando sesión...' : 'Creando cuenta...'}
                                    </>
                                ) : (
                                    isLogin ? 'Iniciar Sesión' : 'Crear Cuenta'
                                )}
                            </button>

                            <div className="auth-footer">
                                <p>
                                    {isLogin ? '¿No tienes una cuenta?' : '¿Ya tienes una cuenta?'}{' '}
                                    <button 
                                        type="button" 
                                        className="auth-link" 
                                        onClick={toggleMode}
                                        disabled={loading}
                                    >
                                        {isLogin ? 'Regístrate aquí' : 'Inicia sesión aquí'}
                                    </button>
                                </p>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Auth;