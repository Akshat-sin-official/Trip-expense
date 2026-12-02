import React, { useMemo, useState } from 'react';
import { Search, Plus, ToggleLeft, ToggleRight, Sparkles } from 'lucide-react';
import {
  ExpenseCategory,
  ExpenseItem,
  VerificationStatus,
} from '../types';
import { formatINR, formatINRCompact } from '../utils/calculations';
import { ExpenseStatusBadge } from './StatusBadge';

interface ExpensesTabProps {
  expenses: ExpenseItem[];
  isAdmin: boolean;
  onToggleInclude: (id: string) => void;
  onOpenAdminAdd: () => void;
}

export const ExpensesTab: React.FC<ExpensesTabProps> = ({
  expenses,
  isAdmin,
  onToggleInclude,
  onOpenAdminAdd,
}) => {
  const [search, setSearch] = useState('');
  const [dayFilter, setDayFilter] = useState<string>('all');
  const [catFilter, setCatFilter] = useState<'all' | ExpenseCategory>('all');
  const [verFilter, setVerFilter] = useState<'all' | VerificationStatus>('all');

  const days = useMemo(() => {
    const set = new Set(expenses.map((e) => e.date));
    return ['all', ...Array.from(set)];
  }, [expenses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter((e) => {
      if (dayFilter !== 'all' && e.date !== dayFilter) return false;
      if (catFilter !== 'all' && e.category !== catFilter) return false;
      if (verFilter !== 'all' && e.verificationStatus !== verFilter)
        return false;
      if (
        q &&
        !e.item.toLowerCase().includes(q) &&
        !e.paidViaLabel.toLowerCase().includes(q) &&
        !e.type.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [expenses, search, dayFilter, catFilter, verFilter]);

  const filteredIncludedSum = useMemo(
    () =>
      filtered
        .filter((e) => e.include)
        .reduce((sum, e) => sum + e.amount, 0),
    [filtered]
  );

  const gangajali = expenses.find((e) => e.id === 'exp-gangajali');

  return (
    <div className="space-y-4">
      {isAdmin && gangajali && (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-amber-950">
            <Sparkles className="h-4 w-4 text-[#C2592B]" />
            <span>
              <strong>Admin Quick-Toggle:</strong> Gangajali ₹50 (29 Nov, Kotak
              Ref ••••4068) is currently{' '}
              <strong>{gangajali.include ? 'INCLUDED' : 'EXCLUDED'}</strong>.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleInclude(gangajali.id)}
              className="bg-[#C2592B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#9A3412]"
            >
              {gangajali.include ? 'Exclude ₹50' : 'Include ₹50'}
            </button>
            <button
              onClick={onOpenAdminAdd}
              className="inline-flex items-center gap-1 border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-50"
            >
              <Plus className="h-3.5 w-3.5" /> Add Expense
            </button>
          </div>
        </div>
      )}

      <section className="border border-zinc-300 bg-white">
        <div className="grid grid-cols-1 gap-2 border-b border-zinc-300 bg-[#F4F4F5] p-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search item, mode, type..."
              className="w-full border border-zinc-300 bg-white py-1.5 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-[#115E59] focus:outline-none"
            />
          </div>

          <select
            value={dayFilter}
            onChange={(e) => setDayFilter(e.target.value)}
            className="border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-[#115E59] focus:outline-none"
          >
            {days.map((d) => (
              <option key={d} value={d}>
                {d === 'all' ? 'All Days' : d === '-' ? 'Undated / Bike' : d}
              </option>
            ))}
          </select>

          <select
            value={catFilter}
            onChange={(e) =>
              setCatFilter(e.target.value as 'all' | ExpenseCategory)
            }
            className="border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-[#115E59] focus:outline-none"
          >
            <option value="all">All Categories</option>
            <option value="Group">Group (÷6)</option>
            <option value="Akshat+Abhiraj only">Akshat+Abhiraj only (÷2)</option>
            <option value="Shubham+Aryan only">Shubham+Aryan only (÷2)</option>
          </select>

          <select
            value={verFilter}
            onChange={(e) =>
              setVerFilter(e.target.value as 'all' | VerificationStatus)
            }
            className="border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-[#115E59] focus:outline-none"
          >
            <option value="all">All Proof Status</option>
            <option value="verified">Bank Verified</option>
            <option value="cc">Credit Card</option>
            <option value="cash">Cash</option>
            <option value="unverified">Unverified</option>
            <option value="reimbursement">Shubham Paid</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="excel-table min-w-[680px] text-left text-xs sm:text-sm">
            <thead>
              <tr>
                {isAdmin && <th className="px-3 py-2">Inc</th>}
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Item</th>
                <th className="px-3 py-2">Category</th>
                <th className="px-3 py-2">Paid Via</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr
                  key={e.id}
                  className={
                    e.include ? 'hover:bg-zinc-50' : 'bg-zinc-100/70 opacity-55'
                  }
                >
                  {isAdmin && (
                    <td className="px-3 py-2">
                      <button
                        onClick={() => onToggleInclude(e.id)}
                        title={
                          e.include ? 'Click to exclude' : 'Click to include'
                        }
                        className="text-[#115E59] hover:opacity-80"
                      >
                        {e.include ? (
                          <ToggleRight className="h-5 w-5 text-[#115E59]" />
                        ) : (
                          <ToggleLeft className="h-5 w-5 text-zinc-400" />
                        )}
                      </button>
                    </td>
                  )}
                  <td className="px-3 py-2 text-xs font-medium text-zinc-600 whitespace-nowrap">
                    {e.date}
                  </td>
                  <td className="px-3 py-2">
                    <div
                      className={`font-medium ${
                        e.include
                          ? 'text-zinc-900'
                          : 'line-through text-zinc-500'
                      }`}
                    >
                      {e.item}
                    </div>
                    <div className="text-[11px] text-zinc-500">{e.type}</div>
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className={`inline-block border px-2 py-0.5 text-[11px] font-medium ${
                        e.category === 'Group'
                          ? 'border-zinc-300 bg-zinc-100 text-zinc-700'
                          : 'border-amber-300 bg-amber-50 text-amber-900'
                      }`}
                    >
                      {e.category}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-xs text-zinc-600">
                    {e.paidViaLabel}
                  </td>
                  <td className="px-3 py-2">
                    <ExpenseStatusBadge status={e.verificationStatus} />
                  </td>
                  <td className="font-mono-num px-3 py-2 text-right font-semibold text-zinc-900">
                    {formatINRCompact(e.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#F4F4F5] font-bold">
                <td
                  colSpan={isAdmin ? 6 : 5}
                  className="px-3 py-2.5 text-xs uppercase tracking-wider text-zinc-700"
                >
                  Filtered Included Total (
                  {filtered.filter((e) => e.include).length} rows)
                </td>
                <td className="font-mono-num px-3 py-2.5 text-right text-sm text-zinc-950">
                  {formatINR(filteredIncludedSum)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
};
