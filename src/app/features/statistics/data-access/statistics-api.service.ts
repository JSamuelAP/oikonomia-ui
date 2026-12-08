import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '@environments/environment';
import { formatYearMonth } from '@shared/util/date';
import { MonthlyBudget } from '@budgets/models/monthly-budget';

@Service()
export class StatisticsApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/v1`;

  getMonthlyBudgets(date: Date): Observable<MonthlyBudget[]> {
    return this.http.get<MonthlyBudget[]>(`${this.baseUrl}/monthly-budgets`, {
      params: { month: formatYearMonth(date) },
    });
  }
}
