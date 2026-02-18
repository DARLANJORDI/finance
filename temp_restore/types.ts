
export type TransactionType = 'INCOME' | 'EXPENSE' | 'INVESTMENT';

export interface Category {
  id: string;
  name: string;
  color: string;
  userId?: string; // Para multi-usuário no banco de dados
  createdAt?: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: string;
  month: string;
  userId?: string; // Para multi-usuário no banco de dados
  createdAt?: string;
}

export interface MonthlySummary {
  income: number;
  expenses: number;
  investments: number;
}

export interface UserSettings {
  siteName: string;
  siteIcon: string;
  isDarkMode: boolean;
  initialBalance: number;
  monthlyInitialBalances: Record<string, number>;
}
