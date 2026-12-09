import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { CategoryCommandApiService } from './category-command-api.service';

describe('CategoryCommandApiService', () => {
  let service: CategoryCommandApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(CategoryCommandApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('update sends PUT with only the name', () => {
    service.update('1', { name: 'Comida' }).subscribe();

    const req = httpMock.expectOne('/api/v1/categories/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ name: 'Comida' });
    req.flush(null, { status: 204, statusText: 'No Content' });
  });
});
