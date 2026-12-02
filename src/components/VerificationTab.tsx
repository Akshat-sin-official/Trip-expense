import React, { useMemo, useState } from 'react';
import { ShieldCheck, Lock, Clock, Building2, Filter } from 'lucide-react';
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
    <div className="space-y-6">
      {/* Privacy & Statement Coverage Banner */}
      <section className="rounded-2xl border border-[#D8CFC0] bg-[#F5EFE4] p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-[#115E59]/10 p-2 text-[#115E59]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="space-y-1 text-xs sm:text-sm text-[#44403C]">
            <h3 className="font-display text-base font-semibold text-[#1C1917]">
              Bank Statement Reconciliation & Privacy
            </h3>
            <p>{TRIP_META.statementNote}</p>
            <p className="flex items-center gap-1.5 text-xs text-[#6B6257]">
              <Lock className="h-3.5 w-3.5 text-[#115E59]" />
              {TRIP_META.excludedSummary.selfTransfers}{' '}
              {TRIP_META.excludedSummary.gangajaliNote}
            </p>
          </div>
        </div>
      </section>

      {/* Friend Payments Matched to Statements */}
      <section className="rounded-2xl border border-[#E6DFD3] bg-white p-5">
        <div className="mb-4">
          <h3 className="font-display text-lg font-semibold text-[#1C1917]">
            Friend Payments vs Bank Statements ({payments.length})
          </h3>
          <p className="text-xs text-[#6B6257]">
            8 UPI credits verified in Kotak & Slice; 1 cash payment (Abhiraj
            ₹1,500) marked as Cash
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6DFD3] text-xs font-semibold uppercase tracking-wider text-[#6B6257]">
                <th className="py-2.5 pr-3">Friend</th>
                <th className="py-2.5 pr-3">Date & Order</th>
                <th className="py-2.5 pr-3">Bank / Mode</th>
                <th className="py-2.5 pr-3">Name & VPA on Statement</th>
                <th className="py-2.5 pr-3">Masked Ref</th>
                <th className="py-2.5 pr-3 text-right">Amount</th>
                <th className="py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E9DC]">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF7F2]">
                  <td className="py-3 pr-3 font-semibold text-[#1C1917]">
                    {p.from}
                  </td>
                  <td className="py-3 pr-3 text-xs text-[#57534E]">
                    <div className="font-medium text-[#1C1917]">{p.date}</div>
                    {p.statementMatch && (
                      <div className="mt-0.5 flex items-center gap-1 text-[11px] text-[#6B6257]">
                        <Clock className="h-3 w-3" />
                        {p.statementMatch.orderNote}
                      </div>
                    )}
                  </td>
                  <td className="py-3 pr-3 text-xs text-[#57534E]">
                    {p.statementMatch ? (
                      <span className="inline-flex items-center gap-1 font-medium text-[#115E59]">
                        <Building2 className="h-3.5 w-3.5" />
                        {p.statementMatch.bank} ({p.statementMatch.direction})
                      </span>
                    ) : (
                      p.mode
                    )}
                  </td>
                  <td className="py-3 pr-3 text-xs text-[#57534E]">
                    {p.statementMatch ? (
                      <div>
                        <div className="font-medium text-[#1C1917]">
                          {p.statementMatch.merchantName}
                        </div>
                        <div className="font-mono-num text-[11px] text-[#6B6257]">
                          {p.statementMatch.maskedVpa}
                          {p.statementMatch.note && (
                            <span className="ml-1.5 rounded bg-[#F3EDE2] px-1.5 py-0.5 text-[#1C1917]">
                              “{p.statementMatch.note}”
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <span className="text-[#8C8275]">—</span>
                    )}
                  </td>
                  <td className="font-mono-num py-3 pr-3 text-xs text-[#6B6257]">
                    {p.statementMatch ? p.statementMatch.maskedRef : '—'}
                  </td>
                  <td className="font-mono-num py-3 pr-3 text-right font-semibold text-[#1C1917]">
                    {formatINRCompact(p.amount)}
                  </td>
                  <td className="py-3 text-right">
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
      <section className="rounded-2xl border border-[#E6DFD3] bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#1C1917]">
              Expense Verification Against Statements
            </h3>
            <p className="text-xs text-[#6B6257]">
              Filter by statement proof: Bank Verified ({counts.verified}), CC (
              {counts.cc}), Cash ({counts.cash}), Unverified ({counts.unverified}
              )
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Filter className="mr-1 h-3.5 w-3.5 text-[#6B6257]" />
            {(
              [
                ['all', 'All'],
                ['verified', 'Bank Verified'],
                ['cc', 'Credit Card'],
                ['cash', 'Cash'],
                ['unverified', 'Unverified'],
                ['reimbursement', 'Shubham Paid'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setStatusFilter(key)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  statusFilter === key
                    ? 'bg-[#1C1917] text-[#FAF7F2]'
                    : 'bg-[#FAF7F2] text-[#57534E] hover:bg-[#EFE9DD]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6DFD3] text-xs font-semibold uppercase tracking-wider text-[#6B6257]">
                <th className="py-2.5 pr-3">Date</th>
                <th className="py-2.5 pr-3">Expense Item</th>
                <th className="py-2.5 pr-3">Statement Merchant & Order</th>
                <th className="py-2.5 pr-3">Masked Ref</th>
                <th className="py-2.5 pr-3 text-right">Amount</th>
                <th className="py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E9DC]">
              {filteredExpenses.map((e) => (
                <tr key={e.id} className="hover:bg-[#FAF7F2]">
                  <td className="py-3 pr-3 text-xs font-medium text-[#6B6257] whitespace-nowrap">
                    {e.date}
                  </td>
                  <td className="py-3 pr-3">
                    <div className="font-medium text-[#1C1917]">{e.item}</div>
                    <div className="text-[11px] text-[#6B6257]">
                      {e.paidViaLabel}
                    </div>
                  </td>
                  <td className="py-3 pr-3 text-xs text-[#57534E]">
                    {e.statementMatch ? (
                      <div>
                        <span className="font-semibold text-[#115E59]">
                          {e.statementMatch.bank}:
                        </span>{' '}
                        <span className="font-medium text-[#1C1917]">
                          {e.statementMatch.merchantName}
                        </span>
                        <div className="text-[11px] text-[#6B6257]">
                          {e.statementMatch.orderNote}
                        </div>
                      </div>
                    ) : (
                      <span className="text-[#8C8275]">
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
                  <td className="font-mono-num py-3 pr-3 text-xs text-[#6B6257]">
                    {e.statementMatch ? e.statementMatch.maskedRef : '—'}
                  </td>
                  <td className="font-mono-num py-3 pr-3 text-right font-semibold text-[#1C1917]">
                    {formatINRCompact(e.amount)}
                  </td>
                  <td className="py-3 text-right">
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
