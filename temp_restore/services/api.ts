
import { Transaction, Category, UserSettings } from '../types';

/**
 * Este serviço simula uma API real. 
 * Para conectar ao seu banco de dados na Vercel:
 * 1. Troque a lógica interna por chamadas `fetch('https://sua-api.com/...')`
 * 2. O restante do App continuará funcionando sem mudanças, pois a interface é a mesma.
 */

const STORAGE_KEYS = {
  TRANSACTIONS: 'moneysuite_transactions',
  CATEGORIES: 'moneysuite_categories',
  SETTINGS: 'moneysuite_settings'
};

export const api = {
  // TRANSACTIONS
  getTransactions: async (): Promise<Transaction[]> => {
    const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  },
  
  saveTransactions: async (transactions: Transaction[]): Promise<void> => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  },

  // CATEGORIES
  getCategories: async (): Promise<Category[]> => {
    const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    return data ? JSON.parse(data) : [];
  },

  saveCategories: async (categories: Category[]): Promise<void> => {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  },

  // SETTINGS
  getSettings: async (): Promise<UserSettings | null> => {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : null;
  },

  saveSettings: async (settings: UserSettings): Promise<void> => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }
};
