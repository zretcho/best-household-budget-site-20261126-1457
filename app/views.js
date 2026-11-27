// Hearth — views: one render function per hash route.
// The router in main.js calls render(route, state, month) and drops the
// returned HTML into #app, then hands the form wiring back to main.js.

import { CATEGORIES, categoryById } from './data.js';
import { computeInsights, formatMoney, monthKey, monthLabel, monthTotals, shiftMonth, spendingByCategory, transactionsForMonth } from './store.js';
import { categoryBarChart, incomeVsSpending, spendingDonut } from './charts.js';

function escapeHtml(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function monthNav(key) {
  return `<nav class="month-nav" aria-label="Choose month">
    <a class="month-btn" href="#/month/${shiftMonth(key, -1)}" aria-label="Previous month">‹ Prev</a>
    <span class="month-current">${monthLabel(key)}</span>
    <a class="month-btn" href="#/month/${shiftMonth(key, 1)}" aria-label="Next month">Next ›</a>
  </nav>`;
}

function budgetBar(spent, budget) {
  const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
  const over = budget > 0 && spent > budget;
  return `<div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
    <div class="progress-fill ${over ? 'over' : ''}" style="width:${pct}%"></div>
  </div>
  <p class="budget-line">${formatMoney(spent)} of ${formatMoney(budget)} · ${over ? Math.round((spent / budget - 1) * 100) + '% over' : pct + '%'}</p>`;
}

function transactionRow(tx) {
  const cat = categoryById(tx.category);
  return `<li class="tx">
    <span class="tx-dot" style="background:${cat.color}" aria-hidden="true">${cat.icon}</span>
    <span class="tx-main">
      <span class="tx-desc">${escapeHtml(tx.description)}</span>
      <span class="tx-meta">${tx.date} · ${escapeHtml(cat.label)}</span>
    </span>
    <span class="tx-amount ${tx.kind}">${formatMoney(tx.amount, { sign: true })}</span>
    <button class="tx-delete" data-delete="${tx.id}" aria-label="Delete ${escapeHtml(tx.description)}">×</button>
  </li>`;
}

export function renderDashboard(state, key) {
  const totals = monthTotals(state, key);
  const byCategory = spendingByCategory(state, key);
  const recent = transactionsForMonth(state, key).slice(0, 6);
  const insights = computeInsights(state, key);
  const overCount = byCategory.filter((c) => c.budget > 0 && c.spent > c.budget).length;

  return `
  <section class="hero">
    <div>
      <p class="eyebrow">${escapeHtml(state.household)}</p>
      <h1>November, on track — mostly.</h1>
      <p class="lede">Income, spending and budgets for the whole household, in one place. Add a purchase as it happens and the totals, charts and insights update at once.</p>
    </div>
    <div class="hero-card">
      <p class="stat-label">Left to spend</p>
      <p class="stat-big">${formatMoney(totals.remaining)}</p>
      <p class="stat-note">${formatMoney(totals.income)} in · ${formatMoney(totals.spent)} out</p>
    </div>
  </section>

  ${monthNav(key)}

  <section class="cards" aria-label="Month summary">
    <article class="card"><p class="stat-label">Income</p><p class="stat-value income">${formatMoney(totals.income)}</p><p class="stat-note">2 paychecks each, plus a $64 refund</p></article>
    <article class="card"><p class="stat-label">Spent</p><p class="stat-value spent">${formatMoney(totals.spent)}</p><p class="stat-note">Across ${byCategory.filter((c) => c.spent > 0).length} categories</p></article>
    <article class="card"><p class="stat-label">Budgets over</p><p class="stat-value ${overCount ? 'over' : ''}">${overCount} of ${CATEGORIES.length}</p><p class="stat-note">${overCount ? 'See which ones below, then trim a little.' : 'Every category is inside its limit.'}</p></article>
  </section>

  <section class="panel">
    <div class="panel-head"><h2>Where the money went</h2><a class="link" href="#/reports">Full report →</a></div>
    ${categoryBarChart(byCategory.filter((c) => c.spent > 0 || c.budget > 0))}
  </section>

  <div class="two-col">
    <section class="panel">
      <div class="panel-head"><h2>Budgets at a glance</h2><a class="link" href="#/budgets">Manage budgets →</a></div>
      ${byCategory.slice(0, 5).map((c) => `
        <div class="budget-row">
          <div class="budget-head"><span>${escapeHtml(c.label)}</span><span>${Math.round((c.spent / Math.max(c.budget, 1)) * 100)}%</span></div>
          ${budgetBar(c.spent, c.budget)}
        </div>`).join('')}
    </section>

    <section class="panel">
      <div class="panel-head"><h2>What Hearth noticed</h2></div>
      <ul class="insights">
        ${insights.map((i) => `<li class="insight ${i.tone}">${escapeHtml(i.text)}</li>`).join('')}
      </ul>
    </section>
  </div>

  <section class="panel">
    <div class="panel-head"><h2>Recent transactions</h2><a class="link" href="#/transactions">All transactions →</a></div>
    <ul class="tx-list">${recent.map(transactionRow).join('')}</ul>
  </section>`;
}

export function renderTransactions(state, key) {
  const rows = transactionsForMonth(state, key);
  const options = CATEGORIES.map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join('');
  return `
  <h1>Transactions</h1>
  <p class="lede">Every dollar in and out, for the month you are looking at. Add a purchase as it happens — the dashboard, budgets and reports update with it.</p>
  ${monthNav(key)}

  <section class="panel">
    <h2>Add a transaction</h2>
    <form id="add-tx" class="tx-form">
      <label>Date <input type="date" name="date" value="${key}-26" required></label>
      <label>Description <input type="text" name="description" placeholder="e.g. Green Market — weekly shop" maxlength="80" required></label>
      <label>Category <select name="category">${options}</select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Type
        <select name="kind">
          <option value="expense">Spending</option>
          <option value="income">Income</option>
        </select>
      </label>
      <button type="submit" class="btn">Add transaction</button>
    </form>
    <p class="form-note">Saved on this device only — nothing leaves your browser.</p>
  </section>

  <section class="panel">
    <h2>${rows.length} transactions · ${monthLabel(key)}</h2>
    <ul class="tx-list">${rows.map(transactionRow).join('') || '<li class="empty">Nothing here yet — add the first transaction above.</li>'}</ul>
  </section>`;
}

export function renderBudgets(state, key) {
  const byCategory = spendingByCategory(state, key);
  const totalBudget = byCategory.reduce((s, c) => s + c.budget, 0);
  const totalSpent = byCategory.reduce((s, c) => s + c.spent, 0);
  return `
  <h1>Budgets</h1>
  <p class="lede">Set a monthly limit for each category. Hearth tracks every purchase against it and warns you before a small overspend becomes a big one.</p>
  ${monthNav(key)}

  <section class="cards" aria-label="Budget totals">
    <article class="card"><p class="stat-label">Budgeted in total</p><p class="stat-value">${formatMoney(totalBudget)}</p><p class="stat-note">Across ${CATEGORIES.length} categories</p></article>
    <article class="card"><p class="stat-label">Spent so far</p><p class="stat-value spent">${formatMoney(totalSpent)}</p><p class="stat-note">${formatMoney(Math.max(0, totalBudget - totalSpent))} of the budget still free</p></article>
  </section>

  <section class="panel">
    <h2>Monthly limits</h2>
    <form id="edit-budgets">
      ${byCategory.map((c) => `
      <div class="budget-edit">
        <span class="tx-dot" style="background:${c.color}" aria-hidden="true">${c.icon}</span>
        <label class="budget-edit-label">${escapeHtml(c.label)}
          <input type="number" name="budget-${c.id}" min="0" step="1" value="${c.budget}" aria-label="Monthly budget for ${escapeHtml(c.label)}">
        </label>
        ${budgetBar(c.spent, c.budget)}
      </div>`).join('')}
      <button type="submit" class="btn">Save budgets</button>
    </form>
    <p class="form-note">Tip: start from last month. Groceries ran $610 in October, so $620 is a fair November limit.</p>
  </section>`;
}

export function renderReports(state, key) {
  const totals = monthTotals(state, key);
  const byCategory = spendingByCategory(state, key);
  const prevKey = shiftMonth(key, -1);
  const prev = monthTotals(state, prevKey);
  const months = [prevKey, key].map((k) => ({ label: monthLabel(k).replace(' 2026', ''), ...monthTotals(state, k) }));
  const change = prev.spent > 0 ? Math.round(((totals.spent - prev.spent) / prev.spent) * 100) : 0;
  const topThree = [...byCategory].sort((a, b) => b.spent - a.spent).slice(0, 3);

  return `
  <h1>Reports</h1>
  <p class="lede">The month in numbers: where it went, how it compares with last month, and what to watch next month.</p>
  ${monthNav(key)}

  <section class="cards" aria-label="Report summary">
    <article class="card"><p class="stat-label">Spent vs October</p><p class="stat-value ${change > 0 ? 'over' : ''}">${change > 0 ? '+' : ''}${change}%</p><p class="stat-note">${formatMoney(totals.spent)} vs ${formatMoney(prev.spent)} last month</p></article>
    <article class="card"><p class="stat-label">Savings rate</p><p class="stat-value">${totals.income > 0 ? Math.round(((totals.income - totals.spent) / totals.income) * 100) : 0}%</p><p class="stat-note">${formatMoney(totals.remaining)} kept of ${formatMoney(totals.income)}</p></article>
    <article class="card"><p class="stat-label">Biggest category</p><p class="stat-value">${escapeHtml(topThree[0]?.label ?? '—')}</p><p class="stat-note">${formatMoney(topThree[0]?.spent ?? 0)} this month</p></article>
  </section>

  <div class="two-col">
    <section class="panel">
      <h2>Spending by category</h2>
      ${spendingDonut(byCategory)}
      <ul class="legend-list">
        ${byCategory.filter((c) => c.spent > 0).map((c) => `<li><span class="swatch" style="background:${c.color}"></span> ${escapeHtml(c.label)} — ${formatMoney(c.spent)}</li>`).join('')}
      </ul>
    </section>

    <section class="panel">
      <h2>Income vs spending</h2>
      ${incomeVsSpending(months)}
      <p class="form-note">October and November side by side. Income is steady at two paychecks each; spending is what moves.</p>
    </section>
  </div>

  <section class="panel">
    <h2>Top three costs</h2>
    <ol class="top-list">
      ${topThree.map((c, i) => `<li><span class="rank">${i + 1}</span> <strong>${escapeHtml(c.label)}</strong> — ${formatMoney(c.spent)} of a ${formatMoney(c.budget)} budget (${Math.round((c.spent / Math.max(c.budget, 1)) * 100)}%)</li>`).join('')}
    </ol>
    <h2>What to watch next month</h2>
    <ul class="insights">
      ${computeInsights(state, key).map((i) => `<li class="insight ${i.tone}">${escapeHtml(i.text)}</li>`).join('')}
    </ul>
  </section>`;
}

export const ROUTES = {
  '/dashboard': renderDashboard,
  '/transactions': renderTransactions,
  '/budgets': renderBudgets,
  '/reports': renderReports,
};

export function render(route, state, key) {
  const view = ROUTES[route] ?? renderDashboard;
  return view(state, key);
}

export { monthKey };
