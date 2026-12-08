import { ChartData } from 'chart.js';

import { monthIndex, parseDateOnly } from '@shared/util/date';
import { Transaction } from '@transactions/models/transaction';

export interface CumulativeExpensesColors {
  spent: string;
  budget: string;
}

/** Spending accumulated day by day; in the current month the line stops at today. The budget line shows only if > 0. */
export function cumulativeExpensesChartData(
  transactions: Transaction[],
  month: Date,
  budget: number,
  colors: CumulativeExpensesColors,
  today = new Date(),
): ChartData<'line', number[], string> {
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const perDay = new Array<number>(daysInMonth).fill(0);
  for (const { amount, date, category } of transactions) {
    if (category.flowType === 'EXPENSE') perDay[parseDateOnly(date).getDate() - 1] += amount;
  }

  const lastDay = monthIndex(month) === monthIndex(today) ? today.getDate() : daysInMonth;
  let total = 0;
  const spent = perDay.slice(0, lastDay).map((amount) => (total += amount));

  const datasets: ChartData<'line', number[], string>['datasets'] = [
    { label: 'Gastado', data: spent, borderColor: colors.spent, backgroundColor: colors.spent },
  ];
  if (budget > 0) {
    datasets.push({
      label: 'Presupuesto',
      data: perDay.map(() => budget),
      borderColor: colors.budget,
      backgroundColor: colors.budget,
      borderDash: [6, 4],
      pointRadius: 0,
      pointHoverRadius: 0,
    });
  }

  return { labels: perDay.map((_, i) => String(i + 1)), datasets };
}
