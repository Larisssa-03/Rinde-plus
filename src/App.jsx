import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signOut,
  updateProfile
} from 'firebase/auth';
import { getFirestore, doc, onSnapshot, setDoc } from 'firebase/firestore';
import {
  Plus,
  User,
  Landmark,
  Wallet,
  Layers,
  CheckCircle2,
  ArrowRight,
  ArrowDown,
  ArrowLeftRight,
  ArrowDownLeft,
  Search,
  Trash2,
  Pencil,
  X,
  Calendar,
  LogOut,
  Settings,
  Utensils,
  Bus,
  BookOpen,
  Sparkles,
  Home,
  Repeat,
  Heart,
  Shirt,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Check,
  Target,
  PiggyBank,
  SlidersHorizontal,
  RotateCcw,
  MessageCircle,
  Mail
} from 'lucide-react';

// ==================== FIREBASE CONFIG ====================
const firebaseConfig = {
  apiKey: "AIzaSyCsWt8k1Vm0RG5PckPqUhMAzp12NeQ5YG4",
  authDomain: "rinde-plus-v1.firebaseapp.com",
  projectId: "rinde-plus-v1",
  storageBucket: "rinde-plus-v1.firebasestorage.app",
  messagingSenderId: "509855637412",
  appId: "1:509855637412:web:fcea9cedc6d9ff86d92b31"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const APP_ID = 'rinde-plus-v1';

// ==================== SUPPORT LINKS ====================
const SUPPORT_WHATSAPP = '50768798766';
const SUPPORT_EMAIL = 'contactorindeplus@gmail.com';

// ==================== CONSTANTS & HELPERS ====================
const CATEGORIES = [
  { id: 'Comida', icon: Utensils },
  { id: 'Transporte', icon: Bus },
  { id: 'Estudios', icon: BookOpen },
  { id: 'Salidas', icon: Sparkles },
  { id: 'Casa', icon: Home },
  { id: 'Suscripciones', icon: Repeat },
  { id: 'Salud', icon: Heart },
  { id: 'Ropa', icon: Shirt },
  { id: 'Otros', icon: MoreHorizontal }
];

const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'Dólar estadounidense (USD)' },
  { code: 'CAD', symbol: '$', label: 'Dólar canadiense (CAD)' },
  { code: 'MXN', symbol: '$', label: 'Peso mexicano (MXN)' },
  { code: 'EUR', symbol: '€', label: 'Euro (EUR)' },
  { code: 'COP', symbol: '$', label: 'Peso colombiano (COP)' }
];

const POCKET_STYLES = [
  { bg: 'bg-blue-50', text: 'text-blue-700', bar: 'bg-blue-700' },
  { bg: 'bg-emerald-50', text: 'text-emerald-700', bar: 'bg-emerald-600' },
  { bg: 'bg-amber-50', text: 'text-amber-700', bar: 'bg-amber-500' },
  { bg: 'bg-purple-50', text: 'text-purple-700', bar: 'bg-purple-600' },
  { bg: 'bg-rose-50', text: 'text-rose-700', bar: 'bg-rose-500' }
];

const DEFAULT_USER_DATA = {
  currency: 'USD',
  dailyBudgetConfig: {
    enabled: true,
    mode: 'auto', // 'auto' | 'manual'
    manualAmount: 25
  },
  accounts: [
    { id: 'acc_papa', name: 'Cuenta Papá', type: 'Banco' },
    { id: 'acc_principal', name: 'Cuenta Principal', type: 'Banco' },
    { id: 'acc_efectivo', name: 'Efectivo', type: 'Cartera' }
  ],
  pockets: [
    { id: 'pck_papa', name: 'Papá', description: 'Internet y gastos generales', defaultAccountId: 'acc_papa', colorIdx: 0, includeInDailyBudget: true },
    { id: 'pck_beca', name: 'Beca', description: 'Comida, ropa y ahorro', defaultAccountId: 'acc_principal', colorIdx: 1, includeInDailyBudget: false },
    { id: 'pck_propio', name: 'Propio / Trabajos', description: 'Libre o ahorro', defaultAccountId: 'acc_principal', colorIdx: 2, includeInDailyBudget: true },
    { id: 'pck_mama', name: 'Mamá / U', description: 'Gastos de la U y ahorro', defaultAccountId: 'acc_efectivo', colorIdx: 3, includeInDailyBudget: false },
    { id: 'pck_ahorro', name: 'Ahorro', description: 'Emergencias y metas', defaultAccountId: 'acc_efectivo', colorIdx: 4, includeInDailyBudget: false }
  ],
  transactions: [
    { id: 'tx_1', type: 'ingreso', amount: 300, category: 'Otros', pocketId: 'pck_papa', accountId: 'acc_papa', date: '2026-12-01', note: 'Depósito mensual Papá' },
    { id: 'tx_2', type: 'ingreso', amount: 450, category: 'Otros', pocketId: 'pck_beca', accountId: 'acc_principal', date: '2026-12-05', note: 'Pago de beca' },
    { id: 'tx_3', type: 'ingreso', amount: 220, category: 'Otros', pocketId: 'pck_propio', accountId: 'acc_principal', date: '2026-12-10', note: 'Pago trabajo freelance' },
    { id: 'tx_4', type: 'ingreso', amount: 120, category: 'Otros', pocketId: 'pck_mama', accountId: 'acc_principal', date: '2026-12-12', note: 'Transferencia Mamá (U)' },
    { id: 'tx_5', type: 'ingreso', amount: 80, category: 'Otros', pocketId: 'pck_mama', accountId: 'acc_efectivo', date: '2026-12-15', note: 'Efectivo Mamá para pasajes' },
    { id: 'tx_6', type: 'ingreso', amount: 280, category: 'Otros', pocketId: 'pck_ahorro', accountId: 'acc_efectivo', date: '2026-12-16', note: 'Reserva de emergencias' },
    { id: 'tx_7', type: 'gasto', amount: 35.50, category: 'Comida', pocketId: 'pck_beca', accountId: 'acc_principal', date: '2026-12-18', note: 'Supermercado quincenal' },
    { id: 'tx_8', type: 'gasto', amount: 18.00, category: 'Transporte', pocketId: 'pck_mama', accountId: 'acc_efectivo', date: '2026-12-20', note: 'Recarga transporte U' },
    { id: 'tx_9', type: 'gasto', amount: 24.00, category: 'Salidas', pocketId: 'pck_propio', accountId: 'acc_principal', date: '2026-12-22', note: 'Cena con amigos' },
    { id: 'tx_10', type: 'gasto', amount: 42.00, category: 'Ropa', pocketId: 'pck_beca', accountId: 'acc_principal', date: '2026-12-26', note: 'Zapatillas básicas' }
  ],
  fixedPayments: [
    { id: 'fix_internet', name: 'Internet', amount: 15.15, dueDay: 30, pocketId: 'pck_papa', accountId: 'acc_papa', paidMonths: [] }
  ],
  categoryLimits: {
    Comida: 150,
    Transporte: 60,
    Estudios: 80,
    Ropa: 100
  },
  goals: [
    { id: 'goal_1', name: 'Fondo de emergencias', target: 500, saved: 100 }
  ]
};

const getTodayStr = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getMonthKey = (dateObj = new Date()) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
};

const formatMonthLabel = (monthKey) => {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());
};

