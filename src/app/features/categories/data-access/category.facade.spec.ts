import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { CategoryStore } from '@shared/category/category.store';

import { CategoryFacade } from './category.facade';

describe('CategoryFacade', () => {
  let service: CategoryFacade;
  let httpMock: HttpTestingController;
  const reload = vi.fn();

  beforeEach(() => {
    reload.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CategoryStore, useValue: { categories: { reload } } },
      ],
    });
    service = TestBed.inject(CategoryFacade);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('update reloads the categories on success', async () => {
    const result = service.update('1', { name: 'Comida' });
    httpMock.expectOne('/api/v1/categories/1').flush(null, { status: 204, statusText: 'No Content' });

    expect(await result).toBeUndefined();
    expect(reload).toHaveBeenCalled();
  });

  it('update returns categoryAlreadyExists on 409', async () => {
    const result = service.update('1', { name: 'Comida' });
    httpMock.expectOne('/api/v1/categories/1').flush({ detail: 'Ya existe' }, { status: 409, statusText: 'Conflict' });

    expect(await result).toEqual({ kind: 'categoryAlreadyExists', message: 'Ya existe' });
    expect(reload).not.toHaveBeenCalled();
  });
});
