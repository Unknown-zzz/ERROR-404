import React, { useState, useEffect } from 'react';

const WhatsAppManager = () => {
  const [whatsappStatus, setWhatsappStatus] = useState({
    connected: false,
    hasQr: false,
    queueLength: 0,
    isInitializing: false
  });
  const [contacts, setContacts] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [logs, setLogs] = useState([]);
  const [testPhone, setTestPhone] = useState('');
  const [messageQueue, setMessageQueue] = useState([]);
  const [aiResults, setAiResults] = useState([]);

  const API_BASE_URL = 'https://deck-supervisor-lawyer-benz.trycloudflare.com/api';
  const GEMINI_API_KEY = "AIzaSyAH1zpjiCSWRKrw6BeNX0_-7iHu146025c";
  const GEMINI_MODEL = "gemini-2.0-flash-exp";

  const addLog = (message) => {
    const timestamp = new Date().toLocaleTimeString();
    console.log(`[${timestamp}] ${message}`);
    setLogs(prev => [{
      id: Date.now(),
      message,
      timestamp
    }, ...prev.slice(0, 49)]);
  };

  // Cargar contactos pendientes
  const loadPendingContacts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/contacts/status/new`);
      if (response.ok) {
        const result = await response.json();
        setContacts(result.data || []);
        addLog(`📊 ${result.data?.length || 0} contactos cargados`);
      }
    } catch (error) {
      console.error('Error loading contacts:', error);
      addLog('❌ Error cargando contactos');
    }
  };

  // Cargar todas las propiedades
  const loadAllProperties = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/properties?include_sold=true`);
      if (response.ok) {
        const result = await response.json();
        setProperties(result.data || []);
        addLog(`🏠 ${result.data?.length || 0} propiedades cargadas`);
      }
    } catch (error) {
      console.error('Error loading properties:', error);
      addLog('❌ Error cargando propiedades');
    }
  };

  // Cargar todos los datos al iniciar
  useEffect(() => {
    addLog('🚀 Iniciando WhatsApp Manager con Gemini AI...');
    loadPendingContacts();
    loadAllProperties();
  }, []);

  // Formatear número de teléfono para WhatsApp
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

  // Consultar Gemini AI para análisis de contactos
  const analyzeContactWithGemini = async (contact, allProperties) => {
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
${allProperties.filter(p => p.status === 'available').map(prop => `
PROPIEDAD #${prop.id}:
- Título: ${prop.title}
- Ubicación: ${prop.location}
- Tipo: ${prop.property_type}
- Tamaño: ${prop.size}
- Precio: $${prop.price}
- Características: ${prop.features ? prop.features.join(', ') : 'No especificadas'}
- Descripción: ${prop.description || 'No disponible'}
`).join('\n')}

INSTRUCCIONES:

1. ANALIZA el mensaje del contacto y detecta:
   - Tipo de propiedad que busca
   - Presupuesto aproximado
   - Ubicación preferida
   - Características específicas requeridas

2. SELECCIONA las 3 mejores propiedades que coincidan

3. GENERA un mensaje personalizado para WhatsApp con este formato:

"¡Hola ${contact.name}! 👋

Somos TerraSale 🏠 y tenemos excelentes noticias para ti.

Hemos analizado tu consulta y encontramos propiedades que se ajustan perfectamente a lo que buscas:

🏡 [Título Propiedad 1]
📍 [Ubicación]
💰 Precio: $[Precio]
📏 [Tamaño]
✨ [Características destacadas]
💡 [Por qué coincide con tus necesidades]

🏡 [Título Propiedad 2]
📍 [Ubicación]
💰 Precio: $[Precio]
📏 [Tamaño]
✨ [Características destacadas]
💡 [Por qué coincide con tus necesidades]

🏡 [Título Propiedad 3]
📍 [Ubicación]
💰 Precio: $[Precio]
📏 [Tamaño]
✨ [Características destacadas]
💡 [Por qué coincide con tus necesidades]

¿Te gustaría agendar una visita o recibir más información sobre alguna de estas propiedades?

📞 Estamos aquí para ayudarte
🌟 TerraSale - Tu socio confiable en bienes raíces"

RESPONDE SOLO CON ESTE FORMATO JSON:

{
  "analysis": {
    "contact_needs": "Resumen de lo que busca el contacto",
    "budget_range": "Rango de presupuesto detectado",
    "property_type": "Tipo de propiedad buscada",
    "location_preference": "Preferencia de ubicación",
    "matched_properties_count": 3
  },
  "whatsapp_message": "El mensaje completo para WhatsApp"
}
    `;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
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

      // Fallback si no puede parsear JSON
      return {
        analysis: { 
          contact_needs: "No se pudo analizar automáticamente",
          budget_range: "No detectado",
          property_type: "No especificado",
          location_preference: "No especificada",
          matched_properties_count: 0
        },
        whatsapp_message: `¡Hola ${contact.name}! 👋\n\nGracias por contactar a TerraSale. Tenemos propiedades que pueden interesarte. ¿Te gustaría que te enviemos más información?\n\n📞 TerraSale - Tu socio en bienes raíces`
      };

    } catch (error) {
      console.error('Error consultando Gemini:', error);
      return {
        analysis: { error: error.message },
        whatsapp_message: `¡Hola ${contact.name}! 👋\n\nGracias por contactar a TerraSale. Pronto nos comunicaremos contigo.\n\n📞 TerraSale`
      };
    }
  };

  // Procesar contactos con Gemini AI
  const processContactsWithAI = async () => {
    if (contacts.length === 0) {
      addLog('ℹ️ No hay contactos pendientes para procesar');
      return;
    }

    if (properties.length === 0) {
      addLog('❌ No hay propiedades cargadas para análisis');
      return;
    }

    setProcessing(true);
    addLog(`🧠 Iniciando análisis con Gemini AI para ${contacts.length} contactos...`);

    const results = [];
    const availableProperties = properties.filter(p => p.status === 'available');

    for (let i = 0; i < contacts.length; i++) {
      const contact = contacts[i];
      
      addLog(`🔍 Analizando contacto ${i + 1}/${contacts.length}: ${contact.name}`);
      
      try {
        // Consultar Gemini AI
        const aiResult = await analyzeContactWithGemini(contact, availableProperties);
        
        results.push({
          contact,
          aiAnalysis: aiResult,
          timestamp: new Date()
        });

        addLog(`✅ Análisis completado para ${contact.name}: ${aiResult.analysis.matched_properties_count} propiedades encontradas`);

        // Pequeña pausa entre consultas para no saturar la API
        await new Promise(resolve => setTimeout(resolve, 1000));

      } catch (error) {
        addLog(`❌ Error analizando ${contact.name}: ${error.message}`);
        results.push({
          contact,
          aiAnalysis: { error: error.message },
          timestamp: new Date()
        });
      }
    }

    setAiResults(results);
    addLog(`🎯 Análisis completado: ${results.length} contactos procesados`);
    setProcessing(false);
  };

  // Enviar mensajes basados en análisis de AI
  const sendAIMessages = async () => {
    if (aiResults.length === 0) {
      addLog('❌ No hay resultados de AI para enviar');
      return;
    }

    setLoading(true);
    addLog(`📤 Enviando ${aiResults.length} mensajes basados en AI...`);

    const newQueue = [];
    let sentCount = 0;

    for (const result of aiResults) {
      const { contact, aiAnalysis } = result;
      
      const formattedPhone = formatPhoneNumber(contact.phone);
      if (!formattedPhone) {
        addLog(`❌ Número inválido para ${contact.name}`);
        continue;
      }

      const queueItem = {
        id: Date.now() + Math.random(),
        contact,
        formattedPhone,
        message: aiAnalysis.whatsapp_message,
        whatsappLink: `https://wa.me/${formattedPhone}?text=${encodeURIComponent(aiAnalysis.whatsapp_message)}`,
        status: 'pending',
        timestamp: new Date(),
        aiGenerated: true
      };

      newQueue.push(queueItem);
      sentCount++;
    }

    setMessageQueue(prev => [...prev, ...newQueue]);
    setWhatsappStatus(prev => ({ ...prev, queueLength: prev.queueLength + newQueue.length }));
    
    addLog(`✅ ${sentCount} mensajes preparados con AI`);
    setLoading(false);
  };

  // Enviar mensaje de prueba
  const sendTestMessage = () => {
    if (!testPhone) {
      addLog('❌ Ingresa un número de teléfono para la prueba');
      return;
    }

    setLoading(true);
    addLog(`🧪 Preparando mensaje de prueba para ${testPhone}...`);

    try {
      const formattedPhone = formatPhoneNumber(testPhone);
      if (!formattedPhone) {
        addLog(`❌ Número inválido: ${testPhone}`);
        setLoading(false);
        return;
      }

      const testMessage = `🧪 *MENSAJE DE PRUEBA* - TerraSale

¡Hola! Este es un mensaje de prueba del sistema TerraSale con Gemini AI.

✅ *Fecha:* ${new Date().toLocaleString()}
✅ *Estado:* Sistema funcionando correctamente
✅ *Servicio:* WhatsApp + AI Integration

*TerraSale* 🏠
*Tu socio confiable en bienes raíces*

📞 Soporte: +591 12345678
🌐 Web: www.terrasale.com

*¡Gracias por confiar en nosotros!* ✨`;

      const whatsappLink = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(testMessage)}`;
      
      const queueItem = {
        id: Date.now(),
        contact: { name: 'Prueba', phone: testPhone },
        formattedPhone,
        message: testMessage,
        whatsappLink,
        status: 'pending',
        timestamp: new Date(),
        isTest: true
      };
      
      setMessageQueue(prev => [...prev, queueItem]);
      setWhatsappStatus(prev => ({ ...prev, queueLength: prev.queueLength + 1 }));
      
      addLog(`✅ Mensaje de prueba preparado para ${testPhone}`);
      setTestPhone('');
      
    } catch (error) {
      console.error('Error preparing test message:', error);
      addLog('❌ Error preparando mensaje de prueba');
    } finally {
      setLoading(false);
    }
  };

  // Abrir enlace de WhatsApp
  const openWhatsAppLink = (queueItem) => {
    try {
      // Marcar como enviado
      setMessageQueue(prev => 
        prev.map(item => 
          item.id === queueItem.id 
            ? { ...item, status: 'sent', sentAt: new Date() }
            : item
        )
      );
      
      setWhatsappStatus(prev => ({ ...prev, queueLength: Math.max(0, prev.queueLength - 1) }));
      
      // Abrir WhatsApp en nueva pestaña
      window.open(queueItem.whatsappLink, '_blank');
      
      addLog(`📱 Abriendo WhatsApp para ${queueItem.contact.name}`);
      
      // Actualizar estado del contacto en la base de datos
      if (!queueItem.isTest && queueItem.contact.id) {
        updateContactStatus(queueItem.contact.id, 'contacted');
      }
      
    } catch (error) {
      console.error('Error opening WhatsApp:', error);
      addLog(`❌ Error abriendo WhatsApp para ${queueItem.contact.name}`);
    }
  };

  // Actualizar estado del contacto
  const updateContactStatus = async (contactId, status) => {
    try {
      const response = await fetch(`${API_BASE_URL}/contacts/${contactId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status })
      });
      
      if (response.ok) {
        addLog(`📝 Contacto ${contactId} actualizado a: ${status}`);
        loadPendingContacts(); // Recargar contactos
      }
    } catch (error) {
      console.error('Error updating contact status:', error);
    }
  };

  // Limpiar cola de mensajes
  const clearQueue = () => {
    setMessageQueue([]);
    setWhatsappStatus(prev => ({ ...prev, queueLength: 0 }));
    addLog('🗑️ Cola de mensajes limpiada');
  };

  // Limpiar resultados de AI
  const clearAIResults = () => {
    setAiResults([]);
    addLog('🧹 Resultados de AI limpiados');
  };

  const clearLogs = () => {
    setLogs([]);
    addLog('📋 Registros limpiados');
  };

  return (
    <div className="section-container">
      <div className="section-header">
        <div className="header-content">
          <h2>WhatsApp Manager + Gemini AI</h2>
          <p>Análisis automático de contactos y envío inteligente</p>
          <div className="connection-status-badge">
            <span className="status-indicator connected">
              ✅ Modo Frontend Activo
            </span>
            <span className="status-indicator ai">
              🧠 Gemini AI Integrado
            </span>
          </div>
        </div>
        <div className="section-actions">
          <button 
            className="btn-secondary" 
            onClick={() => { loadPendingContacts(); loadAllProperties(); }}
            disabled={loading || processing}
          >
            🔄 Actualizar Datos
          </button>
          <button 
            className="btn-primary"
            onClick={processContactsWithAI}
            disabled={loading || processing || contacts.length === 0}
          >
            🧠 Analizar con AI
          </button>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon contacts" style={{ background: '#3B82F6', color: 'white' }}>
              👥
            </div>
            <div className="stat-trend neutral">
              {contacts.length}
            </div>
          </div>
          <h3>Contactos Pendientes</h3>
          <div className="stat-number">{contacts.length}</div>
          <div className="stat-subtitle">Por analizar</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon properties" style={{ background: '#8B5CF6', color: 'white' }}>
              🏠
            </div>
            <div className="stat-trend neutral">
              {properties.filter(p => p.status === 'available').length}
            </div>
          </div>
          <h3>Propiedades Disponibles</h3>
          <div className="stat-number">{properties.filter(p => p.status === 'available').length}</div>
          <div className="stat-subtitle">En inventario</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon ai" style={{ background: '#10B981', color: 'white' }}>
              🧠
            </div>
            <div className="stat-trend neutral">
              {aiResults.length}
            </div>
          </div>
          <h3>Análisis AI</h3>
          <div className="stat-number">{aiResults.length}</div>
          <div className="stat-subtitle">Contactos procesados</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon queue" style={{ background: '#F59E0B', color: 'white' }}>
              ⏳
            </div>
            <div className="stat-trend neutral">
              {messageQueue.length}
            </div>
          </div>
          <h3>Mensajes Listos</h3>
          <div className="stat-number">{messageQueue.length}</div>
          <div className="stat-subtitle">Para enviar</div>
        </div>
      </div>

      <div className="whatsapp-content">
        {/* Panel de Control AI */}
        <div className="control-panel">
          <div className="section-card">
            <div className="card-header">
              <h3>🧠 Control con Gemini AI</h3>
            </div>
            
            <div className="actions-section">
              <div className="ai-actions">
                <h4>Análisis Inteligente</h4>
                <button 
                  className="btn-primary full-width"
                  onClick={processContactsWithAI}
                  disabled={processing || contacts.length === 0}
                >
                  {processing ? '🔄 Analizando...' : `🧠 Analizar ${contacts.length} Contactos`}
                </button>
                <small className="help-text">
                  Gemini AI analizará cada contacto y encontrará propiedades coincidentes
                </small>
              </div>

              {aiResults.length > 0 && (
                <div className="ai-results-actions">
                  <button 
                    className="btn-success full-width"
                    onClick={sendAIMessages}
                    disabled={loading}
                  >
                    📤 Enviar {aiResults.length} Mensajes AI
                  </button>
                  <button 
                    className="btn-secondary full-width"
                    onClick={clearAIResults}
                  >
                    🧹 Limpiar Análisis
                  </button>
                </div>
              )}

              <div className="test-section">
                <h4>Prueba Rápida</h4>
                <div className="test-input-group">
                  <input
                    type="text"
                    placeholder="Número de prueba (ej: 69160031)"
                    value={testPhone}
                    onChange={(e) => setTestPhone(e.target.value)}
                    className="test-input"
                  />
                  <button
                    className="btn-secondary"
                    onClick={sendTestMessage}
                    disabled={loading || !testPhone}
                  >
                    🧪 Probar
                  </button>
                </div>
              </div>

              {messageQueue.length > 0 && (
                <div className="queue-actions">
                  <button 
                    className="btn-secondary full-width"
                    onClick={clearQueue}
                  >
                    🗑️ Limpiar Cola ({messageQueue.length})
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Resultados del Análisis AI */}
        <div className="ai-results-section">
          <div className="section-card">
            <div className="card-header">
              <h3>📊 Resultados del Análisis AI</h3>
              <span className="badge">{aiResults.length}</span>
            </div>
            
            <div className="ai-results-list">
              {aiResults.length === 0 ? (
                <div className="empty-state">
                  <p>🤖 No hay análisis realizados</p>
                  <small>Usa el botón "Analizar con AI" para comenzar</small>
                </div>
              ) : (
                aiResults.map((result, index) => (
                  <div key={index} className="ai-result-item">
                    <div className="ai-result-header">
                      <strong>{result.contact.name}</strong>
                      <span className="ai-result-phone">{result.contact.phone}</span>
                    </div>
                    <div className="ai-result-analysis">
                      <div className="ai-result-meta">
                        <span><strong>Necesidades:</strong> {result.aiAnalysis.analysis?.contact_needs}</span>
                        <span><strong>Presupuesto:</strong> {result.aiAnalysis.analysis?.budget_range}</span>
                        <span><strong>Tipo:</strong> {result.aiAnalysis.analysis?.property_type}</span>
                        <span><strong>Coincidencias:</strong> {result.aiAnalysis.analysis?.matched_properties_count} propiedades</span>
                      </div>
                      {result.aiAnalysis.whatsapp_message && (
                        <div className="ai-message-preview">
                          <strong>Mensaje generado:</strong>
                          <div className="message-text">
                            {result.aiAnalysis.whatsapp_message.substring(0, 150)}...
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Lista de Contactos Pendientes */}
        <div className="contacts-section">
          <div className="section-card">
            <div className="card-header">
              <h3>👥 Contactos Pendientes</h3>
              <span className="badge">{contacts.length}</span>
            </div>
            
            <div className="contacts-list">
              {contacts.length === 0 ? (
                <div className="empty-state">
                  <p>✅ No hay contactos pendientes</p>
                </div>
              ) : (
                contacts.map(contact => (
                  <div key={contact.id} className="contact-item">
                    <div className="contact-info">
                      <div className="contact-main">
                        <strong>{contact.name}</strong>
                        <span className="contact-phone">{contact.phone}</span>
                      </div>
                      <div className="contact-meta">
                        <span className="contact-type">{contact.contact_type}</span>
                        <span className="contact-date">
                          {new Date(contact.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      {contact.message && (
                        <div className="contact-message">
                          {contact.message.length > 100 
                            ? contact.message.substring(0, 100) + '...' 
                            : contact.message
                          }
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Mensajes Listos para Enviar */}
        <div className="queue-section">
          <div className="section-card">
            <div className="card-header">
              <h3>📱 Mensajes Listos para Enviar</h3>
              <span className="badge">{messageQueue.length}</span>
            </div>
            
            <div className="queue-list">
              {messageQueue.length === 0 ? (
                <div className="empty-state">
                  <p>📝 No hay mensajes listos</p>
                  <small>Analiza contactos con AI para generar mensajes</small>
                </div>
              ) : (
                messageQueue.map((queueItem) => (
                  <div key={queueItem.id} className={`queue-item ${queueItem.status}`}>
                    <div className="queue-info">
                      <div className="queue-main">
                        <strong>
                          {queueItem.isTest ? '🧪 PRUEBA: ' : ''}
                          {queueItem.aiGenerated ? '🤖 AI: ' : ''}
                          {queueItem.contact.name}
                        </strong>
                        <span className="queue-phone">{queueItem.contact.phone}</span>
                      </div>
                      <div className="queue-meta">
                        <span className={`queue-status ${queueItem.status}`}>
                          {queueItem.status === 'pending' ? '⏳ Listo' : '✅ Enviado'}
                        </span>
                        <span className="queue-time">
                          {queueItem.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                      {queueItem.status === 'pending' && (
                        <div className="queue-message-preview">
                          {queueItem.message.substring(0, 80)}...
                        </div>
                      )}
                    </div>
                    <div className="queue-actions">
                      {queueItem.status === 'pending' ? (
                        <button
                          className="btn-sm btn-success"
                          onClick={() => openWhatsAppLink(queueItem)}
                          title="Abrir en WhatsApp"
                        >
                          📱 Abrir WhatsApp
                        </button>
                      ) : (
                        <span className="sent-badge">
                          ✅ Enviado {queueItem.sentAt?.toLocaleTimeString()}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Registro de Actividad */}
        <div className="logs-section">
          <div className="section-card">
            <div className="card-header">
              <h3>📋 Registro de Actividad</h3>
              <div className="log-actions">
                <button 
                  className="btn-sm btn-secondary"
                  onClick={clearLogs}
                >
                  🗑️ Limpiar
                </button>
                <span className="log-count">{logs.length} registros</span>
              </div>
            </div>
            
            <div className="logs-container">
              {logs.length === 0 ? (
                <div className="empty-state">
                  <p>No hay actividad registrada</p>
                </div>
              ) : (
                <div className="logs-list">
                  {logs.map(log => (
                    <div key={log.id} className="log-entry">
                      <span className="log-time">[{log.timestamp}]</span>
                      <span className="log-message">{log.message}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {(loading || processing) && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <p>{processing ? 'Analizando con AI...' : 'Procesando...'}</p>
        </div>
      )}

      <style jsx>{`
        .section-container {
          padding: 20px;
          max-width: 1400px;
          margin: 0 auto;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 30px;
          flex-wrap: wrap;
          gap: 20px;
        }

        .header-content h2 {
          margin: 0 0 8px 0;
          color: #1f2937;
          font-size: 28px;
        }

        .header-content p {
          margin: 0 0 12px 0;
          color: #6b7280;
        }

        .connection-status-badge {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .status-indicator {
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          border: 1px solid;
        }

        .status-indicator.connected {
          background: #10B981;
          color: white;
          border-color: #10B981;
        }

        .status-indicator.ai {
          background: #8B5CF6;
          color: white;
          border-color: #8B5CF6;
        }

        .section-actions {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .btn-primary, .btn-secondary, .btn-sm, .btn-success {
          padding: 10px 16px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
          font-size: 14px;
        }

        .btn-primary {
          background: #3B82F6;
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          background: #2563EB;
        }

        .btn-secondary {
          background: #6B7280;
          color: white;
        }

        .btn-secondary:hover:not(:disabled) {
          background: #4B5563;
        }

        .btn-success {
          background: #10B981;
          color: white;
        }

        .btn-success:hover:not(:disabled) {
          background: #059669;
        }

        .btn-sm {
          padding: 6px 12px;
          font-size: 12px;
        }

        .btn-primary:disabled, .btn-secondary:disabled, .btn-success:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }

        .stat-card {
          background: white;
          padding: 20px;
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
          border: 1px solid #e5e7eb;
        }

        .stat-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .stat-icon {
          width: 40px;
          height: 40px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
        }

        .stat-trend {
          font-size: 12px;
          font-weight: 600;
          padding: 4px 8px;
          border-radius: 12px;
          background: #F3F4F6;
          color: #6B7280;
        }

        .stat-card h3 {
          margin: 0 0 8px 0;
          font-size: 14px;
          color: #6B7280;
          font-weight: 600;
        }

        .stat-number {
          font-size: 32px;
          font-weight: 700;
          color: #1f2937;
          margin-bottom: 4px;
        }

        .stat-subtitle {
          font-size: 12px;
          color: #6B7280;
        }

        .whatsapp-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        @media (max-width: 1024px) {
          .whatsapp-content {
            grid-template-columns: 1fr;
          }
        }

        .section-card {
          background: white;
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
          border: 1px solid #e5e7eb;
          overflow: hidden;
        }

        .card-header {
          padding: 16px 20px;
          border-bottom: 1px solid #e5e7eb;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .card-header h3 {
          margin: 0;
          font-size: 18px;
          color: #1f2937;
        }

        .badge {
          background: #3B82F6;
          color: white;
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
        }

        .actions-section {
          padding: 20px;
        }

        .full-width {
          width: 100%;
          justify-content: center;
          margin-bottom: 10px;
        }

        .ai-actions, .ai-results-actions, .test-section, .queue-actions {
          margin-bottom: 20px;
        }

        .ai-actions h4, .test-section h4 {
          margin: 0 0 12px 0;
          font-size: 16px;
          color: #1f2937;
        }

        .test-input-group {
          display: flex;
          gap: 8px;
          margin-bottom: 8px;
        }

        .test-input {
          flex: 1;
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 14px;
        }

        .test-input:focus {
          outline: none;
          border-color: #3B82F6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .help-text {
          font-size: 12px;
          color: #6b7280;
          display: block;
          margin-top: 4px;
        }

        .ai-results-section, .queue-section, .logs-section {
          grid-column: 1 / -1;
        }

        .ai-results-list, .contacts-list, .queue-list {
          max-height: 400px;
          overflow-y: auto;
        }

        .ai-result-item, .contact-item, .queue-item {
          padding: 16px 20px;
          border-bottom: 1px solid #f3f4f6;
        }

        .ai-result-item:last-child, .contact-item:last-child, .queue-item:last-child {
          border-bottom: none;
        }

        .ai-result-item:hover, .contact-item:hover, .queue-item:hover {
          background: #f9fafb;
        }

        .queue-item.sent {
          background: #f0fdf4;
          opacity: 0.7;
        }

        .ai-result-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .ai-result-header strong {
          font-size: 16px;
          color: #1f2937;
        }

        .ai-result-phone, .contact-phone, .queue-phone {
          color: #3B82F6;
          font-size: 14px;
          font-weight: 600;
        }

        .ai-result-meta {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          font-size: 12px;
          color: #6b7280;
          margin-bottom: 8px;
        }

        .ai-result-meta span {
          display: block;
        }

        .ai-message-preview {
          margin-top: 8px;
        }

        .message-text {
          font-size: 12px;
          color: #6b7280;
          line-height: 1.4;
          margin-top: 4px;
          padding: 8px;
          background: #f8fafc;
          border-radius: 4px;
          border-left: 3px solid #3B82F6;
        }

        .contact-meta, .queue-meta {
          display: flex;
          gap: 12px;
          font-size: 12px;
          color: #6b7280;
          margin-bottom: 8px;
        }

        .contact-type {
          background: #e5e7eb;
          padding: 2px 8px;
          border-radius: 12px;
          text-transform: capitalize;
        }

        .queue-status {
          padding: 2px 8px;
          border-radius: 12px;
          font-weight: 600;
        }

        .queue-status.pending {
          background: #FEF3C7;
          color: #D97706;
        }

        .queue-status.sent {
          background: #D1FAE5;
          color: #065F46;
        }

        .contact-message, .queue-message-preview {
          font-size: 13px;
          color: #6b7280;
          line-height: 1.4;
        }

        .queue-actions {
          display: flex;
          justify-content: flex-end;
        }

        .sent-badge {
          font-size: 11px;
          color: #059669;
          font-weight: 600;
        }

        .log-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .log-count {
          font-size: 12px;
          color: #6b7280;
        }

        .logs-container {
          max-height: 300px;
          overflow-y: auto;
          background: #1f2937;
          color: #f3f4f6;
        }

        .logs-list {
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
          font-size: 12px;
          line-height: 1.5;
        }

        .log-entry {
          padding: 8px 16px;
          border-bottom: 1px solid #374151;
          display: flex;
          gap: 12px;
        }

        .log-entry:last-child {
          border-bottom: none;
        }

        .log-time {
          color: #9ca3af;
          min-width: 70px;
          flex-shrink: 0;
        }

        .log-message {
          flex: 1;
          word-break: break-word;
        }

        .empty-state {
          padding: 40px 20px;
          text-align: center;
          color: #6b7280;
        }

        .empty-state small {
          display: block;
          margin-top: 8px;
          font-size: 12px;
        }

        .loading-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          color: white;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid #3B82F6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 16px;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .section-header {
            flex-direction: column;
            align-items: stretch;
          }
          
          .section-actions {
            justify-content: stretch;
          }
          
          .btn-primary, .btn-secondary {
            flex: 1;
            justify-content: center;
          }
          
          .ai-result-meta {
            grid-template-columns: 1fr;
          }
          
          .ai-result-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 4px;
          }
          
          .contact-item, .queue-item {
            flex-direction: column;
            align-items: stretch;
            gap: 12px;
          }
          
          .queue-actions {
            align-self: flex-end;
          }
          
          .test-input-group {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default WhatsAppManager;