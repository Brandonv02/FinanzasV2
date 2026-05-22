import { useState, FormEvent } from 'react';
import { Expense, CreditCard, CATEGORIES, formatCOP } from '../types';
import { Sparkles, Trash2, Calendar, Search, Filter, ShoppingBag, Plus, ArrowUpDown, RefreshCcw } from 'lucide-react';

interface ExpenseTrackerSectionProps {
  expenses: Expense[];
  cards: CreditCard[];
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  onRemoveExpense: (id: string) => void;
}

// Category custom emojis for the sleek interface listing
const CATEGORY_EMOJIS: Record<string, string> = {
  'Comer Fuera': '🍔',
  'Mercado': '🍎',
  'Compras': '🛍️',
  'Transporte': '🚕',
  'Servicios Públicos': '⚡',
  'Entretenimiento': '🎬',
  'Salud': '🏥',
  'Seguros': '🛡️',
  'Suscripciones': '📱',
  'Viajes': '✈️',
  'Otro': '📝'
};

export default function ExpenseTrackerSection({
  expenses,
  cards,
  onAddExpense,
  onRemoveExpense
}: ExpenseTrackerSectionProps) {
  // Parsing states
  const [smartInput, setSmartInput] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState('');

  // Manual Form States
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<Expense['paymentMethod']>('card');
  const [cardId, setCardId] = useState('');
  const [isSubscription, setIsSubscription] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterPayment, setFilterPayment] = useState('All');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'>('date-desc');

  // Parse Text via Server API (Gemini-3.5-flash)
  const handleParseAI = async () => {
    if (!smartInput.trim()) return;
    setIsParsing(true);
    setParseError('');

    try {
      const response = await fetch('/api/categorize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: smartInput,
          referenceDate: new Date().toISOString().split('T')[0]
        })
      });

      const data = await response.json();
      if (data.success && data.item) {
        // Pre-populate forms
        const { description, amount, category, date, paymentMethod, isSubscription } = data.item;
        setDescription(description || '');
        setAmount(amount ? String(Math.round(amount)) : '');
        setCategory(category || CATEGORIES[0]);
        setDate(date || new Date().toISOString().split('T')[0]);
        setPaymentMethod(paymentMethod || 'card');
        setIsSubscription(isSubscription || false);

        // Auto-link a credit card if cards exist and card payment was suggested
        if ((paymentMethod === 'card' || isSubscription) && cards.length > 0) {
          setCardId(cards[0].id);
        } else {
          setCardId('');
        }

        setSmartInput('');
      } else {
        setParseError(data.error || 'No se pudo analizar el texto. Por favor ingresa los datos manualmente o intenta ser más específico.');
      }
    } catch (err) {
      console.error(err);
      setParseError('Servicio de IA temporalmente no disponible. Intenta ingresar el gasto manualmente.');
    } finally {
      setIsParsing(false);
    }
  };

  // Manual Form Submission
  const handleSubmitManual = (e: FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!description || isNaN(parsedAmount) || parsedAmount <= 0) {
      alert('Debes ingresar una descripción válida y un monto mayor a cero.');
      return;
    }

    onAddExpense({
      description,
      amount: parsedAmount,
      category,
      date,
      paymentMethod,
      cardId: paymentMethod === 'card' ? (cardId || undefined) : undefined,
      isSubscription
    });

    // Reset Form
    setDescription('');
    setAmount('');
    setCategory(CATEGORIES[0]);
    setDate(new Date().toISOString().split('T')[0]);
    setPaymentMethod('card');
    setCardId('');
    setIsSubscription(false);
  };

  // Filter & Sort Ledger
  const filteredExpenses = expenses
    .filter((exp) => {
      const matchesSearch = exp.description.toLowerCase().includes(search.toLowerCase()) || exp.category.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = filterCategory === 'All' || exp.category === filterCategory;
      const matchesPayment = filterPayment === 'All' || exp.paymentMethod === filterPayment;
      return matchesSearch && matchesCategory && matchesPayment;
    })
    .sort((a, b) => {
      if (sortBy === 'date-desc') return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === 'date-asc') return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (sortBy === 'amount-desc') return b.amount - a.amount;
      if (sortBy === 'amount-asc') return a.amount - b.amount;
      return 0;
    });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8" id="expense-and-ledgers">
      {/* LEFT PANEL: Expense Entry (AI-smart and manual verification) */}
      <div className="xl:col-span-5 space-y-6">
        {/* AI smart parse */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 relative overflow-hidden">
          {/* Subtle gradient accent for AI feel */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl" />
          
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-indigo-600 animate-pulse" />
            <h3 className="text-base font-bold text-slate-800 font-display">Ingreso Inteligente con IA (Gemini)</h3>
          </div>

          <p className="text-xs text-slate-400 mb-3">
            Escribe frases naturales como: <span className="italic text-slate-500 bg-slate-100 px-1 rounded">"Almuerzo en Crepes de 45mil pesos ayer"</span> o <span className="italic text-slate-500 bg-slate-150 px-1 rounded">"Mercado exito por 150k"</span>
          </p>

          <div className="space-y-3">
            <textarea
              id="ai-text-input"
              rows={2}
              value={smartInput}
              onChange={(e) => setSmartInput(e.target.value)}
              placeholder="Ej., 65mil de gasolina en Terpel esta mañana o Netflix de 44900"
              className="w-full text-xs p-3 bg-slate-50 border border-slate-200 focus:border-indigo-500 hover:border-slate-300 focus:outline-none rounded-xl transition-all resize-none"
            />
            
            {parseError && (
              <p className="text-xs text-rose-500 font-medium">{parseError}</p>
            )}

            <button
              id="ai-parse-btn"
              onClick={handleParseAI}
              disabled={isParsing || !smartInput.trim()}
              className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {isParsing ? (
                <>
                  <RefreshCcw className="w-4 h-4 animate-spin" />
                  Gemini analizando contexto...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 fill-white" />
                  Auto-analizar y Sugerir Datos
                </>
              )}
            </button>
          </div>
        </div>

        {/* Manual Addition Form */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <h3 className="text-base font-bold text-slate-800 font-display mb-4">Registro Manual de Transacción</h3>

          <form onSubmit={handleSubmitManual} className="space-y-4">
            <div>
              <label htmlFor="exp-desc" className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Descripción / Comercio</label>
              <input
                id="exp-desc"
                type="text"
                required
                placeholder="Ej. Mercado Semanal Éxito, Juan Valdez, Almuerzo"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full text-sm h-11 bg-slate-50 border border-slate-200 px-3.5 rounded-xl text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 transition-all"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="exp-amount" className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Monto en COP ($)</label>
                <input
                  id="exp-amount"
                  type="number"
                  required
                  placeholder="Ej. 45000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full text-sm h-11 bg-slate-50 border border-slate-200 px-3.5 rounded-xl text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 transition-all font-mono"
                />
              </div>

              <div>
                <label htmlFor="exp-category" className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Categoría</label>
                <select
                  id="exp-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full text-sm h-11 bg-slate-50 border border-slate-200 px-2 rounded-xl text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 transition-all cursor-pointer"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="exp-date" className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Fecha de Compra</label>
                <input
                  id="exp-date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full text-sm h-11 bg-slate-50 border border-slate-200 px-3 rounded-xl text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 transition-all"
                />
              </div>

              <div>
                <label htmlFor="exp-payment" className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Método de Pago</label>
                <select
                  id="exp-payment"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as Expense['paymentMethod'])}
                  className="w-full text-sm h-11 bg-slate-50 border border-slate-200 px-2 rounded-xl text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 transition-all cursor-pointer"
                >
                  <option value="card">Tarjeta de Crédito</option>
                  <option value="cash">Efectivo</option>
                  <option value="bank">Transferencia (Nequi/Daviplata/Ahorros)</option>
                  <option value="other">Otro</option>
                </select>
              </div>
            </div>

            {paymentMethod === 'card' && cards.length > 0 && (
              <div className="animate-fade-in">
                <label htmlFor="exp-linked-card" className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Tarjeta Vinculada</label>
                <select
                  id="exp-linked-card"
                  value={cardId}
                  onChange={(e) => setCardId(e.target.value)}
                  className="w-full text-sm h-11 bg-slate-50 border border-slate-200 px-2 rounded-xl text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 transition-all cursor-pointer"
                >
                  <option value="">Ninguna (Efectivo/ATM/Débito Directo)</option>
                  {cards.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} (•••• {c.last4})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex items-center gap-2 py-1">
              <input
                id="exp-is-sub"
                type="checkbox"
                checked={isSubscription}
                onChange={(e) => setIsSubscription(e.target.checked)}
                className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
              />
              <label htmlFor="exp-is-sub" className="text-xs text-slate-500 select-none font-medium cursor-pointer">
                Esta es una Suscripción recurrente mensual/fija
              </label>
            </div>

            <button
              id="manual-submit-btn"
              type="submit"
              className="w-full h-11 bg-indigo-650 hover:bg-indigo-700 active:scale-[0.98] text-white text-xs font-semibold tracking-wider uppercase rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer shadow-indigo-650/10"
            >
              <Plus className="w-4 h-4" />
              Guardar en Libro de Gastos
            </button>
          </form>
        </div>
      </div>

      {/* RIGHT PANEL: History Ledger logs */}
      <div className="xl:col-span-7 bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col min-h-[30rem]">
        <div className="mb-6 space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-800 tracking-tight font-display">Gasto Diario de Nómina</h2>
            <p className="text-xs text-slate-400">Se encontraron {filteredExpenses.length} transacciones registradas</p>
          </div>

          {/* Filtering Widgets */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Keyword Search */}
            <div className="relative md:col-span-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar descripción..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-xs h-10 pl-9 pr-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 transition-all"
              />
            </div>

            {/* Category Filter */}
            <div className="md:col-span-3">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full text-xs h-10 px-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="All">Todas las Categorías</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Payment Filter */}
            <div className="md:col-span-2">
              <select
                value={filterPayment}
                onChange={(e) => setFilterPayment(e.target.value)}
                className="w-full text-xs h-10 px-1 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="All">Todos los Métodos</option>
                <option value="card">Tarjeta</option>
                <option value="cash">Efectivo</option>
                <option value="bank">Transferencia</option>
                <option value="other">Otro</option>
              </select>
            </div>

            {/* Sort Order */}
            <div className="md:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full text-xs h-10 px-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="date-desc">Más Recientes Primero</option>
                <option value="date-asc">Más Antiguos Primero</option>
                <option value="amount-desc">Mayor Costo</option>
                <option value="amount-asc">Menor Costo</option>
              </select>
            </div>
          </div>
        </div>

        {/* Expenses List Panel */}
        <div className="flex-1 overflow-y-auto max-h-[34rem] space-y-2.5 pr-1">
          {filteredExpenses.map((exp) => {
            const matchedCard = cards.find((c) => c.id === exp.cardId);

            return (
              <div
                key={exp.id}
                className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100/60 transition-colors border border-slate-200/40 rounded-2xl"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/60 flex flex-col items-center justify-center shrink-0 text-base shadow-xs select-none">
                    {CATEGORY_EMOJIS[exp.category] || '📝'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate leading-tight">
                      {exp.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[10px] text-slate-400">
                      <span className="bg-slate-200/65 px-1.5 py-0.5 rounded text-[9px] font-semibold text-slate-600">
                        {exp.category}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5">
                        <Calendar className="w-3 h-3 uppercase" />
                        {exp.date}
                      </span>
                      {matchedCard && (
                        <>
                          <span>•</span>
                          <span className="bg-slate-200/60 px-1.5 py-0.5 rounded text-[8px] font-semibold text-slate-600">
                            {matchedCard.name} (••{matchedCard.last4})
                          </span>
                        </>
                      )}
                      {exp.isSubscription && (
                        <span className="bg-indigo-100 text-indigo-700 font-bold text-[8px] uppercase tracking-wide px-1 rounded">
                          FIJO
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-800 font-mono">
                    -{formatCOP(exp.amount)}
                  </span>
                  
                  <button
                    id={`delete-expense-${exp.id}`}
                    onClick={() => onRemoveExpense(exp.id)}
                    className="w-9 h-9 rounded-xl bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 hover:border-rose-100 border border-slate-200 flex items-center justify-center transition-all cursor-pointer"
                    title="Eliminar registro"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          {filteredExpenses.length === 0 && (
            <div className="text-center py-24 text-slate-400">
              <p className="text-sm font-semibold">No hay transacciones registradas</p>
              <p className="text-xs mt-1">Intenta ajustando los filtros o el buscador.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
