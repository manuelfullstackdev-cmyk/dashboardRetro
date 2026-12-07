import { productById, state } from '../state.js';
import { escapeHtml, formatMoney, formatNumber } from '../utils.js';
import { registrationsChart, pieChart, revenueLineChart, salesBarChart } from '../ui/charts.js';
import { periodLabel, renderOrders } from './common.js';
import { renderEmptyState } from '../ui/shell.js';

export function renderDashboard(): string {
  const data = state.dashboard;
  if (!data) {
    return renderEmptyState('Dashboard sin datos', 'Vuelve a intentar la carga del panel.');
  }
  const period = periodLabel(state.period);
  const totalLabel = `$${formatNumber(Math.round(data.salesTotal / 100))}`;
  const topProducts = data.topGames
    .map((top) => {
      const product = productById(top.productId);
      return product ? { product, sold: top.sold } : null;
    })
    .filter((entry): entry is { product: NonNullable<ReturnType<typeof productById>>; sold: number } => entry !== null);

  return `<section class="dash-grid" aria-labelledby="dash-title">
    <h1 class="sr-only" id="dash-title">Dashboard de Game Quest Store</h1>
    <div class="dash-col">
      <section class="panel" aria-labelledby="sales-summary-title">
        <div class="panel__head">
          <h2 class="panel__title" id="sales-summary-title">RESUMEN DE VENTAS · ${period}</h2>
          <span class="panel__hint">4 semanas</span>
        </div>
        ${
          data.salesSummary.length === 0
            ? renderEmptyState('Sin ventas registradas', 'No hay movimientos para el periodo seleccionado.')
            : `<div class="sales-summary">
                <div class="bar-chart">${salesBarChart(data.salesSummary, 'dashBars')}</div>
                <div class="total-box">
                  <span class="total-box__label">TOTAL</span>
                  <strong class="total-box__value">${totalLabel}</strong>
                  <span class="panel__hint text-green">▲ 4,9% vs. mes anterior</span>
                </div>
              </div>`
        }
      </section>

      <section class="panel" aria-labelledby="trend-title">
        <div class="panel__head">
          <h2 class="panel__title" id="trend-title">TENDENCIA DE INGRESOS</h2>
          <span class="panel__hint">12 semanas</span>
        </div>
        ${
          data.revenueTrend.length === 0
            ? renderEmptyState('Sin tendencia', 'Aún no hay datos de ingresos.')
            : `<div class="trend-chart">${revenueLineChart(data.revenueTrend, 'dashTrend')}</div>`
        }
      </section>

      <section class="panel" aria-labelledby="recent-orders-title">
        <div class="panel__head">
          <h2 class="panel__title" id="recent-orders-title">PEDIDOS RECIENTES</h2>
          <span class="panel__hint">Hoy</span>
        </div>
        ${renderOrders(data.recentOrders)}
      </section>
    </div>

    <div class="dash-col">
      <section class="panel" aria-labelledby="top-games-title">
        <div class="panel__head">
          <h2 class="panel__title" id="top-games-title">TOP JUEGOS VENDIDOS</h2>
          <span class="panel__hint">Unidades</span>
        </div>
        ${
          data.pie.length === 0
            ? renderEmptyState('Sin juegos vendidos', 'No hay ventas por juego en este periodo.')
            : `<div class="pie-layout">
                <div class="pie-wrap">${pieChart(data.pie, 'dashPie')}</div>
              </div>
              <ul class="legend" aria-label="Leyenda de ventas por juego">
                ${data.pie
                  .map(
                    (slice) =>
                      `<li><span class="legend__swatch" style="background:${slice.color}" aria-hidden="true"></span>${escapeHtml(
                        slice.label
                      )}</li>`
                  )
                  .join('')}
              </ul>`
        }
        ${
          topProducts.length > 0
            ? `<hr class="hr-pixel">
               <div class="d-flex justify-between flex-wrap gap-1">
                 <span class="panel__hint">${escapeHtml(topProducts[0]?.product.title ?? '')} · ${topProducts[0]?.sold ?? 0} vendidos</span>
                 <span class="panel__hint text-gold">${formatMoney(topProducts[0]?.product.price ?? 0)}</span>
               </div>`
            : ''
        }
      </section>

      <section class="panel" aria-labelledby="users-title">
        <div class="panel__head">
          <h2 class="panel__title" id="users-title">DATOS DE USUARIOS</h2>
          <span class="panel__hint">${formatNumber(data.kpis.activeUsers)} activos</span>
        </div>
        <p class="panel__hint mb-1">NUEVOS REGISTROS · ÚLTIMOS 7 DÍAS</p>
        ${
          data.registrations.length === 0
            ? renderEmptyState('Sin registros', 'No se registraron usuarios nuevos esta semana.')
            : `<div class="registrations">${registrationsChart(data.registrations, 'dashRegs')}</div>
               <p class="panel__hint mt-1">Conversión ${data.kpis.conversion.toFixed(1)}% · ticket promedio ${formatMoney(data.kpis.avgRevenue)}</p>`
        }
      </section>
    </div>
  </section>`;
}
