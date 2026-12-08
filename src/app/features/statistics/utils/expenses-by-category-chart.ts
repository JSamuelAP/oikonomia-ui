import { ChartData } from 'chart.js';

import { Transaction } from '@transactions/models/transaction';

/** Total spent per expense category, highest first; grouped by id so a deleted category keeps its own bar. */
export function expensesByCategoryChartData(
  transactions: Transaction[],
  color: string,
): ChartData<'bar', number[], string> {
  const totals = new Map<string, { name: string; total: number }>();
  for (const { amount, category } of transactions) {
    if (category.flowType !== 'EXPENSE') continue;
    const entry = totals.get(category.id) ?? {
      name: category.name + (category.deleted ? ' (eliminada)' : ''),
      total: 0,
    };
    entry.total += amount;
    totals.set(category.id, entry);
  }
  const sorted = [...totals.values()].sort((a, b) => b.total - a.total);
  return {
    labels: sorted.map((c) => c.name),
    datasets: [{ label: 'Gastado', data: sorted.map((c) => c.total), backgroundColor: color }],
  };
}
