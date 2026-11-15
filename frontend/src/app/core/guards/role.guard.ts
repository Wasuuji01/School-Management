import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user.model';
import { NotificationService } from '../services/notification.service';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const notification = inject(NotificationService);

  const expectedRoles = route.data['roles'] as UserRole[] | undefined;
  const expectedPermission = route.data['permission'] as string | undefined;

  if (expectedRoles && expectedRoles.length > 0) {
    if (!authService.hasAnyRole(expectedRoles)) {
      notification.error('You do not have the required role to access this area.');
      return router.createUrlTree(['/dashboard']);
    }
  }

  if (expectedPermission) {
    if (!authService.hasPermission(expectedPermission)) {
      notification.error('You do not have the required permission to access this feature.');
      return router.createUrlTree(['/dashboard']);
    }
  }

  return true;
};
