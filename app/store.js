// Hearth — store: persistence and month arithmetic.
// The household's data lives in localStorage under one key; the seed from
// data.js is copied in on first open and never overwritten afterwards.

import { CATEGORIES, SEED_STATE } from './data.js';

const STORAGE_KEY = 'hearth-budget-v1';

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.budgets) return parsed;
    }
  } catch {
    // A damaged store falls back to the seed rather than a blank page.
  }
  const fresh = structuredClone(SEED_STATE);
  saveState(fresh);
  return fresh;
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full quota: the page keeps working in memory.
  }
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return loadState();
}

export function monthKey(dateString) {
  return dateString.slice(0, 7); // '2026-11'
}

export function monthLabel(key) {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function shiftMonth(key, delta) {
  const [year, month] = key.split('-').map(Number);
  const d = new Date(year, month - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function currentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function transactionsForMonth(state, key) {
  return state.transactions
    .filter((t) => monthKey(t.date) === key)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function monthTotals(state, key) {
  let income = 0;
  let spent = 0;
  for (const t of state.transactions) {
    if (monthKey(t.date) !== key) continue;
    if (t.kind === 'income') income += t.amount;
    else spent += -t.amount;
  }
  return { income, spent, remaining: income - spent };
}

export function spendingByCategory(state, key) {
  const totals = new Map(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of state.transactions) {
    if (monthKey(t.date) !== key || t.kind !== 'expense') continue;
    totals.set(t.category, (totals.get(t.category) ?? 0) + -t.amount);
  }
  return CATEGORIES.map((c) => ({ ...c, spent: totals.get(c.id) ?? 0, budget: state.budgets[c.id] ?? 0 }));
}

export function addTransaction(state, entry) {
  const id = `tx-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
  const tx = { id, ...entry };
  state.transactions.push(tx);
  saveState(state);
  return tx;
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
}

export function setBudget(state, categoryId, amount) {
  state.budgets[categoryId] = Math.max(0, Math.round(amount));
  saveState(state);
}

export function formatMoney(amount, { sign = false } = {}) {
  const value = Math.abs(amount);
  const text = `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (!sign) return text;
  return amount < 0 ? `−${text}` : amount > 0 ? `+${text}` : text;
}

// Insights the dashboard and reports compute from the month's own figures.
export function computeInsights(state, key) {
  const totals = monthTotals(state, key);
  const byCategory = spendingByCategory(state, key);
  const insights = [];

  const over = byCategory
    .filter((c) => c.budget > 0 && c.spent > c.budget)
    .sort((a, b) => b.spent / b.budget - a.spent / a.budget);
  for (const c of over) {
    const pct = Math.round((c.spent / c.budget - 1) * 100);
    insights.push({
      tone: 'over',
      text: `${c.label} is ${pct}% over budget — ${formatMoney(c.spent)} of ${formatMoney(c.budget)}.`,
    });
  }

  const top = [...byCategory].sort((a, b) => b.spent - a.spent)[0];
  if (top && top.spent > 0) {
    const share = totals.spent > 0 ? Math.round((top.spent / totals.spent) * 100) : 0;
    insights.push({ tone: 'info', text: `${top.label} is the biggest cost this month at ${share}% of all spending.` });
  }

  if (totals.income > 0) {
    const rate = Math.round(((totals.income - totals.spent) / totals.income) * 100);
    insights.push({
      tone: rate >= 20 ? 'good' : 'info',
      text: `You kept ${rate}% of this month's income — ${formatMoney(totals.remaining)} left after spending.`,
    });
  }

  const daysInMonth = new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)), 0).getDate();
  const daily = totals.spent / daysInMonth;
  insights.push({ tone: 'info', text: `Average day costs ${formatMoney(daily)} — about ${formatMoney(daily * 7)} a week.` });

  return insights;
}
