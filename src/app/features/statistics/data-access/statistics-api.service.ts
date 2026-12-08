import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '@environments/environment';
import { formatYearMonth } from '@shared/util/date';
import { MonthlyBudget } from '@budgets/models/monthly-budget';
import { MonthlyBudgetBalance } from '@budgets/models/monthly-budget-balance';
import { Transaction } from '@transactions/models/transaction';

@Service()
export class StatisticsApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/v1`;

  getMonthlyBudgets(date: Date): Observable<MonthlyBudget[]> {
    return this.http.get<MonthlyBudget[]>(`${this.baseUrl}/monthly-budgets`, {
      params: { month: formatYearMonth(date) },
    });
  }

  getBudgetBalance(date: Date): Observable<MonthlyBudgetBalance> {
    return this.http.get<MonthlyBudgetBalance>(`${this.baseUrl}/monthly-budgets/balance`, {
      params: { month: formatYearMonth(date) },
    });
  }

  getTransactions(date: Date): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.baseUrl}/transactions`, { params: { month: formatYearMonth(date) } });
  }
}
