import { Pizza, BusinessInfo } from '../types';

export const PIZZA_SIZES_INFO = [
  { size: 'Chica' as const, slices: 4, description: 'Chica Individual (approx. 22cm)' },
  { size: 'Personal' as const, slices: 4, description: 'Personal Ideal (approx. 25cm)' },
  { size: 'Mediana' as const, slices: 6, description: 'Para compartir (approx. 28cm)' },
  { size: 'Grande' as const, slices: 8, description: 'Tamaño estándar (approx. 33cm)' },
  { size: 'Familiar' as const, slices: 12, description: 'La más grande (approx. 40cm)' },
];

export const PIZZAS_DATA: Pizza[] = [
  {
    id: 'pepperoni',
    name: 'Pepperoni',
    ingredients: ['Pepperoni', 'Queso'],
    description: 'La clásica favorita de todos con queso fundido y rodajas de pepperoni dorado.',
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&auto=format&fit=crop&q=80',
    category: 'Clásicas',
    prices: {
      Chica: 30,
      Personal: 50,
      Mediana: 80,
      Grande: 120,
      Familiar: 140
    },
    popular: true
  },
  {
    id: 'combinada',
    name: 'Combinada',
    ingredients: ['Jamón', 'Salchicha', 'Queso'],
    description: 'Una deliciosa combinación crujiente de jamón de pierna y trozos de salchicha de pavo.',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80',
    category: 'Clásicas',
    prices: {
      Chica: 30,
      Personal: 50,
      Mediana: 80,
      Grande: 120,
      Familiar: 140
    }
  },
  {
    id: 'hawaiana',
    name: 'Hawaiana',
    ingredients: ['Jamón', 'Piña', 'Queso'],
    description: 'El balance agridulce perfecto con rebanadas de jamón jugoso y trozos de piña almibarada.',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&auto=format&fit=crop&q=80',
    category: 'Especiales',
    prices: {
      Chica: 30,
      Personal: 50,
      Mediana: 80,
      Grande: 120,
      Familiar: 140
    },
    popular: true
  },
  {
    id: 'ranchera',
    name: 'Ranchera',
    ingredients: ['Frijoles', 'Rajas', 'Chorizo', 'Queso'],
    description: 'Sabor tradicional mexicano con base de frijol refrito, chorizo premium, rajas de chile y queso fundido.',
    image: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?w=800&auto=format&fit=crop&q=80',
    category: 'Mexicanas',
    prices: {
      Chica: 30,
      Personal: 50,
      Mediana: 80,
      Grande: 120,
      Familiar: 140
    },
    popular: true
  },
  {
    id: 'mexicana',
    name: 'Mexicana',
    ingredients: ['Jamón', 'Chorizo', 'Champiñones', 'Queso'],
    description: 'Una bomba de sabor con jamón, chorizo crujiente, champiñones frescos rebanados y mucho queso.',
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&auto=format&fit=crop&q=80',
    category: 'Mexicanas',
    prices: {
      Chica: 30,
      Personal: 50,
      Mediana: 80,
      Grande: 120,
      Familiar: 140
    }
  },
  {
    id: 'vegetariana',
    name: 'Vegetariana',
    ingredients: ['Piña', 'Champiñón', 'Cebolla'],
    description: 'Fresca y ligera: champiñones frescos, cebolla crujiente y piña para un toque dulce irresistible.',
    image: 'https://images.unsplash.com/photo-1571066811602-71683a3f680d?w=800&auto=format&fit=crop&q=80',
    category: 'Vegetarianas',
    prices: {
      Chica: 30,
      Personal: 50,
      Mediana: 80,
      Grande: 120,
      Familiar: 140
    }
  },
  {
    id: 'especial',
    name: 'Especial',
    ingredients: ['Jamón', 'Atún', 'Champiñón', 'Queso'],
    description: 'Una receta única con jamón, atún seleccionado de alta calidad y champiñones rebanados.',
    image: 'https://images.unsplash.com/photo-1555072956-7758afb20e8f?w=800&auto=format&fit=crop&q=80',
    category: 'Especiales',
    prices: {
      Chica: 30,
      Personal: 50,
      Mediana: 80,
      Grande: 120,
      Familiar: 140
    }
  }
];

export const BUSINESS_DETAILS: BusinessInfo = {
  name: 'Pizzas La Nueva',
  address: 'Av. Mañana s/n, esquina con Despertar, Col. Nuevo Sol, Ecatepec, Edo. de México',
  googleMapsUrl: 'https://www.google.com/maps/place/Pizzas+la+nueva/@19.5061735,-99.019765,17z/',
  coordinates: { lat: 19.5061735, lng: -99.019765 },
  phone: '55-77-80-30-79',
  whatsappNumber: '525577803079',
  clabe: '014180605953121509',
  clabeOwner: 'Daniel Andrade',
  hours: [
    { days: 'Martes a Domingo', time: '6:00 PM - 11:30 PM' },
    { days: 'Lunes', time: 'Cerrado' }
  ]
};
