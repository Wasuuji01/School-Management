import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';
import { StorageService } from '../services/storage.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const notification = inject(NotificationService);
  const storage = inject(StorageService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'An unexpected error occurred. Please try again.';

      if (error.error && error.error.message) {
        errorMessage = error.error.message;
      }

      switch (error.status) {
        case 401:
          storage.removeToken();
          notification.error('Session expired. Please sign in again.');
          router.navigate(['/auth/login']);
          break;

        case 403:
          notification.error('Access Denied: You do not have permission for this action.');
          break;

        case 404:
          notification.warning(errorMessage || 'Requested resource was not found.');
          break;

        case 409:
          notification.warning(errorMessage || 'Conflict detected. Record already exists.');
          break;

        case 422:
          notification.warning(errorMessage || 'Business rule violation.');
          break;

        case 500:
          notification.error('Server error. Our technical team has been alerted.');
          break;

        default:
          notification.error(errorMessage);
          break;
      }

      return throwError(() => error);
    })
  );
};
