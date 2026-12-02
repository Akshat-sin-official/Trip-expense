import React, { useMemo, useState } from 'react';
import { ShieldCheck, Lock, Filter } from 'lucide-react';
import { ExpenseItem, FriendPayment, VerificationStatus } from '../types';
import { TRIP_META } from '../data/tripData';
import { formatINRCompact } from '../utils/calculations';
import { ExpenseStatusBadge, PaymentStatusBadge } from './StatusBadge';

interface VerificationTabProps {
  expenses: ExpenseItem[];
  payments: FriendPayment[];
}

export const VerificationTab: React.FC<VerificationTabProps> = ({
  expenses,
  payments,
}) => {
  const [statusFilter, setStatusFilter] = useState<
    'all' | VerificationStatus
  >('all');

  const counts = useMemo(() => {
    const active = expenses.filter((e) => e.include);
    return {
      verified: active.filter((e) => e.verificationStatus === 'verified')
        .length,
      cc: active.filter((e) => e.verificationStatus === 'cc').length,
      cash: active.filter((e) => e.verificationStatus === 'cash').length,
      unverified: active.filter((e) => e.verificationStatus === 'unverified')
        .length,
      reimbursement: active.filter(
        (e) => e.verificationStatus === 'reimbursement'
      ).length,
    };
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const active = expenses.filter((e) => e.include);
    if (statusFilter === 'all') return active;
    return active.filter((e) => e.verificationStatus === statusFilter);
  }, [expenses, statusFilter]);

  return (
    <div className="space-y-5">
      {/* Privacy & Statement Coverage Banner */}
      <section className="border border-zinc-300 bg-white p-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#115E59]" />
          <div className="space-y-1 text-xs text-zinc-700">
            <div className="font-bold uppercase tracking-wider text-zinc-900">
              Bank Statement Reconciliation & Privacy
            </div>
            <p>{TRIP_META.statementNote}</p>
            <p className="flex items-center gap-1.5 text-zinc-600">
              <Lock className="h-3.5 w-3.5 text-[#115E59]" />
              {TRIP_META.excludedSummary.selfTransfers}{' '}
              {TRIP_META.excludedSummary.gangajaliNote}
            </p>
          </div>
        </div>
      </section>

      {/* Friend Payments Matched to Statements */}
      <section className="border border-zinc-300 bg-white">
        <div className="border-b border-zinc-300 bg-[#F4F4F5] px-4 py-2">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-700">
            Friend Payments vs Bank Statements ({payments.length} entries)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="excel-table min-w-[720px] text-left text-xs sm:text-sm">
            <thead>
              <tr>
                <th className="px-3 py-2">Friend</th>
                <th className="px-3 py-2">Date & Statement Order</th>
                <th className="px-3 py-2">Bank / Mode</th>
                <th className="px-3 py-2">Name & VPA on Statement</th>
                <th className="px-3 py-2">Masked Ref</th>
                <th className="px-3 py-2 text-right">Amount</th>
                <th className="px-3 py-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-zinc-50">
                  <td className="px-3 py-2 font-semibold text-zinc-900">
                    {p.from}
                  </td>
                  <td className="px-3 py-2 text-xs text-zinc-700">
                    <div className="font-medium text-zinc-900">{p.date}</div>
                    {p.statementMatch && (
                      <div className="text-[11px] text-zinc-500">
                        {p.statementMatch.orderNote}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2 text-xs text-zinc-700">
                    {p.statementMatch
                      ? `${p.statementMatch.bank} (${p.statementMatch.direction})`
                      : p.mode}
                  </td>
                  <td className="px-3 py-2 text-xs text-zinc-700">
                    {p.statementMatch ? (
                      <div>
                        <div className="font-medium text-zinc-900">
                          {p.statementMatch.merchantName}
                        </div>
                        <div className="font-mono-num text-[11px] text-zinc-500">
                          {p.statementMatch.maskedVpa}
                          {p.statementMatch.note &&
                            ` · Note: "${p.statementMatch.note}"`}
                        </div>
                      </div>
                    ) : (
                      <span className="text-zinc-400">—</span>
                    )}
                  </td>
                  <td className="font-mono-num px-3 py-2 text-xs text-zinc-600">
                    {p.statementMatch ? p.statementMatch.maskedRef : '—'}
                  </td>
                  <td className="font-mono-num px-3 py-2 text-right font-semibold text-zinc-900">
                    {formatINRCompact(p.amount)}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <PaymentStatusBadge
                      status={p.status}
                      isCash={p.mode.toLowerCase() === 'cash'}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Expense Statement Verification */}
      <section className="border border-zinc-300 bg-white">
        <div className="flex flex-col gap-2 border-b border-zinc-300 bg-[#F4F4F5] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-700">
            Expense Verification ({counts.verified} Bank · {counts.cc} CC ·{' '}
            {counts.cash} Cash · {counts.unverified} Unverified)
          </span>

          <div className="flex flex-wrap items-center gap-1">
            <Filter className="mr-1 h-3.5 w-3.5 text-zinc-500" />
            {(
              [
                ['all', 'All'],
                ['verified', 'Bank Verified'],
                ['cc', 'CC'],
                ['cash', 'Cash'],
                ['unverified', 'Unverified'],
                ['reimbursement', 'Shubham Paid'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setStatusFilter(key)}
                className={`border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  statusFilter === key
                    ? 'border-[#115E59] bg-[#115E59] text-white'
                    : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="excel-table min-w-[680px] text-left text-xs sm:text-sm">
            <thead>
              <tr>
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Expense Item</th>
                <th className="px-3 py-2">Statement Merchant & Order</th>
                <th className="px-3 py-2">Masked Ref</th>
                <th className="px-3 py-2 text-right">Amount</th>
                <th className="px-3 py-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.map((e) => (
                <tr key={e.id} className="hover:bg-zinc-50">
                  <td className="px-3 py-2 text-xs font-medium text-zinc-600 whitespace-nowrap">
                    {e.date}
                  </td>
                  <td className="px-3 py-2">
                    <div className="font-medium text-zinc-900">{e.item}</div>
                    <div className="text-[11px] text-zinc-500">
                      {e.paidViaLabel}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-xs text-zinc-600">
                    {e.statementMatch ? (
                      <div>
                        <span className="font-semibold text-[#115E59]">
                          {e.statementMatch.bank}:
                        </span>{' '}
                        <span className="font-medium text-zinc-900">
                          {e.statementMatch.merchantName}
                        </span>
                        <div className="text-[11px] text-zinc-500">
                          {e.statementMatch.orderNote}
                        </div>
                      </div>
                    ) : (
                      <span className="text-zinc-500">
                        {e.verificationStatus === 'cc'
                          ? 'Paid via Credit Card (not in bank PDF)'
                          : e.verificationStatus === 'cash'
                            ? 'Cash payment (no proof expected)'
                            : e.verificationStatus === 'reimbursement'
                              ? 'Paid directly by Shubham'
                              : 'No matching debit found in Kotak/Slice'}
                      </span>
                    )}
                  </td>
                  <td className="font-mono-num px-3 py-2 text-xs text-zinc-600">
                    {e.statementMatch ? e.statementMatch.maskedRef : '—'}
                  </td>
                  <td className="font-mono-num px-3 py-2 text-right font-semibold text-zinc-900">
                    {formatINRCompact(e.amount)}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <ExpenseStatusBadge status={e.verificationStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
