import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withDisabledInitialNavigation } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { MessageService } from 'primeng/api';

import { routes } from './auth.routes';

describe('auth routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withDisabledInitialNavigation()), provideHttpClient(), MessageService],
    });
  });

  it('redirects the root path to /login', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/');

    expect(TestBed.inject(Router).url).toBe('/login');
  });

  it('renders the signup page at /signup', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/signup');

    expect(TestBed.inject(Router).url).toBe('/signup');
  });
});
