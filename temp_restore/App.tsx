
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { Transaction, Category, TransactionType, UserSettings } from './types';
import { INITIAL_CATEGORIES, MONTHS } from './constants';
import MetricCard from './components/MetricCard';
import TransactionList from './components/TransactionList';
import TransactionForm from './components/TransactionForm';
import CategoryForm from './components/CategoryForm';
import { getFinancialInsights } from './geminiService';
import { api } from './services/api';

const CATEGORY_COLOR_MAP: Record<string, string> = {
  'bg-blue-100 text-blue-800': '#3b82f6',
  'bg-teal-100 text-teal-800': '#14b8a6',
  'bg-orange-100 text-orange-800': '#f97316',
  'bg-purple-100 text-purple-800': '#a855f7',
  'bg-pink-100 text-pink-800': '#ec4899',
  'bg-red-100 text-red-800': '#ef4444',
  'bg-emerald-100 text-emerald-800': '#10b981',
  'bg-indigo-100 text-indigo-800': '#6366f1',
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Lançamentos');
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const currentMonthIndex = new Date().getMonth();
  const [selectedMonth, setSelectedMonth] = useState(MONTHS[currentMonthIndex]);
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [aiInsights, setAiInsights] = useState<string>('');
  const [isLoadingInsights, setIsLoadingInsights] = useState(false);
  const [isCategoryFormOpen, setIsCategoryFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const [settings, setSettings] = useState<UserSettings>({
    siteName: 'MoneySuite',
    siteIcon: 'M',
    isDarkMode: false,
    initialBalance: 0,
    monthlyInitialBalances: {}
  });

  // Carregamento Inicial (Simulando busca no Banco de Dados)
  useEffect(() => {
    const loadInitialData = async () => {
      const [storedTransactions, storedCategories, storedSettings] = await Promise.all([
        api.getTransactions(),
        api.getCategories(),
        api.getSettings()
      ]);

      if (storedTransactions.length > 0) setTransactions(storedTransactions);
      if (storedCategories.length > 0) setCategories(storedCategories);
      if (storedSettings) setSettings(storedSettings);
      
      setIsDataLoaded(true);
    };

    loadInitialData();
  }, []);

  // Persistência Assíncrona (Preparada para Banco de Dados)
  useEffect(() => {
    if (isDataLoaded) api.saveTransactions(transactions);
  }, [transactions, isDataLoaded]);

  useEffect(() => {
    if (isDataLoaded) api.saveCategories(categories);
  }, [categories, isDataLoaded]);

  useEffect(() => {
    if (isDataLoaded) {
      api.saveSettings(settings);
      if (settings.isDarkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, [settings, isDataLoaded]);

  const monthlyTransactions = useMemo(() => {
    return transactions
      .filter(t => t.month === selectedMonth)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, selectedMonth]);

  const summary = useMemo(() => {
    return monthlyTransactions.reduce((acc, t) => {
      if (t.type === 'INCOME') acc.income += t.amount;
      if (t.type === 'EXPENSE') acc.expenses += t.amount;
      if (t.type === 'INVESTMENT') acc.investments += t.amount;
      return acc;
    }, { income: 0, expenses: 0, investments: 0 });
  }, [monthlyTransactions]);

  const currentMonthInitialBalance = settings.monthlyInitialBalances[selectedMonth] || 0;

  const currentNetWorth = useMemo(() => {
    const monthChange = monthlyTransactions.reduce((acc, t) => {
      if (t.type === 'INCOME') return acc + t.amount;
      if (t.type === 'EXPENSE') return acc - t.amount;
      return acc; 
    }, 0);
    return currentMonthInitialBalance + monthChange;
  }, [monthlyTransactions, currentMonthInitialBalance]);

  const categorySpending = useMemo(() => {
    const totalExpenses = summary.expenses || 1;
    return categories.map(cat => {
      const actual = monthlyTransactions
        .filter(t => t.categoryId === cat.id && t.type === 'EXPENSE')
        .reduce((sum, t) => sum + t.amount, 0);
      return {
        ...cat,
        actual,
        share: (actual / totalExpenses) * 100
      };
    }).sort((a, b) => b.actual - a.actual);
  }, [monthlyTransactions, categories, summary.expenses]);

  const chartData = useMemo(() => {
    let runningTotal = 0;
    return MONTHS.map((m, idx) => {
      const mTrans = transactions.filter(t => t.month === m);
      const mInitial = settings.monthlyInitialBalances[m] || 0;
      
      const inc = mTrans.filter(t => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
      const exp = mTrans.filter(t => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0);
      const mBalance = inc - exp;
      
      if (idx === 0 || settings.monthlyInitialBalances[m]) {
        runningTotal = mInitial + mBalance;
      } else {
        runningTotal += mBalance;
      }

      return { 
        name: m.substring(0, 3), 
        Receitas: inc, 
        Despesas: exp, 
        Saldo: mBalance,
        Patrimonio: runningTotal 
      };
    });
  }, [transactions, settings.monthlyInitialBalances]);

  const handleAddTransaction = (data: { description: string, amount: number, type: TransactionType, categoryId: string, date: string }) => {
    const newTransaction: Transaction = {
      id: crypto.randomUUID(), // Usando API nativa de UUID para melhor compatibilidade com bancos
      ...data,
      month: selectedMonth,
      createdAt: new Date().toISOString()
    };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleMonthlyInitialBalanceChange = (value: number) => {
    setSettings(prev => ({
      ...prev,
      monthlyInitialBalances: {
        ...prev.monthlyInitialBalances,
        [selectedMonth]: value
      }
    }));
  };

  const handleSaveCategory = (data: Omit<Category, 'id'> & { id?: string }) => {
    if (data.id) {
      setCategories(prev => prev.map(cat => cat.id === data.id ? { ...cat, ...data } as Category : cat));
    } else {
      const newCategory: Category = {
        ...data,
        id: 'cat-' + crypto.randomUUID().split('-')[0],
        createdAt: new Date().toISOString()
      } as Category;
      setCategories(prev => [...prev, newCategory]);
    }
    setIsCategoryFormOpen(false);
    setEditingCategory(null);
  };

  const handleDeleteCategory = useCallback((id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta categoria?')) {
      setCategories(current => current.filter(cat => cat.id !== id));
    }
  }, []);

  const fetchInsights = async () => {
    setIsLoadingInsights(true);
    const insights = await getFinancialInsights(monthlyTransactions, categories);
    setAiInsights(insights);
    setIsLoadingInsights(false);
  };

  if (!isDataLoaded) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="animate-pulse font-medium text-teal-400">Sincronizando dados...</p>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${settings.isDarkMode ? 'bg-slate-900 text-gray-100' : 'bg-gray-50 text-gray-900'} pb-12`}>
      <nav className={`${settings.isDarkMode ? 'bg-slate-800 border-b border-slate-700' : 'bg-[#004b4d]'} text-white shadow-lg sticky top-0 z-50`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <div className="flex items-baseline space-x-4">
                {['Lançamentos', 'Categorias', 'Dashboard'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-all ${
                      activeTab === tab ? 'bg-teal-700 text-white' : 'text-teal-100 hover:bg-teal-600 hover:text-white'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <select 
                value={selectedMonth} 
                onChange={(e) => setSelectedMonth(e.target.value)}
                className={`text-sm border-none rounded-lg focus:ring-2 focus:ring-teal-400 cursor-pointer ${settings.isDarkMode ? 'bg-slate-700 text-white' : 'bg-teal-800 text-white'}`}
              >
                {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              
              <button 
                onClick={() => setIsSettingsOpen(true)}
                className="p-2 rounded-full hover:bg-white/10 transition-transform hover:rotate-45"
                title="Configurações"
              >
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className={`text-2xl font-bold ${settings.isDarkMode ? 'text-white' : 'text-gray-800'}`}>Visão Geral - {selectedMonth}</h1>
            <p className="text-gray-500">Acompanhamento consolidado do seu patrimônio este mês</p>
          </div>
          <button 
            onClick={fetchInsights}
            disabled={isLoadingInsights}
            className="flex items-center space-x-2 bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-bold py-2.5 px-6 rounded-full shadow-sm active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className={`w-5 h-5 ${isLoadingInsights ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span>{isLoadingInsights ? 'ANALISANDO...' : 'GERAR INSIGHTS AI'}</span>
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard label="Conta Final (Previsto)" value={currentNetWorth} color="bg-teal-500" />
          <MetricCard label="Receitas do Mês" value={summary.income} color="bg-emerald-500" />
          <MetricCard label="Despesas do Mês" value={summary.expenses} color="bg-rose-500" />
          <MetricCard label="Saldo Mensal" value={summary.income - summary.expenses} color="bg-amber-500" />
        </div>

        {activeTab === 'Dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
            <div className="lg:col-span-1 space-y-8">
              {(aiInsights || isLoadingInsights) && (
                <div className={`${settings.isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-teal-100'} border p-6 rounded-xl shadow-sm overflow-hidden relative`}>
                  <div className="absolute top-0 right-0 w-16 h-16 bg-teal-50 dark:bg-teal-900 rounded-bl-full -mr-4 -mt-4 opacity-50"></div>
                  <div className="flex items-center space-x-2 mb-4 relative z-10">
                    <div className="p-2 bg-teal-100 dark:bg-teal-800 rounded-lg">
                      <svg className="w-5 h-5 text-teal-600 dark:text-teal-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1a1 1 0 112 0v1a1 1 0 11-2 0zM13.586 15.586a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM16 10a6 6 0 11-12 0 6 6 0 0112 0z" />
                      </svg>
                    </div>
                    <h3 className="font-bold text-teal-900 dark:text-teal-400">IA Insights</h3>
                  </div>
                  {isLoadingInsights ? (
                    <div className="flex flex-col items-center py-6 text-teal-600">
                      <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                      <span className="font-medium animate-pulse">Analisando seus hábitos...</span>
                    </div>
                  ) : (
                    <div className={`text-sm leading-relaxed whitespace-pre-line italic relative z-10 ${settings.isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      "{aiInsights}"
                    </div>
                  )}
                </div>
              )}

              <div className={`${settings.isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-100'} p-6 rounded-xl shadow-sm border`}>
                <h3 className="font-semibold text-gray-400 mb-6 uppercase text-xs tracking-wider text-center">Distribuição de Gastos</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categorySpending.filter(c => c.actual > 0)}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={5}
                        dataKey="actual"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {categorySpending.filter(c => c.actual > 0).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={CATEGORY_COLOR_MAP[entry.color] || '#94a3b8'} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value: number) => `R$ ${value.toLocaleString('pt-BR')}`}
                        contentStyle={{
                          backgroundColor: settings.isDarkMode ? '#1e293b' : '#fff',
                          borderRadius: '12px', 
                          border: 'none', 
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                          color: settings.isDarkMode ? '#f1f5f9' : '#111'
                        }} 
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {categorySpending.filter(c => c.actual > 0).slice(0, 6).map(cat => (
                    <div key={cat.id} className="flex items-center space-x-2 text-[10px]">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: CATEGORY_COLOR_MAP[cat.color] }} />
                      <span className="truncate text-gray-500 font-medium">{cat.name}: {cat.share.toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-8">
              <div className={`${settings.isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-100'} p-6 rounded-xl shadow-sm border`}>
                <h3 className="font-semibold text-gray-400 mb-6 uppercase text-xs tracking-wider">Fluxo Mensal (Receitas vs Despesas)</h3>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={settings.isDarkMode ? "#334155" : "#f3f4f6"} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 11}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 11}} />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: settings.isDarkMode ? '#1e293b' : '#fff',
                          borderRadius: '12px', 
                          border: 'none', 
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                          color: settings.isDarkMode ? '#f1f5f9' : '#111'
                        }} 
                        cursor={{fill: settings.isDarkMode ? '#334155' : '#f9fafb'}}
                      />
                      <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{fontSize: '12px'}} />
                      <Bar dataKey="Receitas" fill="#10b981" radius={[4, 4, 0, 0]} barSize={16} />
                      <Bar dataKey="Despesas" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={16} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className={`${settings.isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-100'} p-6 rounded-xl shadow-sm border`}>
                <h3 className="font-semibold text-gray-400 mb-6 uppercase text-xs tracking-wider">Evolução do Patrimônio (Acumulado)</h3>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorPatrimonio" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0d9488" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#0d9488" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={settings.isDarkMode ? "#334155" : "#f3f4f6"} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 11}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 11}} />
                      <Tooltip 
                         formatter={(value: number) => `R$ ${value.toLocaleString('pt-BR')}`}
                         contentStyle={{
                          backgroundColor: settings.isDarkMode ? '#1e293b' : '#fff',
                          borderRadius: '12px', 
                          border: 'none', 
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                          color: settings.isDarkMode ? '#f1f5f9' : '#111'
                        }} 
                      />
                      <Area type="monotone" dataKey="Patrimonio" stroke="#0d9488" fillOpacity={1} fill="url(#colorPatrimonio)" strokeWidth={3} name="Patrimônio" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Lançamentos' && (
          <div className="space-y-6 animate-fade-in">
            <div className={`${settings.isDarkMode ? 'bg-slate-800 border-teal-900/50' : 'bg-teal-50 border-teal-100'} p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm`}>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-teal-500 rounded-lg text-white">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h4 className={`text-sm font-bold ${settings.isDarkMode ? 'text-teal-400' : 'text-teal-900'}`}>Saldo Inicial de {selectedMonth}</h4>
                  <p className={`text-[10px] ${settings.isDarkMode ? 'text-gray-400' : 'text-teal-700'} uppercase font-medium tracking-wider`}>Ajuste o valor real da sua conta no início deste mês</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`text-xs font-bold ${settings.isDarkMode ? 'text-gray-400' : 'text-teal-800'}`}>R$</span>
                <input 
                  type="number" 
                  step="0.01"
                  value={settings.monthlyInitialBalances[selectedMonth] || ''}
                  onChange={(e) => handleMonthlyInitialBalanceChange(parseFloat(e.target.value) || 0)}
                  className={`border-none rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-teal-500 focus:outline-none transition-all font-bold w-40 ${settings.isDarkMode ? 'bg-slate-700 text-white' : 'bg-white text-teal-900 shadow-inner'}`}
                  placeholder="0,00"
                />
              </div>
            </div>

            <TransactionForm categories={categories} currentMonth={selectedMonth} onAdd={handleAddTransaction} />
            <TransactionList transactions={monthlyTransactions} categories={categories} onDelete={handleDeleteTransaction} />
          </div>
        )}

        {activeTab === 'Categorias' && (
          <div className={`${settings.isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-100'} p-8 rounded-2xl shadow-sm border animate-fade-in`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className={`text-2xl font-bold ${settings.isDarkMode ? 'text-white' : 'text-gray-800'}`}>Minhas Categorias</h2>
                <p className="text-gray-500 text-sm">Gerencie suas categorias para classificar lançamentos</p>
              </div>
              <button 
                onClick={() => { setEditingCategory(null); setIsCategoryFormOpen(true); }}
                className="bg-teal-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-teal-700 transition-all flex items-center space-x-2 shadow-md active:scale-95"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                <span>NOVA CATEGORIA</span>
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {categories.map(cat => (
                <div key={cat.id} className={`${settings.isDarkMode ? 'bg-slate-700 border-slate-600' : 'bg-gray-50 border-gray-100'} p-5 border rounded-2xl hover:shadow-md transition-all group relative`}>
                  <div className="flex justify-between items-start">
                    <span className={`px-4 py-1.5 rounded-full text-xs font-bold shadow-sm inline-block ${cat.color}`}>{cat.name}</span>
                    <div className="flex space-x-2">
                      <button onClick={() => { setEditingCategory(cat); setIsCategoryFormOpen(true); }} className={`p-1.5 rounded-lg transition-all ${settings.isDarkMode ? 'text-gray-400 hover:text-teal-400 hover:bg-slate-600' : 'text-gray-400 hover:text-teal-600 hover:bg-white'}`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                      </button>
                      <button onClick={() => handleDeleteCategory(cat.id)} className={`p-1.5 rounded-lg transition-all ${settings.isDarkMode ? 'text-rose-400 hover:text-rose-300 hover:bg-slate-600' : 'text-gray-400 hover:text-rose-600 hover:bg-white'}`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <button onClick={() => { setEditingCategory(null); setIsCategoryFormOpen(true); }} className={`border-2 border-dashed p-8 rounded-2xl flex flex-col items-center justify-center transition-all group ${settings.isDarkMode ? 'border-slate-600 text-gray-500 hover:border-teal-400 hover:text-teal-400 hover:bg-slate-700' : 'border-gray-200 text-gray-400 hover:border-teal-400 hover:text-teal-500 hover:bg-teal-50'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-all ${settings.isDarkMode ? 'bg-slate-700 group-hover:bg-slate-600' : 'bg-gray-50 group-hover:bg-teal-100'}`}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                </div>
                <span className="font-semibold text-xs uppercase tracking-widest">Adicionar</span>
              </button>
            </div>
          </div>
        )}
      </main>
      
      {isCategoryFormOpen && <CategoryForm editingCategory={editingCategory} onSave={handleSaveCategory} onCancel={() => { setIsCategoryFormOpen(false); setEditingCategory(null); }} />}
    </div>
  );
};

export default App;
