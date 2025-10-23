/**
 * Utilidades para enviar notificaciones a Slack
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

export const sendSlackNotification = async (type, data) => {
  try {
    const response = await fetch(`${API_BASE_URL}/slack/webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: type,
        data: data
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.warn('Error en respuesta de Slack:', errorData);
      return { success: false, error: errorData };
    }

    const result = await response.json();
    return { success: true, data: result };
  } catch (error) {
    console.error('Error enviando a Slack:', error);
    return { success: false, error: error.message };
  }
};

// Funciones específicas para diferentes tipos de notificaciones
export const notifyPropertyCreated = (property) => {
  return sendSlackNotification('property_created', {
    title: property.title,
    price: property.price,
    location: property.location,
    property_type: property.property_type,
    size: property.size,
    seller_name: property.seller_name,
    description: property.description
  });
};

export const notifyPropertyUpdated = (property) => {
  return sendSlackNotification('property_updated', {
    title: property.title,
    price: property.price,
    location: property.location,
    property_type: property.property_type,
    size: property.size,
    seller_name: property.seller_name
  });
};

export const notifyContactRequest = (contact, property) => {
  return sendSlackNotification('contact_request', {
    name: contact.name,
    email: contact.email,
    phone: contact.phone,
    message: contact.message,
    property_title: property.title,
    property_price: property.price,
    property_location: property.location,
    property_id: property.id
  });
};

export const notifyNewUser = (user) => {
  return sendSlackNotification('new_user', {
    name: user.name,
    email: user.email,
    role: user.role,
    registration_date: new Date().toISOString()
  });
};

export const notifyCustomMessage = (message, attachments = []) => {
  return sendSlackNotification('custom_message', {
    message: message,
    attachments: attachments
  });
};

// Función de prueba
export const testSlackConnection = async () => {
  return await sendSlackNotification('custom_message', {
    message: '🔧 Test de conexión con Slack - TerraSale Bot está funcionando correctamente',
    attachments: [
      {
        color: '#36a64f',
        fields: [
          {
            title: 'Sistema',
            value: 'TerraSale Platform',
            short: true
          },
          {
            title: 'Fecha',
            value: new Date().toLocaleString(),
            short: true
          },
          {
            title: 'Estado',
            value: '✅ Conectado',
            short: true
          }
        ]
      }
    ]
  });
};