import React, { useState, useRef, useEffect } from 'react';
import PropertyModal from './PropertyModal'; // Asegúrate de que la ruta sea correcta
import './ChatAssistant.css';

const ChatAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      content: '¡Hola! Soy tu asistente TerraSale 🤖<br><br>Estoy aquí para ayudarte con toda la información del sistema inmobiliario.<br><br>Puedo consultar: <strong>propiedades, vendedores, ventas</strong>.<br><br>Usa las instrucciones o escribe tu pregunta directamente.'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [showPropertyModal, setShowPropertyModal] = useState(false);
  const [showWhatsAppPrompt, setShowWhatsAppPrompt] = useState(false);
  const [propertyForWhatsApp, setPropertyForWhatsApp] = useState(null);
  const messagesEndRef = useRef(null);

  // Configuración de APIs
  const API_BASE = "https://deck-supervisor-lawyer-benz.trycloudflare.com/api";
  const API_KEY = "AIzaSyAH1zpjiCSWRKrw6BeNX0_-7iHu146025c";
  const MODEL = "gemini-2.0-flash-exp";

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Función para procesar datos de propiedades
  const processPropertiesData = (properties) => {
    if (!properties || properties.length === 0) return [];
    
    return properties.map(property => {
      return {
        id: property.id || property._id || Math.random(),
        title: property.nombre || property.titulo || property.title || 'Propiedad disponible',
        location: property.ubicacion || property.direccion || property.direction || property.zona || 'Ubicación no especificada',
        price: property.precio || property.price || property.precioUSD || 0,
        size: property.tamanio || property.metrosCuadrados || property.area || property.size || 'N/A',
        property_type: property.tipo || property.type || 'land',
        description: property.descripcion || property.description,
        features: property.caracteristicas || property.features || [],
        status: property.estado || property.status || 'available',
        seller_name: property.contacto || property.vendedor || 'Vendedor',
        seller_phone: property.telefono || property.phone || '+591XXXXXXXX',
        seller_email: property.email || 'contacto@terrasale.com',
        images: property.imagenes || property.images || [],
        primary_image: property.imagenPrincipal || property.primary_image
      };
    });
  };

  // Función para renderizar propiedades como cartitas
  const renderPropertiesAsCards = (properties) => {
    if (!properties || properties.length === 0) return '';
    
    const processedProperties = processPropertiesData(properties);
    
    return `
      <div class="assistant-properties-grid">
        ${processedProperties.map(property => {
          const precio = property.price ? `$${property.price.toLocaleString()}` : 'Consultar precio';
          
          return `
            <div class="assistant-property-mini-card" onclick="window.propertyAssistant?.handlePropertyClick(${JSON.stringify(property).replace(/"/g, '&quot;')})">
              <div class="assistant-property-mini-header">
                <h4>${property.title}</h4>
                ${property.status === 'available' ? '<span class="assistant-promo-badge">🔥 Disponible</span>' : ''}
              </div>
              <div class="assistant-property-mini-details">
                <div class="assistant-mini-detail">
                  <span class="assistant-mini-label">📍</span>
                  <span class="assistant-mini-text">${property.location}</span>
                </div>
                <div class="assistant-mini-detail">
                  <span class="assistant-mini-label">💰</span>
                  <span class="assistant-mini-text">${precio}</span>
                </div>
                <div class="assistant-mini-detail">
                  <span class="assistant-mini-label">📐</span>
                  <span class="assistant-mini-text">${property.size}</span>
                </div>
                <div class="assistant-mini-detail">
                  <span class="assistant-mini-label">🏗️</span>
                  <span class="assistant-mini-text">${property.property_type === 'land' ? 'Terreno' : 'Propiedad'}</span>
                </div>
              </div>
              <div class="assistant-property-mini-footer">
                <span class="assistant-click-hint">Haz clic para ver detalles</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  };

  // Función para manejar clic en propiedad
  const handlePropertyClick = (property) => {
    const processedProperty = processPropertiesData([property])[0];
    console.log('🖱️ Propiedad clickeada:', processedProperty);
    setSelectedProperty(processedProperty);
    setShowPropertyModal(true);
  };

  // Función para preguntar si quiere WhatsApp
  const askForWhatsAppContact = (property) => {
    setPropertyForWhatsApp(property);
    setShowWhatsAppPrompt(true);
  };

  // Función para enviar a WhatsApp
  const sendToWhatsApp = () => {
    if (!propertyForWhatsApp) return;
    
    const message = `Hola, me interesa la propiedad: ${propertyForWhatsApp.title} - ${propertyForWhatsApp.location} - Precio: $${propertyForWhatsApp.price}`;
    const phoneNumber = propertyForWhatsApp.seller_phone || '+591XXXXXXXX';
    
    window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
    setShowWhatsAppPrompt(false);
    setPropertyForWhatsApp(null);
  };

  // Obtener datos de la API
  const fetchFromAPI = async (endpoint) => {
    try {
      console.log(`🔍 Fetching from: ${API_BASE}${endpoint}`);
      const response = await fetch(`${API_BASE}${endpoint}`);
      
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      console.log(`✅ Datos recibidos de ${endpoint}:`, data);
      
      if (data.success !== undefined) {
        return data.data || data;
      }
      return data;
    } catch (error) {
      console.error(`❌ Error fetching from ${endpoint}:`, error);
      throw error;
    }
  };

  // Determinar qué datos necesita según la consulta
  const gatherRelevantData = async (userQuery) => {
    const query = userQuery.toLowerCase();
    const endpoints = [];

    if (query.includes('propiedad') || query.includes('terreno') || query.includes('lote') || 
        query.includes('disponible') || query.includes('precio') || query.includes('ubicación') ||
        query.includes('ubicacion') || query.includes('busco') || query.includes('quiero') ||
        query.includes('comprar') || query.includes('venta')) {
      endpoints.push('/properties');
    }

    if (query.includes('vendedor') || query.includes('vendedores') || query.includes('agente') ||
        query.includes('asesor') || query.includes('contacto')) {
      endpoints.push('/sellers');
    }

    if (query.includes('venta') || query.includes('vendido') || query.includes('historial') ||
        query.includes('transacc')) {
      endpoints.push('/Sales');
    }

    if (endpoints.length === 0) {
      endpoints.push('/properties');
    }

    const data = {};
    for (const endpoint of endpoints) {
      try {
        const endpointData = await fetchFromAPI(endpoint);
        data[endpoint.replace('/', '')] = endpointData;
      } catch (error) {
        console.error(`Error en endpoint ${endpoint}:`, error);
        data[endpoint.replace('/', '')] = { error: error.message };
      }
    }

    return data;
  };

  // Función para detectar si el usuario pregunta por una propiedad específica
  const isSpecificPropertyQuery = (query) => {
    const specificIndicators = [
      'esta propiedad', 'esa propiedad', 'aquella propiedad', 
      'me interesa esta', 'quiero esta', 'dime más de esta',
      'información de esta', 'detalles de esta', 'más datos de esta'
    ];
    
    return specificIndicators.some(indicator => 
      query.toLowerCase().includes(indicator)
    );
  };

  // Enviar mensaje
  const sendMessage = async () => {
    const text = inputText.trim();
    if (!text) return;

    // Agregar mensaje del usuario
    setMessages(prev => [...prev, { type: 'user', content: text }]);
    setInputText('');
    setIsLoading(true);

    try {
      // Obtener datos relevantes
      const relevantData = await gatherRelevantData(text);
      console.log('📊 Datos relevantes obtenidos:', relevantData);
      
      // Procesar propiedades para mostrar
      let propertiesCardsHTML = '';
      let propertiesToShow = [];
      
      if (relevantData.properties && Array.isArray(relevantData.properties) && relevantData.properties.length > 0) {
        propertiesToShow = relevantData.properties.slice(0, 4);
        propertiesCardsHTML = renderPropertiesAsCards(propertiesToShow);
        console.log('🔄 Cartitas generadas:', propertiesToShow);
      }

      // Crear prompt para Gemini
      const prompt = `
Eres un asistente inmobiliario especializado en TerraSale Bolivia.

DATOS DISPONIBLES DEL SISTEMA:
${JSON.stringify(relevantData, null, 2)}

CONSULTA DEL USUARIO: "${text}"

INSTRUCCIONES ESTRICTAS:
1. Si hay propiedades disponibles, responde brevemente y luego di "<!-- PROPERTIES_CARDS -->"
2. NO listes propiedades en texto - solo usa las cartitas visuales
3. Si no hay propiedades, explica amablemente y ofrece ayuda
4. Mantén tu respuesta concisa y enfócate en ayudar al usuario
5. Si el usuario muestra interés específico en una propiedad, sugiere que puede obtener más información por WhatsApp
6. Pregunta qué tipo de propiedad busca para poder ayudarle mejor

IMPORTANTE: Si el usuario pregunta específicamente sobre una propiedad en particular (usa palabras como "esta propiedad", "me interesa esta", etc.), entonces:
- Responde normalmente pero añade al final: "<!-- WHATSAPP_SUGGESTION -->"

EJEMPLO DE RESPUESTA CON SUGERENCIA DE WHATSAPP:
"¡Perfecto! Esta propiedad tiene excelentes características. ¿Te gustaría que te ponga en contacto con el vendedor por WhatsApp para obtener más información y coordinar una visita?

<!-- WHATSAPP_SUGGESTION -->"

Responde en español de forma amable y profesional:
      `;

      // Llamar a la API de Gemini
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Error en API Gemini: ${response.status}`);
      }

      const data = await response.json();
      let reply = data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "🤔 No pude procesar tu consulta en este momento. Por favor, intenta de nuevo.";

      // Insertar las cartitas en la respuesta
      if (propertiesCardsHTML) {
        if (reply.includes('<!-- PROPERTIES_CARDS -->')) {
          reply = reply.replace('<!-- PROPERTIES_CARDS -->', propertiesCardsHTML);
        } else {
          reply = `${reply}<br><br>${propertiesCardsHTML}`;
        }
      } else {
        reply = reply.replace('<!-- PROPERTIES_CARDS -->', '');
      }

      // Verificar si es una consulta específica y añadir sugerencia de WhatsApp
      const isSpecificQuery = isSpecificPropertyQuery(text);
      const hasWhatsAppSuggestion = reply.includes('<!-- WHATSAPP_SUGGESTION -->');
      
      if ((isSpecificQuery || hasWhatsAppSuggestion) && propertiesToShow.length > 0) {
        const whatsappSuggestionHTML = `
          <div class="assistant-whatsapp-suggestion">
            <div class="assistant-whatsapp-icon">📱</div>
            <div class="assistant-whatsapp-content">
              <strong>¿Te interesa esta propiedad?</strong>
              <p>Puedo ponerte en contacto directo con el vendedor por WhatsApp para más información.</p>
              <button class="assistant-whatsapp-btn" onclick="window.propertyAssistant?.askForWhatsAppContact(${JSON.stringify(propertiesToShow[0]).replace(/"/g, '&quot;')})">
                <i class="fab fa-whatsapp"></i> Contactar por WhatsApp
              </button>
            </div>
          </div>
        `;
        
        if (hasWhatsAppSuggestion) {
          reply = reply.replace('<!-- WHATSAPP_SUGGESTION -->', whatsappSuggestionHTML);
        } else {
          reply += `<br><br>${whatsappSuggestionHTML}`;
        }
      } else {
        reply = reply.replace('<!-- WHATSAPP_SUGGESTION -->', '');
      }
      
      setMessages(prev => [...prev, { type: 'bot', content: reply }]);
      
    } catch (error) {
      console.error("❌ Error completo:", error);
      
      let errorMessage = "⚠️ <strong>Error de conexión</strong><br><br>";
      
      if (error.message.includes('Failed to fetch') || error.message.includes('CORS')) {
        errorMessage += "🔒 <strong>Problema de CORS detectado</strong><br>";
        errorMessage += "Para solucionar esto:<br>";
        errorMessage += "1. <strong>Verifica que el servidor local esté ejecutándose</strong><br>";
        errorMessage += "2. <strong>Asegúrate de que las APIs estén disponibles</strong><br><br>";
        errorMessage += "<em>El chat necesita acceso a las APIs locales para funcionar correctamente.</em>";
      } else {
        errorMessage += "Error: " + error.message;
      }
      
      setMessages(prev => [...prev, { type: 'bot', content: errorMessage }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  // Exponer las funciones globalmente para que funcionen los onclick
  useEffect(() => {
    window.propertyAssistant = {
      handlePropertyClick: (property) => handlePropertyClick(property),
      askForWhatsAppContact: (property) => askForWhatsAppContact(property)
    };
    
    return () => {
      delete window.propertyAssistant;
    };
  }, []);

  return (
    <>
      {/* Botón flotante */}
      <button 
        className={`assistant-floating-btn ${isOpen ? 'assistant-hidden' : ''}`}
        onClick={() => setIsOpen(true)}
      >
        <i className="fas fa-comments"></i>
      </button>

      {/* Ventana del chat */}
      {isOpen && (
        <div className="assistant-modal-overlay">
          <div className="assistant-modal-content">
            {/* Header del chat */}
            <div className="assistant-header">
              <div className="assistant-header-info">
                <h3>💬 Asistente TerraSale</h3>
                <p>Tu compañero inmobiliario</p>
              </div>
              <button 
                className="assistant-close-btn"
                onClick={() => setIsOpen(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            {/* Área de mensajes */}
            <div className="assistant-messages">
              {messages.map((message, index) => (
                <div key={index} className={`assistant-message assistant-${message.type}`}>
                  <div 
                    className="assistant-message-content"
                    dangerouslySetInnerHTML={{ __html: message.content }}
                  />
                </div>
              ))}
              
              {isLoading && (
                <div className="assistant-message assistant-bot assistant-loading">
                  <div className="assistant-message-content">
                    Procesando consulta <span className="assistant-loading-dots">...</span>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Área de entrada */}
            <div className="assistant-input-area">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Escribe tu consulta sobre propiedades..."
                disabled={isLoading}
              />
              <button 
                onClick={sendMessage}
                disabled={isLoading || !inputText.trim()}
              >
                <i className="fas fa-paper-plane"></i>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de detalles de propiedad */}
      {showPropertyModal && selectedProperty && (
        <PropertyModal 
          property={selectedProperty}
          onClose={() => setShowPropertyModal(false)}
        />
      )}

      {/* Modal de confirmación para WhatsApp */}
      {showWhatsAppPrompt && propertyForWhatsApp && (
        <div className="assistant-modal-overlay" onClick={() => setShowWhatsAppPrompt(false)}>
          <div className="assistant-confirm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="assistant-confirm-header">
              <h3>📱 Contactar por WhatsApp</h3>
              <button 
                className="assistant-close-btn"
                onClick={() => setShowWhatsAppPrompt(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <div className="assistant-confirm-body">
              <p>¿Deseas contactar al vendedor de esta propiedad por WhatsApp?</p>
              <div className="assistant-property-preview">
                <strong>{propertyForWhatsApp.title}</strong>
                <p>{propertyForWhatsApp.location}</p>
                <p className="assistant-price">${propertyForWhatsApp.price?.toLocaleString()}</p>
              </div>
              
              <div className="assistant-confirm-actions">
                <button 
                  className="assistant-btn assistant-btn-secondary"
                  onClick={() => setShowWhatsAppPrompt(false)}
                >
                  Cancelar
                </button>
                <button 
                  className="assistant-btn assistant-btn-primary assistant-whatsapp-btn"
                  onClick={sendToWhatsApp}
                >
                  <i className="fab fa-whatsapp"></i> Abrir WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatAssistant;