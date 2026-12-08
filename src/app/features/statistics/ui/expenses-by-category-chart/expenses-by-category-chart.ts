import { Component, computed, DEFAULT_CURRENCY_CODE, inject, input, LOCALE_ID } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';

import { Chart, themeColor } from '@shared/ui/chart/chart';
import { expensesByCategoryChartData } from '@statistics/utils/expenses-by-category-chart';
import { Transaction } from '@transactions/models/transaction';

const BAR_HEIGHT_PX = 36;
const AXIS_HEIGHT_PX = 48;

@Component({
  imports: [Chart],
  selector: 'app-expenses-by-category-chart',
  templateUrl: './expenses-by-category-chart.html',
})
export class ExpensesByCategoryChart {
  readonly transactions = input.required<Transaction[]>();

  private readonly locale = inject(LOCALE_ID);
  private readonly currency = inject(DEFAULT_CURRENCY_CODE);
  private readonly formatter = new Intl.NumberFormat(this.locale, { style: 'currency', currency: this.currency });
  private readonly axisFormatter = new Intl.NumberFormat(this.locale, {
    style: 'currency',
    currency: this.currency,
    maximumFractionDigits: 0,
  });

  private readonly barColor = themeColor('--p-primary-color');

  protected readonly data = computed(
    () => expensesByCategoryChartData(this.transactions(), this.barColor) as ChartData,
  );

  protected readonly height = computed(() => (this.data().labels?.length ?? 0) * BAR_HEIGHT_PX + AXIS_HEIGHT_PX);

  private readonly barOptions: ChartOptions<'bar'> = {
    indexAxis: 'y',
    maintainAspectRatio: false,
    datasets: { bar: { borderRadius: 4, categoryPercentage: 0.8, barPercentage: 0.9 } },
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (ctx) => this.formatter.format(ctx.parsed.x ?? 0) } },
    },
    scales: {
      x: {
        beginAtZero: true,
        border: { display: false },
        ticks: { color: themeColor('--p-text-muted-color'), callback: (value) => this.axisFormatter.format(+value) },
        grid: { color: themeColor('--p-content-border-color') },
      },
      y: {
        ticks: { color: themeColor('--p-text-color') },
        grid: { display: false },
      },
    },
  };

  protected readonly options = this.barOptions as ChartOptions;
}
