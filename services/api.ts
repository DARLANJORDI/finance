import { supabase } from './supabaseClient';
import { Transaction, Category, UserSettings } from '../types';

export const api = {
  // TRANSACTIONS
  getTransactions: async (): Promise<Transaction[]> => {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false });

    if (error) throw error;
    // Map snake_case to camelCase
    return (data || []).map((t: any) => ({
      ...t,
      categoryId: t.category_id,
      userId: t.user_id,
      createdAt: t.created_at
    }));
  },

  saveTransactions: async (transactions: Transaction[]): Promise<void> => {
    // Note: With Supabase, we usually save individual transactions.
    // For now, to keep App.tsx logic, we'll upsert all.
    // However, it's better to save one by one. 
    // For this migration, we'll assume App.tsx will be updated or we use upsert.
    const { error } = await supabase
      .from('transactions')
      .upsert(transactions.map(t => ({
        id: t.id,
        description: t.description,
        amount: t.amount,
        type: t.type,
        category_id: t.categoryId,
        date: t.date,
        month: t.month,
        user_id: t.userId,
        created_at: t.createdAt
      })));

    if (error) throw error;
  },

  // CATEGORIES
  getCategories: async (): Promise<Category[]> => {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name');

    if (error) throw error;
    return (data || []).map((c: any) => ({
      ...c,
      userId: c.user_id,
      createdAt: c.created_at
    }));
  },

  saveCategories: async (categories: Category[]): Promise<void> => {
    const { error } = await supabase
      .from('categories')
      .upsert(categories.map(c => ({
        id: c.id,
        name: c.name,
        color: c.color,
        user_id: c.userId,
        created_at: c.createdAt
      })));

    if (error) throw error;
  },

  // SETTINGS
  getSettings: async (): Promise<UserSettings | null> => {
    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "no rows found"
    if (!data) return null;

    return {
      siteName: data.site_name,
      siteIcon: data.site_icon,
      isDarkMode: data.is_dark_mode,
      initialBalance: data.initial_balance,
      monthlyInitialBalances: data.monthly_initial_balances
    };
  },

  saveSettings: async (settings: UserSettings): Promise<void> => {
    const { error } = await supabase
      .from('settings')
      .upsert({
        site_name: settings.siteName,
        site_icon: settings.siteIcon,
        is_dark_mode: settings.isDarkMode,
        initial_balance: settings.initialBalance,
        monthly_initial_balances: settings.monthlyInitialBalances,
        updated_at: new Date().toISOString()
      });

    if (error) throw error;
  }
};
