import {
  ExpenseItem,
  FriendPayment,
  LedgerEntry,
  PersonName,
  PersonSummary,
  SettlementTransfer,
} from '../types';

export const PEOPLE: PersonName[] = [
  'Akshat',
  'Shubham',
  'Aryan',
  'Abhijit',
  'Mrityunjay',
  'Abhiraj',
];

export const FRIENDS: Exclude<PersonName, 'Akshat'>[] = [
  'Shubham',
  'Aryan',
  'Abhijit',
  'Mrityunjay',
  'Abhiraj',
];

export function formatINR(amount: number, decimals = 2): string {
  const isNeg = amount < 0;
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(abs);
  return `${isNeg ? '-' : ''}₹${formatted}`;
}

export function formatINRCompact(amount: number): string {
  const hasDecimals = Math.abs(amount - Math.round(amount)) > 0.004;
  return formatINR(amount, hasDecimals ? 2 : 0);
}

export function buildUpiPayLink(
  upiId: string,
  payeeName: string,
  amount: number,
  note: string
): string {
  const params = new URLSearchParams({
    pa: upiId.trim(),
    pn: payeeName,
    am: amount.toFixed(2),
    cu: 'INR',
    tn: note,
  });
  return `upi://pay?${params.toString()}`;
}

export function getSplitCount(category: ExpenseItem['category']): number {
  if (category === 'Group') return 6;
  return 2;
}

export function doesPersonShareExpense(
  person: PersonName,
  expense: ExpenseItem
): boolean {
  if (expense.category === 'Group') return true;
  if (expense.category === 'Akshat+Abhiraj only') {
    return person === 'Akshat' || person === 'Abhiraj';
  }
  if (expense.category === 'Shubham+Aryan only') {
    return person === 'Shubham' || person === 'Aryan';
  }
  return false;
}

export function getExpenseExplanation(
  person: PersonName,
  expense: ExpenseItem
): string | undefined {
  if (expense.actualPayer === 'Shubham' && expense.id === 'exp-36') {
    return 'Shubham paid ₹550 for this bike; it is counted as a Group expense paid by Akshat, and Akshat reimburses Shubham ₹550 separately.';
  }
  if (expense.category === 'Akshat+Abhiraj only') {
    return `Petrol & tolls are split ÷2 between Akshat and Abhiraj only.`;
  }
  if (expense.category === 'Shubham+Aryan only') {
    return `This ₹${expense.amount} petrol is split ÷2 between Shubham and Aryan only.`;
  }
  if (person === 'Akshat' && expense.isOptionalPlaceholder) {
    return 'Optional Kotak entry (Gangajali ₹50) — excluded by default.';
  }
  return undefined;
}

export interface TripCalculationResult {
  totalTripExpense: number;
  groupTotal: number;
  perHeadGroup: number;
  akshatAbhirajTotal: number;
  akshatAbhirajPerPerson: number;
  shubhamAryanTotal: number;
  shubhamAryanPerPerson: number;
  totalReceivedFromFriends: number;
  akshatPersonalShare: number;
  akshatNetOutOfPocket: number;
  totalOwedByFriends: number;
  bikeReimbursementToShubham: number;
  akshatNetCashAfterReimbursement: number;
  summaries: Record<PersonName, PersonSummary>;
  transfersStandard: SettlementTransfer[];
  transfersNetted: SettlementTransfer[];
}

