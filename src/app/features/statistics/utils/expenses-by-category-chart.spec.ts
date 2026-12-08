import { FlowType } from '@shared/models/flow-type';
import { Transaction } from '@transactions/models/transaction';

import { expensesByCategoryChartData } from './expenses-by-category-chart';

function transaction(category: string, flowType: FlowType, amount: number, deleted = false): Transaction {
  return {
    id: crypto.randomUUID(),
    amount,
    date: '2026-12-01',
    notes: '',
    category: { id: category, name: category, flowType, deleted },
  };
}

describe('expensesByCategoryChartData', () => {
  it('sums expenses per category, highest first', () => {
    const data = expensesByCategoryChartData(
      [
        transaction('Comida', 'EXPENSE', 100),
        transaction('Renta', 'EXPENSE', 1000),
        transaction('Comida', 'EXPENSE', 50),
        transaction('Transporte', 'EXPENSE', 200),
      ],
      'blue',
    );

    expect(data.labels).toEqual(['Renta', 'Transporte', 'Comida']);
    expect(data.datasets).toEqual([{ label: 'Gastado', data: [1000, 200, 150], backgroundColor: 'blue' }]);
  });

  it('ignores income and keeps deleted categories', () => {
    const data = expensesByCategoryChartData(
      [transaction('Sueldo', 'INCOME', 3000), transaction('Gimnasio', 'EXPENSE', 40, true)],
      'blue',
    );

    expect(data.labels).toEqual(['Gimnasio (eliminada)']);
    expect(data.datasets[0].data).toEqual([40]);
  });

  it('returns no labels when there are no expenses', () => {
    expect(expensesByCategoryChartData([], 'blue').labels).toEqual([]);
  });
});
