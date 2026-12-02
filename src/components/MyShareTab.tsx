import React, { useMemo, useState } from 'react';
import {
  Search,
  ArrowUpDown,
  Info,
  Share2,
  Check,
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
    <div className="space-y-5">
      {/* Flat Person Selector Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border border-zinc-300 bg-white p-2">
        <div className="flex flex-wrap">
          {PEOPLE.map((person) => {
            const active = person === selectedPerson;
            return (
              <button
                key={person}
                onClick={() => onSelectPerson(person)}
                className={`border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#115E59] bg-[#115E59] text-white'
                    : 'border-zinc-200 bg-[#FAFAFA] text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                {person}
              </button>
            );
          })}
        </div>

        <button
          onClick={copyPersonLink}
          className="inline-flex items-center gap-1.5 border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-100"
        >
          {copiedLink ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-700" />
              Link copied
            </>
          ) : (
            <>
              <Share2 className="h-3.5 w-3.5 text-[#115E59]" />
              Share {selectedPerson}’s link
            </>
          )}
        </button>
      </div>

      {/* Flat Summary Sheet Card: Aapka Hissa / Baaki */}
      <section className="border border-zinc-300 bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-zinc-300 bg-[#F4F4F5] p-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              {selectedPerson === 'Akshat'
                ? 'Organiser Summary'
                : `${selectedPerson}’s Personal Ledger`}
            </div>
            <h2 className="text-xl font-bold text-zinc-900 sm:text-2xl">
              {selectedPerson === 'Akshat'
                ? 'Aapka Hissa & Net Back'
                : `Aapka Hissa · ${selectedPerson}`}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-600">
              Group ({formatINR(summary.groupShare)})
              {summary.sharedOnlyShare > 0
                ? ` + Shared-only (${formatINR(summary.sharedOnlyShare)})`
                : ' · No petrol/toll shared-only items'}
            </p>
          </div>

          {selectedPerson !== 'Akshat' ? (
            <div className="border border-amber-300 bg-amber-50 px-4 py-3 text-left sm:text-right">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                Baaki (Left to Pay Akshat)
              </div>
              <div className="font-mono-num mt-0.5 text-2xl font-bold text-amber-950">
                {formatINR(summary.owesAkshat)}
              </div>
              {summary.owesAkshat > 0.01 && (
                <div className="mt-2 flex flex-wrap items-center gap-2 sm:justify-end">
                  <a
                    href={buildUpiPayLink(
                      TRIP_META.upiPlaceholder,
                      'Akshat Singh',
                      summary.owesAkshat,
                      `Vrindavan Trip - ${selectedPerson}`
                    )}
                    className="inline-flex items-center gap-1.5 bg-[#115E59] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0F4C48]"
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
                    className="inline-flex items-center gap-1 border border-amber-300 bg-white px-2.5 py-1.5 text-[11px] font-medium text-zinc-800 hover:bg-zinc-50"
                  >
                    {copiedUpi ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-700" />
                        UPI copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 text-zinc-600" />
                        {TRIP_META.upiPlaceholder}
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="border border-teal-300 bg-teal-50 px-4 py-3 text-left sm:text-right">
              <div className="text-[11px] font-bold uppercase tracking-wider text-teal-800">
                Net Cash Back (After ₹550 Bike)
              </div>
              <div className="font-mono-num mt-0.5 text-2xl font-bold text-teal-950">
                {formatINR(calc.akshatNetCashAfterReimbursement)}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 divide-y divide-zinc-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Total Share (Aapka Hissa)
            </div>
            <div className="font-mono-num mt-1 text-lg font-bold text-zinc-900">
              {formatINR(summary.totalShare)}
            </div>
          </div>

          <div className="p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              {selectedPerson === 'Akshat'
                ? 'Received from Friends'
                : 'Already Paid'}
            </div>
            <div className="font-mono-num mt-1 text-lg font-bold text-emerald-700">
              {selectedPerson === 'Akshat'
                ? formatINRCompact(calc.totalReceivedFromFriends)
                : formatINRCompact(summary.paidToAkshat)}
            </div>
          </div>

          <div className="p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              {selectedPerson === 'Akshat'
                ? 'Pending from Friends (Gross)'
                : 'Items in Your Ledger'}
            </div>
            <div className="font-mono-num mt-1 text-lg font-bold text-zinc-900">
              {selectedPerson === 'Akshat'
                ? formatINR(calc.totalOwedByFriends)
                : `${ledger.length} rows`}
            </div>
          </div>
        </div>

        {/* Rule Callouts */}
        <div className="divide-y divide-zinc-200 border-t border-zinc-200 bg-[#FAFAFA] text-xs text-zinc-700">
          {(selectedPerson === 'Akshat' || selectedPerson === 'Abhiraj') && (
            <div className="flex items-start gap-2 px-4 py-2.5">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C2592B]" />
              <span>
                <strong>Petrol & tolls (₹1,160):</strong> Split ÷2 only between
                Akshat and Abhiraj ({formatINRCompact(calc.akshatAbhirajPerPerson)}{' '}
                each).
              </span>
            </div>
          )}
          {(selectedPerson === 'Shubham' || selectedPerson === 'Aryan') && (
            <div className="flex items-start gap-2 px-4 py-2.5">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C2592B]" />
              <span>
                <strong>Petrol on 30 Nov (₹150):</strong> Split ÷2 only between
                Shubham and Aryan ({formatINRCompact(calc.shubhamAryanPerPerson)}{' '}
                each).
              </span>
            </div>
          )}
          {selectedPerson === 'Shubham' &&
            calc.bikeReimbursementToShubham > 0 && (
              <div className="flex items-start gap-2 bg-teal-50/70 px-4 py-2.5 text-teal-900">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                <span>
                  <strong>Bike ₹550 reimbursement:</strong> You paid ₹550 for the
                  Mrityunjay+Abhijit bike. Akshat reimburses you{' '}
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
            <div className="flex items-start gap-2 px-4 py-2.5">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#115E59]" />
              <span>
                <strong>No petrol/toll share:</strong> Your bike share (including
                the ₹550 bike paid by Shubham) is included in the Group items
                (÷6).
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Payments Received Table */}
      {selectedPerson !== 'Akshat' && (
        <section className="border border-zinc-300 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-300 bg-[#F4F4F5] px-4 py-2">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-700">
              Payments Made to Akshat
            </span>
            <span className="font-mono-num text-xs font-bold text-emerald-700">
              Total Paid: {formatINRCompact(summary.paidToAkshat)}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="excel-table min-w-[600px] text-left text-xs">
              <thead>
                <tr>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Mode / Bank</th>
                  <th className="px-3 py-2">Statement Order & Sender</th>
                  <th className="px-3 py-2">Masked Ref</th>
                  <th className="px-3 py-2 text-right">Amount</th>
                  <th className="px-3 py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {personPayments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-3 py-2 font-medium text-zinc-700">
                      {p.date}
                    </td>
                    <td className="px-3 py-2 text-zinc-700">{p.mode}</td>
                    <td className="px-3 py-2 text-zinc-600">
                      {p.statementMatch ? (
                        <div>
                          <span className="font-semibold text-zinc-900">
                            {p.statementMatch.merchantName}
                          </span>{' '}
                          <span className="font-mono-num text-[11px] text-zinc-500">
                            ({p.statementMatch.maskedVpa})
                          </span>
                          <div className="text-[11px] text-zinc-500">
                            {p.statementMatch.orderNote}
                            {p.statementMatch.note &&
                              ` · Note: "${p.statementMatch.note}"`}
                          </div>
                        </div>
                      ) : (
                        'Cash handed over during trip'
                      )}
                    </td>
                    <td className="font-mono-num px-3 py-2 text-zinc-600">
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
      )}

      {/* Searchable & Sortable Item-wise Ledger */}
      <section className="border border-zinc-300 bg-white">
        <div className="flex flex-col gap-2 border-b border-zinc-300 bg-[#F4F4F5] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
              Item-wise Ledger ({filteredLedger.length} rows)
            </h3>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search item or date..."
              className="w-full border border-zinc-300 bg-white py-1.5 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-[#115E59] focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="excel-table min-w-[620px] text-left text-xs sm:text-sm">
            <thead>
              <tr>
                <th className="px-3 py-2">
                  <button
                    onClick={() => handleSort('date')}
                    className="inline-flex items-center gap-1 hover:text-zinc-950"
                  >
                    Date <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2">
                  <button
                    onClick={() => handleSort('item')}
                    className="inline-flex items-center gap-1 hover:text-zinc-950"
                  >
                    Item <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2">Proof</th>
                <th className="px-3 py-2 text-right">
                  <button
                    onClick={() => handleSort('amount')}
                    className="inline-flex items-center gap-1 hover:text-zinc-950"
                  >
                    Total <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2 text-center">Split</th>
                <th className="px-3 py-2 text-right">
                  <button
                    onClick={() => handleSort('share')}
                    className="inline-flex items-center gap-1 hover:text-zinc-950"
                  >
                    Your Share <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredLedger.map(
                ({ expense, splitBetween, personShare, explanation }) => (
                  <tr key={expense.id} className="hover:bg-zinc-50">
                    <td className="px-3 py-2 text-xs font-medium text-zinc-600 whitespace-nowrap">
                      {expense.date}
                    </td>
                    <td className="px-3 py-2">
                      <div className="font-medium text-zinc-900">
                        {expense.item}
                      </div>
                      {explanation && (
                        <div className="mt-0.5 text-[11px] text-amber-800">
                          {explanation}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <ExpenseStatusBadge status={expense.verificationStatus} />
                    </td>
                    <td className="font-mono-num px-3 py-2 text-right text-zinc-600">
                      {formatINRCompact(expense.amount)}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <span
                        className={`inline-block border px-1.5 py-0.5 text-[11px] font-semibold ${
                          splitBetween === 2
                            ? 'border-amber-300 bg-amber-50 text-amber-900'
                            : 'border-zinc-300 bg-zinc-100 text-zinc-700'
                        }`}
                      >
                        ÷{splitBetween}
                      </span>
                    </td>
                    <td className="font-mono-num px-3 py-2 text-right font-semibold text-zinc-900">
                      {formatINR(personShare)}
                    </td>
                  </tr>
                )
              )}
            </tbody>
            <tfoot>
              <tr className="bg-[#F4F4F5] font-bold">
                <td
                  colSpan={5}
                  className="px-3 py-2.5 text-xs uppercase tracking-wider text-zinc-700"
                >
                  Total ({filteredLedger.length} items)
                </td>
                <td className="font-mono-num px-3 py-2.5 text-right text-sm text-zinc-950">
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
