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
  MapPin,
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

  // Sync ?person= and ?admin=1 from URL on mount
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
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: 'myshare',
      label: 'My Share',
      icon: <UserCheck className="h-4 w-4" />,
    },
    {
      id: 'verify',
      label: 'Verify',
      icon: <ShieldCheck className="h-4 w-4" />,
    },
    {
      id: 'expenses',
      label: 'Expenses',
      icon: <Receipt className="h-4 w-4" />,
    },
    {
      id: 'settle',
      label: 'Settle Up',
      icon: <Handshake className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] bg-ledger-dots pb-24 md:pb-12">
      {/* Top Editorial Header */}
      <header className="sticky top-0 z-30 border-b border-[#E6DFD3] bg-[#FAF7F2]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#C2592B] text-white shadow-sm">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-lg font-semibold leading-tight text-[#1C1917] sm:text-xl">
                {TRIP_META.title}
              </h1>
              <p className="text-[11px] font-medium text-[#6B6257] sm:text-xs">
                {TRIP_META.dates} · 6 Friends · Organised by Akshat
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                onClick={() => setAdminModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C2592B] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#9A3412]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Manage / Export</span>
              </button>
            )}
            <button
              onClick={toggleAdmin}
              title={isAdmin ? 'Exit Admin Mode' : 'Unlock Admin Mode'}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                isAdmin
                  ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-600/20'
                  : 'border border-[#E6DFD3] bg-white text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {isAdmin ? (
                <>
                  <Unlock className="h-3.5 w-3.5 text-emerald-600" />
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

        {/* Desktop Pill Navigation */}
        <div className="mx-auto hidden max-w-6xl px-6 pb-3 md:block">
          <nav className="inline-flex gap-1 rounded-full border border-[#E6DFD3] bg-white p-1 shadow-2xs">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[#1C1917] text-[#FAF7F2] shadow-xs'
                      : 'text-[#57534E] hover:bg-[#FAF7F2] hover:text-[#1C1917]'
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
      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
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

      {/* Mobile Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E6DFD3] bg-[#FFFDF9]/95 px-2 py-1.5 backdrop-blur-md md:hidden">
        <div className="mx-auto flex max-w-md items-center justify-around">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'text-[#C2592B]'
                    : 'text-[#6B6257] hover:text-[#1C1917]'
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
