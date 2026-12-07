import { state } from '../state.js';
import { escapeHtml, formatMoney, formatNumber, formatPercent } from '../utils.js';
import { reportsBarChart } from '../ui/charts.js';
import { icon } from '../ui/icons.js';
import { renderEmptyState } from '../ui/shell.js';
import { periodLabel } from './common.js';

export function renderReports(): string {
  const data = state.reports;
  if (!data) {
    return renderEmptyState('Reportes no disponibles', 'La carga inicial no devolvió información.');
  }
  const total = `$${formatNumber(Math.round(data.totalRevenue / 100))}`;

  return `<section class="reports-grid" aria-labelledby="reports-title">
    <h1 class="sr-only" id="reports-title">Centro de reportes</h1>
    <div class="reports-col">
      <section class="panel" aria-labelledby="monthly-report-title">
        <div class="panel__head">
          <h2 class="panel__title" id="monthly-report-title">INGRESOS MENSUALES</h2>
          <span class="panel__hint">${periodLabel(state.period)}</span>
        </div>
        <div class="report-kpis">
          <div class="report-kpi">
            <div class="report-kpi__label">Ingresos</div>
            <div class="report-kpi__value">${total}</div>
            <div class="report-kpi__note">6 meses</div>
          </div>
          <div class="report-kpi">
            <div class="report-kpi__label">Pedidos</div>
            <div class="report-kpi__value">${formatNumber(data.totalOrders)}</div>
            <div class="report-kpi__note">histórico</div>
          </div>
          <div class="report-kpi">
            <div class="report-kpi__label">Crecimiento</div>
            <div class="report-kpi__value">+${formatPercent(data.avgGrowth)}</div>
            <div class="report-kpi__note">promedio</div>
          </div>
        </div>
        ${
          data.months.length === 0
            ? renderEmptyState('Sin ingresos', 'No hay información mensual para graficar.')
            : reportsBarChart(
                data.months.map((month) => ({ label: month.month, value: month.revenue })),
                'reportsMonthly'
              )
        }
      </section>

      <section class="panel" aria-labelledby="growth-title">
        <div class="panel__head">
          <h2 class="panel__title" id="growth-title">CRECIMIENTO MENSUAL</h2>
          <span class="panel__hint">${icon('chart')} vs. mes anterior</span>
        </div>
        ${
          data.months.length === 0
            ? `<p class="panel__hint">Sin datos de crecimiento.</p>`
            : data.months
                .map(
                  (month) => `<div class="progress-row">
                    <div class="progress-row__head"><span>${escapeHtml(month.month)} · ${formatMoney(month.avgTicket)} ticket</span><strong>+${formatPercent(month.growth)}</strong></div>
                    <div class="progress"><div class="progress-bar${month.growth >= 5 ? '' : ' progress-bar--gold'}" style="width:${Math.min(100, month.growth * 10)}%"></div></div>
                  </div>`
                )
                .join('')
        }
      </section>
    </div>

    <div class="reports-col">
      <section class="panel" aria-labelledby="platform-title">
        <div class="panel__head">
          <h2 class="panel__title" id="platform-title">VENTAS POR PLATAFORMA</h2>
          <span class="panel__hint">Participación</span>
        </div>
        ${
          data.platforms.length === 0
            ? `<p class="panel__hint">Sin ventas por plataforma.</p>`
            : data.platforms
                .map(
                  (platform, index) => `<div class="progress-row">
                    <div class="progress-row__head"><span>${escapeHtml(platform.platform)}</span><strong>${platform.share}% · ${formatMoney(platform.revenue)}</strong></div>
                    <div class="progress"><div class="progress-bar${index % 3 === 1 ? ' progress-bar--gold' : index % 3 === 2 ? ' progress-bar--blue' : ''}" style="width:${platform.share}%"></div></div>
                  </div>`
                )
                .join('')
        }
      </section>

      <section class="panel" aria-labelledby="files-title">
        <div class="panel__head">
          <h2 class="panel__title" id="files-title">INFORMES DISPONIBLES</h2>
          <span class="panel__hint">${data.files.length} archivos</span>
        </div>
        ${
          data.files.length === 0
            ? `<p class="panel__hint">No hay informes generados.</p>`
            : `<ul class="report-list">
                ${data.files
                  .map(
                    (file) => `<li class="report-item">
                      <div>
                        <div class="report-item__name">${escapeHtml(file.name)}</div>
                        <div class="report-item__date">${escapeHtml(file.period)} · ${file.rows} filas</div>
                      </div>
                      <span class="report-item__format">${file.format}</span>
                      <button type="button" class="btn-pixel btn-pixel--sm" data-action="download-report" data-id="${escapeHtml(file.id)}" aria-label="Descargar ${escapeHtml(file.name)} en ${file.format}">
                        ${icon('download')}
                      </button>
                    </li>`
                  )
                  .join('')}
              </ul>`
        }
        <p class="panel__hint mt-2">Los CSV se generan en el navegador con los datos demo.</p>
      </section>
    </div>
  </section>`;
}
