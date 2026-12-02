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
    <div className="space-y-5">
      {/* Admin quick banner for Gangajali ₹50 */}
      {isAdmin && gangajali && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C2592B]/30 bg-[#FFF8F3] px-4 py-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-[#7C2D12]">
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
              className="rounded-xl bg-[#C2592B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#9A3412]"
            >
              {gangajali.include ? 'Exclude ₹50' : 'Include ₹50'}
            </button>
            <button
              onClick={onOpenAdminAdd}
              className="inline-flex items-center gap-1 rounded-xl border border-[#E6DFD3] bg-white px-3 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-[#FAF7F2]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Expense
            </button>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <section className="rounded-2xl border border-[#E6DFD3] bg-white p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8275]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search item, mode, type..."
              className="w-full rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] py-2 pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#8C8275] focus:border-[#C2592B] focus:outline-none"
            />
          </div>

          <select
            value={dayFilter}
            onChange={(e) => setDayFilter(e.target.value)}
            className="rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#C2592B] focus:outline-none"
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
            className="rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#C2592B] focus:outline-none"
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
            className="rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#C2592B] focus:outline-none"
          >
            <option value="all">All Proof Status</option>
            <option value="verified">Bank Verified</option>
            <option value="cc">Credit Card</option>
            <option value="cash">Cash</option>
            <option value="unverified">Unverified</option>
            <option value="reimbursement">Shubham Paid</option>
          </select>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6DFD3] text-xs font-semibold uppercase tracking-wider text-[#6B6257]">
                {isAdmin && <th className="py-2.5 pr-3">Include</th>}
                <th className="py-2.5 pr-3">Date</th>
                <th className="py-2.5 pr-3">Item</th>
                <th className="py-2.5 pr-3">Category</th>
                <th className="py-2.5 pr-3">Paid Via</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E9DC]">
              {filtered.map((e) => (
                <tr
                  key={e.id}
                  className={`transition-colors ${
                    e.include ? 'hover:bg-[#FAF7F2]' : 'bg-stone-50/70 opacity-55'
                  }`}
                >
                  {isAdmin && (
                    <td className="py-3 pr-3">
                      <button
                        onClick={() => onToggleInclude(e.id)}
                        title={
                          e.include ? 'Click to exclude' : 'Click to include'
                        }
                        className="text-[#115E59] hover:opacity-80"
                      >
                        {e.include ? (
                          <ToggleRight className="h-6 w-6 text-[#115E59]" />
                        ) : (
                          <ToggleLeft className="h-6 w-6 text-stone-400" />
                        )}
                      </button>
                    </td>
                  )}
                  <td className="py-3 pr-3 text-xs font-medium text-[#6B6257] whitespace-nowrap">
                    {e.date}
                  </td>
                  <td className="py-3 pr-3">
                    <div
                      className={`font-medium ${
                        e.include
                          ? 'text-[#1C1917]'
                          : 'line-through text-stone-500'
                      }`}
                    >
                      {e.item}
                    </div>
                    <div className="text-[11px] text-[#8C8275]">{e.type}</div>
                  </td>
                  <td className="py-3 pr-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        e.category === 'Group'
                          ? 'bg-[#F3EDE2] text-[#44403C]'
                          : 'bg-[#C2592B]/10 text-[#9A3412]'
                      }`}
                    >
                      {e.category}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-xs text-[#57534E]">
                    {e.paidViaLabel}
                  </td>
                  <td className="py-3 pr-3">
                    <ExpenseStatusBadge status={e.verificationStatus} />
                  </td>
                  <td className="font-mono-num py-3 text-right font-semibold text-[#1C1917]">
                    {formatINRCompact(e.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#D8CFC0] bg-[#FAF7F2] font-semibold">
                <td
                  colSpan={isAdmin ? 6 : 5}
                  className="py-3 pl-2 text-xs uppercase tracking-wider text-[#6B6257]"
                >
                  Filtered Included Total ({filtered.filter((e) => e.include).length}{' '}
                  items)
                </td>
                <td className="font-mono-num py-3 pr-1 text-right text-base text-[#1C1917]">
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
