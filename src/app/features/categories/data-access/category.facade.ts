import { HttpErrorResponse } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { ValidationError } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';

import { unexpectedError } from '@core/http/http-errors';
import { CategoryStore } from '@shared/category/category.store';

import { CategoryCommandApiService } from './category-command-api.service';
import { CreateCategoryRequest } from './models/create-category-request';
import { UpdateCategoryRequest } from './models/update-category-request';

@Service()
export class CategoryFacade {
  private readonly commandApi = inject(CategoryCommandApiService);
  private readonly store = inject(CategoryStore);

  async create(data: CreateCategoryRequest): Promise<ValidationError | void> {
    try {
      await firstValueFrom(this.commandApi.create(data));
      this.store.categories.reload();
      return;
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 409) {
        return {
          kind: 'categoryAlreadyExists',
          message: error.error?.detail ?? 'Ya existe una categoría con ese nombre y tipo',
        };
      }
      return unexpectedError(error);
    }
  }

  async update(id: string, data: UpdateCategoryRequest): Promise<ValidationError | void> {
    try {
      await firstValueFrom(this.commandApi.update(id, data));
      this.store.categories.reload();
      return;
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 409) {
        return {
          kind: 'categoryAlreadyExists',
          message: error.error?.detail ?? 'Ya existe una categoría con ese nombre y tipo',
        };
      }
      return unexpectedError(error);
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await firstValueFrom(this.commandApi.delete(id));
      this.store.categories.reload();
      return true;
    } catch (error) {
      console.error('Delete category failed:', error);
      return false;
    }
  }
}
