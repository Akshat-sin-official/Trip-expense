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
import { ArrowRight } from 'lucide-react';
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

const CHART_COLORS = ['#115E59', '#C2592B', '#D97706', '#52525B', '#0284C7'];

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
    <div className="space-y-5">
      {/* Top KPI Grid (Flat Excel Summary Bar) */}
      <section className="border border-zinc-300 bg-white">
        <div className="border-b border-zinc-300 bg-[#F4F4F5] px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-700">
          Trip Settlement Summary · {included.length} Included Rows
        </div>
        <div className="grid grid-cols-2 divide-x divide-y divide-zinc-200 sm:grid-cols-4 sm:divide-y-0">
          <div className="p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Total Trip Expense
            </div>
            <div className="font-mono-num mt-1 text-2xl font-bold text-zinc-900">
              {formatINR(calc.totalTripExpense)}
            </div>
          </div>
          <div className="p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Group Pool (÷6)
            </div>
            <div className="font-mono-num mt-1 text-2xl font-bold text-zinc-900">
              {formatINR(calc.groupTotal)}
            </div>
            <div className="font-mono-num text-[11px] text-zinc-500">
              {formatINR(calc.perHeadGroup)} / head
            </div>
          </div>
          <div className="p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Friends Paid
            </div>
            <div className="font-mono-num mt-1 text-2xl font-bold text-emerald-700">
              {formatINRCompact(calc.totalReceivedFromFriends)}
            </div>
          </div>
          <div className="p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Pending to Akshat
            </div>
            <div className="font-mono-num mt-1 text-2xl font-bold text-amber-700">
              {formatINR(calc.totalOwedByFriends)}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-300 bg-[#FAFAFA] px-4 py-2 text-xs text-zinc-700">
          <span>
            <strong>Akshat’s own share:</strong>{' '}
            <span className="font-mono-num">
              {formatINR(calc.akshatPersonalShare)}
            </span>{' '}
            · <strong>Bike reimbursement to Shubham:</strong>{' '}
            <span className="font-mono-num text-[#C2592B]">
              {formatINRCompact(calc.bikeReimbursementToShubham)}
            </span>
          </span>
          <span className="font-semibold text-[#115E59]">
            Net cash back to Akshat:{' '}
            <span className="font-mono-num font-bold">
              {formatINR(calc.akshatNetCashAfterReimbursement)}
            </span>
          </span>
        </div>
      </section>

      {/* Excel-Style "Who Owes What" Settlement Table */}
      <section className="border border-zinc-300 bg-white">
        <div className="flex items-center justify-between border-b border-zinc-300 bg-[#F4F4F5] px-4 py-2">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-700">
            Settlement Sheet · Click any row to open personal ledger
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="excel-table min-w-[680px] text-left text-xs sm:text-sm">
            <thead>
              <tr>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2 text-right">Group Share</th>
                <th className="px-3 py-2 text-right">Shared-Only</th>
                <th className="px-3 py-2 text-right">Total Share</th>
                <th className="px-3 py-2 text-right">Paid to Akshat</th>
                <th className="px-3 py-2 text-right">Baaki (Owes)</th>
                <th className="px-3 py-2 text-center">Ledger</th>
              </tr>
            </thead>
            <tbody>
              {FRIENDS.map((friend) => {
                const s = calc.summaries[friend];
                return (
                  <tr
                    key={friend}
                    onClick={() => onSelectPerson(friend)}
                    className="cursor-pointer hover:bg-[#F0FDF4]/60"
                  >
                    <td className="px-3 py-2.5 font-semibold text-zinc-900">
                      {friend}
                      {friend === 'Shubham' &&
                        calc.bikeReimbursementToShubham > 0 && (
                          <span className="ml-2 border border-teal-300 bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold text-teal-800">
                            +₹{calc.bikeReimbursementToShubham} bike back
                          </span>
                        )}
                    </td>
                    <td className="font-mono-num px-3 py-2.5 text-right text-zinc-600">
                      {formatINR(s.groupShare)}
                    </td>
                    <td className="font-mono-num px-3 py-2.5 text-right text-zinc-600">
                      {s.sharedOnlyShare > 0
                        ? formatINRCompact(s.sharedOnlyShare)
                        : '—'}
                    </td>
                    <td className="font-mono-num px-3 py-2.5 text-right font-semibold text-zinc-900">
                      {formatINR(s.totalShare)}
                    </td>
                    <td className="font-mono-num px-3 py-2.5 text-right font-medium text-emerald-700">
                      {formatINRCompact(s.paidToAkshat)}
                    </td>
                    <td className="font-mono-num bg-amber-50/70 px-3 py-2.5 text-right font-bold text-amber-900">
                      {formatINR(s.owesAkshat)}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#115E59]">
                        Open <ArrowRight className="h-3 w-3" />
                      </span>
                    </td>
                  </tr>
                );
              })}
              <tr
                onClick={() => onSelectPerson('Akshat')}
                className="cursor-pointer bg-[#FAFAFA] hover:bg-zinc-100"
              >
                <td className="px-3 py-2.5 font-semibold text-zinc-900">
                  Akshat (Organiser)
                </td>
                <td className="font-mono-num px-3 py-2.5 text-right text-zinc-600">
                  {formatINR(calc.summaries.Akshat.groupShare)}
                </td>
                <td className="font-mono-num px-3 py-2.5 text-right text-zinc-600">
                  {formatINRCompact(calc.summaries.Akshat.sharedOnlyShare)}
                </td>
                <td className="font-mono-num px-3 py-2.5 text-right font-semibold text-zinc-900">
                  {formatINR(calc.akshatPersonalShare)}
                </td>
                <td className="px-3 py-2.5 text-right text-xs text-zinc-500">
                  Paid upfront
                </td>
                <td className="font-mono-num px-3 py-2.5 text-right font-semibold text-[#115E59]">
                  +{formatINR(calc.akshatNetCashAfterReimbursement)} net
                </td>
                <td className="px-3 py-2.5 text-center">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#115E59]">
                    Open <ArrowRight className="h-3 w-3" />
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Flat Charts Grid */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="border border-zinc-300 bg-white p-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
            Spending by Day
          </h4>
          <div className="mt-3 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byDayData}>
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: '#52525B' }}
                  axisLine={{ stroke: '#D4D4D8' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#52525B' }}
                  axisLine={{ stroke: '#D4D4D8' }}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  formatter={(value) => [
                    formatINR(Number(value ?? 0)),
                    'Spent',
                  ]}
                  contentStyle={{
                    borderRadius: '0px',
                    border: '1px solid #D4D4D8',
                    backgroundColor: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="amount" fill="#115E59" radius={[0, 0, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border border-zinc-300 bg-white p-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
            Spending by Type
          </h4>
          <div className="mt-3 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={byTypeData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={1}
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
                    borderRadius: '0px',
                    border: '1px solid #D4D4D8',
                    backgroundColor: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border border-zinc-300 bg-white p-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
            Share vs Paid per Person
          </h4>
          <div className="mt-3 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={personShareVsPaidData}>
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#52525B' }}
                  axisLine={{ stroke: '#D4D4D8' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#52525B' }}
                  axisLine={{ stroke: '#D4D4D8' }}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  formatter={(value) => formatINR(Number(value ?? 0))}
                  contentStyle={{
                    borderRadius: '0px',
                    border: '1px solid #D4D4D8',
                    backgroundColor: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Share" fill="#D97706" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Paid" fill="#115E59" radius={[0, 0, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border border-zinc-300 bg-white p-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
            Group vs Shared-Only Split
          </h4>
          <div className="mt-3 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={splitTypeData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={1}
                >
                  <Cell fill="#115E59" />
                  <Cell fill="#C2592B" />
                  <Cell fill="#D97706" />
                </Pie>
                <Tooltip
                  formatter={(value) => formatINR(Number(value ?? 0))}
                  contentStyle={{
                    borderRadius: '0px',
                    border: '1px solid #D4D4D8',
                    backgroundColor: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
};
