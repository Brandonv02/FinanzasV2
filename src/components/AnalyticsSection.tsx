import { useState } from 'react';
import { Expense, Budget, CATEGORIES, formatCOP } from '../types';
import { Award, TrendingUp, Wallet } from 'lucide-react';

interface AnalyticsSectionProps {
  expenses: Expense[];
  budgets: Budget[];
}

export default function AnalyticsSection({ expenses, budgets }: AnalyticsSectionProps) {
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'categories' | 'budgets'>('categories');

  // Calculates total expenses
  const totalSpend = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Group expenses by category
  const categoryTotals = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {} as Record<string, number>);

  // Prepare data for Category Donut Chart
  const categoryChartData = Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: totalSpend > 0 ? (amount / totalSpend) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  // Beautiful modern colors for each category (mapped to Spanish keys)
  const categoryColors: Record<string, string> = {
    'Comer Fuera': '#f43f5e',
    'Mercado': '#10b981',
    'Compras': '#8b5cf6',
    'Transporte': '#0284c7',
    'Servicios Públicos': '#f59e0b',
    'Entretenimiento': '#ec4899',
    'Salud': '#14b8a6',
    'Seguros': '#64748b',
    'Suscripciones': '#3b82f6',
    'Viajes': '#06b6d4',
    'Otro': '#94a3b8'
  };

  // Safe default colors if not matching
  const getColor = (cat: string) => categoryColors[cat] || '#64748b';

  // Native SVG Donut Chart calculation
  let cumulativePercent = 0;

  const getCoordinatesForPercent = (percent: number) => {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  };

  const donutSlices = categoryChartData.map((slice, i) => {
    const startPercent = cumulativePercent;
    cumulativePercent += slice.percentage / 100;
    const endPercent = cumulativePercent;

    if (slice.percentage >= 100) {
      // Return a full circle if 100% is occupied by a single category
      return {
        ...slice,
        pathData: `M 0 -1 A 1 1 0 1 1 -0.0001 -1 Z`,
        color: getColor(slice.category)
      };
    }

    const [startX, startY] = getCoordinatesForPercent(startPercent);
    const [endX, endY] = getCoordinatesForPercent(endPercent);

    // If the slice is > 50%, we need to use the large-arc flag
    const largeArcFlag = slice.percentage > 50 ? 1 : 0;

    // SVG arc path
    const pathData = [
      `M ${startX} ${startY}`, // Move to starting coordinates
      `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`, // Arc to ending coordinates
      `L 0 0`, // Line back to center
    ].join(' ');

    return {
      ...slice,
      pathData,
      color: getColor(slice.category)
    };
  });

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100" id="analytics-section">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 tracking-tight font-display">Hábitos Financieros</h2>
          <p className="text-xs text-slate-400">Distribución interactiva de egresos del mes</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('categories')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              activeTab === 'categories'
                ? 'bg-white text-slate-800 shadow-sm shadow-slate-200'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Categorías
          </button>
          <button
            onClick={() => setActiveTab('budgets')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              activeTab === 'budgets'
                ? 'bg-white text-slate-800 shadow-sm shadow-slate-200'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Presupuestos vs. Real
          </button>
        </div>
      </div>

      {activeTab === 'categories' ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* SVG Donut Illustration */}
          <div className="md:col-span-5 flex flex-col items-center justify-center relative">
            {expenses.length === 0 ? (
              <div className="w-48 h-48 rounded-full bg-slate-50 border-4 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 p-4 text-center">
                <Wallet className="w-8 h-8 mb-2 stroke-slate-300" />
                <span className="text-xs font-medium">Sin transacciones registradas</span>
              </div>
            ) : (
              <div className="relative w-48 h-48">
                <svg
                  viewBox="-1.2 -1.2 2.4 2.4"
                  className="w-full h-full -rotate-90 transform transition-transform"
                >
                  {donutSlices.map((slice, i) => (
                    <path
                      key={i}
                      d={slice.pathData}
                      fill={slice.color}
                      className="transition-all duration-300 cursor-pointer origin-center hover:scale-105"
                      stroke="#ffffff"
                      strokeWidth="0.02"
                      onMouseEnter={() => setHoveredSlice(slice.category)}
                      onMouseLeave={() => setHoveredSlice(null)}
                    />
                  ))}
                  {/* Innermost circle cut for Donut Effect */}
                  <circle cx="0" cy="0" r="0.7" fill="#ffffff" />
                </svg>

                {/* Central Stats Overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-4">
                  {hoveredSlice ? (
                    <>
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest leading-none mb-1">
                        {hoveredSlice}
                      </span>
                      <span className="text-sm font-bold text-slate-800 font-mono">
                        {formatCOP(categoryTotals[hoveredSlice] || 0)}
                      </span>
                      <span className="text-[10px] text-emerald-505 font-bold">
                        {totalSpend > 0 ? (((categoryTotals[hoveredSlice] || 0) / totalSpend) * 100).toFixed(1) : 0}%
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                        Total Gastos
                      </span>
                      <span className="text-sm font-extrabold text-slate-800 font-mono">
                        {formatCOP(totalSpend)}
                      </span>
                      <span className="text-[9px] text-slate-400 font-medium">
                        {expenses.length} {expenses.length === 1 ? 'transacción' : 'transacciones'}
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Legend and Breakdowns */}
          <div className="md:col-span-7 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Desglose de Gastos</h3>
            <div className="max-h-52 overflow-y-auto space-y-2.5 pr-2">
              {categoryChartData.map((item, index) => {
                const color = getColor(item.category);
                return (
                  <div
                    key={index}
                    onMouseEnter={() => setHoveredSlice(item.category)}
                    onMouseLeave={() => setHoveredSlice(null)}
                    className={`flex items-center justify-between p-2 rounded-xl transition-all ${
                      hoveredSlice === item.category ? 'bg-slate-50 scale-[1.01]' : 'hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-3.5 h-3.5 rounded-md shrink-0" style={{ backgroundColor: color }} />
                      <span className="text-xs font-semibold text-slate-700 truncate">{item.category}</span>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-xs">
                      <span className="text-slate-400 text-[10px]">{item.percentage.toFixed(1)}%</span>
                      <span className="font-bold text-slate-800">{formatCOP(item.amount)}</span>
                    </div>
                  </div>
                );
              })}
              {categoryChartData.length === 0 && (
                <p className="text-xs text-slate-400">Registra tus transacciones para analizar patrones.</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6 animate-fade-in">
          {/* Budget vs Actual Comparison list with detailed progress bars */}
          <div className="space-y-4">
            {budgets.map((budget) => {
              const actual = categoryTotals[budget.category] || 0;
              const percent = Math.min((actual / budget.limit) * 100, 100);
              const isOver = actual > budget.limit;

              return (
                <div key={budget.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-slate-200 transition-all">
                  <div className="flex justify-between items-center mb-1.55">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-700">{budget.category}</span>
                      {isOver && (
                        <span className="px-1.5 py-0.5 bg-rose-100 text-rose-700 rounded text-[9px] font-bold uppercase tracking-wider animate-pulse">
                          Excedido ⚠️
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-mono">
                      <span className={`font-bold ${isOver ? 'text-rose-600' : 'text-slate-800'}`}>
                        {formatCOP(actual)}
                      </span>
                      <span className="text-slate-400"> / {formatCOP(budget.limit)}</span>
                    </span>
                  </div>

                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOver ? 'bg-rose-500' : percent > 85 ? 'bg-amber-400' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  
                  <div className="flex justify-between items-center mt-1 text-[10px] text-slate-450 font-medium">
                    <span>
                      {Math.round(percent)}% consumido
                    </span>
                    <span className="font-mono font-bold">
                      {isOver 
                        ? `Exceso de: ${formatCOP(actual - budget.limit)}` 
                        : `Disponible: ${formatCOP(budget.limit - actual)}`
                      }
                    </span>
                  </div>
                </div>
              );
            })}
            {budgets.length === 0 && (
              <div className="text-center py-8 text-slate-400 text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <Wallet className="w-6 h-6 mx-auto mb-2 stroke-slate-300" />
                Ningún límite de presupuesto definido aún. Ve a la pestaña Límites para configurarlos.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
