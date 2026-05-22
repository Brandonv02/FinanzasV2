import { useState } from 'react';
import { Expense, CreditCard, Subscription, Budget, CATEGORIES, formatCOP } from '../types';
import { FileText, Printer, X } from 'lucide-react';

interface ReportModalProps {
  expenses: Expense[];
  credits: CreditCard[];
  subscriptions: Subscription[];
  budgets: Budget[];
  isOpen: boolean;
  onClose: () => void;
}

export default function ReportModal({
  expenses,
  credits,
  subscriptions,
  budgets,
  isOpen,
  onClose
}: ReportModalProps) {
  // Current month filter default: May 2026 (based on real simulated dates)
  const [selectedMonth, setSelectedMonth] = useState('2026-05');

  if (!isOpen) return null;

  // Filter expenses matching the target month e.g., '2026-05'
  const filteredMonthExpenses = expenses.filter(exp => exp.date.startsWith(selectedMonth));

  // Compute total monthly outflow
  const totalOutflow = filteredMonthExpenses.reduce((sum, item) => sum + item.amount, 0);

  // Group by category matching month
  const categorySummary: { [key: string]: number } = {};
  filteredMonthExpenses.forEach((item) => {
    categorySummary[item.category] = (categorySummary[item.category] || 0) + item.amount;
  });

  // Calculate card balances spent IN THIS MONTH
  const getCardSpendInMonth = (cardId: string) => {
    return filteredMonthExpenses
      .filter((exp) => exp.cardId === cardId)
      .reduce((sum, exp) => sum + exp.amount, 0);
  };

  // Find overall safety score
  let totalExceededBudgets = 0;
  let totalSavedUnusedBudget = 0;

  budgets.forEach((b) => {
    const spend = categorySummary[b.category] || 0;
    if (spend > b.limit) {
      totalExceededBudgets += (spend - b.limit);
    } else {
      totalSavedUnusedBudget += (b.limit - spend);
    }
  });

  const aggregateBudgetLimit = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpendInBudgetedCategories = budgets.reduce((sum, b) => sum + (categorySummary[b.category] || 0), 0);
  const budgetUtilizationRate = aggregateBudgetLimit > 0 ? (totalSpendInBudgetedCategories / aggregateBudgetLimit) * 100 : 0;

  // Savings Health Index
  const healthScore = budgetUtilizationRate === 0 
    ? 'Sin Límites' 
    : budgetUtilizationRate > 105 
      ? 'Egresos Críticos 🚨' 
      : budgetUtilizationRate > 85 
        ? 'Alerta Gasto Elevado ⚠️' 
        : 'Ahorro Optimizado ✅';

  const triggerExportPDF = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white max-w-4xl w-full h-full sm:h-[90vh] max-h-[96vh] sm:max-h-[90vh] sm:rounded-3xl overflow-hidden flex flex-col shadow-2xl border border-slate-100 animate-slide-up">
        {/* MODAL HEADER */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between bg-slate-50 gap-3">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5.5 h-5.5 text-indigo-600 shrink-0" />
            <div>
              <h3 className="text-sm font-bold text-slate-800 font-display">Estado de Cuenta Mensual</h3>
              <p className="text-[10px] sm:text-xs text-slate-400">Vista previa para imprimir o guardar reporte en PDF</p>
            </div>
          </div>
          <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
            {/* Target Month Filtering */}
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="text-xs bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-slate-700 outline-none focus:ring-1 focus:ring-slate-400 font-mono"
            />
            
            <button
              id="close-report-modal"
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-white hover:bg-slate-100 text-slate-400 hover:text-slate-700 border border-slate-100 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* MODAL WORKSPACE SCROLLER */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex justify-end gap-3 print:hidden">
            <button
              id="btn-trigger-pdf-print"
              onClick={triggerExportPDF}
              className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4 animate-bounce" />
              Imprimir o Guardar Reporte PDF (A4 / Carta)
            </button>
          </div>

          {/* PHYSICAL PDF STATEMENT GRID WORKSPACE */}
          <div
            id="pdf-report-canvas"
            className="bg-white border border-slate-200 shadow-xs rounded-2xl p-4 sm:p-8 max-w-3xl mx-auto space-y-6 print:border-none print:shadow-none"
          >
            {/* Header section inside PDF */}
            <div className="flex flex-col sm:flex-row sm:justify-between items-start border-b-2 border-slate-900 pb-5 gap-3">
              <div>
                <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 font-display uppercase tracking-wide">
                  Estado de Cuenta y Libro de Nómina
                </h1>
                <p className="text-xs text-slate-500 font-mono mt-1">
                  ID de Reporte: NOM-{selectedMonth.replace('-', '')}
                </p>
                <p className="text-xs text-slate-500 font-mono">
                  Periodo de Nómina: {selectedMonth}
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold bg-slate-900 text-white px-3 py-1 rounded">
                  FINANZAS NÓMINA
                </span>
                <p className="text-[10px] text-slate-500 font-mono mt-2">
                  Fecha Impresión: {new Date().toISOString().split('T')[0]}
                </p>
              </div>
            </div>

            {/* HIGH-LEVEL STATISTICS BOXES */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                <span className="text-[10px] uppercase font-semibold text-slate-400">Total Gastos del Mes</span>
                <p className="text-base font-extrabold text-slate-900 mt-1 font-mono">{formatCOP(totalOutflow)}</p>
                <p className="text-[10px] text-slate-400 mt-1">{filteredMonthExpenses.length} transacciones</p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                <span className="text-[10px] uppercase font-semibold text-slate-400">Límites Presupuesto</span>
                <p className="text-base font-extrabold text-slate-900 mt-1 font-mono">{formatCOP(aggregateBudgetLimit)}</p>
                <p className="text-[10px] text-slate-400 mt-1">
                  Uso: <span className="font-semibold">{budgetUtilizationRate.toFixed(1)}%</span>
                </p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                <span className="text-[10px] uppercase font-semibold text-slate-400">Salud de Ahorro</span>
                <div className="flex items-center gap-1.5 mt-1">
                  <p className="text-xs font-bold text-slate-800">
                    {healthScore}
                  </p>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  {totalExceededBudgets > 0 
                    ? `Exceso de: ${formatCOP(totalExceededBudgets)}` 
                    : 'Gasto dentro de límites ✅'
                  }
                </p>
              </div>
            </div>

            {/* CATEGORY BREAKDOWNS MATRIX */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-widest border-b border-slate-200 pb-1.5">
                Distribución de Gastos por Categoría y Desvíos
              </h4>

              <div className="overflow-x-auto -mx-1 pr-1">
                <table className="w-full text-xs text-left border-collapse min-w-[500px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-500 font-bold">
                    <th className="p-2 ml-1">Categoría</th>
                    <th className="p-2 text-right">Gasto Real</th>
                    <th className="p-2 text-right">Límite Asignado</th>
                    <th className="p-2 text-right">Diferencia</th>
                  </tr>
                </thead>
                <tbody>
                  {CATEGORIES.map((cat) => {
                    const spend = categorySummary[cat] || 0;
                    const matchedBudget = budgets.find(b => b.category === cat);
                    const limit = matchedBudget?.limit || 0;
                    const diff = limit - spend;

                    if (spend === 0 && limit === 0) return null;

                    return (
                      <tr key={cat} className="border-b border-slate-100 hover:bg-slate-50/50">
                        <td className="p-2 font-semibold text-slate-700">{cat}</td>
                        <td className="p-2 text-right font-mono">{formatCOP(spend)}</td>
                        <td className="p-2 text-right font-mono text-slate-450">
                          {limit > 0 ? formatCOP(limit) : 'Sin límite'}
                        </td>
                        <td className={`p-2 text-right font-mono font-semibold ${
                          limit > 0 
                            ? diff >= 0 
                              ? 'text-emerald-600' 
                              : 'text-rose-500' 
                            : 'text-slate-700'
                        }`}>
                          {limit > 0 
                            ? diff >= 0 
                              ? `+${formatCOP(diff)}` 
                              : `-${formatCOP(Math.abs(diff))}`
                            : 'S/D'
                          }
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
             </div>
            </div>

            {/* CREDIT CARD BALANCES IN REPORT */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-widest border-b border-slate-200 pb-1.5">
                Consumos de Tarjeta en el Mes
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {credits.map((card) => {
                  const spend = getCardSpendInMonth(card.id);
                  const utilPercent = (spend / card.limit) * 100;

                  return (
                    <div key={card.id} className="p-3 bg-slate-50 rounded-lg flex justify-between items-center border border-slate-100">
                      <div>
                        <p className="font-bold text-slate-700">{card.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">Últimos 4 digitales: •••• {card.last4}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-slate-800 font-mono">{formatCOP(spend)}</p>
                        <p className="text-[10px] text-slate-400">Cupo ocupado: {utilPercent.toFixed(0)}%</p>
                      </div>
                    </div>
                  );
                })}
                {credits.length === 0 && (
                  <p className="text-xs text-slate-400 italic">No se registraron transacciones con tarjeta en este periodo.</p>
                )}
              </div>
            </div>

            {/* PERSISTENT BILLINGS UNDERHEADS */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-widest border-b border-slate-200 pb-1.5">
                Pagos Fijos (Suscripciones) Activos en el Periodo
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {subscriptions.map((sub) => (
                  <div key={sub.id} className="flex justify-between items-center p-2.5 border border-slate-100 rounded-lg">
                    <span className="font-semibold text-slate-700 truncate mr-2">{sub.name}</span>
                    <span className="font-mono text-slate-800 shrink-0">{formatCOP(sub.amount)}/{sub.billingCycle === 'monthly' ? 'mes' : 'año'}</span>
                  </div>
                ))}
                {subscriptions.length === 0 && (
                  <p className="text-xs text-slate-400 italic">No hay cuentas fijas registradas para este mes.</p>
                )}
              </div>
            </div>

            {/* REGULATORY DISCLAIMER - ADDS SERIOUS CRAFT AND PROFESSIONALISM */}
            <div className="border-t border-slate-200 pt-4 text-[10px] text-slate-400 flex justify-between items-center">
              <span>Libro contable inteligente para control de sueldo y nómina.</span>
              <span>Todos los derechos reservados.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
