import { useState, useEffect } from 'react';
import { Expense, CreditCard, Subscription, Budget, formatCOP } from './types';
import { INITIAL_EXPENSES, INITIAL_CARDS, INITIAL_BUDGETS, INITIAL_SUBSCRIPTIONS } from './sampleData';

// Subcomponents
import AnalyticsSection from './components/AnalyticsSection';
import BudgetSection from './components/BudgetSection';
import CardsAndSubsSection from './components/CardsAndSubsSection';
import ExpenseTrackerSection from './components/ExpenseTrackerSection';
import ReportModal from './components/ReportModal';
import QuickActionModal from './components/QuickActionModal';
import NotificationsPanel from './components/NotificationsPanel';

// Icons
import {
  TrendingUp,
  CreditCard as CardIcon,
  Calendar,
  Layers,
  FileText,
  ShieldCheck,
  TrendingDown,
  Database,
  ArrowRight,
  Download,
  Upload,
  Sparkles,
  Plus
} from 'lucide-react';

export default function App() {
  // --- STATE PERSISTENCE IN LOCAL STORAGE ---
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const data = localStorage.getItem('fin_ledger_expenses');
    return data ? JSON.parse(data) : INITIAL_EXPENSES;
  });

  const [cards, setCards] = useState<CreditCard[]>(() => {
    const data = localStorage.getItem('fin_ledger_cards');
    return data ? JSON.parse(data) : INITIAL_CARDS;
  });

  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() => {
    const data = localStorage.getItem('fin_ledger_subs');
    return data ? JSON.parse(data) : INITIAL_SUBSCRIPTIONS;
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const data = localStorage.getItem('fin_ledger_budgets');
    return data ? JSON.parse(data) : INITIAL_BUDGETS;
  });

  const [salary, setSalary] = useState<number>(() => {
    const data = localStorage.getItem('fin_ledger_salary');
    return data ? Number(data) : 4500000; // default 4,500,000 COP
  });

  const [tempSalary, setTempSalary] = useState(salary);
  const [isEditingSalary, setIsEditingSalary] = useState(false);
  const [currentMonth, setCurrentMonth] = useState('2026-05');

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('fin_ledger_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('fin_ledger_cards', JSON.stringify(cards));
  }, [cards]);

  useEffect(() => {
    localStorage.setItem('fin_ledger_subs', JSON.stringify(subscriptions));
  }, [subscriptions]);

  useEffect(() => {
    localStorage.setItem('fin_ledger_budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('fin_ledger_salary', String(salary));
  }, [salary]);

  // Tab controller
  const [activeTab, setActiveTab] = useState<'dashboard' | 'charts' | 'cards' | 'savings'>('dashboard');
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);

  // JSON Import/Export State
  const [isDataPanelOpen, setIsDataPanelOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);
  const [showIOSPrompt, setShowIOSPrompt] = useState(false);

  // --- CONTROLLER MUTATORS ---

  // Budget additions/updates
  const handleAddBudget = (category: string, limit: number) => {
    const newBudget: Budget = {
      id: `budget-${Date.now()}`,
      category,
      limit
    };
    setBudgets((prev) => {
      const filtered = prev.filter((b) => b.category !== category);
      return [...filtered, newBudget];
    });
  };

  const handleRemoveBudget = (id: string) => {
    setBudgets((prev) => prev.filter((b) => b.id !== id));
  };

  // Card additions
  const handleAddCard = (name: string, last4: string, cardType: CreditCard['cardType'], limit: number, color: string, paymentDueDate?: string) => {
    const newCard: CreditCard = {
      id: `card-${Date.now()}`,
      name,
      last4,
      cardType,
      limit,
      color,
      paymentDueDate: paymentDueDate || 'Día 10 de cada mes'
    };
    setCards((prev) => [...prev, newCard]);
  };

  const handleRemoveCard = (id: string) => {
    // Cascade removal to decouple subscriptions and expenses linked
    setSubscriptions((prev) =>
      prev.map((sub) => (sub.cardId === id ? { ...sub, cardId: undefined } : sub))
    );
    setExpenses((prev) =>
      prev.map((exp) => (exp.cardId === id ? { ...exp, cardId: undefined } : exp))
    );
    setCards((prev) => prev.filter((c) => c.id !== id));
  };

  // Subscription additions
  const handleAddSub = (
    name: string,
    amount: number,
    billingCycle: 'monthly' | 'yearly',
    category: string,
    cardId?: string,
    nextBillingDate?: string
  ) => {
    const newSub: Subscription = {
      id: `sub-${Date.now()}`,
      name,
      amount,
      billingCycle,
      category,
      cardId,
      active: true,
      nextBillingDate: nextBillingDate || new Date().toISOString().split('T')[0]
    };
    setSubscriptions((prev) => [...prev, newSub]);

    // Also auto-append an expense item reflecting initial billing in ledger
    handleAddExpense({
      description: `${name} (Cobro recurrente de suscripción)`,
      amount,
      category,
      date: new Date().toISOString().split('T')[0],
      paymentMethod: cardId ? 'card' : 'other',
      cardId,
      isSubscription: true
    });
  };

  const handleRemoveSub = (id: string) => {
    setSubscriptions((prev) => prev.filter((sub) => sub.id !== id));
  };

  // Expense additions
  const handleAddExpense = (newExp: Omit<Expense, 'id'>) => {
    const fullExpense: Expense = {
      id: `exp-${Date.now()}`,
      ...newExp
    };
    setExpenses((prev) => [fullExpense, ...prev]);
  };

  const handleRemoveExpense = (id: string) => {
    setExpenses((prev) => prev.filter((exp) => exp.id !== id));
  };

  // --- STATS AND SUMMATIONS ---
  const totalOutflows = expenses.reduce((sum, item) => sum + item.amount, 0);

  const monthlyExpensesSum = expenses
    .filter((exp) => exp.date.startsWith(currentMonth))
    .reduce((sum, item) => sum + item.amount, 0);

  const salarySpentPercent = salary > 0 ? (monthlyExpensesSum / salary) * 100 : 0;

  const activeSubMonthlyDrain = subscriptions.reduce((sum, s) => {
    return sum + (s.billingCycle === 'monthly' ? s.amount : s.amount / 12);
  }, 0);

  // Budget safety alerts
  const categorySpends = expenses.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + item.amount;
    return acc;
  }, {} as Record<string, number>);

  const activeAlertsCount = budgets.filter((b) => {
    const spend = categorySpends[b.category] || 0;
    return spend > b.limit;
  }).length;

  // State Import Handler
  const handleImportState = () => {
    setImportError('');
    setImportSuccess(false);

    try {
      const parsed = JSON.parse(importJsonText);
      if (
        parsed.expenses && 
        Array.isArray(parsed.expenses) &&
        parsed.cards &&
        Array.isArray(parsed.cards) &&
        parsed.subscriptions &&
        Array.isArray(parsed.subscriptions) &&
        parsed.budgets &&
        Array.isArray(parsed.budgets)
      ) {
        setExpenses(parsed.expenses);
        setCards(parsed.cards);
        setSubscriptions(parsed.subscriptions);
        setBudgets(parsed.budgets);
        if (parsed.salary) setSalary(parsed.salary);
        setImportSuccess(true);
        setImportJsonText('');
        setTimeout(() => setIsDataPanelOpen(false), 1200);
      } else {
        setImportError('La estructura del JSON debe contener arreglos para expenses, cards, subscriptions, y budgets.');
      }
    } catch (e) {
      setImportError('Estructura de JSON inválida. Por favor, revisa el formato correctamente.');
    }
  };

  // State Export trigger
  const exportStateString = JSON.stringify({
    expenses,
    cards,
    subscriptions,
    budgets,
    salary
  }, null, 2);  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col transition-colors pb-10 print:bg-white print:pb-0">
      
      {/* HEADER BAR */}
      <header className="bg-white border-b border-slate-200 py-3.5 px-4 sm:px-6 md:sticky md:top-0 z-45 shadow-sm shrink-0 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl font-display shrink-0">
              N
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-800 tracking-tight font-display flex items-center flex-wrap gap-1.5 leading-none">
                NóminaSegura
                <span className="text-[9px] sm:text-[10px] bg-indigo-50 font-bold text-indigo-750 px-1.5 py-0.5 rounded-full border border-indigo-100">
                  COP v2.4
                </span>
              </h1>
              <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 sm:mt-1">Control Inteligente de Nómina, Gastos y Suscripciones</p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2.5 sm:gap-3">
            {/* Action Buttons */}
            <button
              id="header-ios-setup-btn"
              onClick={() => setShowIOSPrompt(!showIOSPrompt)}
              className={`flex items-center gap-1.5 px-2.5 py-2 sm:px-3 sm:py-2.5 rounded-xl text-[10px] sm:text-xs font-semibold border transition-all cursor-pointer ${
                showIOSPrompt 
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm' 
                  : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-150 text-emerald-800'
              }`}
              title="Instrucciones para instalar en iPhone"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-650 animate-pulse shrink-0" />
              <span>Modo App iPhone</span>
            </button>

            <button
              id="header-backup-btn"
              onClick={() => setIsDataPanelOpen(!isDataPanelOpen)}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-50 hover:bg-slate-150 border border-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-700 transition-colors cursor-pointer shrink-0"
              title="Respaldar / Importar Datos"
            >
              <Database className="w-4.5 h-4.5" />
            </button>

            <button
              id="header-statement-btn"
              onClick={() => setIsReportOpen(true)}
              className="flex items-center gap-1.5 sm:gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl text-[10px] sm:text-xs font-semibold border border-indigo-150 transition-all cursor-pointer text-nowrap"
            >
              <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-650" />
              Extracto Mensual
            </button>
          </div>
        </div>
      </header>

      {/* DASHBOARD STATISTICS OVERVIEW AREA */}
      <section className="bg-white border-b border-slate-200 px-4 py-4 sm:px-6 sm:py-6 print:hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-2xl sm:rounded-3xl p-5 sm:p-6 text-white shadow-lg shadow-indigo-100 relative overflow-hidden flex flex-col justify-between group transition-transform hover:-translate-y-0.5">
            <div className="relative z-10">
              <div className="flex justify-between items-center text-indigo-100">
                <span className="text-[10px] uppercase font-bold tracking-wider">Nómina Recibida (Sueldo)</span>
                <TrendingUp className="w-5 h-5 text-indigo-250" />
              </div>
              <h2 className="text-xl sm:text-2.5xl font-bold font-mono mt-2 truncate">{formatCOP(salary)}</h2>
              <p className="text-xs text-indigo-200 mt-1 font-medium">Asignación Mensual</p>
            </div>
            <div className="mt-4 flex justify-between items-end relative z-10">
              <span className="text-[10px] text-indigo-200/80 font-mono tracking-wider">ESTADO DE CUENTA</span>
              <div className="w-8 h-5 bg-white/20 rounded"></div>
            </div>
            <div className="absolute -right-4 -top-4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          </div>

          <div className="bg-rose-50 border border-rose-100 rounded-2xl sm:rounded-3xl p-5 sm:p-6 flex flex-col justify-between transition-transform hover:-translate-y-0.5">
            <div>
              <div className="flex justify-between items-center text-rose-500">
                <span className="text-[10px] uppercase font-bold tracking-wider text-rose-800">Gastos del Mes (Mayo)</span>
                <Calendar className="w-5 h-5 text-rose-500" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold font-mono text-rose-900 mt-2">{formatCOP(monthlyExpensesSum)}</h3>
            </div>
            <p className="text-xs text-rose-600 font-semibold mt-3">{expenses.filter(e => e.date.startsWith('2026-05')).length} movimientos este mes</p>
          </div>

          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl sm:rounded-3xl p-5 sm:p-6 flex flex-col justify-between transition-transform hover:-translate-y-0.5">
            <div>
              <div className="flex justify-between items-center text-emerald-500">
                <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-800">Fijos / Suscripciones</span>
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold font-mono text-emerald-950 mt-2">
                {formatCOP(activeSubMonthlyDrain)}/mes
              </h3>
            </div>
            <p className="text-xs text-emerald-600 font-semibold mt-3">{subscriptions.length} servicios activos</p>
          </div>

          <div className={`rounded-2xl sm:rounded-3xl p-5 sm:p-6 flex flex-col justify-between transition-transform hover:-translate-y-0.5 border ${
            salary - monthlyExpensesSum < 0 
              ? 'bg-rose-50 border-rose-150 text-rose-900' 
              : 'bg-emerald-55 bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}>
            <div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] uppercase font-bold tracking-wider">
                  Nómina No Consumida (Disponible)
                </span>
                <TrendingDown className="w-5 h-5" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold font-mono mt-2">{formatCOP(salary - monthlyExpensesSum)}</h3>
            </div>
            <p className="text-xs font-semibold mt-3">
              {salary - monthlyExpensesSum < 0 ? 'Exceso presupuestario' : 'Control libre seguro'}
            </p>
          </div>
        </div>
      </section>

      {/* DASHBOARD TAB NAVIGATOR */}
      <div className="bg-slate-50 border-b border-slate-150 px-4 py-2 sm:px-6 sm:py-2.5 md:sticky md:top-[73px] z-40 print:hidden">
        <div className="max-w-7xl mx-auto flex items-center justify-between overflow-x-auto gap-3 scrollbar-none">
          <nav className="flex space-x-1 shrink-0">
            <button
              id="tab-dashboard"
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all text-nowrap cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
              }`}
            >
              <Layers className="w-4 h-4" />
              Registros de Nómina
            </button>

            <button
              id="tab-charts"
              onClick={() => setActiveTab('charts')}
              className={`px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all text-nowrap cursor-pointer ${
                activeTab === 'charts'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              Hábitos Financieros
            </button>

            <button
              id="tab-cards"
              onClick={() => setActiveTab('cards')}
              className={`px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all text-nowrap cursor-pointer ${
                activeTab === 'cards'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
              }`}
            >
              <CardIcon className="w-4 h-4" />
              Tarjetas y Fijos
            </button>

            <button
              id="tab-savings"
              onClick={() => setActiveTab('savings')}
              className={`px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all text-nowrap cursor-pointer ${
                activeTab === 'savings'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Metas de Presupuesto
            </button>
          </nav>

          <span className="text-[10px] bg-emerald-50 text-emerald-800 font-semibold px-2 py-1 rounded-lg border border-emerald-100 flex items-center gap-1 text-nowrap select-none">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping shrink-0" />
            Control en Pesos Colombianos (COP)
          </span>
        </div>
      </div>

      {/* APPLE IPHONE NATIVE OPTIMIZATION DRAWER */}
      {showIOSPrompt && (
        <section className="bg-indigo-900 text-white border-b border-indigo-950 p-6 animate-fade-in print:hidden">
          <div className="max-w-2xl mx-auto">
            <div className="flex justify-between items-center border-b border-indigo-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="text-xl">📲</span>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-tight">Experiencia de App Nativa en iOS de Apple</h3>
                  <p className="text-[10px] text-indigo-200">Convierte NóminaSegura en un aplicativo independiente en tu iPhone</p>
                </div>
              </div>
              <button
                onClick={() => setShowIOSPrompt(false)}
                className="text-indigo-300 hover:text-white text-xs font-bold bg-white/10 px-3 py-1 rounded-lg transition-colors cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="space-y-3.5">
                <p className="text-xs text-indigo-100 leading-relaxed">
                  Esta aplicación soporta el <strong className="text-white">estándar iOS Progressive Web App (PWA)</strong>. Al guardarla en la pantalla de inicio de tu iPhone, obtendrás:
                </p>
                
                <ul className="space-y-2 text-xs text-indigo-200">
                  <li className="flex items-center gap-2 font-medium">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full shrink-0" />
                    Diseño a pantalla completa (sin barra de direcciones de Safari)
                  </li>
                  <li className="flex items-center gap-2 font-medium">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full shrink-0" />
                    Desplazamiento optimizado a 120Hz para iOS de alta fluidez
                  </li>
                  <li className="flex items-center gap-2 font-medium">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full shrink-0" />
                    Persistencia segura de tus finanzas en almacenamiento local en hardware
                  </li>
                </ul>

                <div className="pt-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-300 bg-indigo-950/40 px-2 py-1 rounded-md border border-indigo-800">
                     Cargado: apple-web-app-capable
                  </span>
                </div>
              </div>

              {/* Step checklist for iPhone */}
              <div className="bg-white/5 rounded-2xl p-4.5 border border-white/10 space-y-3">
                <h4 className="text-xs font-bold text-indigo-100 uppercase tracking-wider">Cómo instalar en tu iPhone:</h4>
                
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-indigo-800 text-white flex items-center justify-center text-xs font-bold shrink-0">
                      1
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">Navega en Safari</p>
                      <p className="text-[10px] text-indigo-200">Abre este enlace de desarrollo directamente en el navegador de Safari de tu Apple iPhone</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-indigo-800 text-white flex items-center justify-center text-xs font-bold shrink-0">
                      2
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white flex items-center gap-1">
                        Presiona el botón de 'Compartir' de Safari 
                        <span className="text-sm">⎋</span>
                      </p>
                      <p className="text-[10px] text-indigo-200">El ícono circular de la flecha hacia arriba ubicado en la barra inferior de Safari</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-indigo-800 text-white flex items-center justify-center text-xs font-bold shrink-0">
                      3
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">"Agregar a Inicio"</p>
                      <p className="text-[10px] text-indigo-200">Selecciona "Agregar a pantalla de inicio" de la lista y confirma. ¡Es todo!</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* BACKUP DATA PANEL / MOBILE TRANSIT DRAWER */}
      {isDataPanelOpen && (
        <section className="bg-white border-b border-slate-150 p-6 animate-fade-in print:hidden">
          <div className="max-w-xl mx-auto space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-slate-800">Exportar o Importar tu Libro Contable de Nómina</h3>
              <button
                onClick={() => setIsDataPanelOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-semibold hover:underline"
              >
                Cerrar
              </button>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Tus finanzas y nóminas se guardan de manera privada y directa en tu navegador de celular. Puedes copiar el texto de respaldo aquí abajo para transferirlo a otra computadora o celular de forma inmediata.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="block text-slate-400 text-[10px] uppercase font-bold mb-1.5">Cadena de Respaldo para Copiar</span>
                <textarea
                  readOnly
                  rows={4}
                  value={exportStateString}
                  onClick={(e) => (e.target as any).select()}
                  className="w-full text-[10px] font-mono p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none select-all h-28 resize-none"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(exportStateString);
                    alert('¡Copiado al portapapeles!');
                  }}
                  className="mt-1.5 text-xs text-indigo-650 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Copiar cadena JSON
                </button>
              </div>

              <div>
                <span className="block text-slate-400 text-[10px] uppercase font-bold mb-1.5">Importar Datos de Respaldo</span>
                <textarea
                  rows={4}
                  value={importJsonText}
                  onChange={(e) => setImportJsonText(e.target.value)}
                  placeholder="Pega el contenido JSON de respaldo aquí..."
                  className="w-full text-[10px] font-mono p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white h-28 resize-none"
                />
                <button
                  onClick={handleImportState}
                  className="w-full h-9 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold mt-1.5 tracking-wider uppercase transition-colors flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Sincronizar Datos
                </button>
                {importSuccess && <p className="text-emerald-600 text-center text-xs font-bold mt-1">¡Datos importados con éxito!</p>}
                {importError && <p className="text-rose-500 text-xs mt-1 font-medium">{importError}</p>}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* MAIN CONTENT WORKSPACE */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 print:p-0 print:m-0">
        
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            
            {/* NOTIFICACIONES Y VENCIMIENTOS INTELIGENTES */}
            <NotificationsPanel
              expenses={expenses}
              cards={cards}
              subscriptions={subscriptions}
              budgets={budgets}
              salary={salary}
            />
            
            {/* PANEL DE CONTROL DE NÓMINA Y SUELDO */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl" />
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 tracking-tight font-display flex items-center gap-2">
                    <span className="text-xl">💰</span>
                    Mi Control de Nómina Mensual
                  </h3>
                  <p className="text-xs text-slate-450">
                    Calcula la distribución de tu sueldo para este ciclo de pago de nómina.
                  </p>
                </div>
                
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-150 flex items-center gap-3.5 shrink-0">
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-450">Establecer Sueldo Mensual</span>
                    {isEditingSalary ? (
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm font-semibold text-slate-650">$</span>
                        <input
                          type="number"
                          value={tempSalary}
                          onChange={(e) => setTempSalary(Number(e.target.value))}
                          className="w-28 text-sm h-8 bg-white border border-slate-200 rounded-lg px-2 text-right focus:outline-none"
                        />
                        <button
                          onClick={() => {
                            if (tempSalary > 0) {
                              setSalary(tempSalary);
                              setIsEditingSalary(false);
                            }
                          }}
                          className="px-2.5 py-1 bg-emerald-600 rounded-lg text-white font-bold text-xs cursor-pointer"
                        >
                          ✓
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end gap-1.5 mt-0.5">
                        <p className="text-base font-extrabold text-slate-800 font-mono">{formatCOP(salary)}</p>
                        <button
                          onClick={() => {
                            setTempSalary(salary);
                            setIsEditingSalary(true);
                          }}
                          className="text-[10px] text-indigo-600 hover:underline font-semibold cursor-pointer"
                        >
                          (Editar)
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Progress and indicators */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center border-t border-slate-100 pt-6">
                <div className="md:col-span-8 space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-500">Saldo Consumido vs Sueldo Restante</span>
                    <span className={`${salarySpentPercent > 80 ? 'text-rose-600 font-bold' : 'text-slate-700'}`}>
                      {formatCOP(monthlyExpensesSum)} ({salarySpentPercent.toFixed(1)}%) de {formatCOP(salary)}
                    </span>
                  </div>
                  
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                    <div
                      className={`h-full rounded-l-full transition-all duration-500 ${
                        salarySpentPercent > 90 ? 'bg-rose-500' : salarySpentPercent > 70 ? 'bg-amber-400' : 'bg-indigo-600'
                      }`}
                      style={{ width: `${Math.min(salarySpentPercent, 100)}%` }}
                    />
                    <div
                      className="h-full bg-slate-200 transition-all duration-550"
                      style={{ width: `${100 - Math.min(salarySpentPercent, 100)}%` }}
                    />
                  </div>
                  
                  <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                    <span>{salarySpentPercent > 100 ? '¡Excediste tu sueldo de nómina!' : `${Math.round(Math.max(0, 100 - salarySpentPercent))}% de reserva disponible`}</span>
                    <span>Saldo Libre: {formatCOP(salary - monthlyExpensesSum)}</span>
                  </div>
                </div>
                
                <div className="md:col-span-4 bg-emerald-50/50 border border-emerald-100/70 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-emerald-800">Ahorro del Mes</span>
                    <p className="text-lg font-extrabold text-emerald-900 font-mono mt-0.5">
                      {formatCOP(Math.max(0, salary - monthlyExpensesSum))}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-emerald-800">Tasa de Ahorro</span>
                    <p className="text-sm font-bold text-emerald-700 mt-0.5">
                      {Math.max(0, 100 - salarySpentPercent).toFixed(0)}%
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Expense ledger, Search and AI Add Form */}
            <ExpenseTrackerSection
              expenses={expenses}
              cards={cards}
              onAddExpense={handleAddExpense}
              onRemoveExpense={handleRemoveExpense}
            />
          </div>
        )}

        {activeTab === 'charts' && (
          <div className="space-y-6 animate-fade-in">
            {/* Detailed charts */}
            <AnalyticsSection
              expenses={expenses}
              budgets={budgets}
            />
          </div>
        )}

        {activeTab === 'cards' && (
          <div className="space-y-6 animate-fade-in">
            {/* Credit Cards and Subscriptions */}
            <CardsAndSubsSection
              cards={cards}
              subscriptions={subscriptions}
              expenses={expenses}
              onAddCard={handleAddCard}
              onRemoveCard={handleRemoveCard}
              onAddSub={handleAddSub}
              onRemoveSub={handleRemoveSub}
            />
          </div>
        )}

        {activeTab === 'savings' && (
          <div className="space-y-6 animate-fade-in">
            {/* Set Budget limits */}
            <BudgetSection
              budgets={budgets}
              onAddBudget={handleAddBudget}
              onRemoveBudget={handleRemoveBudget}
            />
          </div>
        )}

      </main>

      {/* GLOBAL MODALS (PDF Statement Generation) */}
      <ReportModal
        expenses={expenses}
        credits={cards}
        subscriptions={subscriptions}
        budgets={budgets}
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
      />

      {/* QUICK ACCESS FLOATING BOTTOM SHEET (NEOBANK FEEL Nequi / Nu / Lulo) */}
      <QuickActionModal
        isOpen={isQuickActionOpen}
        onClose={() => setIsQuickActionOpen(false)}
        cards={cards}
        onAddExpense={handleAddExpense}
        onAddCard={handleAddCard}
        onAddSub={handleAddSub}
        onAddBudget={handleAddBudget}
      />

      {/* FLOATING ACTION BUTTON (FAB) FOR ACCESSIBILITY ON SMALL & LARGE DEVICES */}
      <div className="fixed bottom-6 right-6 z-45 print:hidden">
        <button
          id="neobank-fab"
          onClick={() => setIsQuickActionOpen(true)}
          className="relative group flex items-center gap-2 px-4.5 py-4 bg-gradient-to-r from-purple-650 via-[#d6007d] to-indigo-700 hover:from-purple-700 hover:to-indigo-800 text-white rounded-full shadow-2xl hover:shadow-purple-500/30 transition-all duration-300 active:scale-95 hover:scale-105 select-none cursor-pointer border border-white/10"
          title="Nueva Transacción o Cuenta"
        >
          {/* Ambient active pulsating glow */}
          <span className="absolute -inset-1 rounded-full bg-gradient-to-r from-emerald-400 via-purple-500 to-pink-500 opacity-20 blur-sm group-hover:opacity-40 transition-opacity animate-pulse" />
          
          <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-white shrink-0 font-bold backdrop-blur-md">
            <Plus className="w-4 h-4 text-white font-bold stroke-[3px]" />
          </div>
          
          <span className="text-xs font-extrabold tracking-tight pr-1 font-display">
            Agregar
          </span>
        </button>
      </div>

      {/* STATUS BAR FOOTER */}
      <footer className="mt-auto bg-white border-t border-slate-200 px-6 py-4.5 flex flex-col sm:flex-row justify-between items-center text-[11px] font-semibold text-slate-400 gap-4 print:hidden">
        <div className="flex gap-6 uppercase tracking-widest">
          <span>Updated just now</span>
          <span className="text-indigo-650 flex items-center gap-1">
            <span className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse" />
            VaultSync systems active
          </span>
        </div>
        <div className="flex gap-4">
          <span>Privacy Enclave</span>
          <span>Support</span>
          <span className="text-slate-800">v2.4.1</span>
        </div>
      </footer>

    </div>
  );
}