const formatMoney = (amount, currency = 'USD') => {
  const sym = CURRENCIES.find(c => c.code === currency)?.symbol || '$';
  const val = Number(amount) || 0;
  const abs = Math.abs(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return val < 0 ? `-${sym}${abs}` : `${sym}${abs}`;
};

// ==================== SUBTLE GRID STYLE ====================
const gridBgStyle = {
  backgroundColor: '#ffffff',
  backgroundImage:
    'linear-gradient(to right, rgba(226, 232, 240, 0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(226, 232, 240, 0.55) 1px, transparent 1px)',
  backgroundSize: '24px 24px'
};

// ==================== MAIN APP ====================
export default function App() {
  // Auth & navigation state
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(true);
  const [publicView, setPublicView] = useState('landing'); // 'landing' | 'login' | 'signup'

  // User workspace data synced with Firestore
  const [data, setData] = useState(DEFAULT_USER_DATA);

  // Dashboard navigation
  const [activeTab, setActiveTab] = useState('hoy'); // 'hoy' | 'movimientos' | 'plan' | 'metas'
  const [selectedMonth, setSelectedMonth] = useState(getMonthKey());
  const [selectedCalendarDay, setSelectedCalendarDay] = useState(null);

  // Filters in Movimientos
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('todos');
  const [accountFilter, setAccountFilter] = useState('todas');
  const [pocketFilter, setPocketFilter] = useState('todos');

  // Modals
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txMode, setTxMode] = useState('gasto');
  const [editingTx, setEditingTx] = useState(null);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [manageModalType, setManageModalType] = useState(null); // null | 'bolsillos' | 'cuentas'
  const [fixedModalOpen, setFixedModalOpen] = useState(false);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [fundGoalModal, setFundGoalModal] = useState(null);
  const [dailyConfigOpen, setDailyConfigOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3000);
  };

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (!currentUser) setDataLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Listen to user data in Firestore when authenticated
  useEffect(() => {
    if (!user) return;
    setDataLoading(true);
    const docRef = doc(db, 'artifacts', APP_ID, 'users', user.uid, 'data', 'main');
    const unsubscribe = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const parsed = snap.data();
          setData({
            ...DEFAULT_USER_DATA,
            ...parsed,
            dailyBudgetConfig: {
              ...DEFAULT_USER_DATA.dailyBudgetConfig,
              ...(parsed.dailyBudgetConfig || {})
            }
          });
        } else {
          const starter = { ...DEFAULT_USER_DATA, transactions: [], goals: [] };
          setData(starter);
          setDoc(docRef, starter).catch((err) => console.error('Error initializing user doc:', err));
        }
        setDataLoading(false);
      },
      (err) => {
        console.error('Error leyendo Firestore:', err);
        showToast('Error al sincronizar tus datos', true);
        setDataLoading(false);
      }
    );
    return () => unsubscribe();
  }, [user]);

  const persistData = async (nextData) => {
    setData(nextData);
    if (!user) return;
    try {
      const docRef = doc(db, 'artifacts', APP_ID, 'users', user.uid, 'data', 'main');
      await setDoc(docRef, nextData);
    } catch (err) {
      console.error('Error guardando en Firestore:', err);
      showToast('No se pudo guardar en la nube', true);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setSettingsModalOpen(false);
      setPublicView('landing');
      showToast('Sesión cerrada');
    } catch (err) {
      showToast('Error al cerrar sesión', true);
    }
  };

  // ==================== CALCULATIONS ====================
  const calc = useMemo(() => {
    const accountBalances = {};
    const pocketBalances = {};
    const pocketByAccount = {};

    data.accounts.forEach((a) => { accountBalances[a.id] = 0; });
    data.pockets.forEach((p) => {
      pocketBalances[p.id] = 0;
      pocketByAccount[p.id] = {};
    });

    data.transactions.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'ingreso') {
        if (accountBalances[tx.accountId] !== undefined) accountBalances[tx.accountId] += amt;
        if (pocketBalances[tx.pocketId] !== undefined) {
          pocketBalances[tx.pocketId] += amt;
          pocketByAccount[tx.pocketId][tx.accountId] = (pocketByAccount[tx.pocketId][tx.accountId] || 0) + amt;
        }
      } else if (tx.type === 'gasto') {
        if (accountBalances[tx.accountId] !== undefined) accountBalances[tx.accountId] -= amt;
        if (pocketBalances[tx.pocketId] !== undefined) {
          pocketBalances[tx.pocketId] -= amt;
          pocketByAccount[tx.pocketId][tx.accountId] = (pocketByAccount[tx.pocketId][tx.accountId] || 0) - amt;
        }
      } else if (tx.type === 'transferencia') {
        if (accountBalances[tx.fromAccountId] !== undefined) accountBalances[tx.fromAccountId] -= amt;
        if (pocketBalances[tx.fromPocketId] !== undefined) {
          pocketBalances[tx.fromPocketId] -= amt;
          pocketByAccount[tx.fromPocketId][tx.fromAccountId] = (pocketByAccount[tx.fromPocketId][tx.fromAccountId] || 0) - amt;
        }
        if (accountBalances[tx.toAccountId] !== undefined) accountBalances[tx.toAccountId] += amt;
        if (pocketBalances[tx.toPocketId] !== undefined) {
          pocketBalances[tx.toPocketId] += amt;
          pocketByAccount[tx.toPocketId][tx.toAccountId] = (pocketByAccount[tx.toPocketId][tx.toAccountId] || 0) + amt;
        }
      }
    });

    const totalAccounts = Object.values(accountBalances).reduce((s, v) => s + v, 0);
    const totalPockets = Object.values(pocketBalances).reduce((s, v) => s + v, 0);
    const pendingFixed = data.fixedPayments.filter((f) => !(f.paidMonths || []).includes(selectedMonth));
    const totalUpcoming = pendingFixed.reduce((s, f) => s + Number(f.amount || 0), 0);
    const totalGoals = data.goals.reduce((s, g) => s + Number(g.saved || 0), 0);
    const freeTotal = totalAccounts - totalUpcoming - totalGoals;

    const now = new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const daysLeft = Math.max(1, lastDay - now.getDate() + 1);
    const todayStr = getTodayStr();

    const includedPockets = data.pockets.filter((p) => p.includeInDailyBudget === true);
    const includedPocketIds = new Set(includedPockets.map((p) => p.id));

    const includedPocketsBalance = includedPockets.reduce((s, p) => s + (pocketBalances[p.id] || 0), 0);
    const includedUpcomingFixed = pendingFixed
      .filter((f) => includedPocketIds.has(f.pocketId))
      .reduce((s, f) => s + Number(f.amount || 0), 0);

    const spentTodayInIncluded = data.transactions
      .filter((t) => t.type === 'gasto' && t.date === todayStr && includedPocketIds.has(t.pocketId))
      .reduce((s, t) => s + Number(t.amount || 0), 0);

    const dailyConfig = data.dailyBudgetConfig || DEFAULT_USER_DATA.dailyBudgetConfig;
    const autoDailyAllowance = (includedPocketsBalance - includedUpcomingFixed) / daysLeft;
    const manualDailyAllowance = Number(dailyConfig.manualAmount || 0) - spentTodayInIncluded;
    const dailyAllowance = dailyConfig.mode === 'manual' ? manualDailyAllowance : autoDailyAllowance;

    return {
      accountBalances,
      pocketBalances,
      pocketByAccount,
      totalAccounts,
      totalPockets,
      pendingFixed,
      totalUpcoming,
      totalGoals,
      freeTotal,
      daysLeft,
      dailyAllowance,
      dailyConfig,
      includedPockets,
      spentTodayInIncluded,
      isBalanced: Math.abs(totalAccounts - totalPockets) < 0.01
    };
  }, [data, selectedMonth]);

  const getAccountName = (id) => data.accounts.find((a) => a.id === id)?.name || 'Cuenta';
  const getPocketName = (id) => data.pockets.find((p) => p.id === id)?.name || 'Bolsillo';

  // ==================== HANDLERS: APP ACTIONS ====================
  const handleSaveTx = (tx) => {
    const nextTransactions = tx.id
      ? data.transactions.map((item) => (item.id === tx.id ? { ...item, ...tx } : item))
      : [{ ...tx, id: 'tx_' + Date.now() }, ...data.transactions];
    persistData({ ...data, transactions: nextTransactions });
    setTxModalOpen(false);
    setEditingTx(null);
    showToast(tx.id ? 'Movimiento actualizado' : 'Movimiento guardado');
  };

  const handleEditTx = (tx) => {
    setEditingTx(tx);
    setTxMode(tx.type || 'gasto');
    setTxModalOpen(true);
  };

  const handleDeleteTx = (id) => {
    const next = { ...data, transactions: data.transactions.filter((t) => t.id !== id) };
    persistData(next);
    showToast('Movimiento eliminado');
  };

  const handlePayFixed = (fixed) => {
    const paidMonths = [...(fixed.paidMonths || []), selectedMonth];
    const nextFixed = data.fixedPayments.map((f) => (f.id === fixed.id ? { ...f, paidMonths } : f));
    const newTx = {
      id: 'tx_' + Date.now(),
      type: 'gasto',
      amount: Number(fixed.amount),
      category: 'Suscripciones',
      pocketId: fixed.pocketId,
      accountId: fixed.accountId,
      date: getTodayStr(),
      note: `Pago fijo: ${fixed.name}`
    };
    persistData({
      ...data,
      fixedPayments: nextFixed,
      transactions: [newTx, ...data.transactions]
    });
    showToast(`${fixed.name} marcado como pagado`);
  };

  const handleFilterPocket = (pocketId) => {
    setPocketFilter(pocketId);
    setActiveTab('movimientos');
  };

  const handleChangeMonth = (delta) => {
    const [y, m] = selectedMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setSelectedMonth(getMonthKey(d));
    setSelectedCalendarDay(null);
  };

  const handleTogglePocketInDaily = (pocketId) => {
    const nextPockets = data.pockets.map((p) =>
      p.id === pocketId ? { ...p, includeInDailyBudget: !p.includeInDailyBudget } : p
    );
    persistData({ ...data, pockets: nextPockets });
  };

  const handleResetDemo = () => {
    persistData(DEFAULT_USER_DATA);
    showToast('Datos de prueba restaurados');
  };

  // ==================== RENDER: AUTH GATE ====================
  if (authLoading) {
    return (
      <div style={gridBgStyle} className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-2">
          <span className="inline-block bg-[#e6f636] text-slate-900 font-extrabold text-xl px-3 py-1 rounded-xl">
            Rinde<span className="text-[#1d4ed8]">+</span>
          </span>
          <p className="text-xs font-medium text-slate-500">Cargando tu cuenta...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    if (publicView === 'landing') {
      return (
        <LandingPage
          onGoSignup={() => setPublicView('signup')}
          onGoLogin={() => setPublicView('login')}
        />
      );
    }
    return (
      <AuthPage
        mode={publicView}
        onSwitchMode={(m) => setPublicView(m)}
        onBack={() => setPublicView('landing')}
        showToast={showToast}
      />
    );
  }

  // ==================== RENDER: DASHBOARD ====================
  return (
    <div className="min-h-screen bg-[#f4f6fa] text-slate-900 flex flex-col font-sans">
      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-4 sm:gap-7">
            <button onClick={() => setActiveTab('hoy')} className="focus:outline-none">
              <span className="bg-[#e6f636] text-slate-900 font-extrabold text-lg px-2.5 py-0.5 rounded-lg tracking-tight">
                Rinde<span className="text-[#1d4ed8]">+</span>
              </span>
            </button>
            <nav className="hidden md:flex items-center gap-1">
              {[
                { id: 'hoy', label: 'Hoy' },
                { id: 'movimientos', label: 'Movimientos' },
                { id: 'plan', label: 'Plan' },
                { id: 'metas', label: 'Metas' }
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-sm font-semibold transition-all ${
                    activeTab === t.id
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => { setEditingTx(null); setTxMode('gasto'); setTxModalOpen(true); }}
              className="bg-[#e6f636] hover:brightness-95 active:scale-95 text-slate-900 font-bold text-sm px-4 py-2 rounded-xl shadow-sm flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Apuntar</span>
            </button>
            <button
              onClick={() => setSettingsModalOpen(true)}
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent hover:border-slate-200 transition-colors"
              title="Tu cuenta y configuración"
            >
              <User className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="md:hidden border-t border-slate-100 px-2 py-1.5 flex items-center justify-around bg-white">
          {[
            { id: 'hoy', label: 'Hoy' },
            { id: 'movimientos', label: 'Movimientos' },
            { id: 'plan', label: 'Plan' },
            { id: 'metas', label: 'Metas' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex-1 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === t.id ? 'bg-slate-100 text-slate-900' : 'text-slate-500'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 pb-16">
        {dataLoading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-56 rounded-3xl bg-white border border-slate-200/80" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="h-24 rounded-3xl bg-white border border-slate-200/80" />
              <div className="h-24 rounded-3xl bg-white border border-slate-200/80" />
              <div className="h-24 rounded-3xl bg-white border border-slate-200/80" />
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'hoy' && (
              <TabHoy
                data={data}
                calc={calc}
                selectedMonth={selectedMonth}
                setSelectedCalendarDay={(day) => {
                  setSelectedCalendarDay(day);
                  if (day) {
                    setSearchQuery(day);
                    setActiveTab('movimientos');
                  }
                }}
                getAccountName={getAccountName}
                getPocketName={getPocketName}
                onFilterPocket={handleFilterPocket}
                onOpenManage={setManageModalType}
                onOpenDailyConfig={() => setDailyConfigOpen(true)}
                onPayFixed={handlePayFixed}
                onEditTx={handleEditTx}
                onDeleteTx={handleDeleteTx}
                onGoTab={setActiveTab}
              />
            )}

            {activeTab === 'movimientos' && (
              <TabMovimientos
                data={data}
                selectedMonth={selectedMonth}
                onChangeMonth={handleChangeMonth}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                typeFilter={typeFilter}
                setTypeFilter={setTypeFilter}
                accountFilter={accountFilter}
                setAccountFilter={setAccountFilter}
                pocketFilter={pocketFilter}
                setPocketFilter={setPocketFilter}
                getAccountName={getAccountName}
                getPocketName={getPocketName}
                onEditTx={handleEditTx}
                onDeleteTx={handleDeleteTx}
              />
            )}

            {activeTab === 'plan' && (
              <TabPlan
                data={data}
                selectedMonth={selectedMonth}
                getPocketName={getPocketName}
                onOpenFixedModal={() => setFixedModalOpen(true)}
                onPayFixed={handlePayFixed}
                onDeleteFixed={(id) => {
                  persistData({ ...data, fixedPayments: data.fixedPayments.filter((f) => f.id !== id) });
                  showToast('Pago fijo eliminado');
                }}
                onUpdateLimit={(catId, amount) => {
                  const nextLimits = { ...(data.categoryLimits || {}) };
                  if (!amount || amount <= 0) delete nextLimits[catId];
                  else nextLimits[catId] = amount;
                  persistData({ ...data, categoryLimits: nextLimits });
                  showToast(`Límite de ${catId} actualizado`);
                }}
              />
            )}

            {activeTab === 'metas' && (
              <TabMetas
                data={data}
                onOpenGoalModal={() => setGoalModalOpen(true)}
                onOpenFundModal={(goal) => setFundGoalModal(goal)}
                onDeleteGoal={(id) => {
                  persistData({ ...data, goals: data.goals.filter((g) => g.id !== id) });
                  showToast('Meta eliminada');
                }}
              />
            )}
          </>
        )}
      </main>

      {/* MODALS */}
      {txModalOpen && (
        <TxModal
          data={data}
          initialMode={txMode}
          txToEdit={editingTx}
          onClose={() => { setTxModalOpen(false); setEditingTx(null); }}
          onSave={handleSaveTx}
        />
      )}

      {dailyConfigOpen && (
        <DailyConfigModal
          data={data}
          onClose={() => setDailyConfigOpen(false)}
          onUpdateConfig={(nextConfig) => {
            persistData({ ...data, dailyBudgetConfig: nextConfig });
          }}
          onTogglePocket={handleTogglePocketInDaily}
        />
      )}

      {settingsModalOpen && (
        <SettingsModal
          user={user}
          data={data}
          onClose={() => setSettingsModalOpen(false)}
          onSave={persistData}
          onLogout={handleLogout}
          onResetDemo={handleResetDemo}
          showToast={showToast}
        />
      )}

      {manageModalType && (
        <ManageAccountsPocketsModal
          data={data}
          mode={manageModalType}
          onClose={() => setManageModalType(null)}
          onSave={persistData}
          showToast={showToast}
        />
      )}

      {fixedModalOpen && (
        <FixedPaymentModal
          data={data}
          onClose={() => setFixedModalOpen(false)}
          onSave={(fix) => {
            persistData({
              ...data,
              fixedPayments: [...data.fixedPayments, { ...fix, id: 'fix_' + Date.now(), paidMonths: [] }]
            });
            setFixedModalOpen(false);
            showToast('Pago fijo añadido');
          }}
        />
      )}

      {goalModalOpen && (
        <GoalModal
          onClose={() => setGoalModalOpen(false)}
          onSave={(goal) => {
            persistData({
              ...data,
              goals: [...data.goals, { ...goal, id: 'goal_' + Date.now(), saved: 0 }]
            });
            setGoalModalOpen(false);
            showToast('Meta creada');
          }}
        />
      )}

      {fundGoalModal && (
        <FundGoalModal
          goal={fundGoalModal}
          data={data}
          onClose={() => setFundGoalModal(null)}
          onConfirm={(amt, pocketId, accountId) => {
            const nextGoals = data.goals.map((g) =>
              g.id === fundGoalModal.id ? { ...g, saved: Number(g.saved || 0) + amt } : g
            );
            const newTx = {
              id: 'tx_' + Date.now(),
              type: 'gasto',
              amount: amt,
              category: 'Otros',
              pocketId,
              accountId,
              date: getTodayStr(),
              note: `Ahorro a meta: ${fundGoalModal.name}`
            };
            persistData({
              ...data,
              goals: nextGoals,
              transactions: [newTx, ...data.transactions]
            });
            setFundGoalModal(null);
            showToast(`Apartados ${formatMoney(amt, data.currency)} para ${fundGoalModal.name}`);
          }}
        />
      )}

      {/* TOAST */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-xl text-sm font-semibold flex items-center gap-2 ${
            toast.isError ? 'bg-red-600 text-white' : 'bg-slate-900 text-white'
          }`}
        >
          {toast.isError ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4 text-[#e6f636]" />}
          <span>{toast.msg}</span>
        </div>
      )}
    </div>
  );
}

// ==================== 1. PUBLIC LANDING PAGE ====================
function LandingPage({ onGoSignup, onGoLogin }) {
  const [money, setMoney] = useState(4350);
  const [fixed, setFixed] = useState(1450);
  const [days, setDays] = useState(17);

  const daily = Math.max(0, (money - fixed) / Math.max(1, days));

  const exampleDays = [
    { d: '', c: 0 }, { d: '', c: 0 }, { d: '', c: 0 }, { d: '', c: 0 }, { d: '', c: 0 }, { d: '', c: 0 }, { d: 1, c: 1 },
    { d: 2, c: 2 }, { d: 3, c: 4 }, { d: 4, c: 2 }, { d: 5, c: 0 }, { d: 6, c: 1 }, { d: 7, c: 1 }, { d: 8, c: 2 },
    { d: 9, c: 3 }, { d: 10, c: 4 }, { d: 11, c: 2 }, { d: 12, c: 0 }, { d: 13, c: 1 }, { d: 14, c: 2 }, { d: 15, c: 1 },
    { d: 16, c: 3 }, { d: 17, c: 0, today: true }, { d: 18, c: 0 }, { d: 19, c: 0 }, { d: 20, c: 0 }, { d: 21, c: 0 }, { d: 22, c: 0 },
    { d: 23, c: 0 }, { d: 24, c: 0 }, { d: 25, c: 0 }, { d: 26, c: 0 }, { d: 27, c: 0 }, { d: 28, c: 0 }, { d: 29, c: 0 },
    { d: 30, c: 0 }
  ];

  const heatColor = (c) => {
    if (c === 4) return 'bg-[#1d4ed8] text-white font-bold';
    if (c === 3) return 'bg-blue-500 text-white font-semibold';
    if (c === 2) return 'bg-blue-300 text-slate-900 font-semibold';
    if (c === 1) return 'bg-blue-100 text-blue-800 font-medium';
    return 'bg-white border border-slate-200/80 text-slate-500';
  };

  return (
    <div className="min-h-screen bg-[#f4f6fa] text-slate-900 font-sans">
      <header className="max-w-6xl mx-auto px-5 h-20 flex items-center justify-between">
        <span className="bg-[#e6f636] text-slate-900 font-extrabold text-xl px-3 py-1 rounded-xl tracking-tight">
          Rinde
        </span>
        <button
          onClick={onGoLogin}
          className="text-sm font-bold text-slate-800 hover:text-[#1d4ed8] px-3 py-2 transition-colors"
        >
          Entrar
        </button>
      </header>

      <section className="max-w-6xl mx-auto px-5 pt-10 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] text-slate-900">
            ¿Cuánto puedes gastar hoy y llegar a fin de mes?
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-lg">
            Apunta la beca, lo que te mandan de casa y lo que gastas. Rinde aparta tus pagos fijos y reparte el resto entre los días que faltan.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={onGoSignup}
              className="bg-[#1d4ed8] hover:bg-blue-800 text-white font-bold text-sm sm:text-base px-6 py-3.5 rounded-2xl shadow-sm flex items-center gap-2 transition-all"
            >
              <span>Crear mi cuenta</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onGoLogin}
              className="text-sm sm:text-base font-bold text-slate-800 hover:text-[#1d4ed8] px-3 py-3 transition-colors"
            >
              Ya tengo cuenta
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div style={gridBgStyle} className="rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-5">
            <p className="text-sm font-bold text-slate-800">Pruébalo con tus números</p>
            <div>
              <div className="inline-block bg-[#e6f636] px-5 py-2.5 rounded-2xl shadow-xs">
                <span className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
                  ${daily.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-2">al día, hasta fin de mes</p>
            </div>

            <div className="bg-white/95 rounded-2xl border border-slate-200/80 p-5 space-y-5">
              <div>
                <div className="flex justify-between text-sm font-semibold mb-2">
                  <span className="text-slate-600">Dinero que tienes</span>
                  <span className="text-slate-900 font-bold">${money.toLocaleString('en-US')}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10000}
                  step={50}
                  value={money}
                  onChange={(e) => setMoney(Number(e.target.value))}
                  className="w-full accent-[#1d4ed8] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-semibold mb-2">
                  <span className="text-slate-600">Pagos fijos que faltan</span>
                  <span className="text-slate-900 font-bold">${fixed.toLocaleString('en-US')}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={5000}
                  step={50}
                  value={fixed}
                  onChange={(e) => setFixed(Number(e.target.value))}
                  className="w-full accent-[#1d4ed8] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-semibold mb-2">
                  <span className="text-slate-600">Días que faltan</span>
                  <span className="text-slate-900 font-bold">{days}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={31}
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="w-full accent-[#1d4ed8] cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white border-y border-slate-200/70 py-20">
        <div className="max-w-6xl mx-auto px-5 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-3">
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-400">
              {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((l) => <div key={l}>{l}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {exampleDays.map((item, idx) =>
                item.d === '' ? (
                  <div key={idx} />
                ) : (
                  <div
                    key={idx}
                    className={`h-10 rounded-xl flex items-center justify-center text-xs ${heatColor(item.c)} ${
                      item.today ? 'ring-2 ring-slate-900 font-extrabold' : ''
                    }`}
                  >
                    {item.d}
                  </div>
                )
              )}
            </div>
            <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
              <span>Mes de ejemplo</span>
              <div className="flex items-center gap-1.5">
                <span>Menos gasto</span>
                <span className="w-3 h-3 rounded bg-blue-100" />
                <span className="w-3 h-3 rounded bg-blue-300" />
                <span className="w-3 h-3 rounded bg-blue-500" />
                <span className="w-3 h-3 rounded bg-[#1d4ed8]" />
                <span>Más gasto</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Mira en qué días se te va el dinero
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Cada cuadro es un día: cuanto más oscuro, más gastaste. Toca uno y verás en qué. Si los viernes siempre salen oscuros, ya sabes por dónde empezar.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 max-w-6xl mx-auto px-5 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            El dinero de la renta no se toca
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-lg">
            Registra una vez lo que pagas cada mes. Mientras no lo pagues, ese dinero no cuenta como disponible. Lo mismo con lo que apartas para tus metas.
          </p>
        </div>

        <div className="lg:col-span-6 space-y-2">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm divide-y divide-slate-100">
            {[
              { name: 'Cuarto compartido', day: 'Día 5 de cada mes', amt: '$2,850', icon: Home },
              { name: 'Plan del celular', day: 'Día 18 de cada mes', amt: '$199', icon: Repeat },
              { name: 'Pase de transporte', day: 'Día 25 de cada mes', amt: '$268', icon: Bus }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.name} className="p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1d4ed8] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">{item.day}</p>
                    </div>
                  </div>
                  <p className="font-extrabold text-slate-900">{item.amt}</p>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-slate-400 pl-2">Pagos de ejemplo</p>
        </div>
      </section>

      <footer className="border-t border-slate-200/80 bg-white/60 py-8">
        <div className="max-w-6xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="bg-[#e6f636] text-slate-900 font-extrabold text-base px-2.5 py-0.5 rounded-lg">
            Rinde
          </span>
          <p className="text-xs sm:text-sm text-slate-500">
            Rinde no se conecta a tu banco. Solo guarda lo que tú apuntas.
          </p>
        </div>
      </footer>
    </div>
  );
}

// ==================== 2. AUTH VIEWS ====================
function AuthPage({ mode, onSwitchMode, onBack, showToast }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'signup') {
        if (password.length < 8) {
          setError('La contraseña debe tener al menos 8 caracteres.');
          setLoading(false);
          return;
        }
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() });
        }
        showToast('¡Cuenta creada!');
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(err.message || 'Ocurrió un error al autenticar.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión con Google.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async () => {
    if (!email) {
      setError('Escribe tu correo primero para enviarte el enlace.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      showToast('Te enviamos un correo para restablecer tu contraseña');
    } catch (err) {
      setError('No pudimos enviar el correo de recuperación.');
    }
  };

  return (
    <div style={gridBgStyle} className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <button onClick={onBack} className="bg-[#e6f636] text-slate-900 font-extrabold text-xl px-3 py-1 rounded-xl tracking-tight">
            Rinde<span className="text-[#1d4ed8]">+</span>
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-7 sm:p-8 shadow-sm space-y-5">
          <h1 className="text-2xl font-extrabold text-slate-900">
            {mode === 'signup' ? 'Crea tu cuenta' : 'Entra a tu cuenta'}
          </h1>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Tu nombre</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-[#1d4ed8]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Correo</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-[#1d4ed8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Contraseña</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-[#1d4ed8]"
              />
              {mode === 'signup' && <p className="text-[11px] text-slate-400 mt-1">Al menos 8 caracteres</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#1d4ed8] hover:bg-blue-800 text-white font-bold text-sm shadow-sm transition-colors disabled:opacity-60"
            >
              {loading ? 'Procesando...' : mode === 'signup' ? 'Crear cuenta' : 'Entrar'}
            </button>
          </form>

          <div className="flex items-center gap-3 text-xs text-slate-400">
            <div className="flex-1 h-px bg-slate-200" />
            <span>o</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span>Continuar con Google</span>
          </button>

          <div className="flex items-center justify-between pt-2 text-xs font-semibold">
            {mode === 'signup' ? (
              <button onClick={() => onSwitchMode('login')} className="text-[#1d4ed8] hover:underline">
                Ya tengo cuenta
              </button>
            ) : (
              <>
                <button onClick={() => onSwitchMode('signup')} className="text-[#1d4ed8] hover:underline">
                  Crear una cuenta
                </button>
                <button onClick={handleForgot} className="text-[#1d4ed8] hover:underline">
                  Olvidé mi contraseña
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== 3. TAB: HOY ====================
function TabHoy({
  data,
  calc,
  selectedMonth,
  setSelectedCalendarDay,
  getAccountName,
  getPocketName,
  onFilterPocket,
  onOpenManage,
  onOpenDailyConfig,
  onPayFixed,
  onEditTx,
  onDeleteTx,
  onGoTab
}) {
  const [y, m] = selectedMonth.split('-').map(Number);
  const firstDayOfWeek = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(y, m, 0).getDate();

  const dailySpend = {};
  data.transactions
    .filter((t) => t.type === 'gasto' && t.date?.startsWith(selectedMonth))
    .forEach((t) => {
      const d = parseInt(t.date.split('-')[2], 10);
      dailySpend[d] = (dailySpend[d] || 0) + Number(t.amount || 0);
    });
  const maxSpend = Math.max(1, ...Object.values(dailySpend));
  const todayStr = getTodayStr();

  const recentTx = [...data.transactions].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div style={gridBgStyle} className="lg:col-span-7 rounded-3xl border border-slate-200/90 p-5 sm:p-7 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <p className="text-sm sm:text-base font-medium text-slate-600">
                {calc.dailyConfig.enabled ? 'Hoy puedes gastar' : 'Libre total disponible'}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={onOpenDailyConfig}
                  className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 flex items-center gap-1 transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#1d4ed8]" />
                  <span>{calc.dailyConfig.enabled ? 'Configurar presupuesto del día' : 'Activar presupuesto del día'}</span>
                </button>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full border flex items-center gap-1 ${
                    calc.isBalanced
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {calc.isBalanced ? 'Cuentas = Bolsillos' : 'Revisar cuadre'}
                </span>
              </div>
            </div>

            {calc.dailyConfig.enabled ? (
              <>
                <div className="inline-block bg-[#e6f636] px-4 sm:px-6 py-2 sm:py-3 rounded-2xl mb-3 shadow-xs">
                  <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight">
                    {formatMoney(Math.max(0, calc.dailyAllowance), data.currency)}
                  </h1>
                </div>

                <div className="space-y-1">
                  <p className="text-sm text-slate-500">
                    {calc.dailyConfig.mode === 'manual' ? (
                      <>
                        Tope manual de <strong className="text-slate-900">{formatMoney(calc.dailyConfig.manualAmount, data.currency)}/día</strong>. Hoy llevas gastado <strong className="text-slate-900">{formatMoney(calc.spentTodayInIncluded, data.currency)}</strong> en bolsillos del presupuesto del día.
                      </>
                    ) : (
                      <>
                        Así llegas a fin de mes. Faltan <strong className="text-slate-900">{calc.daysLeft} días</strong>, contando hoy.
                      </>
                    )}
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    Basado en:{' '}
                    {calc.includedPockets.length > 0 ? (
                      <strong className="text-[#1d4ed8]">
                        {calc.includedPockets.map((p) => p.name).join(', ')}
                      </strong>
                    ) : (
                      <span className="text-amber-600">Ningún bolsillo seleccionado</span>
                    )}
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="inline-block bg-slate-900 px-4 sm:px-6 py-2 sm:py-3 rounded-2xl mb-3 shadow-xs">
                  <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight">
                    {formatMoney(calc.freeTotal, data.currency)}
                  </h1>
                </div>
                <p className="text-sm text-slate-500">
                  Presupuesto del día oculto. Puedes reactivarlo cuando quieras desde <strong className="text-slate-800">Activar presupuesto del día</strong>.
                </p>
              </>
            )}
          </div>

          <div className="mt-6 bg-white/95 rounded-2xl border border-slate-200/80 p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 shadow-xs">
            <div>
              <p className="text-xs font-medium text-slate-500 mb-0.5">Tienes</p>
              <p className="text-lg font-bold text-slate-900">{formatMoney(calc.totalAccounts, data.currency)}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 mb-0.5">Pagos por venir</p>
              <p className="text-lg font-bold text-amber-600">{formatMoney(calc.totalUpcoming, data.currency)}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 mb-0.5">En metas</p>
              <p className="text-lg font-bold text-[#1d4ed8]">{formatMoney(calc.totalGoals, data.currency)}</p>
            </div>
          </div>
        </div>

        {/* Heatmap Calendar */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-4">{formatMonthLabel(selectedMonth)}</h2>
            <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-slate-400 mb-2">
              {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((l) => <div key={l}>{l}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: firstDayOfWeek }).map((_, i) => <div key={`b-${i}`} />)}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const spent = dailySpend[day] || 0;
                const ratio = spent / maxSpend;
                const dateKey = `${selectedMonth}-${String(day).padStart(2, '0')}`;
                const isToday = dateKey === todayStr;

                let cls = 'bg-white border border-slate-200/80 text-slate-700';
                if (spent > 0) {
                  if (ratio > 0.7) cls = 'bg-[#1d4ed8] text-white font-bold border border-[#1d4ed8]';
                  else if (ratio > 0.35) cls = 'bg-blue-300 text-slate-900 font-semibold border border-blue-300';
                  else cls = 'bg-blue-100 text-[#1d4ed8] font-semibold border border-blue-200';
                }

                return (
                  <button
                    key={day}
                    onClick={() => setSelectedCalendarDay(dateKey)}
                    title={`${dateKey}: ${formatMoney(spent, data.currency)}`}
                    className={`h-9 rounded-xl flex items-center justify-center text-xs hover:scale-105 transition-transform ${cls} ${
                      isToday ? 'ring-2 ring-slate-900 font-extrabold' : ''
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-1.5 text-xs text-slate-500">
            <span>Menos gasto</span>
            <span className="w-3 h-3 rounded bg-slate-100 border border-slate-200" />
            <span className="w-3 h-3 rounded bg-blue-100" />
            <span className="w-3 h-3 rounded bg-blue-300" />
            <span className="w-3 h-3 rounded bg-[#1d4ed8]" />
            <span>Más gasto</span>
          </div>
        </div>
      </div>

      {/* Bolsillos (Por destino) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#1d4ed8]" />
              Mis Bolsillos (Por destino)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">Toca un bolsillo para ver sus movimientos. Varios bolsillos pueden compartir la misma cuenta.</p>
          </div>
          <button onClick={() => onOpenManage('bolsillos')} className="text-xs font-semibold text-[#1d4ed8] hover:underline shrink-0">
            Gestionar
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.pockets.map((p, idx) => {
            const bal = calc.pocketBalances[p.id] || 0;
            const pct = calc.totalPockets > 0 ? Math.max(0, Math.round((bal / calc.totalPockets) * 100)) : 0;
            const st = POCKET_STYLES[(p.colorIdx ?? idx) % POCKET_STYLES.length];
            const breakdown = Object.entries(calc.pocketByAccount[p.id] || {}).filter(([_, v]) => Math.abs(v) > 0.01);

            return (
              <button
                key={p.id}
                onClick={() => onFilterPocket(p.id)}
                className="text-left bg-white hover:border-[#1d4ed8]/50 hover:shadow-md transition-all rounded-3xl border border-slate-200/90 p-5 flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${st.bg} ${st.text}`}>{p.name}</span>
                      {p.includeInDailyBudget && (
                        <span title="Incluido en el presupuesto del día" className="w-2 h-2 rounded-full bg-[#1d4ed8]" />
                      )}
                    </div>
                    <span className="text-xs font-bold text-slate-400">{pct}%</span>
                  </div>
                  <p className="text-2xl font-extrabold text-slate-900">{formatMoney(bal, data.currency)}</p>
                  <p className="text-xs text-slate-500 mb-3">{p.description}</p>
                </div>
                <div className="space-y-2">
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full ${st.bar} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {breakdown.length > 0 ? (
                      breakdown.map(([accId, v]) => (
                        <span key={accId} className="text-[11px] bg-slate-50 border border-slate-200/80 px-2 py-0.5 rounded-lg text-slate-600">
                          {getAccountName(accId)}: <strong className="text-slate-900">{formatMoney(v, data.currency)}</strong>
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-slate-400">Por defecto: {getAccountName(p.defaultAccountId)}</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Cuentas físicas */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Landmark className="w-5 h-5 text-emerald-600" />
              Dónde está mi dinero (Cuentas reales)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">Compara estos saldos con tu app del banco y tu cartera.</p>
          </div>
          <button onClick={() => onOpenManage('cuentas')} className="text-xs font-semibold text-[#1d4ed8] hover:underline shrink-0">
            Gestionar
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {data.accounts.map((a) => {
            const bal = calc.accountBalances[a.id] || 0;
            const Icon = a.type === 'Cartera' ? Wallet : Landmark;
            return (
              <div key={a.id} className="bg-white rounded-3xl border border-slate-200/90 p-5 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-800">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{a.name}</p>
                    <p className="text-xs text-slate-500">{a.type}</p>
                  </div>
                </div>
                <p className="text-lg font-extrabold text-slate-900">{formatMoney(bal, data.currency)}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">Últimos movimientos</h3>
            <button onClick={() => onGoTab('movimientos')} className="text-xs font-semibold text-[#1d4ed8] hover:underline">Ver todos</button>
          </div>
          {recentTx.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">Aún no tienes movimientos registrados.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentTx.map((tx) => (
                <TxRow
                  key={tx.id}
                  tx={tx}
                  currency={data.currency}
                  getAccountName={getAccountName}
                  getPocketName={getPocketName}
                  onEdit={onEditTx}
                  onDelete={onDeleteTx}
                />
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">Pagos por venir</h3>
            <button onClick={() => onGoTab('plan')} className="text-xs font-semibold text-[#1d4ed8] hover:underline">Ir al plan</button>
          </div>
          {calc.pendingFixed.length === 0 ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center text-sm font-medium text-emerald-700">
              ¡Todos los pagos fijos del mes están pagados!
            </div>
          ) : (
            <div className="space-y-3">
              {calc.pendingFixed.map((f) => (
                <div key={f.id} className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{f.name}</p>
                    <p className="text-xs text-slate-500">
                      {formatMoney(f.amount, data.currency)} · día {f.dueDay} · {getPocketName(f.pocketId)}
                    </p>
                  </div>
                  <button
                    onClick={() => onPayFixed(f)}
                    className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#e6f636] border border-slate-200 text-xs font-bold text-slate-900 flex items-center gap-1 transition-colors shrink-0"
                  >
                    <Check className="w-3.5 h-3.5" /> Ya pagué
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ManageAccountsPocketsModal({ data, mode, onClose, onSave, showToast }) {
  const [newAccName, setNewAccName] = useState('');
  const [newAccType, setNewAccType] = useState('Banco');
  const [newPckName, setNewPckName] = useState('');
  const [newPckDesc, setNewPckDesc] = useState('');
  const [newPckAcc, setNewPckAcc] = useState(
    data.accounts.find((a) => a.id === 'acc_principal')?.id || data.accounts[0]?.id || ''
  );
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [editingDesc, setEditingDesc] = useState('');
  const [editingAccId, setEditingAccId] = useState('');

  const isAccounts = mode === 'cuentas';

  const saveEditName = () => {
    const trimmed = editingName.trim();
    if (!trimmed || !editingId) return;
    if (isAccounts) {
      onSave({
        ...data,
        accounts: data.accounts.map((a) => (a.id === editingId ? { ...a, name: trimmed } : a))
      });
      showToast('Nombre de cuenta actualizado');
    } else {
      onSave({
        ...data,
        pockets: data.pockets.map((p) =>
          p.id === editingId
            ? {
                ...p,
                name: trimmed,
                description: editingDesc.trim(),
                defaultAccountId: editingAccId || p.defaultAccountId
              }
            : p
        )
      });
      showToast('Bolsillo actualizado');
    }
    setEditingId(null);
    setEditingName('');
    setEditingDesc('');
    setEditingAccId('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              {isAccounts ? 'Cuentas físicas' : 'Bolsillos / Destinos'}
            </h3>
            <p className="text-xs text-slate-500">
              {isAccounts
                ? 'Gestiona y renombra las cuentas reales donde está tu dinero.'
                : 'Gestiona tus bolsillos, su descripción y cuáles entran en el presupuesto del día.'}
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          {isAccounts ? (
            <div className="space-y-2">
              {data.accounts.map((a) => (
                <div key={a.id} className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-sm gap-2">
                  {editingId === a.id ? (
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && saveEditName()}
                        className="flex-1 py-1 px-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                        autoFocus
                      />
                      <button type="button" onClick={saveEditName} className="text-xs font-bold bg-[#1d4ed8] text-white px-2.5 py-1 rounded-lg">OK</button>
                      <button type="button" onClick={() => setEditingId(null)} className="text-xs text-slate-500 px-1.5 py-1">Cancelar</button>
                    </div>
                  ) : (
                    <>
                      <span><strong>{a.name}</strong> <span className="text-xs text-slate-400">({a.type})</span></span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => { setEditingId(a.id); setEditingName(a.name); }}
                          className="text-slate-400 hover:text-[#1d4ed8]"
                          title="Renombrar cuenta"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {data.accounts.length > 1 && (
                          <button onClick={() => onSave({ ...data, accounts: data.accounts.filter((x) => x.id !== a.id) })} className="text-slate-300 hover:text-red-500">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ))}
              <div className="flex gap-2 pt-2">
                <input value={newAccName} onChange={(e) => setNewAccName(e.target.value)} placeholder="Nueva cuenta" className="flex-1 py-2 px-3 rounded-xl border border-slate-200 text-sm" />
                <select value={newAccType} onChange={(e) => setNewAccType(e.target.value)} className="py-2 px-2 rounded-xl border border-slate-200 text-xs bg-white">
                  <option value="Banco">Banco</option>
                  <option value="Cartera">Efectivo</option>
                </select>
                <button
                  onClick={() => {
                    if (!newAccName.trim()) return;
                    onSave({ ...data, accounts: [...data.accounts, { id: 'acc_' + Date.now(), name: newAccName.trim(), type: newAccType }] });
                    setNewAccName('');
                    showToast('Cuenta añadida');
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                >
                  + Añadir
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {data.pockets.map((p) => {
                const active = p.includeInDailyBudget === true;
                return (
                  <div key={p.id} className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-sm gap-2">
                    {editingId === p.id ? (
                      <div className="space-y-2 flex-1">
                        <input
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && saveEditName()}
                          placeholder="Nombre del bolsillo"
                          className="w-full py-1.5 px-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                          autoFocus
                        />
                        <input
                          value={editingDesc}
                          onChange={(e) => setEditingDesc(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && saveEditName()}
                          placeholder="Descripción (¿Para qué es?)"
                          className="w-full py-1.5 px-2.5 rounded-lg border border-slate-300 text-xs bg-white"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <select
                            value={editingAccId}
                            onChange={(e) => setEditingAccId(e.target.value)}
                            className="py-1 px-2 rounded-lg border border-slate-300 text-xs bg-white"
                          >
                            {data.accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                          </select>
                          <div className="flex items-center gap-1.5">
                            <button type="button" onClick={saveEditName} className="text-xs font-bold bg-[#1d4ed8] text-white px-3 py-1 rounded-lg">Guardar</button>
                            <button type="button" onClick={() => setEditingId(null)} className="text-xs text-slate-500 px-2 py-1">Cancelar</button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 leading-tight truncate">{p.name}</p>
                          <p className="text-[11px] text-slate-500 truncate">{p.description}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              onSave({
                                ...data,
                                pockets: data.pockets.map((x) =>
                                  x.id === p.id ? { ...x, includeInDailyBudget: !active } : x
                                )
                              })
                            }
                            className={`text-[10px] font-bold px-2 py-1 rounded-lg border transition-colors ${
                              active
                                ? 'bg-blue-50 text-[#1d4ed8] border-blue-200'
                                : 'bg-white text-slate-400 border-slate-200'
                            }`}
                          >
                            {active ? 'En presupuesto' : 'Fuera'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(p.id);
                              setEditingName(p.name);
                              setEditingDesc(p.description || '');
                              setEditingAccId(p.defaultAccountId || data.accounts[0]?.id || '');
                            }}
                            className="text-slate-400 hover:text-[#1d4ed8]"
                            title="Editar bolsillo"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          {data.pockets.length > 1 && (
                            <button onClick={() => onSave({ ...data, pockets: data.pockets.filter((x) => x.id !== p.id) })} className="text-slate-300 hover:text-red-500">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
              <div className="space-y-2 pt-2">
                <div className="flex gap-2">
                  <input value={newPckName} onChange={(e) => setNewPckName(e.target.value)} placeholder="Nuevo bolsillo" className="flex-1 py-2 px-3 rounded-xl border border-slate-200 text-sm" />
                  <select value={newPckAcc} onChange={(e) => setNewPckAcc(e.target.value)} className="py-2 px-2 rounded-xl border border-slate-200 text-xs bg-white">
                    {data.accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </select>
                </div>
                <div className="flex gap-2">
                  <input value={newPckDesc} onChange={(e) => setNewPckDesc(e.target.value)} placeholder="¿Para qué es?" className="flex-1 py-2 px-3 rounded-xl border border-slate-200 text-sm" />
                  <button
                    onClick={() => {
                      if (!newPckName.trim()) return;
                      onSave({
                        ...data,
                        pockets: [
                          ...data.pockets,
                          {
                            id: 'pck_' + Date.now(),
                            name: newPckName.trim(),
                            description: newPckDesc.trim(),
                            defaultAccountId: newPckAcc,
                            colorIdx: data.pockets.length % POCKET_STYLES.length,
                            includeInDailyBudget: false
                          }
                        ]
                      });
                      setNewPckName('');
                      setNewPckDesc('');
                      showToast('Bolsillo añadido (fuera del presupuesto del día)');
                    }}
                    className="px-3 py-2 rounded-xl bg-[#1d4ed8] text-white text-xs font-bold"
                  >
                    + Añadir
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== SHARED: TX ROW ====================
function TxRow({ tx, currency, getAccountName, getPocketName, onEdit, onDelete }) {
  const isIncome = tx.type === 'ingreso';
  const isTransfer = tx.type === 'transferencia';
  const cat = CATEGORIES.find((c) => c.id === tx.category);
  const Icon = isTransfer ? ArrowLeftRight : isIncome ? ArrowDownLeft : cat?.icon || MoreHorizontal;
  const sub = isTransfer
    ? `${getPocketName(tx.fromPocketId)} (${getAccountName(tx.fromAccountId)}) → ${getPocketName(tx.toPocketId)} (${getAccountName(tx.toAccountId)})`
    : `${getPocketName(tx.pocketId)} · ${getAccountName(tx.accountId)}`;

  return (
    <div className="py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900 truncate">{tx.note || (isTransfer ? 'Transferencia' : tx.category)}</p>
          <p className="text-xs text-slate-500 truncate">{sub} · {tx.date}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <p className={`text-sm font-bold ${isIncome ? 'text-emerald-600' : isTransfer ? 'text-[#1d4ed8]' : 'text-slate-900'}`}>
          {isIncome ? '+' : isTransfer ? '' : '-'}{formatMoney(tx.amount, currency)}
        </p>
        <button
          type="button"
          onClick={() => onEdit(tx)}
          className="text-slate-300 hover:text-[#1d4ed8] transition-colors"
          title="Editar"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => onDelete(tx.id)} className="text-slate-300 hover:text-red-500 transition-colors" title="Eliminar">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ==================== 4. TAB: MOVIMIENTOS ====================
function TabMovimientos({
  data,
  selectedMonth,
  onChangeMonth,
  searchQuery,
  setSearchQuery,
  typeFilter,
  setTypeFilter,
  accountFilter,
  setAccountFilter,
  pocketFilter,
  setPocketFilter,
  getAccountName,
  getPocketName,
  onEditTx,
  onDeleteTx
}) {
  const filtered = data.transactions
    .filter((tx) => {
      if (!tx.date?.startsWith(selectedMonth)) return false;
      if (typeFilter !== 'todos' && tx.type !== typeFilter) return false;
      if (accountFilter !== 'todas') {
        if (tx.type === 'transferencia') {
          if (tx.fromAccountId !== accountFilter && tx.toAccountId !== accountFilter) return false;
        } else if (tx.accountId !== accountFilter) return false;
      }
      if (pocketFilter !== 'todos') {
        if (tx.type === 'transferencia') {
          if (tx.fromPocketId !== pocketFilter && tx.toPocketId !== pocketFilter) return false;
        } else if (tx.pocketId !== pocketFilter) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${tx.note || ''} ${tx.category || ''} ${tx.date || ''} ${getPocketName(tx.pocketId || tx.fromPocketId)} ${getAccountName(tx.accountId || tx.fromAccountId)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const totalIn = filtered.filter((t) => t.type === 'ingreso').reduce((s, t) => s + Number(t.amount || 0), 0);
  const totalOut = filtered.filter((t) => t.type === 'gasto').reduce((s, t) => s + Number(t.amount || 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-slate-900">Movimientos</h1>
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-2 py-1">
          <button onClick={() => onChangeMonth(-1)} className="p-1 hover:bg-slate-100 rounded-lg"><ChevronLeft className="w-4 h-4" /></button>
          <span className="text-sm font-semibold text-slate-700 min-w-[130px] text-center">{formatMonthLabel(selectedMonth)}</span>
          <button onClick={() => onChangeMonth(1)} className="p-1 hover:bg-slate-100 rounded-lg"><ChevronRight className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 grid grid-cols-3 gap-4 shadow-sm">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-0.5">Entró</p>
          <p className="text-xl sm:text-2xl font-extrabold text-emerald-600">{formatMoney(totalIn, data.currency)}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 mb-0.5">Salió</p>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900">{formatMoney(totalOut, data.currency)}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 mb-0.5">Diferencia</p>
          <p className="text-xl sm:text-2xl font-extrabold text-[#1d4ed8]">{formatMoney(totalIn - totalOut, data.currency)}</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nota, categoría o día (ej. 2026-12-28)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1d4ed8]"
            />
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl self-start lg:self-auto overflow-x-auto max-w-full">
            {[
              { id: 'todos', label: 'Todos' },
              { id: 'gasto', label: 'Gastos' },
              { id: 'ingreso', label: 'Ingresos' },
              { id: 'transferencia', label: 'Transferencias' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTypeFilter(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  typeFilter === t.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={accountFilter}
            onChange={(e) => setAccountFilter(e.target.value)}
            className="flex-1 py-2 px-3 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="todas">Todas las cuentas</option>
            {data.accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <select
            value={pocketFilter}
            onChange={(e) => setPocketFilter(e.target.value)}
            className="flex-1 py-2 px-3 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="todos">Todos los bolsillos</option>
            {data.pockets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button
            onClick={() => { setSearchQuery(''); setTypeFilter('todos'); setAccountFilter('todas'); setPocketFilter('todos'); }}
            className="text-xs font-semibold text-slate-500 hover:text-[#1d4ed8] px-2 py-2"
          >
            Limpiar
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">No hay movimientos que coincidan con tus filtros.</p>
          ) : (
            filtered.map((tx) => (
              <TxRow
                key={tx.id}
                tx={tx}
                currency={data.currency}
                getAccountName={getAccountName}
                getPocketName={getPocketName}
                onEdit={onEditTx}
                onDelete={onDeleteTx}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== 5. TAB: PLAN ====================
function TabPlan({ data, selectedMonth, getPocketName, onOpenFixedModal, onPayFixed, onDeleteFixed, onUpdateLimit }) {
  const [editingCat, setEditingCat] = useState(null);
  const [limitInput, setLimitInput] = useState('');

  const spendByCat = {};
  data.transactions
    .filter((t) => t.type === 'gasto' && t.date?.startsWith(selectedMonth))
    .forEach((t) => { spendByCat[t.category] = (spendByCat[t.category] || 0) + Number(t.amount || 0); });

  const totalFixed = data.fixedPayments.reduce((s, f) => s + Number(f.amount || 0), 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Plan</h1>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 mb-1">Pagos fijos</h2>
            <p className="text-xs text-slate-500 mb-5">Lo que pagas cada mes. Se aparta hasta que lo marques como pagado.</p>
            <div className="space-y-3">
              {data.fixedPayments.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-4">Sin pagos fijos registrados.</p>
              ) : (
                data.fixedPayments.map((f) => {
                  const isPaid = (f.paidMonths || []).includes(selectedMonth);
                  return (
                    <div key={f.id} className={`flex items-center justify-between gap-3 p-3 rounded-2xl border ${isPaid ? 'bg-emerald-50/60 border-emerald-200' : 'bg-slate-50 border-slate-200/80'}`}>
                      <div>
                        <p className={`text-sm font-bold text-slate-900 ${isPaid ? 'line-through opacity-70' : ''}`}>{f.name}</p>
                        <p className="text-xs text-slate-500">Día {f.dueDay} · {getPocketName(f.pocketId)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{formatMoney(f.amount, data.currency)}</span>
                        {!isPaid ? (
                          <button onClick={() => onPayFixed(f)} className="text-[11px] font-bold bg-[#e6f636] px-2.5 py-1 rounded-lg text-slate-900">Pagar</button>
                        ) : (
                          <span className="text-[11px] font-bold text-emerald-700">Pagado</span>
                        )}
                        <button onClick={() => onDeleteFixed(f.id)} className="text-slate-300 hover:text-red-500"><X className="w-4 h-4" /></button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 space-y-3">
            <div className="flex justify-between text-sm font-bold text-slate-900">
              <span>Total al mes</span>
              <span>{formatMoney(totalFixed, data.currency)}</span>
            </div>
            <button onClick={onOpenFixedModal} className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold text-sm flex items-center justify-center gap-1.5">
              <Plus className="w-4 h-4" /> Añadir pago fijo
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-1">Límites por categoría</h2>
          <p className="text-xs text-slate-500 mb-5">Lo máximo que quieres gastar al mes. Pon solo los que te sirvan.</p>
          <div className="divide-y divide-slate-100">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const limit = data.categoryLimits?.[cat.id] || 0;
              const spent = spendByCat[cat.id] || 0;
              const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
              const isEditing = editingCat === cat.id;

              return (
                <div key={cat.id} className="py-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-[#1d4ed8]" />
                      <span className="text-sm font-semibold text-slate-900">{cat.id}</span>
                    </div>
                    {isEditing ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          value={limitInput}
                          onChange={(e) => setLimitInput(e.target.value)}
                          placeholder="0"
                          className="w-24 px-2 py-1 text-xs rounded-lg border border-slate-300"
                        />
                        <button
                          onClick={() => { onUpdateLimit(cat.id, parseFloat(limitInput)); setEditingCat(null); }}
                          className="text-xs font-bold text-white bg-[#1d4ed8] px-2.5 py-1 rounded-lg"
                        >
                          OK
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        {limit > 0 && <span className="text-xs text-slate-500">{formatMoney(spent, data.currency)} / {formatMoney(limit, data.currency)}</span>}
                        <button
                          onClick={() => { setEditingCat(cat.id); setLimitInput(limit || ''); }}
                          className="text-xs font-semibold text-[#1d4ed8] hover:underline"
                        >
                          {limit > 0 ? 'Editar' : 'Poner límite'}
                        </button>
                      </div>
                    )}
                  </div>
                  {limit > 0 && (
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-500' : 'bg-[#1d4ed8]'}`} style={{ width: `${pct}%` }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== 6. TAB: METAS ====================
function TabMetas({ data, onOpenGoalModal, onOpenFundModal, onDeleteGoal }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-slate-900">Metas</h1>
        <button onClick={onOpenGoalModal} className="bg-[#1d4ed8] hover:bg-blue-800 text-white font-semibold text-sm px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm">
          <Plus className="w-4 h-4" /> Nueva meta
        </button>
      </div>

      {data.goals.length === 0 ? (
        <div style={gridBgStyle} className="rounded-3xl border border-slate-200/90 p-8 sm:p-10 shadow-sm">
          <h2 className="text-2xl font-extrabold text-slate-900 mb-2">¿Para qué quieres ahorrar?</h2>
          <p className="text-sm text-slate-600 max-w-md mb-6">
            Una laptop, el viaje de fin de semestre, un colchón para imprevistos. Lo que apartes deja de contar en tu presupuesto del día.
          </p>
          <button onClick={onOpenGoalModal} className="bg-[#1d4ed8] hover:bg-blue-800 text-white font-semibold text-sm px-5 py-2.5 rounded-xl inline-flex items-center gap-2 shadow-sm">
            <Plus className="w-4 h-4" /> Crear mi primera meta
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {data.goals.map((g) => {
            const pct = Math.min(100, Math.round((Number(g.saved || 0) / Number(g.target || 1)) * 100));
            return (
              <div key={g.id} className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="text-base font-bold text-slate-900">{g.name}</h3>
                    <button onClick={() => onDeleteGoal(g.id)} className="text-slate-300 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                  </div>
                  <p className="text-2xl font-extrabold text-[#1d4ed8]">
                    {formatMoney(g.saved, data.currency)}{' '}
                    <span className="text-xs font-medium text-slate-400">de {formatMoney(g.target, data.currency)}</span>
                  </p>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mt-3">
                    <div className="h-full bg-[#1d4ed8] rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-xs font-semibold text-slate-500 mt-1.5">{pct}% completado</p>
                </div>
                <button onClick={() => onOpenFundModal(g)} className="w-full py-2 rounded-xl bg-slate-100 hover:bg-[#e6f636] text-slate-900 font-bold text-xs transition-colors">
                  + Aportar dinero
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ==================== MODALS ====================
function TxModal({ data, initialMode, txToEdit = null, onClose, onSave }) {
  const principalAccount =
    data.accounts.find((a) => a.id === 'acc_principal') ||
    data.accounts.find((a) => a.name.toLowerCase().includes('principal')) ||
    data.accounts[0];
  const fallbackAccount =
    data.accounts.find((a) => a.id !== principalAccount?.id) || principalAccount;

  const getPocketForAccount = (accountId, preferredId = null) => {
    if (preferredId) {
      const pref = data.pockets.find((p) => p.id === preferredId && p.defaultAccountId === accountId);
      if (pref) return pref.id;
    }

    const normalize = (str = '') =>
      str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    const personalInAccount = data.pockets.find((p) => {
      if (p.defaultAccountId !== accountId) return false;
      const n = normalize(p.name);
      return n.includes('propio') || n.includes('mio');
    });
    if (personalInAccount) return personalInAccount.id;

    const match = data.pockets.find((p) => p.defaultAccountId === accountId);
    return match?.id || data.pockets[0]?.id || '';
  };

  const initialAccountId = txToEdit?.accountId || principalAccount?.id || '';
  const initialPocketId = txToEdit?.pocketId || getPocketForAccount(initialAccountId);

  const initialFromAccountId = txToEdit?.fromAccountId || principalAccount?.id || '';
  const initialFromPocketId = txToEdit?.fromPocketId || getPocketForAccount(initialFromAccountId);

  const initialToAccountId = txToEdit?.toAccountId || fallbackAccount?.id || '';
  const initialToPocketId =
    txToEdit?.toPocketId || getPocketForAccount(initialToAccountId, initialFromPocketId);

  const [mode, setMode] = useState(txToEdit?.type || initialMode);
  const [amount, setAmount] = useState(txToEdit ? String(txToEdit.amount) : '');
  const [category, setCategory] = useState(txToEdit?.category || 'Comida');
  const [pocketId, setPocketId] = useState(initialPocketId);
  const [accountId, setAccountId] = useState(initialAccountId);
  const [fromPocketId, setFromPocketId] = useState(initialFromPocketId);
  const [fromAccountId, setFromAccountId] = useState(initialFromAccountId);
  const [toPocketId, setToPocketId] = useState(initialToPocketId);
  const [toAccountId, setToAccountId] = useState(initialToAccountId);
  const [date, setDate] = useState(txToEdit?.date || getTodayStr());
  const [note, setNote] = useState(txToEdit?.note || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return;
    const base = txToEdit?.id ? { id: txToEdit.id } : {};
    if (mode === 'transferencia') {
      onSave({
        ...base,
        type: 'transferencia',
        amount: amt,
        fromPocketId,
        fromAccountId,
        toPocketId,
        toAccountId,
        date,
        note: note.trim() || 'Transferencia'
      });
    } else {
      onSave({
        ...base,
        type: mode,
        amount: amt,
        category: mode === 'gasto' ? category : 'Otros',
        pocketId,
        accountId,
        date,
        note: note.trim()
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">
            {txToEdit ? 'Editar movimiento' : 'Apuntar movimiento'}
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          <div className="grid grid-cols-3 bg-slate-100 p-1 rounded-2xl gap-1">
            {[
              { id: 'gasto', label: 'Gasté' },
              { id: 'ingreso', label: 'Recibí' },
              { id: 'transferencia', label: 'Mover' }
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  mode === m.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Importe ({data.currency || 'USD'})
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              autoFocus
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full px-4 py-3 text-3xl font-extrabold text-slate-900 rounded-2xl border-2 border-slate-200 focus:outline-none focus:border-[#1d4ed8]"
            />
          </div>

          {mode === 'gasto' && (
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Categoría</label>
              <div className="grid grid-cols-3 gap-2">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`p-2.5 rounded-2xl border flex flex-col items-center gap-1 transition-all ${
                        active
                          ? 'border-[#1d4ed8] bg-blue-50 text-[#1d4ed8] font-bold'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-[11px]">{cat.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {mode !== 'transferencia' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {mode === 'gasto' ? 'Bolsillo (¿De qué fondo?)' : 'Bolsillo destino'}
                </label>
                <select
                  value={pocketId}
                  onChange={(e) => {
                    const nextPck = e.target.value;
                    setPocketId(nextPck);
                    const found = data.pockets.find((p) => p.id === nextPck);
                    if (found?.defaultAccountId) setAccountId(found.defaultAccountId);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {data.pockets.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {mode === 'gasto' ? 'Cuenta (¿De dónde salió?)' : 'Cuenta donde entró'}
                </label>
                <select
                  value={accountId}
                  onChange={(e) => {
                    const nextAcc = e.target.value;
                    setAccountId(nextAcc);
                    setPocketId(getPocketForAccount(nextAcc, pocketId));
                  }}
                  className="w-full py-2.5 px-3 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {data.accounts.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="space-y-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
              <p className="text-xs font-semibold text-slate-500">De dónde sale:</p>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={fromPocketId}
                  onChange={(e) => {
                    const nextPck = e.target.value;
                    setFromPocketId(nextPck);
                    const found = data.pockets.find((p) => p.id === nextPck);
                    if (found?.defaultAccountId) setFromAccountId(found.defaultAccountId);
                  }}
                  className="w-full py-2 px-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  {data.pockets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <select
                  value={fromAccountId}
                  onChange={(e) => {
                    const nextAcc = e.target.value;
                    setFromAccountId(nextAcc);
                    setFromPocketId(getPocketForAccount(nextAcc, fromPocketId));
                  }}
                  className="w-full py-2 px-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  {data.accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
              <div className="flex justify-center">
                <ArrowDown className="w-4 h-4 text-slate-400" />
              </div>
              <p className="text-xs font-semibold text-slate-500">Hacia dónde va:</p>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={toPocketId}
                  onChange={(e) => {
                    const nextPck = e.target.value;
                    setToPocketId(nextPck);
                    const found = data.pockets.find((p) => p.id === nextPck);
                    if (found?.defaultAccountId) setToAccountId(found.defaultAccountId);
                  }}
                  className="w-full py-2 px-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  {data.pockets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <select
                  value={toAccountId}
                  onChange={(e) => {
                    const nextAcc = e.target.value;
                    setToAccountId(nextAcc);
                    setToPocketId(getPocketForAccount(nextAcc, toPocketId));
                  }}
                  className="w-full py-2 px-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  {data.accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Día</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full py-2.5 px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Nota (opcional)</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ej. Almuerzo U"
                className="w-full py-2.5 px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-[#1d4ed8] hover:bg-blue-800 text-white font-bold text-sm shadow-sm transition-colors"
          >
            {txToEdit ? 'Guardar cambios' : 'Guardar'}
          </button>
        </form>
      </div>
    </div>
  );
}

function DailyConfigModal({ data, onClose, onUpdateConfig, onTogglePocket }) {
  const cfg = data.dailyBudgetConfig || DEFAULT_USER_DATA.dailyBudgetConfig;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Configurar presupuesto del día</h3>
            <p className="text-xs text-slate-500">Elige si mostrarlo y qué bolsillos lo afectan.</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 space-y-5">
          <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 cursor-pointer">
            <div>
              <p className="text-sm font-bold text-slate-900">Mostrar "Hoy puedes gastar"</p>
              <p className="text-xs text-slate-500">Si lo apagas, verás tu Libre total.</p>
            </div>
            <input
              type="checkbox"
              checked={cfg.enabled}
              onChange={(e) => onUpdateConfig({ ...cfg, enabled: e.target.checked })}
              className="w-5 h-5 accent-[#1d4ed8] cursor-pointer"
            />
          </label>

          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-600 uppercase tracking-wide">Modo de cálculo</p>
            <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-2xl gap-1">
              <button
                type="button"
                onClick={() => onUpdateConfig({ ...cfg, mode: 'auto' })}
                className={`py-2 rounded-xl text-xs font-bold transition-all ${cfg.mode === 'auto' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
              >
                Automático
              </button>
              <button
                type="button"
                onClick={() => onUpdateConfig({ ...cfg, mode: 'manual' })}
                className={`py-2 rounded-xl text-xs font-bold transition-all ${cfg.mode === 'manual' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
              >
                Tope manual
              </button>
            </div>

            {cfg.mode === 'manual' && (
              <div className="pt-2">
                <label className="block text-xs font-semibold text-slate-500 mb-1">Monto máximo diario</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={cfg.manualAmount}
                  onChange={(e) => onUpdateConfig({ ...cfg, manualAmount: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#1d4ed8]"
                />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-600 uppercase tracking-wide">Bolsillos incluidos en el presupuesto del día</p>
            <p className="text-[11px] text-slate-500">Los gastos de bolsillos desmarcados no descontarán de tu presupuesto de hoy.</p>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {data.pockets.map((p) => (
                <label key={p.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200/90 hover:bg-slate-50 cursor-pointer">
                  <div>
                    <p className="text-sm font-bold text-slate-900 leading-tight">{p.name}</p>
                    <p className="text-[11px] text-slate-500">{p.description}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={p.includeInDailyBudget === true}
                    onChange={() => onTogglePocket(p.id)}
                    className="w-4 h-4 accent-[#1d4ed8] cursor-pointer"
                  />
                </label>
              ))}
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-blue-800 text-white font-bold text-sm transition-colors"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
}

function SettingsModal({ user, data, onClose, onSave, onLogout, onResetDemo, showToast }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Tu cuenta</h3>
            <p className="text-xs text-slate-500 truncate max-w-[220px]">{user?.email || 'Sesión iniciada'}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Moneda</label>
            <select
              value={data.currency || 'USD'}
              onChange={(e) => onSave({ ...data, currency: e.target.value })}
              className="w-full py-2.5 px-3 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1d4ed8]"
            >
              {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
            </select>
            <p className="text-[11px] text-slate-400 mt-1">Cambia el símbolo; los importes no se convierten.</p>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar sesión</span>
          </button>

          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <div>
              <p className="text-xs font-bold text-slate-800">¿Algo no funciona?</p>
              <p className="text-[11px] text-slate-500">Escríbeme si ves un error o tienes una idea.</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent('Hola, te escribo desde Rinde+: ')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Soporte Rinde+')}&body=${encodeURIComponent('Hola, encontré un detalle en Rinde+:\n\n')}`}
                className="py-2 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#1d4ed8] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Correo</span>
              </a>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <button
              onClick={onResetDemo}
              className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reiniciar demo
            </button>
            <button
              onClick={() => {
                onSave({
                  ...data,
                  transactions: [],
                  goals: [],
                  fixedPayments: []
                });
                showToast('Saldos reiniciados a $0.00');
              }}
              className="px-3 py-2 rounded-xl border border-red-200 bg-red-50 text-red-600 text-xs font-bold"
            >
              Dejar en $0
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function FixedPaymentModal({ data, onClose, onSave }) {
  const principalAccountId =
    data.accounts.find((a) => a.id === 'acc_principal')?.id || data.accounts[0]?.id || '';
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDay, setDueDay] = useState(30);
  const [pocketId, setPocketId] = useState(data.pockets[0]?.id || '');
  const [accountId, setAccountId] = useState(principalAccountId);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-900">Añadir pago fijo</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400" /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSave({ name, amount: parseFloat(amount), dueDay: Number(dueDay), pocketId, accountId }); }} className="space-y-3">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Concepto (ej. Internet)" className="w-full py-2.5 px-3 rounded-xl border border-slate-200 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <input required type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Monto" className="py-2.5 px-3 rounded-xl border border-slate-200 text-sm" />
            <input required type="number" min="1" max="31" value={dueDay} onChange={(e) => setDueDay(e.target.value)} placeholder="Día" className="py-2.5 px-3 rounded-xl border border-slate-200 text-sm" />
          </div>
          <select value={pocketId} onChange={(e) => setPocketId(e.target.value)} className="w-full py-2.5 px-3 rounded-xl border border-slate-200 text-sm bg-white">
            {data.pockets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select value={accountId} onChange={(e) => setAccountId(e.target.value)} className="w-full py-2.5 px-3 rounded-xl border border-slate-200 text-sm bg-white">
            {data.accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-[#1d4ed8] text-white font-bold text-sm">Guardar</button>
        </form>
      </div>
    </div>
  );
}

function GoalModal({ onClose, onSave }) {
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-900">Nueva meta</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400" /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSave({ name, target: parseFloat(target) }); }} className="space-y-3">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Laptop nueva" className="w-full py-2.5 px-3 rounded-xl border border-slate-200 text-sm" />
          <input required type="number" step="0.01" value={target} onChange={(e) => setTarget(e.target.value)} placeholder="Objetivo" className="w-full py-2.5 px-3 rounded-xl border border-slate-200 text-sm" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-[#1d4ed8] text-white font-bold text-sm">Crear meta</button>
        </form>
      </div>
    </div>
  );
}

function FundGoalModal({ goal, data, onClose, onConfirm }) {
  const principalAccountId =
    data.accounts.find((a) => a.id === 'acc_principal')?.id || data.accounts[0]?.id || '';
  const [amount, setAmount] = useState('');
  const [pocketId, setPocketId] = useState(data.pockets[0]?.id || '');
  const [accountId, setAccountId] = useState(principalAccountId);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-900">Aportar a {goal.name}</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400" /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onConfirm(parseFloat(amount), pocketId, accountId); }} className="space-y-3">
          <input required type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Monto" className="w-full py-2.5 px-3 rounded-xl border border-slate-200 text-sm" />
          <select value={pocketId} onChange={(e) => setPocketId(e.target.value)} className="w-full py-2.5 px-3 rounded-xl border border-slate-200 text-sm bg-white">
            {data.pockets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select value={accountId} onChange={(e) => setAccountId(e.target.value)} className="w-full py-2.5 px-3 rounded-xl border border-slate-200 text-sm bg-white">
            {data.accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-[#1d4ed8] text-white font-bold text-sm">Confirmar aporte</button>
        </form>
      </div>
    </div>
  );
}
