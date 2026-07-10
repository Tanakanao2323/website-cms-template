import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { SupabaseConnectionService } from './core/supabase/connection/supabase-connection.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideAppInitializer(() => {
      const supabaseConnectionService = inject(SupabaseConnectionService);
      supabaseConnectionService.checkConnection().then((result) => {
        if (result.ok) {
          console.info(`[Supabase] ${result.message}`);
        } else {
          console.warn(`[Supabase] ${result.message}`);
        }
      });
    }),
  ]
};
