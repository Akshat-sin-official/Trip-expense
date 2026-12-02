import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  UserCheck,
  ShieldCheck,
  Receipt,
  Handshake,
  Lock,
  Unlock,
  SlidersHorizontal,
  FileSpreadsheet,
} from 'lucide-react';
import { ExpenseItem, FriendPayment, PersonName } from './types';
import {
  INITIAL_EXPENSES,
  INITIAL_PAYMENTS,
  TRIP_META,
} from './data/tripData';
import { PEOPLE, calculateTripSettlement } from './utils/calculations';
import { OverviewTab } from './components/OverviewTab';
import { MyShareTab } from './components/MyShareTab';
import { VerificationTab } from './components/VerificationTab';
import { ExpensesTab } from './components/ExpensesTab';
import { SettlementTab } from './components/SettlementTab';
import { AdminModal } from './components/AdminModal';

type TabId = 'overview' | 'myshare' | 'verify' | 'expenses' | 'settle';

const STORAGE_KEY_EXP = 'vrindavan_trip_expenses_v1';
const STORAGE_KEY_PAY = 'vrindavan_trip_payments_v1';

export function App() {
  const [expenses, setExpenses] = useState<ExpenseItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_EXP);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return INITIAL_EXPENSES;
  });

  const [payments, setPayments] = useState<FriendPayment[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PAY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return INITIAL_PAYMENTS;
  });

  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [selectedPerson, setSelectedPerson] = useState<PersonName>('Abhijit');
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const personParam = params.get('person');
    if (personParam) {
      const matched = PEOPLE.find(
        (p) => p.toLowerCase() === personParam.trim().toLowerCase()
      );
      if (matched) {
        setSelectedPerson(matched);
        setActiveTab('myshare');
      }
    }
    if (params.get('admin') === '1') {
      setIsAdmin(true);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_EXP, JSON.stringify(expenses));
    } catch {
      // ignore
    }
  }, [expenses]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PAY, JSON.stringify(payments));
    } catch {
      // ignore
    }
  }, [payments]);

  const calc = useMemo(
    () => calculateTripSettlement(expenses, payments),
    [expenses, payments]
  );

  const handleSelectPersonFromOverview = (person: PersonName) => {
    setSelectedPerson(person);
    setActiveTab('myshare');
    const url = new URL(window.location.href);
    url.searchParams.set('person', person);
    window.history.replaceState({}, '', url.toString());
  };

  const handleSelectPersonInTab = (person: PersonName) => {
    setSelectedPerson(person);
    const url = new URL(window.location.href);
    url.searchParams.set('person', person);
    window.history.replaceState({}, '', url.toString());
  };

  const handleToggleInclude = (id: string) => {
    setExpenses((prev) =>
      prev.map((e) => (e.id === id ? { ...e, include: !e.include } : e))
    );
  };

  const handleAddExpense = (exp: ExpenseItem) => {
    setExpenses((prev) => [exp, ...prev]);
  };

  const handleAddPayment = (pay: FriendPayment) => {
    setPayments((prev) => [...prev, pay]);
  };

  const handleReset = () => {
    setExpenses(INITIAL_EXPENSES);
    setPayments(INITIAL_PAYMENTS);
    localStorage.removeItem(STORAGE_KEY_EXP);
    localStorage.removeItem(STORAGE_KEY_PAY);
    setAdminModalOpen(false);
  };

  const toggleAdmin = () => {
    if (isAdmin) {
      setIsAdmin(false);
      return;
    }
    const pass = window.prompt(
      'Enter admin passcode (hint: vrindavan) or leave blank if using ?admin=1:'
    );
    if (pass !== null && pass.trim().toLowerCase() === 'vrindavan') {
      setIsAdmin(true);
    }
  };

  const navItems: { id: TabId; label: string; icon: React.ReactNode }[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="h-3.5 w-3.5" />,
    },
    {
      id: 'myshare',
      label: 'My Share',
      icon: <UserCheck className="h-3.5 w-3.5" />,
    },
    {
      id: 'verify',
      label: 'Verify',
      icon: <ShieldCheck className="h-3.5 w-3.5" />,
    },
    {
      id: 'expenses',
      label: 'Expenses',
      icon: <Receipt className="h-3.5 w-3.5" />,
    },
    {
      id: 'settle',
      label: 'Settle Up',
      icon: <Handshake className="h-3.5 w-3.5" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F5] pb-20 text-[#18181B] md:pb-10">
      {/* Flat Spreadsheet Top Bar */}
      <header className="sticky top-0 z-30 border-b border-zinc-300 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center border border-[#0F5132] bg-[#115E59] text-white">
              <FileSpreadsheet className="h-4 w-4" />
            </div>
            <div>
              <h1 className="font-display text-base font-bold leading-tight text-zinc-900 sm:text-lg">
                {TRIP_META.title}
              </h1>
              <p className="text-[11px] font-medium text-zinc-500">
                {TRIP_META.dates} · 6 Friends · Organiser: Akshat
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                onClick={() => setAdminModalOpen(true)}
                className="inline-flex items-center gap-1.5 border border-[#9A3412] bg-[#C2592B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#9A3412]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Manage / Export</span>
              </button>
            )}
            <button
              onClick={toggleAdmin}
              title={isAdmin ? 'Exit Admin Mode' : 'Unlock Admin Mode'}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors ${
                isAdmin
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                  : 'border-zinc-300 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
              }`}
            >
              {isAdmin ? (
                <>
                  <Unlock className="h-3.5 w-3.5 text-emerald-700" />
                  <span className="hidden sm:inline">Admin On</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Admin</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Excel-style Sheet Tabs (Desktop) */}
        <div className="mx-auto hidden max-w-6xl border-t border-zinc-200 bg-[#F4F4F5] px-6 md:block">
          <nav className="flex">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-2 border-r border-zinc-300 px-4 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-b-2 border-b-[#115E59] bg-white text-[#115E59]'
                      : 'text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-900'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        {activeTab === 'overview' && (
          <OverviewTab
            expenses={expenses}
            calc={calc}
            onSelectPerson={handleSelectPersonFromOverview}
          />
        )}
        {activeTab === 'myshare' && (
          <MyShareTab
            selectedPerson={selectedPerson}
            onSelectPerson={handleSelectPersonInTab}
            expenses={expenses}
            payments={payments}
            calc={calc}
          />
        )}
        {activeTab === 'verify' && (
          <VerificationTab expenses={expenses} payments={payments} />
        )}
        {activeTab === 'expenses' && (
          <ExpensesTab
            expenses={expenses}
            isAdmin={isAdmin}
            onToggleInclude={handleToggleInclude}
            onOpenAdminAdd={() => setAdminModalOpen(true)}
          />
        )}
        {activeTab === 'settle' && <SettlementTab calc={calc} />}
      </main>

      {/* Flat Mobile Bottom Sheet Tabs */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-300 bg-white md:hidden">
        <div className="grid grid-cols-5 divide-x divide-zinc-200">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-t-2 border-t-[#115E59] bg-[#F0FDF4]/60 text-[#115E59]'
                    : 'text-zinc-600 hover:bg-zinc-50'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Admin Modal */}
      <AdminModal
        isOpen={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        expenses={expenses}
        payments={payments}
        onAddExpense={handleAddExpense}
        onAddPayment={handleAddPayment}
        onReset={handleReset}
      />
    </div>
  );
}

export default App;
