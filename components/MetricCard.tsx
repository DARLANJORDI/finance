
import React from 'react';

interface MetricCardProps {
  label: string;
  value: number;
  budgeted?: number;
  color: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, budgeted, color }) => {
  const hasBudget = budgeted && budgeted > 0;
  const progress = hasBudget ? Math.min((value / budgeted) * 100, 100) : 0;

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col justify-between transition-colors">
      <div className="flex flex-col items-center text-center">
        <span className="text-gray-400 dark:text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">{label}</span>
        <span className="text-2xl font-black text-gray-800 dark:text-white tracking-tight">
          R$ {Math.abs(value).toLocaleString('pt-BR')}
        </span>
      </div>
      
      {hasBudget && (
        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-tighter">
            <span>Uso: {((value / budgeted) * 100).toFixed(0)}%</span>
            <span>Meta: R$ {budgeted.toLocaleString('pt-BR')}</span>
          </div>
          <div className="w-full bg-gray-50 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div 
              className={`h-full ${color} transition-all duration-700`} 
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
      
      {!hasBudget && (
        <div className="mt-3 flex justify-center">
           <div className={`h-1 w-12 rounded-full opacity-30 ${color}`}></div>
        </div>
      )}
    </div>
  );
};

export default MetricCard;
