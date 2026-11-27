// Hearth — seed data for the Alvarez household, November 2026.
// Every figure here is the starting point a new household sees on first
// open; the store lets the household edit, add and delete from here on.
// Amounts are US dollars. Income is positive, spending is negative.

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f6f5e', icon: '⌂' },
  { id: 'groceries', label: 'Groceries', color: '#4a8f6d', icon: '◍' },
  { id: 'dining', label: 'Dining out', color: '#c2703d', icon: '✦' },
  { id: 'transport', label: 'Transport', color: '#3d6f9e', icon: '➤' },
  { id: 'utilities', label: 'Utilities', color: '#7a6aa8', icon: '⚡' },
  { id: 'entertainment', label: 'Entertainment', color: '#b0527a', icon: '♪' },
  { id: 'health', label: 'Health', color: '#4d8a8f', icon: '+' },
  { id: 'clothing', label: 'Clothing', color: '#8a6d4b', icon: '✂' },
  { id: 'savings', label: 'Savings', color: '#2f6f5e', icon: '◆' },
  { id: 'other', label: 'Other', color: '#8a8f96', icon: '•' },
];

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];

// Monthly budget limits (spending caps) per category, November 2026.
export const SEED_BUDGETS = {
  housing: 1450,
  groceries: 620,
  dining: 260,
  transport: 310,
  utilities: 285,
  entertainment: 120,
  health: 150,
  clothing: 90,
  savings: 600,
  other: 100,
};

// Planned monthly income, November 2026.
export const SEED_INCOME = [
  { id: 'inc-1', date: '2026-11-01', description: 'Paycheck — Mara Alvarez', category: 'other', amount: 3150, kind: 'income' },
  { id: 'inc-2', date: '2026-11-01', description: 'Paycheck — Jon Alvarez', category: 'other', amount: 2480, kind: 'income' },
  { id: 'inc-3', date: '2026-11-15', description: 'Paycheck — Mara Alvarez', category: 'other', amount: 3150, kind: 'income' },
  { id: 'inc-4', date: '2026-11-15', description: 'Paycheck — Jon Alvarez', category: 'other', amount: 2480, kind: 'income' },
  { id: 'inc-5', date: '2026-11-20', description: 'Refund — returned jacket', category: 'other', amount: 64, kind: 'income' },
];

