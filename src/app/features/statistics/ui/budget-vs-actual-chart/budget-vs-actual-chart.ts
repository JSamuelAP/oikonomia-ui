import { Component, computed, DEFAULT_CURRENCY_CODE, inject, input, LOCALE_ID } from '@angular/core';
import { ChartData, Chart as ChartJs, ChartOptions } from 'chart.js';

import { Chart } from '@shared/ui/chart/chart';
import { MonthlyBudget } from '@budgets/models/monthly-budget';
import { budgetVsActualChartData } from '@statistics/utils/budget-vs-actual-chart';

const BAR_GROUP_HEIGHT_PX = 56;
const AXIS_HEIGHT_PX = 80;

@Component({
  imports: [Chart],
  selector: 'app-budget-vs-actual-chart',
  templateUrl: './budget-vs-actual-chart.html',
})
export class BudgetVsActualChart {
  readonly budgets = input.required<MonthlyBudget[]>();

  private readonly locale = inject(LOCALE_ID);
  private readonly currency = inject(DEFAULT_CURRENCY_CODE);
  private readonly formatter = new Intl.NumberFormat(this.locale, { style: 'currency', currency: this.currency });
  private readonly axisFormatter = new Intl.NumberFormat(this.locale, {
    style: 'currency',
    currency: this.currency,
    maximumFractionDigits: 0,
  });

  // shortcut: colors are read once from the PrimeNG theme, recompute if the app gets a runtime theme switch.
  private readonly color = (name: string) => {
    const probe = document.createElement('span');
    probe.style.color = `var(${name})`;
    document.body.append(probe);
    // The browser resolves light-dark() and nested var(), which the canvas does not accept raw.
    const value = getComputedStyle(probe).color;
    probe.remove();
    return value;
  };
  private readonly colors = {
    expected: this.color('--p-primary-300'),
    actual: this.color('--p-primary-color'),
    over: this.color('--p-red-900'),
  };

  protected readonly data = computed(() => budgetVsActualChartData(this.budgets(), this.colors) as ChartData);

  protected readonly height = computed(() => (this.data().labels?.length ?? 0) * BAR_GROUP_HEIGHT_PX + AXIS_HEIGHT_PX);

  private readonly barOptions: ChartOptions<'bar'> = {
    indexAxis: 'y',
    maintainAspectRatio: false,
    datasets: { bar: { borderRadius: 4, categoryPercentage: 0.7, barPercentage: 0.9 } },
    plugins: {
      legend: {
        labels: {
          color: this.color('--p-text-color'),
          usePointStyle: true,
          pointStyle: 'circle',
          // "Real" has one color per bar, so its swatch is fixed and "Excedido" explains the other color.
          generateLabels: (chart) => {
            const items = ChartJs.defaults.plugins.legend.labels.generateLabels(chart);
            const real = { ...items[1], fillStyle: this.colors.actual, strokeStyle: this.colors.actual };
            const over = { ...real, text: 'Excedido', fillStyle: this.colors.over, strokeStyle: this.colors.over };
            const hasOver = (chart.data.datasets[1]?.backgroundColor as string[]).includes(this.colors.over);
            return hasOver ? [items[0], real, over] : [items[0], real];
          },
        },
      },
      tooltip: {
        callbacks: { label: (ctx) => `${ctx.dataset.label}: ${this.formatter.format(ctx.parsed.x ?? 0)}` },
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        border: { display: false },
        ticks: { color: this.color('--p-text-muted-color'), callback: (value) => this.axisFormatter.format(+value) },
        grid: { color: this.color('--p-content-border-color') },
      },
      y: {
        ticks: { color: this.color('--p-text-color') },
        grid: { display: false },
      },
    },
  };

  protected readonly options = this.barOptions as ChartOptions;
}
