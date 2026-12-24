import { HttpInterceptorFn } from '@angular/common/http';

/** Skip ngrok's free-tier browser interstitial for proxied API requests. */
export const ngrokInterceptor: HttpInterceptorFn = (req, next) => {
  const isApiRequest = req.url === '/api' || req.url.startsWith('/api/');
  if (!isApiRequest) return next(req);

  return next(req.clone({
    setHeaders: {
      'ngrok-skip-browser-warning': 'true',
    },
  }));
};