export function calculateTripSettlement(
  expenses: ExpenseItem[],
  payments: FriendPayment[]
): TripCalculationResult {
  const included = expenses.filter((e) => e.include);

  const groupTotal = included
    .filter((e) => e.category === 'Group')
    .reduce((sum, e) => sum + e.amount, 0);

  const akshatAbhirajTotal = included
    .filter((e) => e.category === 'Akshat+Abhiraj only')
    .reduce((sum, e) => sum + e.amount, 0);

  const shubhamAryanTotal = included
    .filter((e) => e.category === 'Shubham+Aryan only')
    .reduce((sum, e) => sum + e.amount, 0);

  const totalTripExpense = groupTotal + akshatAbhirajTotal + shubhamAryanTotal;
  const perHeadGroup = groupTotal / 6;
  const akshatAbhirajPerPerson = akshatAbhirajTotal / 2;
  const shubhamAryanPerPerson = shubhamAryanTotal / 2;

  const bikeExpense = included.find((e) => e.actualPayer === 'Shubham');
  const bikeReimbursementToShubham = bikeExpense ? bikeExpense.amount : 0;

  const summaries = {} as Record<PersonName, PersonSummary>;

  for (const person of PEOPLE) {
    const groupShare = perHeadGroup;
    let sharedOnlyShare = 0;
    if (person === 'Akshat' || person === 'Abhiraj') {
      sharedOnlyShare = akshatAbhirajPerPerson;
    } else if (person === 'Shubham' || person === 'Aryan') {
      sharedOnlyShare = shubhamAryanPerPerson;
    }

    const totalShare = groupShare + sharedOnlyShare;
    const paidToAkshat =
      person === 'Akshat'
        ? 0
        : payments
            .filter((p) => p.from === person)
            .reduce((sum, p) => sum + p.amount, 0);

    // Direct payments (outside Akshat's accounting, excluding the ₹550 bike which is handled as Akshat->Shubham reimbursement)
    const paidDirectly = included
      .filter((e) => e.paidBy === person && person !== 'Akshat')
      .reduce((sum, e) => sum + e.amount, 0);

    const owesAkshat =
      person === 'Akshat' ? 0 : totalShare - paidToAkshat - paidDirectly;

    summaries[person] = {
      name: person,
      groupShare,
      sharedOnlyShare,
      totalShare,
      paidToAkshat,
      paidDirectly,
      owesAkshat,
      bikeReimbursementNote:
        person === 'Shubham' && bikeReimbursementToShubham > 0
          ? `Akshat separately owes Shubham ${formatINRCompact(bikeReimbursementToShubham)} for the Mrityunjay+Abhijit bike.`
          : undefined,
    };
  }

  const totalReceivedFromFriends = FRIENDS.reduce(
    (sum, f) => sum + summaries[f].paidToAkshat,
    0
  );

  const totalPaidByAkshat = included
    .filter((e) => e.paidBy === 'Akshat')
    .reduce((sum, e) => sum + e.amount, 0);

  const akshatPersonalShare = summaries.Akshat.totalShare;
  const akshatNetOutOfPocket = totalPaidByAkshat - totalReceivedFromFriends;
  const totalOwedByFriends = FRIENDS.reduce(
    (sum, f) => sum + summaries[f].owesAkshat,
    0
  );
  const akshatNetCashAfterReimbursement =
    totalOwedByFriends - bikeReimbursementToShubham;

  // Standard transfers: each friend pays Akshat what they owe, and Akshat pays Shubham ₹550
  const transfersStandard: SettlementTransfer[] = [];
  for (const friend of FRIENDS) {
    const owes = summaries[friend].owesAkshat;
    if (owes > 0.01) {
      transfersStandard.push({
        id: `t-${friend}-akshat`,
        from: friend,
        to: 'Akshat',
        amount: owes,
        reason:
          friend === 'Abhiraj'
            ? 'Group + Akshat/Abhiraj petrol & tolls minus ₹1,500 cash'
            : friend === 'Shubham' || friend === 'Aryan'
            ? 'Group + Shubham/Aryan petrol minus UPI paid'
            : 'Group share minus UPI paid',
        kind: 'friend_to_akshat',
      });
    }
  }
  if (bikeReimbursementToShubham > 0) {
    transfersStandard.push({
      id: 't-akshat-shubham-bike',
      from: 'Akshat',
      to: 'Shubham',
      amount: bikeReimbursementToShubham,
      reason: 'Bike reimbursement (Mrityunjay + Abhijit bike paid by Shubham)',
      kind: 'akshat_to_shubham',
    });
  }

  // Netted transfers: net Shubham's owes against Akshat's ₹550 reimbursement
  const transfersNetted: SettlementTransfer[] = [];
  for (const friend of FRIENDS) {
    const owes = summaries[friend].owesAkshat;
    if (friend === 'Shubham') {
      const net = owes - bikeReimbursementToShubham;
      if (net < -0.01) {
        transfersNetted.push({
          id: 't-net-akshat-shubham',
          from: 'Akshat',
          to: 'Shubham',
          amount: Math.abs(net),
          reason: `₹${bikeReimbursementToShubham.toFixed(0)} bike reimbursement minus Shubham's ₹${owes.toFixed(2)} share`,
          kind: 'netted',
        });
      } else if (net > 0.01) {
        transfersNetted.push({
          id: 't-net-shubham-akshat',
          from: 'Shubham',
          to: 'Akshat',
          amount: net,
          reason: `Shubham's share minus ₹${bikeReimbursementToShubham.toFixed(0)} bike reimbursement`,
          kind: 'netted',
        });
      }
    } else if (owes > 0.01) {
      transfersNetted.push({
        id: `t-net-${friend}-akshat`,
        from: friend,
        to: 'Akshat',
        amount: owes,
        reason:
          friend === 'Abhiraj'
            ? 'Group + Akshat/Abhiraj petrol & tolls minus ₹1,500 cash'
            : friend === 'Aryan'
            ? 'Group + Shubham/Aryan petrol minus ₹1,000 UPI'
            : 'Group share minus UPI paid',
        kind: 'friend_to_akshat',
      });
    }
  }

  return {
    totalTripExpense,
    groupTotal,
    perHeadGroup,
    akshatAbhirajTotal,
    akshatAbhirajPerPerson,
    shubhamAryanTotal,
    shubhamAryanPerPerson,
    totalReceivedFromFriends,
    akshatPersonalShare,
    akshatNetOutOfPocket,
    totalOwedByFriends,
    bikeReimbursementToShubham,
    akshatNetCashAfterReimbursement,
    summaries,
    transfersStandard,
    transfersNetted,
  };
}

export function getPersonLedger(
  person: PersonName,
  expenses: ExpenseItem[]
): LedgerEntry[] {
  return expenses
    .filter((e) => e.include && doesPersonShareExpense(person, e))
    .map((e) => {
      const splitBetween = getSplitCount(e.category);
      return {
        expense: e,
        splitBetween,
        personShare: e.amount / splitBetween,
        explanation: getExpenseExplanation(person, e),
      };
    });
}
