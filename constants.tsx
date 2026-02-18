
import { Category, Transaction } from './types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Alimentação', color: 'bg-orange-100 text-orange-800' },
  { id: 'cat-2', name: 'Moradia', color: 'bg-blue-100 text-blue-800' },
  { id: 'cat-3', name: 'Transporte', color: 'bg-teal-100 text-teal-800' },
  { id: 'cat-4', name: 'Saúde', color: 'bg-red-100 text-red-800' },
  { id: 'cat-5', name: 'Lazer', color: 'bg-purple-100 text-purple-800' },
  { id: 'cat-6', name: 'Educação', color: 'bg-indigo-100 text-indigo-800' },
];

export const MONTHS = [
  'JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO',
  'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'
];

export const SAMPLE_TRANSACTIONS: Transaction[] = [];
