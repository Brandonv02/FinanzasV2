import { Expense, CreditCard, Subscription, Budget } from './types';

export const INITIAL_CARDS: CreditCard[] = [
  {
    id: 'card-1',
    name: 'Visa Sapphire Bancolombia',
    last4: '4821',
    cardType: 'visa',
    limit: 12000000,
    color: 'from-blue-700 to-indigo-900'
  },
  {
    id: 'card-2',
    name: 'Mastercard Black Davivienda',
    last4: '9215',
    cardType: 'mastercard',
    limit: 18000000,
    color: 'from-neutral-700 to-neutral-900'
  }
];

export const INITIAL_BUDGETS: Budget[] = [
  { id: 'b-1', category: 'Comer Fuera', limit: 450000 },
  { id: 'b-2', category: 'Mercado', limit: 800000 },
  { id: 'b-3', category: 'Compras', limit: 600000 },
  { id: 'b-4', category: 'Transporte', limit: 300000 },
  { id: 'b-5', category: 'Entretenimiento', limit: 250000 },
  { id: 'b-6', category: 'Servicios Públicos', limit: 400050 }
];

export const INITIAL_SUBSCRIPTIONS: Subscription[] = [
  {
    id: 'sub-1',
    name: 'Netflix Familiar',
    amount: 44900,
    billingCycle: 'monthly',
    category: 'Entretenimiento',
    cardId: 'card-1',
    active: true,
    nextBillingDate: '2026-06-01'
  },
  {
    id: 'sub-2',
    name: 'Spotify Familiar',
    amount: 26900,
    billingCycle: 'monthly',
    category: 'Entretenimiento',
    cardId: 'card-1',
    active: true,
    nextBillingDate: '2026-06-05'
  },
  {
    id: 'sub-3',
    name: 'Gimnasio Smart Fit',
    amount: 99000,
    billingCycle: 'monthly',
    category: 'Salud',
    cardId: 'card-2',
    active: true,
    nextBillingDate: '2026-05-28'
  },
  {
    id: 'sub-4',
    name: 'Adobe Creative Cloud',
    amount: 210000,
    billingCycle: 'monthly',
    category: 'Suscripciones',
    cardId: 'card-2',
    active: true,
    nextBillingDate: '2026-06-10'
  }
];

export const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp-1',
    date: '2026-05-21',
    amount: 18500,
    description: 'Café y Pastel en Juan Valdez',
    category: 'Comer Fuera',
    paymentMethod: 'card',
    cardId: 'card-1'
  },
  {
    id: 'exp-2',
    date: '2026-05-20',
    amount: 245000,
    description: 'Mercado Semanal en Éxito',
    category: 'Mercado',
    paymentMethod: 'card',
    cardId: 'card-1'
  },
  {
    id: 'exp-3',
    date: '2026-05-19',
    amount: 95000,
    description: 'Tanqueo de Gasolina Terpel',
    category: 'Transporte',
    paymentMethod: 'card',
    cardId: 'card-2'
  },
  {
    id: 'exp-4',
    date: '2026-05-18',
    amount: 320000,
    description: 'Ropa en Zara Unicentro',
    category: 'Compras',
    paymentMethod: 'card',
    cardId: 'card-1'
  },
  {
    id: 'exp-5',
    date: '2026-05-16',
    amount: 18000,
    description: 'Almuerzo Ejecutivo Corrientazo',
    category: 'Comer Fuera',
    paymentMethod: 'cash'
  },
  {
    id: 'exp-6',
    date: '2026-05-15',
    amount: 185000,
    description: 'Factura de Energía Enel-Codensa',
    category: 'Servicios Públicos',
    paymentMethod: 'bank'
  },
  {
    id: 'exp-7',
    date: '2026-05-14',
    amount: 22000,
    description: 'Viaje en Uber al Aeropuerto',
    category: 'Transporte',
    paymentMethod: 'card',
    cardId: 'card-1'
  },
  {
    id: 'exp-8',
    date: '2026-05-12',
    amount: 55000,
    description: 'Boletas Cine Colombia con Combos',
    category: 'Entretenimiento',
    paymentMethod: 'card',
    cardId: 'card-1'
  },
  {
    id: 'exp-9',
    date: '2026-05-10',
    amount: 220000,
    description: 'Compras de Hogar en Homecenter',
    category: 'Mercado',
    paymentMethod: 'card',
    cardId: 'card-2'
  },
  {
    id: 'exp-10',
    date: '2026-05-08',
    amount: 280000,
    description: 'Zapatos de Cuero en Vélez',
    category: 'Compras',
    paymentMethod: 'card',
    cardId: 'card-2'
  },
  {
    id: 'exp-11',
    date: '2026-05-05',
    amount: 110000,
    description: 'Cena de Sushi en Wok',
    category: 'Comer Fuera',
    paymentMethod: 'card',
    cardId: 'card-1'
  },
  {
    id: 'exp-12',
    date: '2026-05-01',
    amount: 44900,
    description: 'Netflix Familiar (Recurrente)',
    category: 'Entretenimiento',
    paymentMethod: 'card',
    cardId: 'card-1',
    isSubscription: true
  },
  {
    id: 'exp-13',
    date: '2026-05-05',
    amount: 26900,
    description: 'Spotify Familiar (Recurrente)',
    category: 'Entretenimiento',
    paymentMethod: 'card',
    cardId: 'card-1',
    isSubscription: true
  },
  {
    id: 'exp-14',
    date: '2026-05-10',
    amount: 210000,
    description: 'Adobe Creative Cloud (Recurrente)',
    category: 'Suscripciones',
    paymentMethod: 'card',
    cardId: 'card-2',
    isSubscription: true
  }
];
