import { FlowType } from '@shared/models/flow-type';
import { MonthlyBudget } from '@budgets/models/monthly-budget';

import { budgetVsActualChartData } from './budget-vs-actual-chart';

const colors = { expected: 'gray', actual: 'blue', over: 'red' };

function budget(
  name: string,
  flowType: FlowType,
  expectedAmount: number,
  actualAmount: number,
  deleted = false,
): MonthlyBudget {
  return {
    id: name,
    month: 1,
    year: 2026,
    expectedAmount,
    actualAmount,
    remainingAmount: expectedAmount - actualAmount,
    category: { id: name, name, flowType, deleted },
  };
}

describe('budgetVsActualChartData', () => {
  it('maps each expense budget to an expected and an actual bar', () => {
    const data = budgetVsActualChartData(
      [budget('Renta', 'EXPENSE', 1000, 1000), budget('Comida', 'EXPENSE', 500, 200)],
      colors,
    );

    expect(data.labels).toEqual(['Renta', 'Comida']);
    expect(data.datasets).toEqual([
      { label: 'Esperado', data: [1000, 500], backgroundColor: 'gray' },
      { label: 'Real', data: [1000, 200], backgroundColor: ['blue', 'blue'] },
    ]);
  });

  it('colors exceeded budgets and puts the most exceeded first', () => {
    const data = budgetVsActualChartData(
      [
        budget('Transporte', 'EXPENSE', 500, 200),
        budget('Educación', 'EXPENSE', 145, 160),
        budget('Entretenimiento', 'EXPENSE', 500, 590),
      ],
      colors,
    );

    expect(data.labels).toEqual(['Entretenimiento', 'Educación', 'Transporte']);
    expect(data.datasets[1].backgroundColor).toEqual(['red', 'red', 'blue']);
  });

  it('ignores income budgets', () => {
    const data = budgetVsActualChartData(
      [budget('Sueldo', 'INCOME', 3000, 3000), budget('Comida', 'EXPENSE', 500, 100)],
      colors,
    );

    expect(data.labels).toEqual(['Comida']);
    expect(data.datasets.map((d) => d.data)).toEqual([[500], [100]]);
  });

  it('marks deleted categories in the label', () => {
    const data = budgetVsActualChartData([budget('Gimnasio', 'EXPENSE', 300, 100, true)], colors);

    expect(data.labels).toEqual(['Gimnasio (eliminada)']);
  });

  it('returns no labels when there are no budgets', () => {
    expect(budgetVsActualChartData([], colors).labels).toEqual([]);
  });
});
