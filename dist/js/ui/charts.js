import { escapeHtml, formatMoneyCompact, formatNumber } from '../utils.js';
const AXIS = '#8b82a5';
const GRID = 'rgba(122, 108, 158, 0.24)';
function polylinePoints(values, width, height, pad) {
    const max = Math.max(...values, 1);
    const min = Math.min(...values, 0);
    const span = Math.max(max - min, 1);
    const step = values.length > 1 ? (width - pad * 2) / (values.length - 1) : 0;
    const points = values.map((value, index) => {
        const x = pad + index * step;
        const y = height - pad - ((value - min) / span) * (height - pad * 2);
        return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
    });
    const path = points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
    const first = points[0] ?? [pad, height - pad];
    const last = points[points.length - 1] ?? [width - pad, height - pad];
    const area = `${path} L${last[0]} ${height - pad} L${first[0]} ${height - pad} Z`;
    return { path, area };
}
export function salesBarChart(points, chartId) {
    if (points.length === 0)
        return emptyChart('Sin ventas registradas');
    const width = 300;
    const height = 122;
    const left = 30;
    const right = 8;
    const top = 18;
    const bottom = 20;
    const plotW = width - left - right;
    const plotH = height - top - bottom;
    const values = points.map((point) => point.value / 100);
    const maxValue = Math.max(...values, 1);
    const axisMax = Math.ceil(maxValue / 6000) * 6000;
    const ticks = [0, axisMax / 3, (axisMax / 3) * 2, axisMax];
    const slot = plotW / points.length;
    const barW = Math.min(slot * 0.56, 36);
    const grid = ticks
        .map((tick) => {
        const y = top + plotH - (tick / axisMax) * plotH;
        return `<line x1="${left}" y1="${y.toFixed(1)}" x2="${width - right}" y2="${y.toFixed(1)}" stroke="${GRID}" stroke-width="1" stroke-dasharray="2 3"/>
        <text x="${left - 4}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="11.5" fill="${AXIS}">${escapeHtml(formatMoneyCompact(tick * 100))}</text>`;
    })
        .join('');
    const bars = points
        .map((point, index) => {
        const value = point.value / 100;
        const x = left + slot * index + (slot - barW) / 2;
        const h = Math.max(2, (value / axisMax) * plotH);
        const y = top + plotH - h;
        const labelY = Math.max(9, y - 4);
        return `<g>
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" fill="url(#${chartId}-bar)"/>
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="2.5" fill="#7ef0de" opacity="0.9"/>
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="1.5" height="${h.toFixed(1)}" fill="#91f5e7" opacity="0.5"/>
        <text x="${(x + barW / 2).toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" font-size="12.5" fill="#ffe0a3">${escapeHtml(formatMoneyCompact(point.value))}</text>
        <text x="${(x + barW / 2).toFixed(1)}" y="${height - 5}" text-anchor="middle" font-size="11" fill="${AXIS}">${escapeHtml(point.label)}</text>
      </g>`;
    })
        .join('');
    return `<svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Resumen de ventas por semana">
    <defs>
      <linearGradient id="${chartId}-bar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#5fe6d5"/>
        <stop offset="52%" stop-color="#35b7c4"/>
        <stop offset="100%" stop-color="#226a9e"/>
      </linearGradient>
    </defs>
    <rect x="${left}" y="${top}" width="${plotW}" height="${plotH}" fill="#100d20" opacity="0.32" stroke="#3d3456" stroke-width="1"/>
    ${grid}
    ${bars}
  </svg>`;
}
export function revenueLineChart(values, chartId) {
    if (values.length === 0)
        return emptyChart('Sin tendencia disponible');
    const width = 320;
    const height = 86;
    const pad = 8;
    const { path, area } = polylinePoints(values, width, height, pad);
    const points = values.map((value, index) => {
        const max = Math.max(...values, 1);
        const min = Math.min(...values, 0);
        const span = Math.max(max - min, 1);
        const step = values.length > 1 ? (width - pad * 2) / (values.length - 1) : 0;
        return {
            x: pad + index * step,
            y: height - pad - ((value - min) / span) * (height - pad * 2)
        };
    });
    const nodes = points
        .map((point) => `<rect x="${(point.x - 1.5).toFixed(1)}" y="${(point.y - 1.5).toFixed(1)}" width="3" height="3" fill="#f6cf8a"/>`)
        .join('');
    return `<svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Tendencia de ingresos">
    <defs>
      <linearGradient id="${chartId}-area" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3a9fd0" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#223c78" stop-opacity="0.05"/>
      </linearGradient>
    </defs>
    <rect x="${pad}" y="${pad}" width="${width - pad * 2}" height="${height - pad * 2}" fill="#0d0b1a" opacity="0.35" stroke="#3c3356" stroke-width="1"/>
    <g stroke="${GRID}" stroke-width="1">
      <line x1="${pad}" y1="${(height / 2).toFixed(1)}" x2="${width - pad}" y2="${(height / 2).toFixed(1)}"/>
      <line x1="${width / 2}" y1="${pad}" x2="${width / 2}" y2="${height - pad}"/>
    </g>
    <path d="${area}" fill="url(#${chartId}-area)"/>
    <path d="${path}" fill="none" stroke="#f2c273" stroke-width="2" stroke-linejoin="miter" stroke-linecap="square" shape-rendering="geometricPrecision"/>
    ${nodes}
  </svg>`;
}
export function pieChart(slices, chartId) {
    if (slices.length === 0)
        return emptyChart('Sin datos de gÃ©nero');
    const size = 120;
    const cx = size / 2;
    const cy = size / 2;
    const radius = 48;
    const total = slices.reduce((acc, slice) => acc + slice.value, 0) || 1;
    let angle = -90;
    const paths = [];
    const labels = [];
    slices.forEach((slice) => {
        const sweep = (slice.value / total) * 360;
        const start = angle;
        const end = angle + sweep;
        const startRad = (start * Math.PI) / 180;
        const endRad = (end * Math.PI) / 180;
        const x1 = cx + radius * Math.cos(startRad);
        const y1 = cy + radius * Math.sin(startRad);
        const x2 = cx + radius * Math.cos(endRad);
        const y2 = cy + radius * Math.sin(endRad);
        const large = sweep > 180 ? 1 : 0;
        paths.push(`<path d="M${cx} ${cy} L${x1.toFixed(2)} ${y1.toFixed(2)} A${radius} ${radius} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="${slice.color}" stroke="#141125" stroke-width="1.5" shape-rendering="crispEdges"/>`);
        if (slice.value >= 8) {
            const mid = ((start + end) / 2) * (Math.PI / 180);
            const lx = cx + radius * 0.62 * Math.cos(mid);
            const ly = cy + radius * 0.62 * Math.sin(mid);
            labels.push(`<text x="${lx.toFixed(1)}" y="${(ly + 2.5).toFixed(1)}" text-anchor="middle" font-size="11.5" fill="#fff" stroke="#1a1528" stroke-width="0.5" paint-order="stroke">${slice.value}%</text>`);
        }
        angle = end;
    });
    return `<svg class="pie-svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="DistribuciÃ³n de ventas por juego">
    <defs>
      <filter id="${chartId}-shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="1.5" flood-color="#000" flood-opacity="0.5"/>
      </filter>
    </defs>
    <circle cx="${cx}" cy="${cy}" r="${radius + 3}" fill="#0b0917" opacity="0.6"/>
    <g filter="url(#${chartId}-shadow)">${paths.join('')}</g>
    ${labels.join('')}
    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#f0e5c8" stroke-width="0.6" opacity="0.35"/>
  </svg>`;
}
export function registrationsChart(points, chartId) {
    if (points.length === 0)
        return emptyChart('Sin registros');
    const width = 280;
    const height = 96;
    const left = 22;
    const right = 4;
    const top = 10;
    const bottom = 16;
    const plotW = width - left - right;
    const plotH = height - top - bottom;
    const maxValue = Math.max(...points.map((point) => point.value), 1);
    const axisMax = Math.max(10, Math.ceil(maxValue / 5) * 5);
    const slot = plotW / points.length;
    const barW = Math.min(slot * 0.55, 18);
    const ticks = [0, axisMax / 2, axisMax];
    const grid = ticks
        .map((tick) => {
        const y = top + plotH - (tick / axisMax) * plotH;
        return `<line x1="${left}" y1="${y.toFixed(1)}" x2="${width - right}" y2="${y.toFixed(1)}" stroke="${GRID}" stroke-width="1"/>
        <text x="${left - 4}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="8.5" fill="${AXIS}">${tick}</text>`;
    })
        .join('');
    const bars = points
        .map((point, index) => {
        const h = Math.max(2, (point.value / axisMax) * plotH);
        const x = left + slot * index + (slot - barW) / 2;
        const y = top + plotH - h;
        return `<g>
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" fill="url(#${chartId}-reg)" stroke="#67efc9" stroke-width="0.4"/>
        <text x="${(x + barW / 2).toFixed(1)}" y="${height - 5}" text-anchor="middle" font-size="8" fill="${AXIS}">${escapeHtml(point.label)}</text>
      </g>`;
    })
        .join('');
    return `<svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Nuevos registros por dÃ­a">
    <defs>
      <linearGradient id="${chartId}-reg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#63f1cf"/>
        <stop offset="100%" stop-color="#247f93"/>
      </linearGradient>
    </defs>
    <rect x="${left}" y="${top}" width="${plotW}" height="${plotH}" fill="#0e0c1b" opacity="0.25"/>
    ${grid}
    ${bars}
  </svg>`;
}
export function weeklyStackedChart(series, chartId) {
    if (series.length === 0)
        return emptyChart('Sin ventas semanales');
    const width = 280;
    const height = 112;
    const left = 20;
    const right = 4;
    const top = 12;
    const bottom = 18;
    const plotW = width - left - right;
    const plotH = height - top - bottom;
    const totals = series.map((sale) => sale.online + sale.retail + sale.refunds);
    const axisMax = Math.max(5, Math.ceil(Math.max(...totals) / 2) * 2);
    const slot = plotW / series.length;
    const barW = Math.min(slot * 0.52, 20);
    const grid = [0, axisMax / 2, axisMax]
        .map((tick) => {
        const y = top + plotH - (tick / axisMax) * plotH;
        return `<line x1="${left}" y1="${y.toFixed(1)}" x2="${width - right}" y2="${y.toFixed(1)}" stroke="${GRID}" stroke-width="1"/>
        <text x="${left - 4}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="8.5" fill="${AXIS}">${tick}</text>`;
    })
        .join('');
    const bars = series
        .map((sale, index) => {
        const x = left + slot * index + (slot - barW) / 2;
        const onlineH = (sale.online / axisMax) * plotH;
        const retailH = (sale.retail / axisMax) * plotH;
        const refundH = (sale.refunds / axisMax) * plotH;
        const yOnline = top + plotH - onlineH;
        const yRetail = yOnline - retailH;
        const yRefund = yRetail - refundH;
        return `<g>
        <rect x="${x.toFixed(1)}" y="${yOnline.toFixed(1)}" width="${barW.toFixed(1)}" height="${onlineH.toFixed(1)}" fill="url(#${chartId}-online)"/>
        <rect x="${x.toFixed(1)}" y="${yRetail.toFixed(1)}" width="${barW.toFixed(1)}" height="${retailH.toFixed(1)}" fill="#59d98c"/>
        <rect x="${x.toFixed(1)}" y="${yRefund.toFixed(1)}" width="${barW.toFixed(1)}" height="${refundH.toFixed(1)}" fill="#e4554f"/>
        <text x="${(x + barW / 2).toFixed(1)}" y="${height - 5}" text-anchor="middle" font-size="8" fill="${AXIS}">${escapeHtml(sale.label)}</text>
      </g>`;
    })
        .join('');
    return `<svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Ventas semanales en lÃ­nea, tienda y devoluciones">
    <defs>
      <linearGradient id="${chartId}-online" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#62e7d4"/>
        <stop offset="100%" stop-color="#257fa3"/>
      </linearGradient>
    </defs>
    <rect x="${left}" y="${top}" width="${plotW}" height="${plotH}" fill="#0d0b1a" opacity="0.28"/>
    ${grid}
    ${bars}
    <g font-size="8" fill="${AXIS}">
      <rect x="${left}" y="${height - 1}" width="5" height="3" fill="#53d7c2"/>
      <text x="${left + 8}" y="${height + 1}" dominant-baseline="middle">Online</text>
      <rect x="${left + 44}" y="${height - 1}" width="5" height="3" fill="#59d98c"/>
      <text x="${left + 52}" y="${height + 1}" dominant-baseline="middle">Tienda</text>
      <rect x="${left + 92}" y="${height - 1}" width="5" height="3" fill="#e4554f"/>
      <text x="${left + 100}" y="${height + 1}" dominant-baseline="middle">Devol.</text>
    </g>
  </svg>`;
}
export function reportsBarChart(points, chartId) {
    if (points.length === 0)
        return emptyChart('Sin informes mensuales');
    const width = 320;
    const height = 122;
    const left = 32;
    const right = 6;
    const top = 12;
    const bottom = 18;
    const plotW = width - left - right;
    const plotH = height - top - bottom;
    const values = points.map((point) => point.value / 100);
    const axisMax = Math.ceil(Math.max(...values, 1) / 20000) * 20000;
    const slot = plotW / points.length;
    const barW = Math.min(slot * 0.54, 28);
    const grid = [0, axisMax / 3, (axisMax / 3) * 2, axisMax]
        .map((tick) => {
        const y = top + plotH - (tick / axisMax) * plotH;
        return `<line x1="${left}" y1="${y.toFixed(1)}" x2="${width - right}" y2="${y.toFixed(1)}" stroke="${GRID}" stroke-width="1" stroke-dasharray="2 3"/>
        <text x="${left - 4}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="8.5" fill="${AXIS}">${escapeHtml(formatMoneyCompact(Math.round(tick * 100)))}</text>`;
    })
        .join('');
    const bars = points
        .map((point, index) => {
        const value = point.value / 100;
        const h = Math.max(2, (value / axisMax) * plotH);
        const x = left + slot * index + (slot - barW) / 2;
        const y = top + plotH - h;
        return `<g>
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" fill="url(#${chartId}-rep)"/>
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="2" fill="#ffe3a3" opacity="0.8"/>
        <text x="${(x + barW / 2).toFixed(1)}" y="${height - 5}" text-anchor="middle" font-size="9.5" fill="${AXIS}">${escapeHtml(point.label)}</text>
      </g>`;
    })
        .join('');
    return `<svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Ingresos mensuales">
    <defs>
      <linearGradient id="${chartId}-rep" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f4ce8a"/>
        <stop offset="100%" stop-color="#a46b35"/>
      </linearGradient>
    </defs>
    <rect x="${left}" y="${top}" width="${plotW}" height="${plotH}" fill="#0d0b1a" opacity="0.3" stroke="#3c3356"/>
    ${grid}
    ${bars}
  </svg>`;
}
export function formatCompactAxis(cents) {
    return formatMoneyCompact(cents);
}
export function formatSeriesTotal(values) {
    return formatNumber(values.reduce((total, value) => total + value, 0));
}
function emptyChart(message) {
    return `<div class="empty-state" style="min-height:6rem">
    <span class="empty-state__title">${escapeHtml(message)}</span>
  </div>`;
}
//# sourceMappingURL=charts.js.map