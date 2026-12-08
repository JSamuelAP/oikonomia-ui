import { FlowType } from '@shared/models/flow-type';
import { Transaction } from '@transactions/models/transaction';

import { cumulativeExpensesChartData } from './cumulative-expenses-chart';

function transaction(date: string, amount: number, flowType: FlowType = 'EXPENSE'): Transaction {
  return {
    id: crypto.randomUUID(),
    amount,
    date,
    notes: '',
    category: { id: flowType, name: flowType, flowType, deleted: false },
  };
}

const colors = { spent: 'blue', budget: 'red' };
const february = new Date(2026, 1, 1);
const afterFebruary = new Date(2026, 5, 15);

describe('cumulativeExpensesChartData', () => {
  it('labels every day of the month', () => {
    const data = cumulativeExpensesChartData([], february, 0, colors, afterFebruary);

    expect(data.labels).toHaveLength(28);
    expect(data.labels?.[0]).toBe('1');
    expect(data.labels?.at(-1)).toBe('28');
  });

  it('accumulates every expense of each day and ignores income', () => {
    const data = cumulativeExpensesChartData(
      [
        transaction('2026-02-01', 100),
        transaction('2026-02-01', 50),
        transaction('2026-02-03', 25),
        transaction('2026-02-02', 3000, 'INCOME'),
      ],
      february,
      0,
      colors,
      afterFebruary,
    );

    expect(data.datasets[0].data.slice(0, 4)).toEqual([150, 150, 175, 175]);
    expect(data.datasets[0].data).toHaveLength(28);
  });

  it('stops the spending line at today in the current month', () => {
    const data = cumulativeExpensesChartData(
      [transaction('2026-02-05', 10)],
      february,
      0,
      colors,
      new Date(2026, 1, 10, 18),
    );

    expect(data.labels).toHaveLength(28);
    expect(data.datasets[0].data).toHaveLength(10);
    expect(data.datasets[0].data.at(-1)).toBe(10);
  });

  it('adds a flat budget line across the month only when there is a budget', () => {
    expect(cumulativeExpensesChartData([], february, 0, colors, afterFebruary).datasets).toHaveLength(1);

    const data = cumulativeExpensesChartData([], february, 500, colors, afterFebruary);
    expect(data.datasets).toHaveLength(2);
    expect(data.datasets[1].label).toBe('Presupuesto');
    expect(data.datasets[1].data).toEqual(new Array(28).fill(500));
  });
});
