import { sellersAPI, propertiesAPI, salesAPI, contactsAPI } from './services/api';

// Datos mock como fallback
const mockSellers = [
  {
    id: 1,
    name: 'María González',
    role: 'Asesora Senior',
    bio: 'Experta en terrenos comerciales con 10 años de experiencia en el mercado inmobiliario.',
    image: '/assets/images/seller-1.jpg',
    whatsapp: 'https://wa.me/+59112345678',
    email: 'mailto:maria@terrasale.com',
    phone: '+591 1234 5678',
    specialties: ['Terrenos Comerciales', 'Inversiones', 'Zonas Industriales'],
    is_active: true
  }
];

const mockProperties = [
  {
    id: 1,
    title: 'Terreno Zona Norte',
    location: 'Zona Norte, Santa Cruz',
    size: '500 m²',
    price: 45000,
    features: ['Agua Potable', 'Luz Eléctrica', 'Cerca Perimetral', 'Acceso Pavimentado'],
    images: ['/assets/images/property-1.jpg'],
    type: 'land',
    status: 'available',
    description: 'Excelente terreno en zona en desarrollo, perfecto para proyecto residencial o comercial.'
  }
];

// Funciones para obtener datos reales de la API
export const getSellers = async () => {
  try {
    const response = await sellersAPI.getAll();
    return response.data || mockSellers;
  } catch (error) {
    console.warn('Usando datos mock para vendedores:', error.message);
    return mockSellers;
  }
};

export const getProperties = async () => {
  try {
    const response = await propertiesAPI.getAll();
    return response.data || mockProperties;
  } catch (error) {
    console.warn('Usando datos mock para propiedades:', error.message);
    return mockProperties;
  }
};

export const getSalesStats = async () => {
  try {
    const response = await salesAPI.getStats();
    return response.data || {};
  } catch (error) {
    console.warn('Usando stats mock:', error.message);
    return {
      total_revenue: 125000,
      total_sales: 15,
      active_sellers: 8,
      total_commission: 6250,
      average_sale: 8333,
      highest_sale: 120000
    };
  }
};

export const getContacts = async () => {
  try {
    const response = await contactsAPI.getAll();
    return response.data || [];
  } catch (error) {
    console.warn('Usando contacts mock:', error.message);
    return [];
  }
};

// Datos estáticos (no cambian frecuentemente)
export const stats = [
  { icon: '🏆', number: '10+', label: 'Años de Experiencia' },
  { icon: '💰', number: '500+', label: 'Tratos Exitosos' },
  { icon: '⭐', number: '98%', label: 'Satisfacción del Cliente' },
  { icon: '📍', number: '100+', label: 'Propiedades Activas' }
];

export const services = [
  {
    icon: '🏠',
    title: 'Venta de Propiedades',
    description: 'Encuentra la propiedad perfecta para ti con nuestro amplio catálogo y asesoría personalizada.'
  },
  {
    icon: '📊',
    title: 'Asesoría en Inversiones',
    description: 'Maximiza tu retorno de inversión con nuestro análisis de mercado y oportunidades exclusivas.'
  },
  {
    icon: '⚖️',
    title: 'Asesoría Legal',
    description: 'Proceso seguro y transparente con acompañamiento legal en todas las transacciones.'
  },
  {
    icon: '📈',
    title: 'Tasaciones',
    description: 'Valuación profesional de tu propiedad con metodologías reconocidas en el mercado.'
  }
];

export const testimonials = [
  {
    id: 1,
    name: 'Roberto Martínez',
    role: 'Inversionista',
    content: 'TerraSale me ayudó a encontrar el terreno perfecto para mi proyecto comercial. Profesionales y confiables.',
    image: '/assets/images/testimonial-1.jpg',
    rating: 5
  },
  {
    id: 2,
    name: 'Ana García',
    role: 'Compradora',
    content: 'El proceso fue transparente y sin complicaciones. Encontré mi hogar ideal gracias a su dedicación.',
    image: '/assets/images/testimonial-2.jpg',
    rating: 5
  }
];