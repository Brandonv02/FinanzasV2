import React, { useState } from 'react';
import { Expense, CreditCard, Subscription, Budget, formatCOP } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, 
  AlertTriangle, 
  Calendar, 
  Check, 
  X, 
  ChevronDown, 
  Sparkles, 
  Clock,
  ArrowRight,
  TrendingUp,
  CreditCard as CardIcon,
  HelpCircle,
  ThumbsUp,
  ExternalLink,
  Coins
} from 'lucide-react';

interface NotificationsPanelProps {
  expenses: Expense[];
  cards: CreditCard[];
  subscriptions: Subscription[];
  budgets: Budget[];
  salary: number;
}

export default function NotificationsPanel({
  expenses,
  cards,
  subscriptions,
  budgets,
  salary
}: NotificationsPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [readNotifications, setReadNotifications] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'alerts' | 'schedule'>('alerts');
  
  // Interactive Simulator for Mock Card Payments
  const [simulatedPaidCardIds, setSimulatedPaidCardIds] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Simulation anchor: May 21rd, 2026
  const simulationTodayStr = '2026-05-21';
  const today = new Date(simulationTodayStr);
  const todayDay = today.getDate(); // 21
  const currentMonthNum = '2026-05';

  // Sort expenses for budget checks
  const categorySpends = expenses
    .filter((exp) => exp.date.startsWith(currentMonthNum))
    .reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.amount;
      return acc;
    }, {} as Record<string, number>);

  // Handle mock repayment simulation
  const handleSimulatePayment = (cardId: string, cardName: string, amount: number) => {
    setSimulatedPaidCardIds(prev => [...prev, cardId]);
    setToastMessage(`💵 Simulación de abono: ¡Se registraron $${amount.toLocaleString()} de abono a tu crédito ${cardName}! Liberando cupo.`);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // Generate dynamic notification items (warnings/dangers)
  const alerts: {
    id: string;
    type: 'warning' | 'danger' | 'success' | 'info';
    title: string;
    description: string;
    meta?: string;
    color: string;
    source: 'budget' | 'subscription' | 'card' | 'salary';
  }[] = [];

  // 1. Budget checks
  budgets.forEach((b) => {
    const spent = categorySpends[b.category] || 0;
    const ratio = spent / b.limit;
    if (spent > b.limit) {
      alerts.push({
        id: `alert-budget-exceeded-${b.category}`,
        type: 'danger',
        title: `Límite Excedido en ${b.category}`,
        description: `¡Alerta de Gasto! Has gastado ${formatCOP(spent)} de tu presupuesto fijado en ${formatCOP(b.limit)}.`,
        meta: `Sobrepasado por ${formatCOP(spent - b.limit)}`,
        color: 'border-rose-200 bg-rose-50/70 text-rose-900',
        source: 'budget'
      });
    } else if (ratio >= 0.8) {
      alerts.push({
        id: `alert-budget-warning-${b.category}`,
        type: 'warning',
        title: `Presupuesto casi lleno: ${b.category}`,
        description: `Llevas consumido el ${(ratio * 100).toFixed(0)}% del límite de ${formatCOP(b.limit)}. Te quedan ${formatCOP(b.limit - spent)} libres.`,
        meta: 'Límite al 80%+',
        color: 'border-amber-200 bg-amber-50/70 text-amber-900',
        source: 'budget'
      });
    }
  });

  // 2. Subscription Due dates (Upcoming in next 10 days)
  subscriptions.filter(s => s.active).forEach((sub) => {
    const subDate = new Date(sub.nextBillingDate);
    const diffTime = subDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays >= 0 && diffDays <= 12) {
      alerts.push({
        id: `alert-sub-${sub.id}`,
        type: diffDays <= 3 ? 'danger' : 'info',
        title: `Vence Suscripción: ${sub.name}`,
        description: `El pago fijo de ${formatCOP(sub.amount)} se descontará contratado el ${sub.nextBillingDate} (${diffDays === 0 ? 'hoy mismo' : diffDays === 1 ? 'mañana' : `en ${diffDays} días`}).`,
        meta: `Fecha Pago: ${sub.nextBillingDate}`,
        color: diffDays <= 3 ? 'border-red-200 bg-red-50/70 text-red-950' : 'border-indigo-150 bg-indigo-50/60 text-indigo-950',
        source: 'subscription'
      });
    }
  });

  // 3. Card dues & High utilization
  cards.forEach((card) => {
    const isPaid = simulatedPaidCardIds.includes(card.id);
    
    // Gasto vs Limit check
    const cardExpensesSum = isPaid ? 0 : expenses
      .filter((exp) => exp.cardId === card.id)
      .reduce((sum, item) => sum + item.amount, 0);

    const utilizationRatio = cardExpensesSum / card.limit;

    if (cardExpensesSum > 0 && utilizationRatio >= 0.85) {
      alerts.push({
        id: `alert-card-util-${card.id}`,
        type: 'danger',
        title: `Cupo Crítico (${(utilizationRatio * 100).toFixed(0)}%): ${card.name}`,
        description: `Has consumido gran parte de tu cupo aprobado (${formatCOP(cardExpensesSum)} de ${formatCOP(card.limit)}). Considera programar un pago para liberar saldo.`,
        meta: `Disponible: ${formatCOP(card.limit - cardExpensesSum)}`,
        color: 'border-red-200 bg-rose-50/70 text-rose-950',
        source: 'card'
      });
    }

    // Payment due date alert parser (vence en <= 10 días)
    if (card.paymentDueDate) {
      const match = card.paymentDueDate.match(/\d+/);
      if (match) {
        const dueDayNum = parseInt(match[0], 10);
        let daysLeft = dueDayNum - todayDay;
        if (daysLeft < 0) {
          const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
          daysLeft = (daysInMonth - todayDay) + dueDayNum;
        }

        // Show alert if due in 10 days or less
        if (daysLeft <= 10) {
          const isRetailCredit = card.cardType === 'agaval' || card.cardType === 'alkomprar';
          alerts.push({
            id: `alert-card-due-${card.id}-${daysLeft}`,
            type: daysLeft <= 3 ? 'danger' : 'warning',
            title: `Vencimiento Próximo: ${card.name}`,
            description: `${isRetailCredit ? 'La cuota de tu crédito comercial en' : 'El pago de tu saldo en'} ${card.name} vence en ${daysLeft === 0 ? 'hoy mismo 🚨' : daysLeft === 1 ? 'mañana ⏳' : `${daysLeft} días`}. ¡Realiza el pago antes del ${card.paymentDueDate}!`,
            meta: `Pago: ${card.paymentDueDate}`,
            color: daysLeft <= 3 ? 'border-rose-300 bg-rose-50/90 text-rose-950' : 'border-amber-200 bg-amber-50/80 text-amber-950',
            source: 'card'
          });
        }
      }
    }
  });

  // 4. Salary Left / Overdraft check
  const monthlyExpensesSum = expenses
    .filter((exp) => exp.date.startsWith(currentMonthNum))
    .reduce((sum, item) => sum + item.amount, 0);

  const salaryLeft = salary - monthlyExpensesSum;
  if (salaryLeft < 0) {
    alerts.push({
      id: 'alert-salary-deficit',
      type: 'danger',
      title: '¡Déficit de Nómina! Sobregiro',
      description: `Tus consumos este mes superan en ${formatCOP(Math.abs(salaryLeft))} el sueldo recibido. Te encuentras en saldo negativo.`,
      meta: 'Presupuesto Agotado',
      color: 'border-rose-300 bg-red-50 text-red-950',
      source: 'salary'
    });
  } else if (salaryLeft < salary * 0.1) {
    alerts.push({
      id: 'alert-salary-low',
      type: 'warning',
      title: 'Reserva de Nómina Crítica (<10%)',
      description: `Te queda menos del 10% de tu sueldo disponible para lo que resta de mes (${formatCOP(salaryLeft)}).`,
      meta: 'Reserva baja',
      color: 'border-amber-200 bg-amber-50/50 text-amber-950',
      source: 'salary'
    });
  }

  // Filter out read alerts
  const activeAlerts = alerts.filter(alert => !readNotifications.includes(alert.id));

  // Compile full sorted timeline list [Cards/Loans + Subscriptions]
  const obligations: {
    id: string;
    name: string;
    cardType: CreditCard['cardType'];
    type: 'tarjeta' | 'credito_comercial' | 'suscripcion';
    amount: number;
    outstanding: number;
    limit: number;
    dueDateDesc: string;
    daysLeft: number;
    color: string;
    originalId: string;
  }[] = [];

  // Parse Cards & credits into timeline
  cards.forEach((card) => {
    const isPaid = simulatedPaidCardIds.includes(card.id);
    const cardExpensesSum = isPaid ? 0 : expenses
      .filter((exp) => exp.cardId === card.id)
      .reduce((sum, item) => sum + item.amount, 0);

    let daysLeft = 10; // default if not specified
    if (card.paymentDueDate) {
      const match = card.paymentDueDate.match(/\d+/);
      if (match) {
        const dueDayNum = parseInt(match[0], 10);
        daysLeft = dueDayNum - todayDay;
        if (daysLeft < 0) {
          const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
          daysLeft = (daysInMonth - todayDay) + dueDayNum;
        }
      }
    }

    const isCommercial = card.cardType === 'agaval' || card.cardType === 'alkomprar';

    obligations.push({
      id: `timeline-card-${card.id}`,
      name: card.name,
      cardType: card.cardType,
      type: isCommercial ? 'credito_comercial' : 'tarjeta',
      amount: cardExpensesSum > 0 ? cardExpensesSum : card.limit,
      outstanding: cardExpensesSum,
      limit: card.limit,
      dueDateDesc: card.paymentDueDate || 'Día 10 de cada mes',
      daysLeft,
      color: card.color,
      originalId: card.id
    });
  });

  // Parse Subscriptions into timeline
  subscriptions.filter(s => s.active).forEach((sub) => {
    const subDate = new Date(sub.nextBillingDate);
    const diffTime = subDate.getTime() - today.getTime();
    let diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays < 0) diffDays = 0;

    obligations.push({
      id: `timeline-sub-${sub.id}`,
      name: sub.name,
      cardType: 'other',
      type: 'suscripcion',
      amount: sub.amount,
      outstanding: sub.amount,
      limit: sub.amount,
      dueDateDesc: sub.nextBillingDate,
      daysLeft: diffDays,
      color: 'from-slate-650 to-slate-800',
      originalId: sub.id
    });
  });

  // Sort chronologically (closest to expire first)
  obligations.sort((a, b) => a.daysLeft - b.daysLeft);

  const markAsRead = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setReadNotifications(prev => [...prev, id]);
  };

  const markAllAsRead = () => {
    setReadNotifications(alerts.map(a => a.id));
  };

  const getUrgencyStyles = (days: number) => {
    if (days === 0) return { badge: 'bg-rose-500 text-white animate-pulse', text: 'vence hoy 🚨' };
    if (days === 1) return { badge: 'bg-red-450 bg-red-550 text-white font-bold', text: 'vence mañana ⏳' };
    if (days <= 3) return { badge: 'bg-rose-100 text-rose-800 border border-rose-200', text: `en ${days} días 🚨` };
    if (days <= 7) return { badge: 'bg-amber-100 text-amber-900 border border-amber-200', text: `en ${days} días 📅` };
    return { badge: 'bg-emerald-50 text-emerald-800 border border-emerald-100', text: `en ${days} días ✅` };
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-150 shadow-sm overflow-hidden transition-all duration-300 animate-slide-up print:hidden">
      
      {/* HEADER RAIL BAR */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="px-5 py-4 flex flex-col sm:flex-row justify-between sm:items-center bg-gradient-to-r from-slate-50 to-white cursor-pointer select-none gap-4"
      >
        <div className="flex items-start gap-3">
          <div className="relative shrink-0">
            <div className="w-10 h-10 rounded-2xl bg-indigo-550/10 hover:bg-indigo-500/20 flex items-center justify-center text-indigo-650 transition-colors">
              <Bell className="w-5 h-5 animate-swing" />
            </div>
            {activeAlerts.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 font-mono text-[10px] font-extrabold text-white flex items-center justify-center border-2 border-white animate-pulse">
                {activeAlerts.length}
              </span>
            )}
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-800 font-display flex flex-wrap items-center gap-1.5">
              Notificaciones y Control de Vencimientos
              <Sparkles className="w-3.5 h-3.5 text-indigo-505 text-indigo-500 animate-pulse shrink-0" />
            </h3>
            <p className="text-[11px] text-slate-450 font-medium">
              Vigila presupuestos, cuotas de créditos comerciales, neobancos y servicios fijos sincronizados.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 ml-1 sm:ml-0" onClick={e => e.stopPropagation()}>
          {/* Dual Tab Selectors with high-contrast active styling */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200">
            <button
              onClick={() => {
                setActiveTab('alerts');
                setIsOpen(true);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'alerts' 
                  ? 'bg-white text-slate-900 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Alertas ({activeAlerts.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('schedule');
                setIsOpen(true);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'schedule' 
                  ? 'bg-white text-slate-900 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Calendario ({obligations.length})
            </button>
          </div>

          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="p-1.5 text-slate-450 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <ChevronDown className={`w-4 h-4 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {/* ACTIVE NOTIFICATION ACCORDION BODY */}
      {isOpen && (
        <div className="p-5 border-t border-slate-100 bg-white">
          
          {/* Interactive simulator toast feedback */}
          <AnimatePresence>
            {toastMessage && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-4 p-3.5 bg-emerald-50 border border-emerald-250 text-emerald-900 rounded-2xl text-xs font-bold flex items-center gap-2"
              >
                <div className="w-6 h-6 rounded-full bg-emerald-550 text-white flex items-center justify-center font-bold text-xs">✓</div>
                {toastMessage}
              </motion.div>
            )}
          </AnimatePresence>

          {activeTab === 'alerts' ? (
            /* TAB 1: ACTIVE ALARM ALERTS */
            activeAlerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-9 space-y-3 bg-slate-50/40 rounded-2xl border border-dashed border-slate-200">
                <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center border border-emerald-100">
                  <Check className="w-6 h-6 text-emerald-650" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">¡Salud crediticia intacta!</p>
                  <p className="text-[10px] text-slate-450 mt-1 max-w-sm px-4">
                    No tienes alertas de sobrefacturación, consumos elevados en tarjetas ni vencimientos de créditos críticos para los próximos días.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[22rem] overflow-y-auto pr-1">
                {activeAlerts.map((alert) => (
                  <div 
                    key={alert.id}
                    className={`p-3.5 rounded-2xl border flex items-start gap-3 transition-all relative group hover:shadow-sm ${alert.color}`}
                  >
                    {/* Icon Indicator depending on style */}
                    <div className="shrink-0 mt-0.5">
                      {alert.type === 'danger' ? (
                        <div className="w-7 h-7 rounded-lg bg-rose-500 text-white flex items-center justify-center animate-pulse">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                        </div>
                      ) : alert.type === 'warning' ? (
                        <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center">
                          <Clock className="w-4 h-4 shrink-0" />
                        </div>
                      ) : (
                        <div className="w-7 h-7 rounded-lg bg-indigo-650 text-white flex items-center justify-center">
                          <Calendar className="w-4 h-4 shrink-0" />
                        </div>
                      )}
                    </div>

                    {/* Notification content details */}
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-extrabold tracking-tight text-slate-900">
                        {alert.title}
                      </h4>
                      <p className="text-[11px] font-semibold leading-relaxed opacity-85 mt-1">
                        {alert.description}
                      </p>
                      
                      <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                        <span className="text-[9px] uppercase font-extrabold tracking-wider opacity-80 font-mono px-1.5 py-0.5 bg-black/5 rounded">
                          {alert.meta}
                        </span>
                        
                        {/* Source Label Badges */}
                        {alert.source === 'subscription' && (
                          <span className="text-[9px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded">
                            Débito Automático
                          </span>
                        )}
                        {alert.source === 'card' && (
                          <span className="text-[9px] font-bold text-teal-700 bg-teal-50 border border-teal-100 px-1.5 py-0.5 rounded">
                            Crédito / Préstamo
                          </span>
                        )}
                        {alert.source === 'budget' && (
                          <span className="text-[9px] font-bold text-rose-700 bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded">
                            Presupuesto Límite
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Dismiss Icon */}
                    <button 
                      onClick={(e) => markAsRead(alert.id, e)}
                      className="absolute top-2.5 right-2.5 p-1 text-slate-400 hover:text-slate-800 hover:bg-black/5 rounded-full transition-colors opacity-40 group-hover:opacity-100 cursor-pointer"
                      title="Descartar"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )
          ) : (
            /* TAB 2: DETAILED OBLIGATIONS CALENDAR */
            <div className="space-y-3">
              <div className="flex justify-between items-center px-1 mb-2">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">
                  Cronograma Unificado de Pagos
                </span>
                <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-md">
                  Hoy es {simulationTodayStr} (Ciclo Mayo)
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 max-h-[22rem] overflow-y-auto pr-1">
                {obligations.map((item) => {
                  const urgency = getUrgencyStyles(item.daysLeft);
                  const isPaid = simulatedPaidCardIds.includes(item.originalId);

                  // Brand badges for specific Colombian Credits
                  let brandEmoji = '💳';
                  let cardTypeLabel = 'Tarjeta Crédito';
                  let brandColorClass = 'text-slate-600 bg-slate-100';

                  if (item.cardType === 'agaval') {
                    brandEmoji = '🧡';
                    cardTypeLabel = 'Crédito Agaval';
                    brandColorClass = 'text-orange-700 bg-orange-550/10 border-orange-200';
                  } else if (item.cardType === 'alkomprar') {
                    brandEmoji = '💙';
                    cardTypeLabel = 'Crédito Alkomprar';
                    brandColorClass = 'text-blue-700 bg-blue-500/10 border-blue-200';
                  } else if (item.cardType === 'nu') {
                    brandEmoji = '🟣';
                    cardTypeLabel = 'Nu Morada';
                    brandColorClass = 'text-purple-700 bg-purple-500/10 border-purple-200';
                  } else if (item.cardType === 'nequi') {
                    brandEmoji = '💗';
                    cardTypeLabel = 'Préstamo Nequi';
                    brandColorClass = 'text-pink-700 bg-pink-500/10 border-pink-200';
                  } else if (item.cardType === 'lulo') {
                    brandEmoji = '🟢';
                    cardTypeLabel = 'Lulo Bank';
                    brandColorClass = 'text-emerald-700 bg-emerald-500/10 border-emerald-200';
                  } else if (item.type === 'suscripcion') {
                    brandEmoji = '⚡';
                    cardTypeLabel = 'Suscripción Fija';
                    brandColorClass = 'text-indigo-700 bg-indigo-500/10 border-indigo-200';
                  }

                  return (
                    <div 
                      key={item.id}
                      className={`p-4 rounded-2xl border transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${
                        isPaid 
                          ? 'bg-slate-50 border-slate-200/60 opacity-65' 
                          : 'bg-white hover:bg-slate-50/50 border-slate-150'
                      }`}
                    >
                      {/* Left timeline accent block depending on days left */}
                      <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${
                        isPaid ? 'bg-emerald-450 bg-emerald-500' :
                        item.daysLeft <= 1 ? 'bg-red-500' : 
                        item.daysLeft <= 3 ? 'bg-rose-505 bg-rose-500' : 
                        item.daysLeft <= 7 ? 'bg-amber-400' : 'bg-slate-300'
                      }`} />

                      <div className="pl-2">
                        {/* Card Top Title Block */}
                        <div className="flex justify-between items-start gap-2 mb-2">
                          <div>
                            <span className={`text-[9px] uppercase font-extrabold px-2 py-0.5 rounded-md border ${brandColorClass} tracking-wide inline-flex items-center gap-1`}>
                              <span>{brandEmoji}</span>
                              {cardTypeLabel}
                            </span>
                            <h4 className="text-xs font-bold text-slate-800 tracking-tight mt-1.5 flex items-center gap-1">
                              {item.name}
                              {isPaid && <span className="text-[10px] text-emerald-600 font-extrabold tracking-tight bg-emerald-50 px-1.5 py-0.5 rounded">✓ Pagado</span>}
                            </h4>
                          </div>

                          {/* Countdown badge */}
                          {!isPaid ? (
                            <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full shrink-0 uppercase tracking-tight font-mono ${urgency.badge}`}>
                              {urgency.text}
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-1 bg-emerald-100 text-emerald-800 rounded-full shrink-0">
                              Listo
                            </span>
                          )}
                        </div>

                        {/* Bill Amount info and Limit indicators */}
                        <div className="space-y-1.5 mt-2 pt-2 border-t border-slate-100">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-slate-450 font-semibold">Vencimiento:</span>
                            <span className="font-extrabold text-slate-850 font-mono">
                              {item.type === 'suscripcion' ? item.dueDateDesc : `Día fáctico: ${item.dueDateDesc}`}
                            </span>
                          </div>

                          {item.type !== 'suscripcion' ? (
                            <>
                              <div className="flex justify-between text-[11px]">
                                <span className="text-slate-450 font-medium">Deuda acumulada:</span>
                                <span className={`font-extrabold ${item.outstanding > 0 ? 'text-indigo-650' : 'text-slate-550'} font-mono`}>
                                  {formatCOP(item.outstanding)}
                                </span>
                              </div>
                              <div className="flex justify-between text-[10px] text-slate-400">
                                <span>Disponible/Cupo:</span>
                                <span className="font-mono">{formatCOP(item.limit - item.outstanding)} / {formatCOP(item.limit)}</span>
                              </div>
                            </>
                          ) : (
                            <div className="flex justify-between text-[11px]">
                              <span className="text-slate-450 font-medium">Costo de tarifa:</span>
                              <span className="font-extrabold text-slate-700 font-mono">
                                {formatCOP(item.amount)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Simulator Payment Action trigger */}
                      {item.type !== 'suscripcion' && !isPaid && item.outstanding > 0 && (
                        <div className="mt-3.5 pt-2 pl-2 border-t border-slate-100/60 flex justify-end">
                          <button
                            onClick={() => handleSimulatePayment(item.originalId, item.name, item.outstanding)}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-750 font-bold text-[9px] uppercase tracking-wider px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                            title="Registar abono completo para simular cupo disponible"
                          >
                            <Coins className="w-3.5 h-3.5" />
                            Simular Abono Completo
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick info-bar explaining the logic */}
          <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-400 font-semibold uppercase tracking-wider gap-2">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Sincronización basada en hoy {simulationTodayStr}. Alertas por Cuotas, Neobancos y Suscripciones.
            </span>
            <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md font-bold normal-case">
              NóminaSegura Alertas y Vencimientos v2.4.2
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
