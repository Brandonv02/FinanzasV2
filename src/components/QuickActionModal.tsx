import React, { useState } from 'react';
import { CreditCard, CATEGORIES, formatCOP } from '../types';
import { 
  X, 
  Plus, 
  CheckCircle, 
  DollarSign, 
  CreditCard as CardIcon, 
  Activity, 
  Sparkles, 
  Bookmark, 
  RefreshCcw,
  User,
  ArrowRight
} from 'lucide-react';

interface QuickActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  cards: CreditCard[];
  onAddExpense: (newExp: any) => void;
  onAddCard: (name: string, last4: string, cardType: any, limit: number, color: string, paymentDueDate?: string) => void;
  onAddSub: (
    name: string, 
    amount: number, 
    billingCycle: 'monthly' | 'yearly', 
    category: string, 
    cardId?: string, 
    nextBillingDate?: string
  ) => void;
  onAddBudget: (category: string, limit: number) => void;
}

type QuickActionType = 'expense' | 'card' | 'subscription' | 'budget';

export default function QuickActionModal({
  isOpen,
  onClose,
  cards,
  onAddExpense,
  onAddCard,
  onAddSub,
  onAddBudget
}: QuickActionModalProps) {
  const [activeForm, setActiveForm] = useState<QuickActionType>('expense');
  const [successMsg, setSuccessMsg] = useState('');
  
  // --- FORM STATES ---
  // Expense
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expCategory, setExpCategory] = useState<string>(CATEGORIES[0]);
  const [expDate, setExpDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [expPayMethod, setExpPayMethod] = useState<'cash' | 'card' | 'bank' | 'other'>('cash');
  const [expCardId, setExpCardId] = useState('');

  // Card
  const [cardName, setCardName] = useState('');
  const [cardLast4, setCardLast4] = useState('');
  const [cardLimit, setCardLimit] = useState('');
  const [cardType, setCardType] = useState<CreditCard['cardType']>('visa');
  const [cardColor, setCardColor] = useState('indigo');
  const [cardPaymentDueDate, setCardPaymentDueDate] = useState('Día 10 de cada mes');

  // Subscription
  const [subName, setSubName] = useState('');
  const [subAmount, setSubAmount] = useState('');
  const [subCycle, setSubCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [subCategory, setSubCategory] = useState<string>('Suscripciones');
  const [subCardId, setSubCardId] = useState('');

  // Budget
  const [budCategory, setBudCategory] = useState<string>(CATEGORIES[0]);
  const [budLimit, setBudLimit] = useState('');

  if (!isOpen) return null;

  // Form Submission Handlers
  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expDesc || !expAmount || Number(expAmount) <= 0) return;

    onAddExpense({
      description: expDesc,
      amount: Number(expAmount),
      category: expCategory,
      date: expDate,
      paymentMethod: expPayMethod,
      cardId: expPayMethod === 'card' ? (expCardId || undefined) : undefined,
    });

    triggerSuccess('¡Gasto registrado con éxito!');
    // Reset state
    setExpDesc('');
    setExpAmount('');
    setExpCategory(CATEGORIES[0]);
  };

  const handleCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardName || cardLast4.length !== 4 || !cardLimit) return;

    const gradients = {
      indigo: 'from-indigo-650 to-purple-800',
      rose: 'from-rose-500 to-amber-500',
      emerald: 'from-emerald-500 to-teal-800',
      amber: 'from-amber-500 to-orange-600',
      sky: 'from-sky-500 to-indigo-800',
      slate: 'from-slate-700 to-slate-900',
    };

    const gradient = gradients[cardColor as keyof typeof gradients] || 'from-indigo-650 to-purple-800';

    onAddCard(cardName, cardLast4, cardType, Number(cardLimit), gradient, cardPaymentDueDate);
    triggerSuccess('¡Crédito/Tarjeta vinculado correctamente!');
    // Reset state
    setCardName('');
    setCardLast4('');
    setCardLimit('');
    setCardPaymentDueDate('Día 10 de cada mes');
  };

  const handleSubSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName || !subAmount || Number(subAmount) <= 0) return;

    onAddSub(
      subName,
      Number(subAmount),
      subCycle,
      subCategory,
      subCardId || undefined,
      new Date().toISOString().split('T')[0]
    );

    triggerSuccess('¡Pago fijo registrado en tu nómina!');
    setSubName('');
    setSubAmount('');
  };

  const handleBudgetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!budLimit || Number(budLimit) <= 0) return;

    onAddBudget(budCategory, Number(budLimit));
    triggerSuccess(`¡Límite de presupuesto asignado a ${budCategory}!`);
    setBudLimit('');
  };

  const triggerSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => {
      setSuccessMsg('');
      onClose();
    }, 1800);
  };

  return (
    <div 
      className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-100 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
      id="quick-action-overlay"
      onClick={(e) => {
        if ((e.target as HTMLElement).id === 'quick-action-overlay') onClose();
      }}
    >
      <div 
        className="bg-white w-full max-w-lg rounded-t-[32px] sm:rounded-3xl shadow-2xl flex flex-col max-h-[92vh] sm:max-h-[85vh] overflow-hidden animate-slide-up"
        id="quick-action-container"
      >
        {/* DRAG HANDLE INDICATOR FOR MOBILE MOOD */}
        <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto my-3 sm:hidden shrink-0" />

        {/* NEOBANK HEADER HEADER BAR */}
        <div className="px-5 pb-3 pt-2 sm:py-5 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-slate-50 to-white">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg">
              🎯
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 tracking-tight font-display flex items-center gap-1.5">
                Acceso Rápido <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
              </h3>
              <p className="text-[10px] text-slate-400">Opera como tus neobancos favoritos (Nequi, Nu)</p>
            </div>
          </div>
          
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* NESTED CONTENT VIEWPORT */}
        <div className="p-5 overflow-y-auto flex-1 scrollbar-none">
          {successMsg ? (
            <div className="flex flex-col items-center justify-center text-center py-10 space-y-4 animate-fade-in">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center border-4 border-emerald-100 animate-bounce">
                <CheckCircle className="w-8 h-8 shrink-0" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-850">Operación Exitosa</h4>
                <p className="text-xs text-slate-400 mt-1">{successMsg}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* ACCESSIBILITY SELECTOR RAIL - LARGE BUTTON PATHS */}
              <div className="grid grid-cols-4 gap-2 bg-slate-100 p-1.5 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setActiveForm('expense')}
                  className={`py-2 px-1 rounded-xl text-center flex flex-col justify-center items-center gap-1 transition-all ${
                    activeForm === 'expense'
                      ? 'bg-gradient-to-br from-indigo-600 to-indigo-800 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                  }`}
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-bold tracking-tight whitespace-nowrap">Gasto COP</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveForm('card')}
                  className={`py-2 px-1 rounded-xl text-center flex flex-col justify-center items-center gap-1 transition-all ${
                    activeForm === 'card'
                      ? 'bg-gradient-to-br from-indigo-600 to-indigo-800 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                  }`}
                >
                  <CardIcon className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-bold tracking-tight whitespace-nowrap">Tarjeta</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveForm('subscription')}
                  className={`py-2 px-1 rounded-xl text-center flex flex-col justify-center items-center gap-1 transition-all ${
                    activeForm === 'subscription'
                      ? 'bg-gradient-to-br from-indigo-600 to-indigo-800 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                  }`}
                >
                  <RefreshCcw className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-bold tracking-tight whitespace-nowrap">Pago Fijo</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveForm('budget')}
                  className={`py-2 px-1 rounded-xl text-center flex flex-col justify-center items-center gap-1 transition-all ${
                    activeForm === 'budget'
                      ? 'bg-gradient-to-br from-indigo-600 to-indigo-800 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-bold tracking-tight whitespace-nowrap">Presupuesto</span>
                </button>
              </div>

              {/* 1. REGISTER EXPENSE FORM */}
              {activeForm === 'expense' && (
                <form onSubmit={handleExpenseSubmit} className="space-y-4 animate-fade-in">
                  <div>
                    <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Descripción del Gasto</label>
                    <input 
                      type="text"
                      className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                      placeholder="Ej. Almuerzo, Uber, Factura Claro..."
                      value={expDesc}
                      onChange={(e) => setExpDesc(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Monto en Pesos (COP)</label>
                      <input 
                        type="number"
                        className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none font-mono font-bold"
                        placeholder="Ej. 18000"
                        value={expAmount}
                        onChange={(e) => setExpAmount(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Categoría</label>
                      <select
                        className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none font-semibold text-slate-705"
                        value={expCategory}
                        onChange={(e) => setExpCategory(e.target.value)}
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Método de Pago</label>
                      <select
                        className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-700 font-semibold"
                        value={expPayMethod}
                        onChange={(e) => setExpPayMethod(e.target.value as any)}
                      >
                        <option value="cash">Efectivo 💵</option>
                        <option value="card">Tarjeta de Crédito 💳</option>
                        <option value="bank">Transferencia / PSE 🏦</option>
                        <option value="other">Otro medio de pago 🔄</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Fecha</label>
                      <input 
                        type="date"
                        className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3 text-xs focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none font-mono"
                        value={expDate}
                        onChange={(e) => setExpDate(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  {expPayMethod === 'card' && (
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 animate-fade-in">
                      <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Seleccionar Tarjeta de Crédito</label>
                      <select
                        className="w-full h-10 bg-white border border-slate-200 rounded-lg px-2 text-xs focus:outline-none focus:border-indigo-500 font-medium text-slate-700"
                        value={expCardId}
                        onChange={(e) => setExpCardId(e.target.value)}
                        required
                      >
                        <option value="">-- Elige qué tarjeta debitar --</option>
                        {cards.map((card) => (
                          <option key={card.id} value={card.id}>
                            {card.name} (•••• {card.last4})
                          </option>
                        ))}
                      </select>
                      {cards.length === 0 && (
                        <p className="text-[10px] text-rose-500 mt-1 font-semibold">⚠️ No tienes tarjetas creadas. Registra una primero en la pestaña "Tarjeta".</p>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full h-12 bg-gradient-to-r from-indigo-650 to-purple-800 text-white rounded-xl text-xs font-bold tracking-wider uppercase shadow-md shadow-indigo-620/20 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer mt-4"
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    Registrar Gasto Rápido
                  </button>
                </form>
              )}

              {/* 2. ADD CREDIT CARD FORM */}
              {activeForm === 'card' && (
                <form onSubmit={handleCardSubmit} className="space-y-4 animate-fade-in">
                  <div>
                    <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Nombre del Banco / Tarjeta</label>
                    <input 
                      type="text"
                      className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                      placeholder="Ej. Bancolombia, Nu, Santander, Lulo..."
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Límite / Cupo aprobado en COP</label>
                      <input 
                        type="number"
                        className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none font-mono font-bold"
                        placeholder="Ej. 5000000"
                        value={cardLimit}
                        onChange={(e) => setCardLimit(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Últimos 4 dígitos</label>
                      <input 
                        type="text"
                        maxLength={4}
                        className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none font-mono font-bold tracking-widest text-center"
                        placeholder="1234"
                        value={cardLast4}
                        onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ''))}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Entidad / Franquicia</label>
                      <select
                        className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none font-semibold text-slate-700"
                        value={cardType}
                        onChange={(e) => setCardType(e.target.value as any)}
                      >
                        <option value="visa">Visa 💳</option>
                        <option value="mastercard">MasterCard 💳</option>
                        <option value="amex">Amex 💳</option>
                        <option value="discover">Discover 💳</option>
                        <option value="agaval">Crédito Agaval 🧡</option>
                        <option value="alkomprar">Crédito Alkomprar 💙</option>
                        <option value="lulo">Lulo Bank 🟢</option>
                        <option value="nequi">Préstamo Nequi 💗</option>
                        <option value="nu">Nu Morada 🟣</option>
                        <option value="other">Otro / Crédito 🔄</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Color de Tarjeta (Gradiente)</label>
                      <select
                        className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none font-semibold text-slate-700"
                        value={cardColor}
                        onChange={(e) => setCardColor(e.target.value)}
                      >
                        <option value="indigo">Violeta / Nu Morado 🟣</option>
                        <option value="emerald">Verde / Nequi Neón 🟢</option>
                        <option value="rose">Rosa / Coral Cálido 🔴</option>
                        <option value="sky">Azul / Lector Sky 🔵</option>
                        <option value="amber">Dorado / Premium Gold 🟡</option>
                        <option value="slate">Carbono / Obsidian Slate ⚫</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Día de Pago / Vencimiento de Cuota</label>
                    <select
                      value={cardPaymentDueDate}
                      onChange={(e) => setCardPaymentDueDate(e.target.value)}
                      className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-800 font-semibold"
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

                  <button
                    type="submit"
                    className="w-full h-12 bg-gradient-to-r from-purple-700 to-indigo-800 text-white rounded-xl text-xs font-bold tracking-wider uppercase shadow-md shadow-purple-620/20 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer mt-4"
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    Vincular Nueva Tarjeta
                  </button>
                </form>
              )}

              {/* 3. NEW FIXED PAYMENT SUBSCRIPTION FORM */}
              {activeForm === 'subscription' && (
                <form onSubmit={handleSubSubmit} className="space-y-4 animate-fade-in">
                  <div>
                    <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Nombre del Servicio o Cuenta Fija</label>
                    <input 
                      type="text"
                      className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                      placeholder="Ej. Netflix, Gimnasio, Arriendo, Factura Gas..."
                      value={subName}
                      onChange={(e) => setSubName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Costo Recurrente (COP)</label>
                      <input 
                        type="number"
                        className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none font-mono font-bold"
                        placeholder="Ej. 19900"
                        value={subAmount}
                        onChange={(e) => setSubAmount(e.target.value)}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Ciclo de Cobro</label>
                      <select
                        className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none font-semibold text-slate-700"
                        value={subCycle}
                        onChange={(e) => setSubCycle(e.target.value as any)}
                      >
                        <option value="monthly">Mensual (Recomendado) 📅</option>
                        <option value="yearly">Anual 📆</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Categoría</label>
                      <select
                        className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none font-semibold text-slate-700"
                        value={subCategory}
                        onChange={(e) => setSubCategory(e.target.value)}
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Tarjeta débito por defecto (Opcional)</label>
                      <select
                        className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3 text-xs focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-700"
                        value={subCardId}
                        onChange={(e) => setSubCardId(e.target.value)}
                      >
                        <option value="">Ninguna (Pago Directo en Caja / Cash)</option>
                        {cards.map((card) => (
                          <option key={card.id} value={card.id}>
                            {card.name} (•••• {card.last4})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-850 text-white rounded-xl text-xs font-bold tracking-wider uppercase shadow-md shadow-blue-600/20 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer mt-4"
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    Asignar Pago Fijo (Auto-Lanza Gasto)
                  </button>
                </form>
              )}

              {/* 4. SET BUDGET COMPLIANCE LIMIT */}
              {activeForm === 'budget' && (
                <form onSubmit={handleBudgetSubmit} className="space-y-4 animate-fade-in">
                  <div className="bg-amber-50 p-3 rounded-2xl border border-amber-100 flex items-start gap-2.5">
                    <span className="text-xl">🛡️</span>
                    <div>
                      <h4 className="text-xs font-bold text-amber-850">Límite Preventivo contra Sobregastos</h4>
                      <p className="text-[10px] text-amber-700 leading-normal">
                        NóminaSegura te avisará en tiempo real con una bandera de peligro si el acumulado de tus consumos sobrepasa el monto establecido. Enlace inmediato hacia tu sueldo.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Categoría del Gasto</label>
                      <select
                        className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none font-semibold text-slate-750"
                        value={budCategory}
                        onChange={(e) => setBudCategory(e.target.value)}
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1">Monto Límite COP ($)</label>
                      <input 
                        type="number"
                        className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none font-mono font-bold text-rose-900"
                        placeholder="Ej. 1000000"
                        value={budLimit}
                        onChange={(e) => setBudLimit(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full h-12 bg-gradient-to-r from-teal-600 to-indigo-800 text-white rounded-xl text-xs font-bold tracking-wider uppercase shadow-md shadow-emerald-620/20 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer mt-4"
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    Establecer Límite de Alerta
                  </button>
                </form>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
}
