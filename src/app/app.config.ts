import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { routes } from './app.routes';
import { definePreset } from '@primeng/themes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { ngrokInterceptor } from './core/interceptors/ngrok.interceptor';

const KarpiaTheme = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#fff7ed',
      100: '#ffedd5',
      200: '#fed7aa',
      300: '#fdba74',
      400: '#fb923c',
      500: '#f97316',
      600: '#ea580c',
      700: '#c2410c',
      800: '#9a3412',
      900: '#7c2d12',
      950: '#431407'
    }
  }
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([ngrokInterceptor, authInterceptor])
    ),
    providePrimeNG({
      license: 'eyJpZCI6ImJmYTgxZTdkLTI1Y2EtNGY0Zi04NGNjLTRjYjE3MTk5OWJkOSIsInByb2R1Y3QiOiJwcmltZXVpIiwidGllciI6ImNvbW11bml0eSIsInR5cGUiOiJkZXYiLCJpYXQiOjE3OTYzNTc4OTksImV4cCI6MTgyNzg5Mzg5OX0.w-LrtB46phip5x2kkoB_wUdO4xLNc4x0n2GnRm3h5qm8BYuHVUeeV59NrWFT5imUkKlk6RwpN2JNmndr9oaLAA',
      theme: {
        preset: Aura,
        options: {
          darkModeSelector: 'none'
        },

      }
    })
  ]
};
