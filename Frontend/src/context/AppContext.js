import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { getSellers, getProperties, getSalesStats, getContacts } from '../data';

const AppContext = createContext();

// Estado inicial
const initialState = {
  sellers: [],
  properties: [],
  stats: {},
  contacts: [],
  loading: false,
  error: null,
};

// Reducer para manejar el estado
const appReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    
    case 'SET_SELLERS':
      return { ...state, sellers: action.payload, loading: false };
    
    case 'SET_PROPERTIES':
      return { ...state, properties: action.payload, loading: false };
    
    case 'SET_STATS':
      return { ...state, stats: action.payload, loading: false };
    
    case 'SET_CONTACTS':
      return { ...state, contacts: action.payload, loading: false };
    
    case 'ADD_PROPERTY':
      return { ...state, properties: [...state.properties, action.payload] };
    
    case 'UPDATE_PROPERTY':
      return {
        ...state,
        properties: state.properties.map(prop =>
          prop.id === action.payload.id ? action.payload : prop
        )
      };
    
    case 'DELETE_PROPERTY':
      return {
        ...state,
        properties: state.properties.filter(prop => prop.id !== action.payload)
      };
    
    default:
      return state;
  }
};

// Provider del contexto
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Acciones
  const actions = {
    setLoading: (loading) => dispatch({ type: 'SET_LOADING', payload: loading }),
    
    setError: (error) => dispatch({ type: 'SET_ERROR', payload: error }),
    
    loadSellers: async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const sellers = await getSellers();
        dispatch({ type: 'SET_SELLERS', payload: sellers });
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: error.message });
      }
    },
    
    loadProperties: async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const properties = await getProperties();
        dispatch({ type: 'SET_PROPERTIES', payload: properties });
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: error.message });
      }
    },
    
    loadStats: async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const stats = await getSalesStats();
        dispatch({ type: 'SET_STATS', payload: stats });
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: error.message });
      }
    },
    
    loadContacts: async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const contacts = await getContacts();
        dispatch({ type: 'SET_CONTACTS', payload: contacts });
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: error.message });
      }
    },
    
    refreshAll: async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const [sellers, properties, stats, contacts] = await Promise.all([
          getSellers(),
          getProperties(),
          getSalesStats(),
          getContacts()
        ]);
        
        dispatch({ type: 'SET_SELLERS', payload: sellers });
        dispatch({ type: 'SET_PROPERTIES', payload: properties });
        dispatch({ type: 'SET_STATS', payload: stats });
        dispatch({ type: 'SET_CONTACTS', payload: contacts });
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: error.message });
      }
    }
  };

  // Cargar datos iniciales
  useEffect(() => {
    actions.refreshAll();
  }, []);

  const value = {
    ...state,
    ...actions
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

// Hook personalizado para usar el contexto
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp debe ser usado dentro de AppProvider');
  }
  return context;
};