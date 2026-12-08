import { ChartData } from 'chart.js';

import { MonthlyBudget } from '@budgets/models/monthly-budget';

export interface BudgetVsActualColors {
  expected: string;
  actual: string;
  over: string;
}

/** Expense budgets only, most exceeded first; the actual bar turns `over` when it passes what was expected. */
export function budgetVsActualChartData(
  budgets: MonthlyBudget[],
  colors: BudgetVsActualColors,
): ChartData<'bar', number[], string> {
  const expenses = budgets
    .filter((b) => b.category.flowType === 'EXPENSE')
    .sort((a, b) => a.remainingAmount - b.remainingAmount);
  return {
    labels: expenses.map((b) => b.category.name + (b.category.deleted ? ' (eliminada)' : '')),
    datasets: [
      { label: 'Esperado', data: expenses.map((b) => b.expectedAmount), backgroundColor: colors.expected },
      {
        label: 'Real',
        data: expenses.map((b) => b.actualAmount),
        backgroundColor: expenses.map((b) => (b.remainingAmount < 0 ? colors.over : colors.actual)),
      },
    ],
  };
}
