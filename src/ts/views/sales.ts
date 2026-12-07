import { productById, state } from '../state.js';
import { escapeHtml, formatMoney } from '../utils.js';
import { weeklyStackedChart } from '../ui/charts.js';
import { coverSvg } from '../ui/cover.js';
import { icon } from '../ui/icons.js';
import { renderEmptyState } from '../ui/shell.js';

export function renderSales(): string {
  const data = state.dashboard;
  if (!data) {
    return renderEmptyState('Panel de ventas sin datos', 'La carga inicial no devolvió información.');
  }
  const admin = data.adminKpis;
  const top = data.topGames
    .map((entry) => {
      const product = productById(entry.productId);
      return product ? { product, sold: entry.sold } : null;
    })
    .filter((entry): entry is { product: NonNullable<ReturnType<typeof productById>>; sold: number } => entry !== null);

  const rankClass = ['gold', 'silver', 'bronze', 'blue'];

  return `<section class="sales-grid" aria-labelledby="sales-title">
    <h1 class="sr-only" id="sales-title">Panel de ventas</h1>
    <div class="sales-col">
      <section class="panel" aria-labelledby="kpi-title">
        <h2 class="sr-only" id="kpi-title">Indicadores de ventas de hoy</h2>
        <div class="kpi-big">
          <div class="kpi-cell">
            <div class="kpi-cell__label">VENTAS HOY</div>
            <div class="kpi-cell__value">${admin.salesToday}<span class="kpi-cell__delta">${icon('arrow-up')}${admin.salesDelta}%</span></div>
            <div class="kpi-cell__note">vs. ayer</div>
            <span class="kpi-cell__art" aria-hidden="true">${icon('coins')}</span>
          </div>
          <div class="kpi-cell">
            <div class="kpi-cell__label">INGRESOS</div>
            <div class="kpi-cell__value kpi-cell__value--money">${formatMoney(admin.revenueToday)}</div>
            <div class="kpi-cell__note">${formatMoney(admin.revenueToday / Math.max(1, admin.ordersToday))} por pedido</div>
            <span class="kpi-cell__art" aria-hidden="true">${icon('wallet')}</span>
          </div>
          <div class="kpi-cell">
            <div class="kpi-cell__label">PEDIDOS</div>
            <div class="kpi-cell__value">${admin.ordersToday}</div>
            <div class="kpi-cell__note">listos para entregar</div>
            <span class="kpi-cell__art" aria-hidden="true">${icon('receipt')}</span>
          </div>
          <div class="kpi-cell">
            <div class="kpi-cell__label">TOP VENTAS</div>
            <div class="kpi-cell__value">${top[0]?.sold ?? 0}<span class="kpi-cell__delta">${icon('arrow-up')}8%</span></div>
            <div class="kpi-cell__note">${escapeHtml(top[0]?.product.title ?? 'Sin datos')}</div>
            <span class="kpi-cell__art" aria-hidden="true">${icon('gamepad')}</span>
          </div>
        </div>
      </section>

      <section class="panel" aria-labelledby="top-sales-title">
        <div class="panel__head">
          <h2 class="panel__title" id="top-sales-title">TOP JUEGOS VENDIDOS</h2>
          <span class="panel__hint">${icon('trophy')} Ranking del mes</span>
        </div>
        ${
          top.length === 0
            ? renderEmptyState('Sin ranking', 'No hay ventas suficientes para construir el top.')
            : `<div class="top-games">
                ${top
                  .map(
                    (entry, index) => `<article class="top-game">
                      <div class="top-game__cover top-game__cover--${rankClass[index] ?? 'blue'}">
                        ${coverSvg(entry.product)}
                        <span class="top-game__rank">${index + 1}</span>
                      </div>
                      <h3 class="top-game__name" title="${escapeHtml(entry.product.title)}">${escapeHtml(entry.product.title)}</h3>
                      <p class="top-game__price">${formatMoney(entry.product.price)}</p>
                      <p class="top-game__sold">${entry.sold} sold</p>
                    </article>`
                  )
                  .join('')}
              </div>`
        }
      </section>
    </div>

    <div class="sales-col">
      <section class="panel" aria-labelledby="recent-sales-title">
        <div class="panel__head">
          <h2 class="panel__title" id="recent-sales-title">PEDIDOS RECIENTES</h2>
          <span class="panel__hint">En vivo</span>
        </div>
        ${
          data.recentOrders.length === 0
            ? renderEmptyState('Sin pedidos', 'Aún no hay pedidos en la cola.')
            : `<div class="table-wrap" style="border:0;background:transparent">
                <table class="orders-table">
                  <caption class="sr-only">Pedidos recientes</caption>
                  <thead><tr><th scope="col">#Order ID</th><th scope="col" class="hide-xs">User</th><th scope="col">Game</th><th scope="col">Amount</th></tr></thead>
                  <tbody>
                    ${data.recentOrders
                      .slice(0, 4)
                      .map(
                        (order) => `<tr>
                          <td class="id">#${escapeHtml(order.id)}</td>
                          <td class="hide-xs">${escapeHtml(order.user)}</td>
                          <td class="game">${escapeHtml(order.productTitle)}</td>
                          <td class="amount">${formatMoney(order.amount)}</td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>`
        }
      </section>

      <section class="panel" aria-labelledby="weekly-sales-title">
        <div class="panel__head">
          <h2 class="panel__title" id="weekly-sales-title">VENTAS SEMANALES</h2>
          <span class="panel__hint">${icon('chart')} 8 semanas</span>
        </div>
        ${
          data.weeklySales.length === 0
            ? renderEmptyState('Sin serie semanal', 'No hay ventas agregadas por semana.')
            : weeklyStackedChart(data.weeklySales, 'salesWeekly')
        }
      </section>

      <section class="panel" aria-labelledby="alerts-title">
        <div class="panel__head">
          <h2 class="panel__title" id="alerts-title">ALERTAS</h2>
          <span class="panel__hint">${icon('alert')} Stock bajo</span>
        </div>
        ${
          data.alerts.length === 0
            ? `<p class="panel__hint">Todo el inventario está en niveles saludables.</p>`
            : `<ul class="alerts">
                ${data.alerts
                  .map(
                    (alert) => `<li><span class="alert-swatch${alert.tone === 'danger' ? ' alert-swatch--danger' : ''}" aria-hidden="true"></span>${escapeHtml(alert.label)}</li>`
                  )
                  .join('')}
              </ul>`
        }
      </section>
    </div>
  </section>`;
}
