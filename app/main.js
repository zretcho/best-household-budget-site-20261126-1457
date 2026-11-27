// Hearth — main: hash router and form wiring.
// Routes: #/dashboard, #/transactions, #/budgets, #/reports, and
// #/month/<yyyy-mm> (a month link from the month navigation).

import { CATEGORIES } from './data.js';
import { addTransaction, currentMonthKey, deleteTransaction, loadState, resetState, setBudget } from './store.js';
import { render } from './views.js';

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('[data-route]')];
let state = loadState();
let month = currentMonthKey();

function parseHash() {
  const hash = location.hash || '#/dashboard';
  const parts = hash.slice(2).split('/');
  if (parts[0] === 'month' && /^\d{4}-\d{2}$/.test(parts[1] ?? '')) {
    return { route: '/dashboard', month: parts[1] };
  }
  return { route: `/${parts[0] || 'dashboard'}`, month };
}

function draw() {
  const { route, month: nextMonth } = parseHash();
  month = nextMonth;
  app.innerHTML = render(route, state, month);
  for (const link of navLinks) link.classList.toggle('active', link.dataset.route === route);
  wireForms(route);
  window.scrollTo(0, 0);
}

function wireForms(route) {
  const addForm = document.getElementById('add-tx');
  if (addForm) {
    addForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(addForm);
      const amount = Number(data.get('amount'));
      const kind = data.get('kind') === 'income' ? 'income' : 'expense';
      const description = String(data.get('description') ?? '').trim();
      const date = String(data.get('date') ?? month + '-01');
      const category = String(data.get('category') ?? 'other');
      if (!description || !(amount > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
      if (!CATEGORIES.some((c) => c.id === category)) return;
      addTransaction(state, { date, description, category, kind, amount: kind === 'income' ? amount : -amount });
      location.hash = `#/month/${date.slice(0, 7)}`;
      draw();
    });
  }

  const budgetForm = document.getElementById('edit-budgets');
  if (budgetForm) {
    budgetForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(budgetForm);
      for (const category of CATEGORIES) {
        const value = Number(data.get(`budget-${category.id}`));
        if (Number.isFinite(value) && value >= 0) setBudget(state, category.id, value);
      }
      draw();
    });
  }

  for (const button of app.querySelectorAll('[data-delete]')) {
    button.addEventListener('click', () => {
      deleteTransaction(state, button.dataset.delete);
      draw();
    });
  }
}

const resetButton = document.getElementById('reset-data');
if (resetButton) {
  resetButton.addEventListener('click', () => {
    state = resetState();
    month = currentMonthKey();
    location.hash = '#/dashboard';
    draw();
  });
}

window.addEventListener('hashchange', draw);
draw();
