// Hearth — charts: hand-drawn SVG charts, no library.
// Every chart returns an SVG string; the views drop it into the page.

function escapeXml(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Horizontal bars: one bar per category, sized against the largest value.
export function categoryBarChart(rows, { width = 640, barHeight = 26, gap = 10 } = {}) {
  const max = Math.max(...rows.map((r) => r.spent), 1);
  const labelWidth = 118;
  const valueWidth = 80;
  const pctWidth = 112;
  const plotWidth = width - labelWidth - valueWidth - pctWidth;
  const height = rows.length * (barHeight + gap) + 8;
  const bars = rows
    .map((row, i) => {
      const y = 8 + i * (barHeight + gap);
      const w = Math.max(2, (row.spent / max) * plotWidth);
      const pct = row.budget > 0 ? Math.round((row.spent / row.budget) * 100) : 0;
      const over = row.budget > 0 && row.spent > row.budget;
      return `<text x="0" y="${y + barHeight / 2 + 4}" class="chart-label">${escapeXml(row.label)}</text>`
        + `<rect x="${labelWidth}" y="${y}" width="${w.toFixed(1)}" height="${barHeight}" rx="5" fill="${row.color}" />`
        + `<text x="${labelWidth + w + 8}" y="${y + barHeight / 2 + 4}" class="chart-value">$${Math.round(row.spent).toLocaleString('en-US')}</text>`
        + (row.budget > 0
          ? `<text x="${width - pctWidth + 6}" y="${y + barHeight / 2 + 4}" class="chart-pct ${over ? 'over' : ''}">${pct}% of budget</text>`
          : '');
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Spending by category" class="chart">${bars}</svg>`;
}

// Donut: each slice is a category's share of the month's spending.
export function spendingDonut(rows, { size = 260, thickness = 46 } = {}) {
  const total = rows.reduce((sum, r) => sum + r.spent, 0);
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - thickness / 2 - 4;
  const circumference = 2 * Math.PI * radius;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="No spending yet" class="chart donut">`
      + `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#e3e0d8" stroke-width="${thickness}" />`
      + `<text x="${cx}" y="${cy}" text-anchor="middle" class="donut-center">No spending yet</text></svg>`;
  }
  let offset = 0;
  const slices = rows
    .filter((r) => r.spent > 0)
    .map((row) => {
      const fraction = row.spent / total;
      const dash = fraction * circumference;
      const circle = `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${row.color}" stroke-width="${thickness}" stroke-dasharray="${dash.toFixed(1)} ${(circumference - dash).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
      offset += dash;
      return circle;
    })
    .join('');
  const top = [...rows].sort((a, b) => b.spent - a.spent)[0];
  const topShare = Math.round((top.spent / total) * 100);
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category" class="chart donut">${slices}`
    + `<text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-center-big">$${Math.round(total).toLocaleString('en-US')}</text>`
    + `<text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-center">spent · ${escapeXml(top.label)} ${topShare}%</text></svg>`;
}

// Income vs spending: two bars side by side, one per month, for the reports page.
export function incomeVsSpending(months) {
  const width = 640;
  const height = 220;
  const max = Math.max(...months.flatMap((m) => [m.income, m.spent]), 1);
  const slot = width / Math.max(months.length, 1);
  const barWidth = Math.min(52, slot / 3);
  const bars = months
    .map((m, i) => {
      const cx = slot * i + slot / 2;
      const incomeH = (m.income / max) * (height - 46);
      const spentH = (m.spent / max) * (height - 46);
      return `<rect x="${(cx - barWidth - 4).toFixed(1)}" y="${(height - 30 - incomeH).toFixed(1)}" width="${barWidth}" height="${incomeH.toFixed(1)}" rx="4" fill="#2f6f5e" />`
        + `<rect x="${(cx + 4).toFixed(1)}" y="${(height - 30 - spentH).toFixed(1)}" width="${barWidth}" height="${spentH.toFixed(1)}" rx="4" fill="#c2703d" />`
        + `<text x="${cx}" y="${height - 10}" text-anchor="middle" class="chart-label">${escapeXml(m.label)}</text>`
        + `<text x="${cx}" y="${(height - 36 - Math.max(incomeH, spentH)).toFixed(1)}" text-anchor="middle" class="chart-value">$${Math.round(m.income).toLocaleString('en-US')}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Income versus spending by month" class="chart">${bars}</svg>`
    + `<p class="legend"><span class="swatch income"></span> Income &nbsp; <span class="swatch spent"></span> Spending</p>`;
}
