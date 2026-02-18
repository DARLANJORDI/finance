
import React, { useState } from 'react';
import { TransactionType, Category } from '../types';

interface TransactionFormProps {
  categories: Category[];
  currentMonth: string;
  onAdd: (data: { description: string, amount: number, type: TransactionType, categoryId: string, date: string }) => void;
}

const TransactionForm: React.FC<TransactionFormProps> = ({ categories, currentMonth, onAdd }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<string>('');
  const [type, setType] = useState<TransactionType>('EXPENSE');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;

    // Use current date if date is not provided
    const finalDate = date || new Date().toISOString().split('T')[0];

    onAdd({
      description,
      amount: parseFloat(amount),
      type,
      categoryId: type === 'EXPENSE' ? categoryId : '',
      date: finalDate
    });
    
    // Reset form but keep the date for potential consecutive entries
    setDescription('');
    setAmount('');
    // Optionally reset date to today
    setDate(new Date().toISOString().split('T')[0]);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 mb-6 transition-colors">
      <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-4 uppercase text-xs tracking-wider">Novo Lançamento - {currentMonth}</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="md:col-span-1 lg:col-span-1">
          <label className="block text-xs font-medium text-gray-500 mb-1">Data</label>
          <input 
            type="date" 
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white border rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none transition-all"
          />
        </div>
        <div className="md:col-span-2 lg:col-span-1">
          <label className="block text-xs font-medium text-gray-500 mb-1">Descrição</label>
          <input 
            type="text" 
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white border rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none transition-all"
            placeholder="Ex: Aluguel"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Valor (R$)</label>
          <input 
            type="number" 
            required
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white border rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none transition-all"
            placeholder="0,00"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Tipo</label>
          <select 
            value={type}
            onChange={(e) => {
              setType(e.target.value as TransactionType);
              if (e.target.value !== 'EXPENSE') setCategoryId('');
            }}
            className="w-full border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white border rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none transition-all"
          >
            <option value="EXPENSE">Despesa</option>
            <option value="INCOME">Receita</option>
            <option value="INVESTMENT">Investimento</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Categoria</label>
          <select 
            disabled={type !== 'EXPENSE'}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={`w-full border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white border rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none transition-all ${type !== 'EXPENSE' ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <option value="">Selecione...</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="flex items-end">
          <button 
            type="submit"
            className="w-full bg-teal-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-teal-700 active:scale-95 transition-all shadow-md h-[42px]"
          >
            ADICIONAR
          </button>
        </div>
      </div>
    </form>
  );
};

export default TransactionForm;
