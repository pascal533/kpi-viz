/**
 * KPI Goal Tracker — Looker Studio Community Visualization
 * Toont een statistiek ten opzichte van een doelstelling met kleurcodering.
 */

/* global dscc */

function getColor(obj, fallback) {
  if (!obj) return fallback;
  if (typeof obj === 'string') return obj;
  if (obj.color) return obj.color;
  return fallback;
}

function formatValue(value, prefix, unit, decimals) {
  const dec = parseInt(decimals, 10) || 0;
  const formatted = value.toLocaleString('nl-NL', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });
  return (prefix || '') + formatted + (unit ? '\u00a0' + unit : '');
}

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
}

function drawViz(data) {
  const container = document.getElementById('viz-container');
  container.innerHTML = '';

  const style = data.style;
  const rows = data.tables.DEFAULT.rows;

  if (!rows || rows.length === 0) {
    container.innerHTML = '<p style="color:#888;font-size:13px;text-align:center;">Geen gegevens beschikbaar</p>';
    return;
  }

  const fields = data.tables.DEFAULT.headers;
  const metricIdx = fields.findIndex(f => f.id === 'metric');
  const targetIdx = fields.findIndex(f => f.id === 'target');
  const dimIdx    = fields.findIndex(f => f.id === 'dimension');

  const row = rows[0];
  const actualValue = metricIdx >= 0 ? (parseFloat(row[metricIdx]) || 0) : 0;
  const targetValue = targetIdx >= 0 ? (parseFloat(row[targetIdx]) || 1) : 1;
  const dimLabel    = dimIdx >= 0 && row[dimIdx] ? String(row[dimIdx]) : null;

  const metricLabel  = style.metricLabel?.value  || dimLabel || 'Statistiek';
  const targetLabel  = style.targetLabel?.value  || 'Doel';
  const unit         = style.unit?.value         || '';
  const prefix       = style.prefix?.value       || '';
  const decimals     = style.decimals?.value      || '0';
  const threshGood   = parseFloat(style.thresholdGood?.value)    || 100;
  const threshWarn   = parseFloat(style.thresholdWarning?.value)  || 85;

  const colorGood   = getColor(style.colorGood?.value,    '#1D9E75');
  const colorWarn   = getColor(style.colorWarning?.value, '#BA7517');
  const colorBad    = getColor(style.colorBad?.value,     '#E24B4A');
  const bgColor     = getColor(style.backgroundColor?.value, '#FFFFFF');

  const pct = targetValue > 0 ? (actualValue / targetValue) * 100 : 0;
  const barPct = Math.min(pct, 100);

  let accentColor, badgeBg, badgeColor, badgeText;
  if (pct >= threshGood) {
    accentColor = colorGood;
    badgeText   = '✓ Gehaald';
    badgeBg     = hexToRgba(colorGood, 0.12);
    badgeColor  = colorGood;
  } else if (pct >= threshWarn) {
    accentColor = colorWarn;
    badgeText   = '↗ Bijna';
    badgeBg     = hexToRgba(colorWarn, 0.12);
    badgeColor  = colorWarn;
  } else {
    accentColor = colorBad;
    badgeText   = '✗ Niet gehaald';
    badgeBg     = hexToRgba(colorBad, 0.12);
    badgeColor  = colorBad;
  }

  const circumference = 2 * Math.PI * 28;
  const dashArray = ((barPct / 100) * circumference).toFixed(2) + ' ' + circumference.toFixed(2);

  const card = document.createElement('div');
  card.className = 'kpi-card';
  card.style.setProperty('--accent-color', accentColor);
  card.style.setProperty('--badge-bg', badgeBg);
  card.style.setProperty('--badge-color', badgeColor);
  card.style.backgroundColor = bgColor;

  card.innerHTML = `
    <div class="kpi-donut-wrap">
      <div class="kpi-text">
        <div class="kpi-label">${metricLabel}</div>
        <div class="kpi-value">${formatValue(actualValue, prefix, unit, decimals)}</div>
        <div class="kpi-target-row">
          <span class="kpi-target-text">${targetLabel}:</span>
          <span class="kpi-target-value">${formatValue(targetValue, prefix, unit, decimals)}</span>
        </div>
      </div>
      <svg class="donut-svg" width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
        <circle class="donut-track" cx="36" cy="36" r="28"/>
        <circle class="donut-fill" cx="36" cy="36" r="28"
          stroke="${accentColor}"
          stroke-dasharray="0 ${circumference.toFixed(2)}"
          id="donut-fill-circle"/>
        <text class="donut-text-pct" x="36" y="36">${Math.round(pct)}%</text>
      </svg>
    </div>
    <div class="kpi-bar-track">
      <div class="kpi-bar-fill" id="bar-fill" style="width: 0%"></div>
      <div class="kpi-bar-goal-marker" style="left: 100%"></div>
    </div>
    <div class="kpi-bottom-row">
      <span class="kpi-pct">${Math.round(pct)}% van doelstelling</span>
      <span class="kpi-badge">${badgeText}</span>
    </div>
  `;

  container.appendChild(card);

  /* Animate bar and donut after render */
  requestAnimationFrame(() => {
    setTimeout(() => {
      const barEl = document.getElementById('bar-fill');
      if (barEl) barEl.style.width = barPct + '%';

      const donutEl = document.getElementById('donut-fill-circle');
      if (donutEl) donutEl.setAttribute('stroke-dasharray', dashArray);
    }, 80);
  });
}

/* Subscribe to Looker Studio data updates */
dscc.subscribeToData(drawViz, { transform: dscc.objectTransform });