// Realistic November 2026 spending for a family of four.
export const SEED_TRANSACTIONS = [
  { id: 'tx-001', date: '2026-11-01', description: 'Monthly rent', category: 'housing', amount: -1450, kind: 'expense' },
  { id: 'tx-002', date: '2026-11-02', description: 'Green Market — weekly shop', category: 'groceries', amount: -148.2, kind: 'expense' },
  { id: 'tx-003', date: '2026-11-03', description: 'Electric bill — City Power', category: 'utilities', amount: -132.4, kind: 'expense' },
  { id: 'tx-004', date: '2026-11-03', description: 'Bus passes — Mara & Jon', category: 'transport', amount: -96, kind: 'expense' },
  { id: 'tx-005', date: '2026-11-04', description: 'Pasta night at Lucca’s', category: 'dining', amount: -58.5, kind: 'expense' },
  { id: 'tx-006', date: '2026-11-05', description: 'Pharmacy — flu medicine', category: 'health', amount: -24.75, kind: 'expense' },
  { id: 'tx-007', date: '2026-11-06', description: 'Cinema — family movie night', category: 'entertainment', amount: -41, kind: 'expense' },
  { id: 'tx-008', date: '2026-11-07', description: 'Green Market — weekly shop', category: 'groceries', amount: -162.9, kind: 'expense' },
  { id: 'tx-009', date: '2026-11-08', description: 'Fuel — family car', category: 'transport', amount: -52.3, kind: 'expense' },
  { id: 'tx-010', date: '2026-11-09', description: 'Water bill', category: 'utilities', amount: -48.6, kind: 'expense' },
  { id: 'tx-011', date: '2026-11-10', description: 'Takeaway — Thai Orchid', category: 'dining', amount: -34.2, kind: 'expense' },
  { id: 'tx-012', date: '2026-11-11', description: 'Kids’ winter jackets', category: 'clothing', amount: -87.4, kind: 'expense' },
  { id: 'tx-013', date: '2026-11-12', description: 'Internet — NorthLink', category: 'utilities', amount: -59, kind: 'expense' },
  { id: 'tx-014', date: '2026-11-13', description: 'Green Market — weekly shop', category: 'groceries', amount: -139.55, kind: 'expense' },
  { id: 'tx-015', date: '2026-11-14', description: 'Birthday dinner — Grandma Rosa', category: 'dining', amount: -96.8, kind: 'expense' },
  { id: 'tx-016', date: '2026-11-15', description: 'Transfer to savings', category: 'savings', amount: -600, kind: 'expense' },
  { id: 'tx-017', date: '2026-11-16', description: 'Dentist check-up — Leo', category: 'health', amount: -65, kind: 'expense' },
  { id: 'tx-018', date: '2026-11-17', description: 'Fuel — family car', category: 'transport', amount: -48.9, kind: 'expense' },
  { id: 'tx-019', date: '2026-11-18', description: 'Streaming — Hearth TV', category: 'entertainment', amount: -14.99, kind: 'expense' },
  { id: 'tx-020', date: '2026-11-19', description: 'Green Market — weekly shop', category: 'groceries', amount: -151.3, kind: 'expense' },
  { id: 'tx-021', date: '2026-11-20', description: 'Lunch — work canteen', category: 'dining', amount: -22.4, kind: 'expense' },
  { id: 'tx-022', date: '2026-11-21', description: 'Board game — family night', category: 'entertainment', amount: -32.5, kind: 'expense' },
  { id: 'tx-023', date: '2026-11-22', description: 'Pharmacy — vitamins', category: 'health', amount: -18.2, kind: 'expense' },
  { id: 'tx-024', date: '2026-11-23', description: 'Green Market — weekly shop', category: 'groceries', amount: -128.75, kind: 'expense' },
  { id: 'tx-025', date: '2026-11-24', description: 'Takeaway — pizza night', category: 'dining', amount: -41.6, kind: 'expense' },
  { id: 'tx-026', date: '2026-11-25', description: 'Mobile plan — two lines', category: 'utilities', amount: -44, kind: 'expense' },
  { id: 'tx-027', date: '2026-11-26', description: 'Fuel — family car', category: 'transport', amount: -55.1, kind: 'expense' },
];

// A smaller October 2026 set, so month navigation and reports have a
// previous month to compare against.
export const SEED_OCTOBER = [
  { id: 'oct-01', date: '2026-10-01', description: 'Paycheck — Mara Alvarez', category: 'other', amount: 3150, kind: 'income' },
  { id: 'oct-02', date: '2026-10-01', description: 'Paycheck — Jon Alvarez', category: 'other', amount: 2480, kind: 'income' },
  { id: 'oct-03', date: '2026-10-01', description: 'Monthly rent', category: 'housing', amount: -1450, kind: 'expense' },
  { id: 'oct-04', date: '2026-10-05', description: 'Green Market — weekly shop', category: 'groceries', amount: -141.2, kind: 'expense' },
  { id: 'oct-05', date: '2026-10-09', description: 'Fuel — family car', category: 'transport', amount: -51.4, kind: 'expense' },
  { id: 'oct-06', date: '2026-10-12', description: 'Green Market — weekly shop', category: 'groceries', amount: -155.8, kind: 'expense' },
  { id: 'oct-07', date: '2026-10-14', description: 'Dinner — Harbor Grill', category: 'dining', amount: -72.3, kind: 'expense' },
  { id: 'oct-08', date: '2026-10-18', description: 'Electric bill — City Power', category: 'utilities', amount: -128.9, kind: 'expense' },
  { id: 'oct-09', date: '2026-10-21', description: 'Green Market — weekly shop', category: 'groceries', amount: -133.6, kind: 'expense' },
  { id: 'oct-10', date: '2026-10-25', description: 'Cinema — family movie night', category: 'entertainment', amount: -38, kind: 'expense' },
  { id: 'oct-11', date: '2026-10-28', description: 'Transfer to savings', category: 'savings', amount: -600, kind: 'expense' },
  { id: 'oct-12', date: '2026-10-30', description: 'Takeaway — pizza night', category: 'dining', amount: -39.5, kind: 'expense' },
];

export const SEED_STATE = {
  household: 'The Alvarez household',
  budgets: SEED_BUDGETS,
  transactions: [...SEED_INCOME, ...SEED_TRANSACTIONS, ...SEED_OCTOBER],
};
