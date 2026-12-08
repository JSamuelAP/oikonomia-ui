import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { SkeletonModule } from 'primeng/skeleton';

import { MonthPicker } from '@shared/ui/month-picker/month-picker';
import { StatisticsApiService } from '@statistics/data-access/statistics-api.service';
import { BudgetVsActualChart } from '@statistics/ui/budget-vs-actual-chart/budget-vs-actual-chart';
import { ExpensesByCategoryChart } from '@statistics/ui/expenses-by-category-chart/expenses-by-category-chart';

@Component({
  imports: [BudgetVsActualChart, ExpensesByCategoryChart, ButtonModule, MessageModule, MonthPicker, SkeletonModule],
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
}
