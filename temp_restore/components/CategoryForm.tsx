
import React, { useState, useEffect } from 'react';
import { Category } from '../types';

interface CategoryFormProps {
  editingCategory?: Category | null;
  onSave: (category: Omit<Category, 'id'> & { id?: string }) => void;
  onCancel: () => void;
}

const COLOR_OPTIONS = [
  { name: 'Azul', class: 'bg-blue-100 text-blue-800' },
  { name: 'Teal', class: 'bg-teal-100 text-teal-800' },
  { name: 'Laranja', class: 'bg-orange-100 text-orange-800' },
  { name: 'Roxo', class: 'bg-purple-100 text-purple-800' },
  { name: 'Rosa', class: 'bg-pink-100 text-pink-800' },
  { name: 'Vermelho', class: 'bg-red-100 text-red-800' },
  { name: 'Esmeralda', class: 'bg-emerald-100 text-emerald-800' },
  { name: 'Indigo', class: 'bg-indigo-100 text-indigo-800' },
];

const CategoryForm: React.FC<CategoryFormProps> = ({ editingCategory, onSave, onCancel }) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState(COLOR_OPTIONS[0].class);

  useEffect(() => {
    if (editingCategory) {
      setName(editingCategory.name);
      setColor(editingCategory.color);
    } else {
      setName('');
      setColor(COLOR_OPTIONS[0].class);
    }
  }, [editingCategory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    onSave({
      id: editingCategory?.id,
      name,
      color,
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl max-w-md w-full p-6 animate-fade-in-up transition-colors">
        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6">
          {editingCategory ? 'Editar Categoria' : 'Nova Categoria'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome da Categoria</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white border rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              placeholder="Ex: Assinaturas"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cor de Exibição</label>
            <div className="grid grid-cols-4 gap-2">
              {COLOR_OPTIONS.map((opt) => (
                <button
                  key={opt.class}
                  type="button"
                  onClick={() => setColor(opt.class)}
                  className={`p-2 rounded-lg border-2 transition-all text-[10px] font-bold text-center ${opt.class} ${
                    color === opt.class ? 'border-teal-500 scale-105 shadow-sm' : 'border-transparent opacity-60'
                  }`}
                >
                  {opt.name}
                </button>
              ))}
            </div>
          </div>
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-2 border border-gray-200 dark:border-slate-600 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-semibold"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CategoryForm;
