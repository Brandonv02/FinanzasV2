import { useState, FormEvent } from 'react';
import { Budget, CATEGORIES, formatCOP } from '../types';
import { Plus, Trash2, ShieldCheck } from 'lucide-react';

interface BudgetSectionProps {
  budgets: Budget[];
  onAddBudget: (category: string, limit: number) => void;
  onRemoveBudget: (id: string) => void;
}

export default function BudgetSection({ budgets, onAddBudget, onRemoveBudget }: BudgetSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(CATEGORIES[0]);
  const [limitInput, setLimitInput] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const limit = parseFloat(limitInput);
    if (isNaN(limit) || limit <= 0) {
      setError('Por favor ingresa un monto de presupuesto válido mayor a cero.');
      return;
    }

    // Check if budget for category already exists
    if (budgets.some(b => b.category === selectedCategory)) {
      setError(`Ya existe un límite definido para "${selectedCategory}". Modifícalo o elimínalo primero.`);
      return;
    }

    onAddBudget(selectedCategory, limit);
    setLimitInput('');
  };

  // Find remaining unallocated categories to prevent duplicate entries
  const allocatedCategories = budgets.map(b => b.category);
  const availableCategories = CATEGORIES.filter(cat => !allocatedCategories.includes(cat));

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100" id="budget-settings-panel">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-slate-800 tracking-tight font-display">Límites de Presupuesto</h2>
          <p className="text-xs text-slate-400">Configura topes de seguridad mensual para tus gastos de nómina</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Create Budget Form */}
        <div className="lg:col-span-5 bg-slate-50 p-5 rounded-2xl border border-slate-100">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Establecer Tope Gasto</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="budget-category" className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">
                Categoría de Gasto
              </label>
              <select
                id="budget-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full text-sm bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all cursor-pointer h-12"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="budget-limit" className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">
                Monto Límite Mensual (COP)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium">$</span>
                <input
                  id="budget-limit"
                  type="number"
                  min="1"
                  placeholder="Ej. 500000"
                  value={limitInput}
                  onChange={(e) => setLimitInput(e.target.value)}
                  className="w-full text-sm bg-white border border-slate-200 rounded-xl pl-8 pr-3.5 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-mono h-12"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs text-rose-500 font-medium px-1">{error}</p>
            )}

            <button
              id="btn-save-budget"
              type="submit"
              className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-medium rounded-xl text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Guardar Límite de Presupuesto
            </button>
          </form>
        </div>

        {/* List of Set Budgets */}
        <div className="lg:col-span-7 space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Límites Activos de Gasto</h3>
          
          <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
            {budgets.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between p-3.5 bg-white border border-slate-100 rounded-2xl hover:border-slate-200 transition-all"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-700">{b.category}</p>
                  <p className="text-xs text-slate-400 font-mono">Tope: {formatCOP(b.limit)}/mes</p>
                </div>
                
                <button
                  id={`delete-budget-${b.id}`}
                  onClick={() => onRemoveBudget(b.id)}
                  className="w-9 h-9 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center transition-colors border border-slate-100 cursor-pointer"
                  title="Eliminar Límite"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              </div>
            ))}

            {budgets.length === 0 && (
              <div className="text-center py-10 text-slate-400 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                <p className="text-sm font-medium">Aún no hay límites de gasto definidos</p>
                <p className="text-xs mt-1">Establece topes mensuales por categoría para evitar excederte en tu nómina.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
