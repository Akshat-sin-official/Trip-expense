import React, { useMemo, useState } from 'react';
import {
  Search,
  ArrowUpDown,
  Info,
  Share2,
  Check,
  Clock,
  Building2,
  ExternalLink,
  Copy,
} from 'lucide-react';
import { ExpenseItem, FriendPayment, PersonName } from '../types';
import { TRIP_META } from '../data/tripData';
import {
  PEOPLE,
  TripCalculationResult,
  buildUpiPayLink,
  formatINR,
  formatINRCompact,
  getPersonLedger,
} from '../utils/calculations';
import { ExpenseStatusBadge, PaymentStatusBadge } from './StatusBadge';

interface MyShareTabProps {
  selectedPerson: PersonName;
  onSelectPerson: (person: PersonName) => void;
  expenses: ExpenseItem[];
  payments: FriendPayment[];
  calc: TripCalculationResult;
}

type SortKey = 'date' | 'amount' | 'share' | 'item';

export const MyShareTab: React.FC<MyShareTabProps> = ({
  selectedPerson,
  onSelectPerson,
  expenses,
  payments,
  calc,
}) => {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortAsc, setSortAsc] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  const summary = calc.summaries[selectedPerson];
  const ledger = useMemo(
    () => getPersonLedger(selectedPerson, expenses),
    [selectedPerson, expenses]
  );

  const personPayments = useMemo(
    () =>
      selectedPerson === 'Akshat'
        ? []
        : payments.filter((p) => p.from === selectedPerson),
    [selectedPerson, payments]
  );

  const filteredLedger = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? ledger.filter(
          (entry) =>
            entry.expense.item.toLowerCase().includes(q) ||
            entry.expense.date.toLowerCase().includes(q) ||
            entry.expense.category.toLowerCase().includes(q)
        )
      : [...ledger];

    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'amount') cmp = a.expense.amount - b.expense.amount;
      else if (sortKey === 'share') cmp = a.personShare - b.personShare;
      else if (sortKey === 'item')
        cmp = a.expense.item.localeCompare(b.expense.item);
      else cmp = a.expense.date.localeCompare(b.expense.date);
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [ledger, search, sortKey, sortAsc]);

  const filteredTotalShare = useMemo(
    () => filteredLedger.reduce((sum, e) => sum + e.personShare, 0),
    [filteredLedger]
  );

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else {
      setSortKey(key);
      setSortAsc(key === 'date' || key === 'item');
    }
  };

  const copyPersonLink = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('person', selectedPerson);
    navigator.clipboard.writeText(url.toString());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Person Selector Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {PEOPLE.map((person) => {
            const active = person === selectedPerson;
            return (
              <button
                key={person}
                onClick={() => onSelectPerson(person)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                  active
                    ? 'bg-[#1C1917] text-[#FAF7F2] shadow-sm'
                    : 'border border-[#E6DFD3] bg-white text-[#57534E] hover:border-[#C2592B]/50 hover:text-[#1C1917]'
                }`}
              >
                {person}
              </button>
            );
          })}
        </div>

        <button
          onClick={copyPersonLink}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DFD3] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#F3EDE2]"
        >
          {copiedLink ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              Link copied!
            </>
          ) : (
            <>
              <Share2 className="h-3.5 w-3.5 text-[#C2592B]" />
              Share {selectedPerson}’s link
            </>
          )}
        </button>
      </div>

      {/* Big Highlighted Card: Aapka Hissa / Baaki */}
      <section className="rounded-3xl border border-[#E6DFD3] bg-gradient-to-br from-[#FFFDF9] to-[#F5EFE4] p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#C2592B]">
              {selectedPerson === 'Akshat'
                ? 'Organiser Summary'
                : `${selectedPerson}’s Personal Ledger`}
            </span>
            <h2 className="font-display mt-1 text-2xl font-semibold text-[#1C1917] sm:text-3xl">
              {selectedPerson === 'Akshat'
                ? 'Aapka Hissa & Net Back'
                : `Aapka Hissa · ${selectedPerson}`}
            </h2>
            <p className="mt-1 text-xs text-[#6B6257]">
              Group share ({formatINR(summary.groupShare)})
              {summary.sharedOnlyShare > 0
                ? ` + Shared-only items (${formatINR(summary.sharedOnlyShare)})`
                : ' · No petrol/toll shared-only items'}
            </p>
          </div>

          {selectedPerson !== 'Akshat' ? (
            <div className="rounded-2xl border border-amber-300/70 bg-amber-50/90 px-5 py-3.5 text-left sm:text-right">
              <div className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                Baaki (Left to Pay Akshat)
              </div>
              <div className="font-mono-num mt-0.5 text-3xl font-bold text-amber-900">
                {formatINR(summary.owesAkshat)}
              </div>
              {summary.owesAkshat > 0.01 && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2 sm:justify-end">
                  <a
                    href={buildUpiPayLink(
                      TRIP_META.upiPlaceholder,
                      'Akshat Singh',
                      summary.owesAkshat,
                      `Vrindavan Trip - ${selectedPerson}`
                    )}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#115E59] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0F4C48]"
                  >
                    Pay {formatINR(summary.owesAkshat)} via UPI
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(TRIP_META.upiPlaceholder);
                      setCopiedUpi(true);
                      setTimeout(() => setCopiedUpi(false), 2000);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-amber-300/80 bg-white/90 px-2.5 py-2 text-[11px] font-medium text-[#1C1917] hover:bg-white"
                  >
                    {copiedUpi ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        UPI copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 text-[#C2592B]" />
                        {TRIP_META.upiPlaceholder}
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-teal-300/70 bg-teal-50/90 px-5 py-3.5 text-left sm:text-right">
              <div className="text-xs font-semibold uppercase tracking-wide text-teal-800">
                Net Cash Back (After ₹550 Bike)
              </div>
              <div className="font-mono-num mt-0.5 text-3xl font-bold text-teal-900">
                {formatINR(calc.akshatNetCashAfterReimbursement)}
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E6DFD3] bg-white/90 p-4">
            <div className="text-xs font-medium text-[#6B6257]">
              Total Share (Aapka Hissa)
            </div>
            <div className="font-mono-num mt-1 text-xl font-bold text-[#1C1917]">
              {formatINR(summary.totalShare)}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E6DFD3] bg-white/90 p-4">
            <div className="text-xs font-medium text-[#6B6257]">
              {selectedPerson === 'Akshat'
                ? 'Received from Friends'
                : 'Already Paid'}
            </div>
            <div className="font-mono-num mt-1 text-xl font-bold text-emerald-700">
              {selectedPerson === 'Akshat'
                ? formatINRCompact(calc.totalReceivedFromFriends)
                : formatINRCompact(summary.paidToAkshat)}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E6DFD3] bg-white/90 p-4">
            <div className="text-xs font-medium text-[#6B6257]">
              {selectedPerson === 'Akshat'
                ? 'Pending from Friends (Gross)'
                : 'Items in Your Ledger'}
            </div>
            <div className="font-mono-num mt-1 text-xl font-bold text-[#1C1917]">
              {selectedPerson === 'Akshat'
                ? formatINR(calc.totalOwedByFriends)
                : `${ledger.length} items`}
            </div>
          </div>
        </div>

        {/* Non-obvious rule explanations */}
        <div className="mt-4 space-y-2">
          {(selectedPerson === 'Akshat' || selectedPerson === 'Abhiraj') && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#E2D9CA] bg-white/80 px-3.5 py-2.5 text-xs text-[#44403C]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C2592B]" />
              <span>
                <strong>Petrol & tolls (₹1,160):</strong> Split ÷2 only between
                Akshat and Abhiraj ({formatINRCompact(calc.akshatAbhirajPerPerson)}{' '}
                each).
              </span>
            </div>
          )}
          {(selectedPerson === 'Shubham' || selectedPerson === 'Aryan') && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#E2D9CA] bg-white/80 px-3.5 py-2.5 text-xs text-[#44403C]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C2592B]" />
              <span>
                <strong>Petrol on 30 Nov (₹150):</strong> Split ÷2 only between
                Shubham and Aryan ({formatINRCompact(calc.shubhamAryanPerPerson)}{' '}
                each).
              </span>
            </div>
          )}
          {selectedPerson === 'Shubham' &&
            calc.bikeReimbursementToShubham > 0 && (
              <div className="flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50/70 px-3.5 py-2.5 text-xs text-teal-900">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <span>
                  <strong>Bike ₹550 reimbursement:</strong> You paid ₹550 for the
                  Mrityunjay+Abhijit bike. It is counted in the Group pool, so
                  Akshat reimburses you{' '}
                  <strong>
                    {formatINRCompact(calc.bikeReimbursementToShubham)}
                  </strong>{' '}
                  separately (or nets it to pay you{' '}
                  <strong>
                    {formatINR(
                      calc.bikeReimbursementToShubham - summary.owesAkshat
                    )}
                  </strong>
                  ).
                </span>
              </div>
            )}
          {(selectedPerson === 'Abhijit' || selectedPerson === 'Mrityunjay') && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#E2D9CA] bg-white/80 px-3.5 py-2.5 text-xs text-[#44403C]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#115E59]" />
              <span>
                <strong>No petrol/toll share:</strong> You have no separate
                petrol/toll items. Your bike share (including the ₹550 bike paid
                by Shubham) is included in the Group items (÷6).
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Payments Received List (for friends) */}
      {selectedPerson !== 'Akshat' && (
        <section className="rounded-2xl border border-[#E6DFD3] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#1C1917]">
                Payments You Made to Akshat
              </h3>
              <p className="text-xs text-[#6B6257]">
                Matched against Kotak & Slice bank statements (chronological
                order shown; statements omit HH:MM for UPI)
              </p>
            </div>
            <div className="font-mono-num text-sm font-bold text-emerald-700">
              Total Paid: {formatINRCompact(summary.paidToAkshat)}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {personPayments.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-[#EAE3D5] bg-[#FAF7F2] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono-num text-xl font-bold text-[#1C1917]">
                      {formatINRCompact(p.amount)}
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-[#6B6257]">
                      {p.date} · {p.mode}
                    </div>
                  </div>
                  <PaymentStatusBadge
                    status={p.status}
                    isCash={p.mode.toLowerCase() === 'cash'}
                  />
                </div>

                {p.statementMatch ? (
                  <div className="mt-3 space-y-1 border-t border-[#E6DFD3] pt-2.5 text-xs text-[#57534E]">
                    <div className="flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-[#115E59]" />
                      <span className="font-semibold text-[#1C1917]">
                        {p.statementMatch.bank}
                      </span>
                      <span>·</span>
                      <span>{p.statementMatch.merchantName}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#6B6257]">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{p.statementMatch.orderNote}</span>
                    </div>
                    <div className="font-mono-num flex flex-wrap items-center gap-2 text-[11px] text-[#6B6257]">
                      <span>Ref: {p.statementMatch.maskedRef}</span>
                      {p.statementMatch.maskedVpa && (
                        <span>· VPA: {p.statementMatch.maskedVpa}</span>
                      )}
                      {p.statementMatch.note && (
                        <span className="rounded bg-[#EFE9DD] px-1.5 py-0.5 text-[#1C1917]">
                          Note: “{p.statementMatch.note}”
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 border-t border-[#E6DFD3] pt-2.5 text-xs text-amber-800">
                    Handed over in cash during the trip — no bank statement
                    entry expected.
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Searchable & Sortable Item-wise Ledger */}
      <section className="rounded-2xl border border-[#E6DFD3] bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#1C1917]">
              Item-wise Ledger ({filteredLedger.length} items)
            </h3>
            <p className="text-xs text-[#6B6257]">
              Every expense {selectedPerson} shares, with exact split (÷6 or ÷2)
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8275]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search item or date..."
              className="w-full rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] py-2 pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#8C8275] focus:border-[#C2592B] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6DFD3] text-xs font-semibold uppercase tracking-wider text-[#6B6257]">
                <th className="py-2.5 pr-3">
                  <button
                    onClick={() => handleSort('date')}
                    className="inline-flex items-center gap-1 hover:text-[#1C1917]"
                  >
                    Date <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="py-2.5 pr-3">
                  <button
                    onClick={() => handleSort('item')}
                    className="inline-flex items-center gap-1 hover:text-[#1C1917]"
                  >
                    Item <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="py-2.5 pr-3">Proof</th>
                <th className="py-2.5 pr-3 text-right">
                  <button
                    onClick={() => handleSort('amount')}
                    className="inline-flex items-center gap-1 hover:text-[#1C1917]"
                  >
                    Total <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="py-2.5 pr-3 text-center">Split</th>
                <th className="py-2.5 text-right">
                  <button
                    onClick={() => handleSort('share')}
                    className="inline-flex items-center gap-1 hover:text-[#1C1917]"
                  >
                    Your Share <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E9DC]">
              {filteredLedger.map(({ expense, splitBetween, personShare, explanation }) => (
                <tr key={expense.id} className="hover:bg-[#FAF7F2]/80">
                  <td className="py-3 pr-3 text-xs font-medium text-[#6B6257] whitespace-nowrap">
                    {expense.date}
                  </td>
                  <td className="py-3 pr-3">
                    <div className="font-medium text-[#1C1917]">
                      {expense.item}
                    </div>
                    {explanation && (
                      <div className="mt-0.5 text-[11px] text-[#854D0E]">
                        {explanation}
                      </div>
                    )}
                  </td>
                  <td className="py-3 pr-3">
                    <ExpenseStatusBadge status={expense.verificationStatus} />
                  </td>
                  <td className="font-mono-num py-3 pr-3 text-right text-[#57534E]">
                    {formatINRCompact(expense.amount)}
                  </td>
                  <td className="py-3 pr-3 text-center">
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${
                        splitBetween === 2
                          ? 'bg-[#C2592B]/10 text-[#9A3412]'
                          : 'bg-[#F3EDE2] text-[#57534E]'
                      }`}
                    >
                      ÷{splitBetween}
                    </span>
                  </td>
                  <td className="font-mono-num py-3 text-right font-semibold text-[#1C1917]">
                    {formatINR(personShare)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#D8CFC0] bg-[#FAF7F2] font-semibold">
                <td colSpan={5} className="py-3 pl-2 text-xs uppercase tracking-wider text-[#6B6257]">
                  Total ({filteredLedger.length} items)
                </td>
                <td className="font-mono-num py-3 pr-1 text-right text-base text-[#1C1917]">
                  {formatINR(filteredTotalShare)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
};
