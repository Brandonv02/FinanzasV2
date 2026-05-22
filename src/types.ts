export interface Expense {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number;
  description: string;
  category: string;
  cardId?: string; // Links to credit card if paid by card
  paymentMethod: 'cash' | 'card' | 'bank' | 'other';
  isSubscription?: boolean;
}

export interface CreditCard {
  id: string;
  name: string;
  last4: string;
  cardType: 'visa' | 'mastercard' | 'amex' | 'discover' | 'agaval' | 'alkomprar' | 'lulo' | 'nequi' | 'nu' | 'other';
  limit: number;
  color: string; // Tailwind background gradient / color class representation
  paymentDueDate?: string; // e.g. "Día 15 de cada mes" or "Día 25"
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  billingCycle: 'monthly' | 'yearly';
  category: string;
  cardId?: string; // ID of the CreditCard used to pay
  active: boolean;
  nextBillingDate: string; // YYYY-MM-DD
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
}

export const CATEGORIES = [
  'Comer Fuera',
  'Mercado',
  'Compras',
  'Transporte',
  'Servicios Públicos',
  'Entretenimiento',
  'Salud',
  'Seguros',
  'Suscripciones',
  'Viajes',
  'Otro'
] as const;

export type CategoryType = typeof CATEGORIES[number];

export const formatCOP = (val: number): string => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(val);
};
