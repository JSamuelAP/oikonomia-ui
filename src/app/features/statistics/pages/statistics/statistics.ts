import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { SkeletonModule } from 'primeng/skeleton';

import { MonthPicker } from '@shared/ui/month-picker/month-picker';
import { StatisticsApiService } from '@statistics/data-access/statistics-api.service';
import { BudgetVsActualChart } from '@statistics/ui/budget-vs-actual-chart/budget-vs-actual-chart';
import { CumulativeExpensesChart } from '@statistics/ui/cumulative-expenses-chart/cumulative-expenses-chart';
import { ExpensesByCategoryChart } from '@statistics/ui/expenses-by-category-chart/expenses-by-category-chart';

@Component({
  imports: [
    BudgetVsActualChart,
    CumulativeExpensesChart,
    ExpensesByCategoryChart,
    ButtonModule,
    MessageModule,
    MonthPicker,
    SkeletonModule,
  ],
  selector: 'app-statistics',
  templateUrl: './statistics.html',
})
export class Statistics {
  private readonly statisticsApi = inject(StatisticsApiService);

  protected readonly today = new Date();
  protected readonly currentMonth = signal<Date>(new Date());

  protected readonly budgets = rxResource({
    params: () => this.currentMonth(),
    stream: ({ params: month }) => this.statisticsApi.getMonthlyBudgets(month),
    defaultValue: [],
  });

  protected readonly transactions = rxResource({
    params: () => this.currentMonth(),
    stream: ({ params: month }) => this.statisticsApi.getTransactions(month),
    defaultValue: [],
  });

  protected readonly balance = rxResource({
    params: () => this.currentMonth(),
    stream: ({ params: month }) => this.statisticsApi.getBudgetBalance(month),
  });

  protected readonly cumulativeStatus = computed(() => {
    const statuses = [this.transactions.status(), this.balance.status()];
    if (statuses.includes('error')) return 'error';
    return statuses.includes('loading') ? 'loading' : 'ready';
  });

  protected reloadCumulative() {
    if (this.transactions.status() === 'error') this.transactions.reload();
    if (this.balance.status() === 'error') this.balance.reload();
  }
}
