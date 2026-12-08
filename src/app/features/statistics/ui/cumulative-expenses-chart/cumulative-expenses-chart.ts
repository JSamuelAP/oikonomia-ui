import { Component, computed, DEFAULT_CURRENCY_CODE, inject, input, LOCALE_ID } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';

import { Chart, themeColor } from '@shared/ui/chart/chart';
import { cumulativeExpensesChartData } from '@statistics/utils/cumulative-expenses-chart';
import { Transaction } from '@transactions/models/transaction';

@Component({
  imports: [Chart],
  selector: 'app-cumulative-expenses-chart',
  templateUrl: './cumulative-expenses-chart.html',
})
export class CumulativeExpensesChart {
  readonly transactions = input.required<Transaction[]>();
  readonly month = input.required<Date>();
  readonly budget = input.required<number>();

  private readonly locale = inject(LOCALE_ID);
  private readonly currency = inject(DEFAULT_CURRENCY_CODE);
  private readonly formatter = new Intl.NumberFormat(this.locale, { style: 'currency', currency: this.currency });
  private readonly axisFormatter = new Intl.NumberFormat(this.locale, {
    style: 'currency',
    currency: this.currency,
    maximumFractionDigits: 0,
  });

  private readonly colors = {
    spent: themeColor('--p-primary-color'),
    budget: themeColor('--color-accent'),
  };

  protected readonly data = computed(
    () => cumulativeExpensesChartData(this.transactions(), this.month(), this.budget(), this.colors) as ChartData,
  );

  protected readonly isEmpty = computed(
    () => this.budget() <= 0 && !this.transactions().some((t) => t.category.flowType === 'EXPENSE'),
  );

  private readonly lineOptions: ChartOptions<'line'> = {
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        labels: { color: themeColor('--p-text-color'), usePointStyle: true, pointStyle: 'circle' },
      },
      tooltip: {
        callbacks: {
          title: (items) => `Día ${items[0]?.label}`,
          label: (ctx) => `${ctx.dataset.label}: ${this.formatter.format(ctx.parsed.y ?? 0)}`,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: themeColor('--p-text-muted-color') },
        grid: { display: false },
      },
      y: {
        beginAtZero: true,
        border: { display: false },
        ticks: { color: themeColor('--p-text-muted-color'), callback: (value) => this.axisFormatter.format(+value) },
        grid: { color: themeColor('--p-content-border-color') },
      },
    },
  };

  protected readonly options = this.lineOptions as ChartOptions;
}
