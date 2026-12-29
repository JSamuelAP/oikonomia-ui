import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { CurrentUserService } from '@core/user/current-user.service';
import { UserProfile } from '@core/user/models/user-profile';
import { UserApiService } from '@core/user/user-api.service';

import { AuthApiService } from './auth-api.service';
import { AuthSessionService } from './auth-session.service';
import { AuthFacade } from './auth.facade';

describe('AuthFacade', () => {
  const user: UserProfile = {
    id: 'user-1',
    email: 'ana@example.com',
    firstName: 'Ana',
    lastName: 'Pérez',
  };

  let service: AuthFacade;
  let session: AuthSessionService;
  let currentUser: CurrentUserService;
  let refreshMock: ReturnType<typeof vi.fn>;
  let getCurrentUserMock: ReturnType<typeof vi.fn>;
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    refreshMock = vi.fn();
    getCurrentUserMock = vi.fn();

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthApiService, useValue: { refresh: refreshMock } },
        { provide: UserApiService, useValue: { getCurrentUser: getCurrentUserMock } },
      ],
    });

    service = TestBed.inject(AuthFacade);
    session = TestBed.inject(AuthSessionService);
    currentUser = TestBed.inject(CurrentUserService);
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('restores the session and loads the current user when refresh succeeds', async () => {
    refreshMock.mockReturnValue(of({ accessToken: 'access-token' }));
    getCurrentUserMock.mockReturnValue(of(user));

    await service.restoreSession();

    expect(session.accessToken).toBe('access-token');
    expect(session.isAuthenticated()).toBe(true);
    expect(currentUser.user()).toEqual(user);
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  it('silently ignores a 401 when there is no session to restore', async () => {
    refreshMock.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 401 })));

    await expect(service.restoreSession()).resolves.toBeUndefined();

    expect(consoleErrorSpy).not.toHaveBeenCalled();
    expect(session.isAuthenticated()).toBe(false);
    expect(getCurrentUserMock).not.toHaveBeenCalled();
  });

  it('logs unexpected errors while restoring the session', async () => {
    const error = new HttpErrorResponse({ status: 500 });
    refreshMock.mockReturnValue(throwError(() => error));

    await expect(service.restoreSession()).resolves.toBeUndefined();

    expect(consoleErrorSpy).toHaveBeenCalledWith('Restore session failed:', error);
    expect(session.isAuthenticated()).toBe(false);
  });
});
