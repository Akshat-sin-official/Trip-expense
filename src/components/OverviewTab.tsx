import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { ArrowRight, IndianRupee, Users, Wallet, Sparkles } from 'lucide-react';
import { ExpenseItem, PersonName } from '../types';
import {
  FRIENDS,
  PEOPLE,
  TripCalculationResult,
  formatINR,
  formatINRCompact,
} from '../utils/calculations';

interface OverviewTabProps {
  expenses: ExpenseItem[];
  calc: TripCalculationResult;
  onSelectPerson: (person: PersonName) => void;
}

const CHART_COLORS = ['#C2592B', '#115E59', '#D97706', '#57534E', '#0284C7'];

export const OverviewTab: React.FC<OverviewTabProps> = ({
  expenses,
  calc,
  onSelectPerson,
}) => {
  const included = useMemo(
    () => expenses.filter((e) => e.include),
    [expenses]
  );

  const byDayData = useMemo(() => {
    const map = new Map<string, number>();
    const order = ['28 Nov', '29 Nov', '30 Nov', '1 Dec', '-'];
    for (const e of included) {
      const label = e.date === '-' ? 'Bike / Other' : e.date;
      map.set(label, (map.get(label) || 0) + e.amount);
    }
    return Array.from(map.entries())
      .sort((a, b) => {
        const ia = order.indexOf(a[0] === 'Bike / Other' ? '-' : a[0]);
        const ib = order.indexOf(b[0] === 'Bike / Other' ? '-' : b[0]);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      })
      .map(([day, amount]) => ({ day, amount: Number(amount.toFixed(2)) }));
  }, [included]);

  const byTypeData = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of included) {
      map.set(e.type, (map.get(e.type) || 0) + e.amount);
    }
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value: Number(value.toFixed(2)) }))
      .sort((a, b) => b.value - a.value);
  }, [included]);

  const splitTypeData = useMemo(
    () => [
      { name: 'Group (÷6)', value: Number(calc.groupTotal.toFixed(2)) },
      {
        name: 'Akshat+Abhiraj (÷2)',
        value: Number(calc.akshatAbhirajTotal.toFixed(2)),
      },
      {
        name: 'Shubham+Aryan (÷2)',
        value: Number(calc.shubhamAryanTotal.toFixed(2)),
      },
    ],
    [calc]
  );

  const personShareVsPaidData = useMemo(
    () =>
      PEOPLE.map((p) => {
        const s = calc.summaries[p];
        return {
          name: p,
          Share: Number(s.totalShare.toFixed(2)),
          Paid: Number(
            (p === 'Akshat' ? s.totalShare : s.paidToAkshat).toFixed(2)
          ),
        };
      }),
    [calc]
  );

  return (
    <div className="space-y-6">
      {/* Editorial Hero Summary */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E6DFD3] bg-gradient-to-br from-[#FFFDF9] via-[#FAF5EC] to-[#F3EADF] p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#C2592B]/10 px-3 py-1 text-xs font-semibold tracking-wide text-[#9A3412]">
              <Sparkles className="h-3.5 w-3.5" />
              TRIP SUMMARY · {included.length} INCLUDED ITEMS
            </div>
            <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl">
              {formatINR(calc.totalTripExpense)}
            </h2>
            <p className="mt-1 text-sm text-[#6B6257]">
              Total trip expenditure across all 6 friends · Group pool{' '}
              <span className="font-mono-num font-semibold text-[#1C1917]">
                {formatINR(calc.groupTotal)}
              </span>{' '}
              ({formatINR(calc.perHeadGroup)}/head)
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#E6DFD3] bg-white/90 px-4 py-3">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#6B6257]">
                <Users className="h-3.5 w-3.5 text-[#115E59]" />
                Group Per Head
              </div>
              <div className="font-mono-num mt-1 text-lg font-semibold text-[#1C1917]">
                {formatINR(calc.perHeadGroup)}
              </div>
            </div>
            <div className="rounded-2xl border border-[#E6DFD3] bg-white/90 px-4 py-3">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#6B6257]">
                <Wallet className="h-3.5 w-3.5 text-[#C2592B]" />
                Friends Paid
              </div>
              <div className="font-mono-num mt-1 text-lg font-semibold text-emerald-700">
                {formatINRCompact(calc.totalReceivedFromFriends)}
              </div>
            </div>
            <div className="col-span-2 rounded-2xl border border-[#E6DFD3] bg-white/90 px-4 py-3 sm:col-span-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#6B6257]">
                <IndianRupee className="h-3.5 w-3.5 text-amber-600" />
                Pending to Akshat
              </div>
              <div className="font-mono-num mt-1 text-lg font-semibold text-amber-700">
                {formatINR(calc.totalOwedByFriends)}
              </div>
            </div>
          </div>
        </div>

        {/* Akshat Net Cash Back Callout */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2D9CA] bg-white/80 px-4 py-3 text-xs sm:text-sm">
          <div className="text-[#57534E]">
            <span className="font-semibold text-[#1C1917]">
              Akshat’s own share:
            </span>{' '}
            <span className="font-mono-num font-medium">
              {formatINR(calc.akshatPersonalShare)}
            </span>{' '}
            ·{' '}
            <span className="font-semibold text-[#1C1917]">
              Bike reimbursement to Shubham:
            </span>{' '}
            <span className="font-mono-num font-medium text-[#C2592B]">
              {formatINRCompact(calc.bikeReimbursementToShubham)}
            </span>
          </div>
          <div className="font-medium text-[#115E59]">
            Net cash back to Akshat:{' '}
            <span className="font-mono-num font-bold">
              {formatINR(calc.akshatNetCashAfterReimbursement)}
            </span>
          </div>
        </div>
      </section>

      {/* Who Owes What Grid */}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#1C1917]">
              Who Owes What
            </h3>
            <p className="text-xs text-[#6B6257]">
              Tap any friend to open their personal item-wise ledger (“Aapka
              hissa”)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FRIENDS.map((friend) => {
            const s = calc.summaries[friend];
            const pct = Math.min(
              100,
              Math.round((s.paidToAkshat / (s.totalShare || 1)) * 100)
            );
            return (
              <button
                key={friend}
                onClick={() => onSelectPerson(friend)}
                className="group flex flex-col justify-between rounded-2xl border border-[#E6DFD3] bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#C2592B]/50 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold text-[#1C1917]">
                      {friend}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20">
                      Baaki {formatINR(s.owesAkshat)}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl bg-[#FAF7F2] px-2.5 py-2">
                      <div className="text-[#6B6257]">Total Share</div>
                      <div className="font-mono-num mt-0.5 font-semibold text-[#1C1917]">
                        {formatINR(s.totalShare)}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#FAF7F2] px-2.5 py-2">
                      <div className="text-[#6B6257]">Already Paid</div>
                      <div className="font-mono-num mt-0.5 font-semibold text-emerald-700">
                        {formatINRCompact(s.paidToAkshat)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-[11px] text-[#6B6257]">
                    <span>{pct}% paid</span>
                    <span className="inline-flex items-center gap-0.5 font-medium text-[#C2592B] group-hover:translate-x-0.5 transition-transform">
                      View ledger <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFE9DD]">
                    <div
                      className="h-full rounded-full bg-[#115E59] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {friend === 'Shubham' &&
                    calc.bikeReimbursementToShubham > 0 && (
                      <p className="mt-2 text-[11px] font-medium text-[#115E59]">
                        + Akshat pays Shubham{' '}
                        {formatINRCompact(calc.bikeReimbursementToShubham)}{' '}
                        (bike)
                      </p>
                    )}
                </div>
              </button>
            );
          })}

          {/* Akshat Organiser Card */}
          <button
            onClick={() => onSelectPerson('Akshat')}
            className="group flex flex-col justify-between rounded-2xl border border-[#D8CFC0] bg-[#F6F1E7] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#115E59]/50 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-[#1C1917]">
                  Akshat (Organiser)
                </span>
                <span className="inline-flex items-center rounded-full bg-[#115E59]/10 px-2.5 py-0.5 text-xs font-semibold text-[#115E59]">
                  Paid upfront
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-white/80 px-2.5 py-2">
                  <div className="text-[#6B6257]">Own Share</div>
                  <div className="font-mono-num mt-0.5 font-semibold text-[#1C1917]">
                    {formatINR(calc.akshatPersonalShare)}
                  </div>
                </div>
                <div className="rounded-xl bg-white/80 px-2.5 py-2">
                  <div className="text-[#6B6257]">Net Cash Back</div>
                  <div className="font-mono-num mt-0.5 font-semibold text-[#115E59]">
                    {formatINR(calc.akshatNetCashAfterReimbursement)}
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-[#6B6257]">
              <span>Includes ₹580 petrol/toll share</span>
              <span className="inline-flex items-center gap-0.5 font-medium text-[#115E59] group-hover:translate-x-0.5 transition-transform">
                View ledger <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Charts Grid */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Chart 1: Spending by Day */}
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5">
          <h4 className="font-display text-base font-semibold text-[#1C1917]">
            Spending by Day
          </h4>
          <p className="text-xs text-[#6B6257]">
            30 Nov (Barsana & Vrindavan) was the peak spending day
          </p>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byDayData}>
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 12, fill: '#6B6257' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#6B6257' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  formatter={(value) => [formatINR(Number(value ?? 0)), 'Spent']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E6DFD3',
                    backgroundColor: '#FFFDF9',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="amount" fill="#C2592B" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Spending by Category / Type */}
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5">
          <h4 className="font-display text-base font-semibold text-[#1C1917]">
            Spending by Type
          </h4>
          <p className="text-xs text-[#6B6257]">
            Food & Chai, Bikes & Transport, Fuel & Tolls, Stay, Tickets
          </p>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={byTypeData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {byTypeData.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={CHART_COLORS[idx % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatINR(Number(value ?? 0))}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E6DFD3',
                    backgroundColor: '#FFFDF9',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Share vs Paid per Person */}
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5">
          <h4 className="font-display text-base font-semibold text-[#1C1917]">
            Each Person: Share vs Paid
          </h4>
          <p className="text-xs text-[#6B6257]">
            Total share compared against payments received so far
          </p>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={personShareVsPaidData}>
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#6B6257' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#6B6257' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  formatter={(value) => formatINR(Number(value ?? 0))}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E6DFD3',
                    backgroundColor: '#FFFDF9',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Share" fill="#D97706" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Paid" fill="#115E59" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Group vs Shared-Only Split */}
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-5">
          <h4 className="font-display text-base font-semibold text-[#1C1917]">
            Group vs Shared-Only Split
          </h4>
          <p className="text-xs text-[#6B6257]">
            How the {formatINR(calc.totalTripExpense)} is partitioned across
            split rules
          </p>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={splitTypeData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  <Cell fill="#115E59" />
                  <Cell fill="#C2592B" />
                  <Cell fill="#D97706" />
                </Pie>
                <Tooltip
                  formatter={(value) => formatINR(Number(value ?? 0))}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E6DFD3',
                    backgroundColor: '#FFFDF9',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
};
