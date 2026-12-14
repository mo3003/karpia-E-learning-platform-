import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('kapiaToken');
  if (!token) {
    return next(req);
  }

  // The course catalogue is public. Keep its request unauthenticated even
  // when a student already has a session.
  const requestPath = req.url.split('?')[0].replace(/\/+$/, '');
  if (
    (req.method === 'GET' && requestPath === '/api/v1/courses') ||
    requestPath === '/api/v1/auth/login/student'
  ) {
    return next(req);
  }

  const authReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });
  return next(authReq);
};
