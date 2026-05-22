import { useState, FormEvent } from 'react';
import { CreditCard, Subscription, Expense, CATEGORIES, formatCOP } from '../types';
import { CreditCard as CardIcon, Plus, Trash2, Calendar, LayoutGrid, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

interface CardsAndSubsSectionProps {
  cards: CreditCard[];
  subscriptions: Subscription[];
  expenses: Expense[];
  onAddCard: (name: string, last4: string, cardType: CreditCard['cardType'], limit: number, color: string, paymentDueDate?: string) => void;
  onRemoveCard: (id: string) => void;
  onAddSub: (name: string, amount: number, billingCycle: 'monthly' | 'yearly', category: string, cardId?: string, nextBillingDate?: string) => void;
  onRemoveSub: (id: string) => void;
}

const CARD_COLORS = [
  { name: 'Esmeralda Teal', value: 'from-teal-600 to-emerald-800' },
  { name: 'Negro Carbón', value: 'from-neutral-700 to-neutral-900' },
  { name: 'Zafiro Profundo', value: 'from-blue-600 to-indigo-900' },
  { name: 'Borgoña Orquídea', value: 'from-rose-700 to-purple-900' },
  { name: 'Sunset Bronce', value: 'from-amber-600 to-rose-700' }
];

export default function CardsAndSubsSection({
  cards,
  subscriptions,
  expenses,
  onAddCard,
  onRemoveCard,
  onAddSub,
  onRemoveSub
}: CardsAndSubsSectionProps) {
  // Card states
  const [cardName, setCardName] = useState('');
  const [cardLast4, setCardLast4] = useState('');
  const [cardType, setCardType] = useState<CreditCard['cardType']>('visa');
  const [cardLimit, setCardLimit] = useState('');
  const [cardColor, setCardColor] = useState(CARD_COLORS[0].value);
  const [cardPaymentDueDate, setCardPaymentDueDate] = useState('Día 10 de cada mes');
  const [showAddCard, setShowAddCard] = useState(false);

  // Sub states
  const [subName, setSubName] = useState('');
  const [subAmount, setSubAmount] = useState('');
  const [subCycle, setSubCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [subCategory, setSubCategory] = useState('Suscripciones');
  const [subCardId, setSubCardId] = useState('');
  const [subNextBilling, setSubNextBilling] = useState('');
  const [showAddSub, setShowAddSub] = useState(false);

  // Helper: Calculate balance spent on a card
  const getCardBalance = (cardId: string) => {
    return expenses
      .filter((exp) => exp.cardId === cardId)
      .reduce((sum, exp) => sum + exp.amount, 0);
  };

  const handleCreateCard = (e: FormEvent) => {
    e.preventDefault();
    const limit = parseFloat(cardLimit);
    if (!cardName || cardLast4.length !== 4 || isNaN(limit) || limit <= 0) {
      alert('Por favor completa todos los campos de tarjeta (los últimos 4 dígitos deben ser exactamente 4 números).');
      return;
    }
    onAddCard(cardName, cardLast4, cardType, limit, cardColor, cardPaymentDueDate);
    setCardName('');
    setCardLast4('');
    setCardLimit('');
    setCardPaymentDueDate('Día 10 de cada mes');
    setShowAddCard(false);
  };

  const handleCreateSub = (e: FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(subAmount);
    if (!subName || isNaN(amount) || amount <= 0) {
      alert('Por favor completa todos los campos de pago fijo correctamente.');
      return;
    }
    onAddSub(
      subName,
      amount,
      subCycle,
      subCategory,
      subCardId || undefined,
      subNextBilling || undefined
    );
    setSubName('');
    setSubAmount('');
    setSubCardId('');
    setSubNextBilling('');
    setShowAddSub(false);
  };

  // Monthly Sub total calculation
  const totalSubMonthly = subscriptions.reduce((sum, sub) => {
    if (sub.billingCycle === 'monthly') {
      return sum + sub.amount;
    }
    return sum + sub.amount / 12; // amortized yearly sub
  }, 0);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8" id="cards-and-subs-section">
      {/* LEFT COLUMN: Credit Cards */}
      <div className="xl:col-span-6 space-y-6">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-800 tracking-tight font-display">Tarjetas de Crédito / Gasto</h2>
              <p className="text-xs text-slate-400">Controla tus saldos consumidos y cupos máximos</p>
            </div>
            <button
              id="btn-toggle-add-card"
              onClick={() => setShowAddCard(!showAddCard)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-4.5 h-4.5" />
              {showAddCard ? 'Cancelar' : 'Agregar Tarjeta'}
            </button>
          </div>

          {/* Add Card Form inline */}
          {showAddCard && (
            <form onSubmit={handleCreateCard} className="bg-slate-50 p-4 rounded-2xl border border-slate-100 mb-6 space-y-4 animate-fade-in">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Crear Nueva Tarjeta</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-libre">
                <div className="sm:col-span-2">
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Nombre de Tarjeta / Banco</label>
                  <input
                    type="text"
                    placeholder="Ej. Bancolombia Visa Oro, Falabella MasterCard"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="w-full text-xs h-10 bg-white border border-slate-200 rounded-lg px-3 focus:ring-1 focus:ring-slate-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Últimos 4 Dígitos</label>
                  <input
                    type="text"
                    maxLength={4}
                    placeholder="Ej. 5512"
                    value={cardLast4}
                    onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ''))}
                    className="w-full text-xs h-10 bg-white border border-slate-200 rounded-lg px-3 text-center tracking-widest focus:ring-1 focus:ring-slate-500 focus:outline-none"
                  />
                </div>
                 <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Entidad / Franquicia</label>
                  <select
                    value={cardType}
                    onChange={(e) => setCardType(e.target.value as CreditCard['cardType'])}
                    className="w-full text-xs h-10 bg-white border border-slate-200 rounded-lg px-2 focus:ring-1 focus:ring-slate-500 focus:outline-none cursor-pointer"
                  >
                    <option value="visa">Visa 💳</option>
                    <option value="mastercard">MasterCard 💳</option>
                    <option value="amex">Amex 💳</option>
                    <option value="discover">Discover 💳</option>
                    <option value="agaval">Crédito Agaval 🧡</option>
                    <option value="alkomprar">Crédito Alkomprar / Alkosto 💙</option>
                    <option value="lulo">Lulo Bank 🟢</option>
                    <option value="nequi">Préstamo Nequi 💗</option>
                    <option value="nu">Nu Morada 🟣</option>
                    <option value="other">Otro / Crédito Entidad 🏢</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Cupo de Crédito (COP)</label>
                  <input
                    type="number"
                    placeholder="Ej. 400000"
                    value={cardLimit}
                    onChange={(e) => setCardLimit(e.target.value)}
                    className="w-full text-xs h-10 bg-white border border-slate-200 rounded-lg px-3 focus:ring-1 focus:ring-slate-500 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Tema de Color</label>
                  <select
                    value={cardColor}
                    onChange={(e) => setCardColor(e.target.value)}
                    className="w-full text-xs h-10 bg-white border border-slate-200 rounded-lg px-2 focus:ring-1 focus:ring-slate-500 focus:outline-none cursor-pointer"
                  >
                    {CARD_COLORS.map((col) => (
                      <option key={col.value} value={col.value}>{col.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Día de Pago / Vence</label>
                  <select
                    value={cardPaymentDueDate}
                    onChange={(e) => setCardPaymentDueDate(e.target.value)}
                    className="w-full text-xs h-10 bg-white border border-slate-200 rounded-lg px-2 focus:ring-1 focus:ring-slate-500 focus:outline-none cursor-pointer font-medium text-slate-800"
                  >
                    <option value="Día 1 de cada mes">Día 1 de cada mes</option>
                    <option value="Día 5 de cada mes">Día 5 de cada mes</option>
                    <option value="Día 10 de cada mes">Día 10 de cada mes</option>
                    <option value="Día 15 de cada mes">Día 15 de cada mes</option>
                    <option value="Día 17 de cada mes">Día 17 de cada mes</option>
                    <option value="Día 20 de cada mes">Día 20 de cada mes</option>
                    <option value="Día 25 de cada mes">Día 25 de cada mes</option>
                    <option value="Día 28 de cada mes">Día 28 de cada mes</option>
                    <option value="Día 30 de cada mes">Día 30 de cada mes</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full h-11 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold tracking-wider uppercase shadow-md shadow-indigo-650/10 transition-colors cursor-pointer"
              >
                Registrar Tarjeta de Crédito
              </button>
            </form>
          )}

          {/* Cards Display Scroller */}
          <div className="space-y-4 max-h-[36rem] overflow-y-auto pr-1">
            {cards.map((card) => {
              const balance = getCardBalance(card.id);
              const utilization = (balance / card.limit) * 100;

              return (
                <div key={card.id} className="relative group rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:border-slate-200 transition-all">
                  <div className={`p-5 bg-gradient-to-br ${card.color} text-white`}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="text-[9px] uppercase bg-white/20 px-2.5 py-0.5 rounded-full font-extrabold tracking-wider">
                          {card.cardType === 'agaval' ? '🧡 Gasto Agaval' : 
                           card.cardType === 'alkomprar' ? '💙 Crédito Alkomprar' :
                           card.cardType === 'lulo' ? '🟢 Lulo Bank' :
                           card.cardType === 'nequi' ? '💗 Nequi Préstamo' :
                           card.cardType === 'nu' ? '🟣 Tarjeta Nu' : 
                           card.cardType}
                        </span>
                        <h4 className="text-base font-bold tracking-tight mt-1.5 truncate text-white">{card.name}</h4>
                      </div>
                      <CardIcon className="w-7 h-7 opacity-50 shrink-0" />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5 bg-white/10 px-2 py-1 rounded-md w-fit font-semibold">
                        <div className="w-4 h-3 bg-amber-400 rounded-sm shrink-0" />
                        <div className="text-xs tracking-widest font-mono font-medium">•••• {card.last4}</div>
                      </div>
                      {card.paymentDueDate && (
                        <span className="text-[10px] bg-black/25 px-2 py-1 rounded-md font-bold text-white flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 shrink-0 text-white" />
                          Vence: {card.paymentDueDate}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-6">
                      <div>
                        <p className="text-[10px] text-white/60 uppercase">Saldo Gastado</p>
                        <p className="text-base font-bold font-mono">{formatCOP(balance)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-white/60 uppercase">Cupo Máximo</p>
                        <p className="text-sm font-semibold opacity-90 font-mono">{formatCOP(card.limit)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Utilization metrics in bottom card-dock */}
                  <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2 expand">
                      <div className="text-[10px] font-semibold text-slate-400 uppercase">Uso:</div>
                      <div className="w-24 bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${utilization > 80 ? 'bg-red-500' : 'bg-slate-600'}`}
                          style={{ width: `${Math.min(utilization, 100)}%` }}
                        />
                      </div>
                      <div className="text-[10px] font-mono font-bold text-slate-500">
                        {utilization.toFixed(0)}%
                      </div>
                    </div>

                    <button
                      id={`delete-card-${card.id}`}
                      onClick={() => onRemoveCard(card.id)}
                      className="text-xs text-rose-500 hover:text-rose-700 font-semibold flex items-center gap-1 transition-colors border-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Desvincular
                    </button>
                  </div>
                </div>
              );
            })}

            {cards.length === 0 && (
              <div className="text-center py-10 border border-dashed border-slate-200 rounded-2xl bg-slate-50">
                <CardIcon className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                <p className="text-sm font-semibold text-slate-500">No hay tarjetas registradas</p>
                <p className="text-xs text-slate-400 mt-1">Registra tarjetas para monitorear consumos y límites.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Subscriptions */}
      <div className="xl:col-span-6 space-y-6">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-800 tracking-tight font-display">Pagos Fijos (Suscripciones)</h2>
              <p className="text-xs text-slate-400">Reconoce y prevé tus deducciones y cuentas fijas</p>
            </div>
            <button
              id="btn-toggle-add-sub"
              onClick={() => setShowAddSub(!showAddSub)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-4.5 h-4.5" />
              {showAddSub ? 'Cancelar' : 'Agregar Pago Fijo'}
            </button>
          </div>

          {/* Sub total status bar */}
          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-indigo-500 text-white flex items-center justify-center font-bold shrink-0">
                $
              </div>
              <div className="min-w-0">
                <p className="text-xs text-indigo-700/85 truncate">Cuentas Fijas / Suscripciones Mensuales</p>
                <p className="text-base sm:text-lg font-extrabold text-indigo-900 font-mono">{formatCOP(totalSubMonthly)}/mes</p>
              </div>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <span className="text-[9px] uppercase font-bold bg-indigo-200/60 text-indigo-800 px-2 py-0.5 rounded-full whitespace-nowrap">
                {subscriptions.length} Activas
              </span>
            </div>
          </div>

          {/* Add Sub form in-dock */}
          {showAddSub && (
            <form onSubmit={handleCreateSub} className="bg-slate-50 p-4 rounded-2xl border border-slate-100 mb-6 space-y-4 animate-fade-in">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Crear Nueva Suscripción / Fijo</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Servicio / Comercio o Concepto</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Netflix, Spotify, Arriendo, Servicios Públicos"
                    value={subName}
                    onChange={(e) => setSubName(e.target.value)}
                    className="w-full text-xs h-10 bg-white border border-slate-200 rounded-lg px-3 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Monto en COP ($)</label>
                  <input
                    type="number"
                    required
                    placeholder="Ej. 44900"
                    value={subAmount}
                    onChange={(e) => setSubAmount(e.target.value)}
                    className="w-full text-xs h-10 bg-white border border-slate-200 rounded-lg px-3 focus:ring-1 focus:ring-indigo-500 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Frecuencia de Pago</label>
                  <select
                    value={subCycle}
                    onChange={(e) => setSubCycle(e.target.value as 'monthly' | 'yearly')}
                    className="w-full text-xs h-10 bg-white border border-slate-200 rounded-lg px-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none cursor-pointer"
                  >
                    <option value="monthly">Mensual</option>
                    <option value="yearly">Anual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Cargar a Tarjeta</label>
                  <select
                    value={subCardId}
                    onChange={(e) => setSubCardId(e.target.value)}
                    className="w-full text-xs h-10 bg-white border border-slate-200 rounded-lg px-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none cursor-pointer"
                  >
                    <option value="">Ninguna / Débito Bancario Directo</option>
                    {cards.map((card) => (
                      <option key={card.id} value={card.id}>
                        {card.name} (•••• {card.last4})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Fecha de Facturación</label>
                  <input
                    type="date"
                    value={subNextBilling}
                    onChange={(e) => setSubNextBilling(e.target.value)}
                    className="w-full text-xs h-10 bg-white border border-slate-200 rounded-lg px-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold tracking-wider uppercase shadow-sm transition-colors cursor-pointer"
              >
                Vincular Cuenta Fija / Recurrente
              </button>
            </form>
          )}

          {/* Subscriptions List */}
          <div className="space-y-2 max-h-[30rem] overflow-y-auto pr-1">
            {subscriptions.map((sub) => {
              const matchedCard = cards.find((c) => c.id === sub.cardId);

              return (
                <div key={sub.id} className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100/70 border border-slate-200/50 rounded-2xl transition-all">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-slate-200/60 flex items-center justify-center shrink-0">
                      <Calendar className="w-5 h-5 text-slate-500" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-sm font-semibold text-slate-800 truncate">{sub.name}</h4>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 bg-indigo-100 text-indigo-700 rounded-lg">
                          {sub.billingCycle === 'monthly' ? 'Mensual' : 'Anual'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-400 truncate">
                        <span>Próximo cobro: {sub.nextBillingDate}</span>
                        {matchedCard && (
                          <>
                            <span>•</span>
                            <span className="truncate">{matchedCard.name} (••{matchedCard.last4})</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-slate-800 font-mono shrink-0">{formatCOP(sub.amount)}</span>
                    <button
                      id={`delete-sub-${sub.id}`}
                      onClick={() => onRemoveSub(sub.id)}
                      className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 text-slate-400 flex items-center justify-center shrink-0 transition-all cursor-pointer"
                      title="Eliminar Suscripción"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {subscriptions.length === 0 && (
              <div className="text-center py-10 border border-dashed border-slate-200 rounded-2xl bg-slate-50">
                <Calendar className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                <p className="text-sm font-semibold text-slate-500">No hay pagos fijos registrados</p>
                <p className="text-xs text-slate-400 mt-1">Lleva el control de arriendos, servicios públicos o streaming aquí.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
