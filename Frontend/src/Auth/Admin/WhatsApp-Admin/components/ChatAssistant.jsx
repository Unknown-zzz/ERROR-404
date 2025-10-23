import React, { useState, useRef, useEffect } from 'react';
import './ChatAssistant.css';

const ChatAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      content: '¡Hola! Soy tu asistente TerraSale 🤖<br><br>Puedo analizar contactos nuevos y enviarles automáticamente propiedades que coincidan con sus requisitos por WhatsApp.<br><br>Usa el comando <strong>"analizar contactos"</strong> para comenzar.'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [processingContacts, setProcessingContacts] = useState(false);
  const [processedResults, setProcessedResults] = useState([]);
  const messagesEndRef = useRef(null);

  // Configuración de APIs
  const API_BASE = "https://promote-corner-difference-practitioner.trycloudflare.com/api";
  const API_KEY = "AIzaSyAH1zpjiCSWRKrw6BeNX0_-7iHu146025c";
  const MODEL = "gemini-2.0-flash-exp";

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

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

  // Obtener contactos pendientes
  const getPendingContacts = async () => {
    try {
      const contacts = await fetchFromAPI('/contacts?status=pending');
      return Array.isArray(contacts) ? contacts : [];
    } catch (error) {
      console.error('Error obteniendo contactos:', error);
      return [];
    }
  };

  // Obtener todas las propiedades
  const getAllProperties = async () => {
    try {
      const properties = await fetchFromAPI('/properties?include_sold=true');
      return Array.isArray(properties) ? properties : [];
    } catch (error) {
      console.error('Error obteniendo propiedades:', error);
      return [];
    }
  };

  // Formatear número para WhatsApp
  const formatPhoneNumber = (phone) => {
    if (!phone) return null;
    
    let cleanPhone = phone.replace(/\D/g, '');
    
    if (cleanPhone.length === 8) {
      cleanPhone = '591' + cleanPhone;
    }
    
    if (cleanPhone.length === 11 && cleanPhone.startsWith('591')) {
      return cleanPhone;
    }
    
    return null;
  };

  // Crear enlace de WhatsApp
  const createWhatsAppLink = (phone, message) => {
    const formattedPhone = formatPhoneNumber(phone);
    if (!formattedPhone) return null;
    
    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
  };

  // Abrir WhatsApp
  const openWhatsApp = (phone, message) => {
    const whatsappLink = createWhatsAppLink(phone, message);
    if (whatsappLink) {
      window.open(whatsappLink, '_blank');
      return true;
    }
    return false;
  };

  // Actualizar estado del contacto
  const updateContactStatus = async (contactId, status) => {
    try {
      const response = await fetch(`${API_BASE}/contacts/${contactId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status })
      });
      
      if (response.ok) {
        console.log(`✅ Contacto ${contactId} actualizado a: ${status}`);
        return true;
      }
    } catch (error) {
      console.error('Error actualizando contacto:', error);
    }
    return false;
  };

  // Analizar contacto y encontrar propiedades coincidentes
  const analyzeContactAndFindMatches = async (contact, allProperties) => {
    const prompt = `
ANALIZADOR DE CONTACTOS INMOBILIARIOS - TERRA SALE

INFORMACIÓN DEL CONTACTO:
- Nombre: ${contact.name}
- Email: ${contact.email || 'No proporcionado'}
- Teléfono: ${contact.phone}
- Mensaje: "${contact.message}"
- Tipo de contacto: ${contact.contact_type}
- Fecha: ${contact.created_at}

INVENTARIO DE PROPIEDADES DISPONIBLES (${allProperties.length} propiedades):
${allProperties.map(prop => `
PROPIEDAD #${prop.id}:
- Título: ${prop.title}
- Ubicación: ${prop.location}
- Tipo: ${prop.property_type}
- Tamaño: ${prop.size}
- Precio: $${prop.price}
- Estado: ${prop.status}
- Características: ${prop.features ? prop.features.join(', ') : 'No especificadas'}
- Descripción: ${prop.description || 'No disponible'}
`).join('\n')}

INSTRUCCIONES DE ANÁLISIS:

1. ANALIZA el mensaje del contacto y extrae:
   - Tipo de propiedad buscada (casa, terreno, departamento, comercial)
   - Presupuesto aproximado
   - Ubicación preferida
   - Características específicas requeridas
   - Necesidades especiales

2. BUSCA propiedades que coincidan con estos criterios en el inventario

3. SELECCIONA las 3 mejores propiedades que coincidan

4. PARA CADA PROPIEDAD SELECCIONADA, genera:
   - Por qué coincide con los requisitos del contacto
   - Puntos destacados de la propiedad
   - Valor único de la propiedad

5. REDACTAR MENSAJE PERSONALIZADO para WhatsApp con este formato:

"¡Hola [Nombre]! 👋

Somos TerraSale 🏠 y tenemos excelentes noticias para ti.

Hemos analizado tu consulta y encontramos propiedades que se ajustan perfectamente a lo que buscas:

🏡 [Título Propiedad 1]
📍 [Ubicación]
💰 Precio: $[Precio]
📏 [Tamaño]
✨ [Características destacadas]
💡 Por qué te puede interesar: [Explicación breve]

🏡 [Título Propiedad 2]
📍 [Ubicación]
💰 Precio: $[Precio]
📏 [Tamaño]
✨ [Características destacadas]
💡 Por qué te puede interesar: [Explicación breve]

🏡 [Título Propiedad 3]
📍 [Ubicación]
💰 Precio: $[Precio]
📏 [Tamaño]
✨ [Características destacadas]
💡 Por qué te puede interesar: [Explicación breve]

¿Te gustaría agendar una visita o recibir más información sobre alguna de estas propiedades?

📞 Estamos aquí para ayudarte
🌟 TerraSale - Tu socio confiable en bienes raíces"

RESPONDE SOLO CON ESTE FORMATO JSON:

{
  "analysis": {
    "contact_needs": "Resumen de lo que busca el contacto",
    "budget_range": "Rango de presupuesto detectado",
    "property_type": "Tipo de propiedad buscada",
    "location_preference": "Preferencia de ubicación"
  },
  "matched_properties": [
    {
      "property_id": 1,
      "match_reason": "Por qué coincide",
      "highlights": ["Característica 1", "Característica 2"]
    }
  ],
  "whatsapp_message": "El mensaje completo para WhatsApp"
}

Si no hay propiedades que coincidan, sugiere alternativas similares.
    `;

    try {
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
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      
      // Parsear la respuesta JSON
      try {
        const jsonMatch = reply.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      } catch (parseError) {
        console.error('Error parseando JSON:', parseError);
      }

      return {
        analysis: { error: "No se pudo analizar" },
        matched_properties: [],
        whatsapp_message: `¡Hola ${contact.name}! 👋\n\nGracias por contactar a TerraSale. Tenemos propiedades que pueden interesarte. ¿Te gustaría que te enviemos más información?`
      };

    } catch (error) {
      console.error('Error en análisis:', error);
      return {
        analysis: { error: error.message },
        matched_properties: [],
        whatsapp_message: `¡Hola ${contact.name}! 👋\n\nGracias por contactar a TerraSale. Pronto nos comunicaremos contigo.`
      };
    }
  };

  // Procesar contactos automáticamente
  const processContactsAutomatically = async () => {
    setProcessingContacts(true);
    setMessages(prev => [...prev, { 
      type: 'bot', 
      content: '🔄 <strong>Iniciando análisis automático de contactos...</strong><br>Buscando contactos nuevos y propiedades coincidentes.' 
    }]);

    try {
      // Obtener datos
      const [contacts, properties] = await Promise.all([
        getPendingContacts(),
        getAllProperties()
      ]);

      setMessages(prev => [...prev, { 
        type: 'bot', 
        content: `📊 <strong>Datos cargados:</strong><br>- ${contacts.length} contactos pendientes<br>- ${properties.length} propiedades en inventario` 
      }]);

      if (contacts.length === 0) {
        setMessages(prev => [...prev, { 
          type: 'bot', 
          content: '✅ <strong>No hay contactos pendientes para procesar.</strong>' 
        }]);
        setProcessingContacts(false);
        return;
      }

      const results = [];

      // Procesar cada contacto
      for (let i = 0; i < contacts.length; i++) {
        const contact = contacts[i];
        
        setMessages(prev => [...prev, { 
          type: 'bot', 
          content: `🔍 <strong>Analizando contacto ${i + 1}/${contacts.length}:</strong> ${contact.name}` 
        }]);

        // Analizar contacto con Gemini
        const analysisResult = await analyzeContactAndFindMatches(contact, properties);
        
        results.push({
          contact,
          analysis: analysisResult,
          properties: analysisResult.matched_properties
        });

        setMessages(prev => [...prev, { 
          type: 'bot', 
          content: `✅ <strong>Análisis completado para ${contact.name}:</strong><br>- ${analysisResult.matched_properties.length} propiedades coincidentes encontradas` 
        }]);

        // Pequeña pausa entre procesamientos
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      setProcessedResults(results);
      
      // Mostrar resumen
      const totalMatches = results.reduce((sum, result) => sum + result.properties.length, 0);
      setMessages(prev => [...prev, { 
        type: 'bot', 
        content: `🎯 <strong>Procesamiento completado:</strong><br>- ${results.length} contactos analizados<br>- ${totalMatches} propiedades coincidentes encontradas<br><br>Usa el comando <strong>"mostrar resultados"</strong> para ver los detalles y enviar mensajes por WhatsApp.` 
      }]);

    } catch (error) {
      console.error('Error en procesamiento automático:', error);
      setMessages(prev => [...prev, { 
        type: 'bot', 
        content: `❌ <strong>Error en procesamiento:</strong> ${error.message}` 
      }]);
    } finally {
      setProcessingContacts(false);
    }
  };

  // Mostrar resultados procesados
  const showProcessedResults = () => {
    if (processedResults.length === 0) {
      setMessages(prev => [...prev, { 
        type: 'bot', 
        content: 'ℹ️ <strong>No hay resultados para mostrar.</strong> Ejecuta primero "analizar contactos".' 
      }]);
      return;
    }

    let resultsHTML = `📋 <strong>RESULTADOS DEL ANÁLISIS</strong><br><br>`;
    
    processedResults.forEach((result, index) => {
      const { contact, analysis, properties } = result;
      
      resultsHTML += `
        <div style="border: 1px solid #ddd; padding: 15px; margin: 10px 0; border-radius: 8px;">
          <strong>👤 Contacto ${index + 1}: ${contact.name}</strong><br>
          📞 ${contact.phone} | 📧 ${contact.email || 'No email'}<br>
          💬 <em>"${contact.message}"</em><br><br>
          
          <strong>📊 Análisis:</strong><br>
          - Necesidades: ${analysis.analysis?.contact_needs || 'No detectado'}<br>
          - Presupuesto: ${analysis.analysis?.budget_range || 'No especificado'}<br>
          - Tipo: ${analysis.analysis?.property_type || 'No especificado'}<br><br>
          
          <strong>🏡 Propiedades Coincidentes: ${properties.length}</strong><br>
      `;

      properties.forEach((prop, propIndex) => {
        resultsHTML += `
          ${propIndex + 1}. ${prop.match_reason}<br>
        `;
      });

      resultsHTML += `
          <br>
          <button onclick="window.handleSendWhatsApp(${index})" style="background: #25D366; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer;">
            📱 Enviar WhatsApp a ${contact.name}
          </button>
        </div>
      `;
    });

    // Agregar handler global para los botones
    window.handleSendWhatsApp = (index) => {
      sendWhatsAppToContact(index);
    };

    setMessages(prev => [...prev, { type: 'bot', content: resultsHTML }]);
  };

  // Enviar WhatsApp a contacto específico
  const sendWhatsAppToContact = async (resultIndex) => {
    const result = processedResults[resultIndex];
    if (!result) return;

    const { contact, analysis } = result;
    
    setMessages(prev => [...prev, { 
      type: 'bot', 
      content: `📱 <strong>Preparando WhatsApp para ${contact.name}...</strong>` 
    }]);

    const success = openWhatsApp(contact.phone, analysis.whatsapp_message);
    
    if (success) {
      // Actualizar estado del contacto
      await updateContactStatus(contact.id, 'contacted');
      
      setMessages(prev => [...prev, { 
        type: 'bot', 
        content: `✅ <strong>WhatsApp enviado a ${contact.name}</strong><br>Estado actualizado a "contactado".` 
      }]);

      // Remover de resultados procesados
      setProcessedResults(prev => prev.filter((_, i) => i !== resultIndex));
    } else {
      setMessages(prev => [...prev, { 
        type: 'bot', 
        content: `❌ <strong>Error enviando WhatsApp a ${contact.name}</strong><br>Verifica el número de teléfono.` 
      }]);
    }
  };

  // Enviar todos los WhatsApp automáticamente
  const sendAllWhatsApp = async () => {
    if (processedResults.length === 0) {
      setMessages(prev => [...prev, { 
        type: 'bot', 
        content: 'ℹ️ <strong>No hay resultados para enviar.</strong>' 
      }]);
      return;
    }

    setMessages(prev => [...prev, { 
      type: 'bot', 
      content: `📱 <strong>Enviando ${processedResults.length} mensajes por WhatsApp...</strong>` 
    }]);

    let sentCount = 0;
    let errorCount = 0;

    for (let i = 0; i < processedResults.length; i++) {
      const result = processedResults[i];
      const success = openWhatsApp(result.contact.phone, result.analysis.whatsapp_message);
      
      if (success) {
        await updateContactStatus(result.contact.id, 'contacted');
        sentCount++;
        
        setMessages(prev => [...prev, { 
          type: 'bot', 
          content: `✅ ${i + 1}/${processedResults.length}: WhatsApp enviado a ${result.contact.name}` 
        }]);
      } else {
        errorCount++;
        setMessages(prev => [...prev, { 
          type: 'bot', 
          content: `❌ ${i + 1}/${processedResults.length}: Error con ${result.contact.name}` 
        }]);
      }

      // Pausa entre envíos
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    setMessages(prev => [...prev, { 
      type: 'bot', 
      content: `🎯 <strong>Proceso completado:</strong><br>- ${sentCount} mensajes enviados<br>- ${errorCount} errores` 
    }]);

    // Limpiar resultados procesados
    setProcessedResults([]);
  };

  // Manejar comandos especiales
  const handleSpecialCommands = (text) => {
    const command = text.toLowerCase().trim();
    
    switch (command) {
      case 'analizar contactos':
      case 'procesar contactos':
      case 'auto whatsapp':
        processContactsAutomatically();
        return true;
      
      case 'mostrar resultados':
      case 'ver resultados':
      case 'resultados':
        showProcessedResults();
        return true;
      
      case 'enviar todos':
      case 'enviar whatsapp':
      case 'enviar mensajes':
        sendAllWhatsApp();
        return true;
      
      case 'estado':
      case 'status':
        setMessages(prev => [...prev, { 
          type: 'bot', 
          content: `📊 <strong>Estado actual:</strong><br>- Contactos procesados: ${processedResults.length}<br>- Procesando: ${processingContacts ? 'Sí' : 'No'}` 
        }]);
        return true;
      
      default:
        return false;
    }
  };

  // Enviar mensaje
  const sendMessage = async () => {
    const text = inputText.trim();
    if (!text) return;

    // Agregar mensaje del usuario
    setMessages(prev => [...prev, { type: 'user', content: text }]);
    setInputText('');

    // Verificar si es un comando especial
    if (handleSpecialCommands(text)) {
      return;
    }

    setIsLoading(true);

    try {
      // Para consultas normales, usar Gemini como antes
      const relevantData = await gatherRelevantData(text);
      
      const prompt = `
Eres un asistente inmobiliario especializado en TerraSale Bolivia.

DATOS DISPONIBLES DEL SISTEMA:
${JSON.stringify(relevantData, null, 2)}

CONSULTA DEL USUARIO: "${text}"

COMANDOS DISPONIBLES:
- "analizar contactos": Analiza contactos nuevos y encuentra propiedades coincidentes
- "mostrar resultados": Muestra los resultados del análisis
- "enviar todos": Envía todos los WhatsApp automáticamente

Responde de manera útil y menciona estos comandos si son relevantes.
      `;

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
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "🤔 No pude procesar tu consulta. Intenta con 'analizar contactos' para el procesamiento automático.";
      
      setMessages(prev => [...prev, { type: 'bot', content: reply }]);
      
    } catch (error) {
      console.error("❌ Error completo:", error);
      
      let errorMessage = "⚠️ <strong>Error de conexión</strong><br><br>";
      errorMessage += "Puedes intentar usar el comando: <strong>analizar contactos</strong>";
      
      setMessages(prev => [...prev, { type: 'bot', content: errorMessage }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Función gatherRelevantData existente (mantener igual)
  const gatherRelevantData = async (userQuery) => {
    const query = userQuery.toLowerCase();
    const endpoints = [];

    if (query.includes('propiedad') || query.includes('terreno') || query.includes('lote') || 
        query.includes('disponible') || query.includes('precio') || query.includes('ubicación') ||
        query.includes('ubicacion')) {
      endpoints.push('/properties');
    }

    if (query.includes('vendedor') || query.includes('vendedores') || query.includes('agente') ||
        query.includes('asesor')) {
      endpoints.push('/sellers');
    }

    if (query.includes('venta') || query.includes('vendido') || query.includes('historial') ||
        query.includes('transacc')) {
      endpoints.push('/Sales');
    }

    if (query.includes('contacto') || query.includes('consulta') || query.includes('interesado')) {
      endpoints.push('/contacts');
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

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  return (
    <>
      {/* Botón flotante */}
      <button 
        className={`chat-floating-btn ${isOpen ? 'hidden' : ''}`}
        onClick={() => setIsOpen(true)}
      >
        <i className="fas fa-comments"></i>
      </button>

      {/* Ventana del chat */}
      {isOpen && (
        <div className="chat-modal-overlay">
          <div className="chat-modal-content">
            {/* Header del chat */}
            <div className="chat-header">
              <div className="chat-header-info">
                <h3>💬 Asistente TerraSale</h3>
                <p>Auto-WhatsApp para contactos</p>
              </div>
              <button 
                className="chat-close-btn"
                onClick={() => setIsOpen(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            {/* Área de mensajes */}
            <div className="chat-messages">
              {messages.map((message, index) => (
                <div key={index} className={`message ${message.type}`}>
                  <div 
                    className="message-content"
                    dangerouslySetInnerHTML={{ __html: message.content }}
                  />
                </div>
              ))}
              
              {(isLoading || processingContacts) && (
                <div className="message bot loading">
                  <div className="message-content">
                    {processingContacts ? 'Procesando contactos' : 'Procesando consulta'} 
                    <span className="loading-dots">...</span>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Área de entrada */}
            <div className="chat-input-area">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Escribe 'analizar contactos' para comenzar..."
                disabled={isLoading || processingContacts}
              />
              <button 
                onClick={sendMessage}
                disabled={isLoading || processingContacts || !inputText.trim()}
              >
                <i className="fas fa-paper-plane"></i>
              </button>
            </div>

            {/* Botones de acción rápida */}
            <div className="quick-actions">
              <button 
                onClick={() => handleSpecialCommands('analizar contactos')}
                disabled={processingContacts}
                className="quick-btn primary"
              >
                🔍 Analizar Contactos
              </button>
              <button 
                onClick={() => handleSpecialCommands('mostrar resultados')}
                disabled={processedResults.length === 0}
                className="quick-btn secondary"
              >
                📋 Ver Resultados
              </button>
              <button 
                onClick={() => handleSpecialCommands('enviar todos')}
                disabled={processedResults.length === 0}
                className="quick-btn success"
              >
                📱 Enviar Todos
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatAssistant;