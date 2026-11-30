import { ApplicationConfig, inject, mergeApplicationConfig, REQUEST } from '@angular/core';
import { HTTP_TRANSFER_CACHE_ORIGIN_MAP } from '@angular/common/http';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { API_URL } from './core/services/api';
const serverConfig: ApplicationConfig = { providers: [
        provideServerRendering(withRoutes(serverRoutes)),
        { provide: API_URL, useFactory: () => process.env['API_URL'] || 'http://127.0.0.1:3100/api' },
        { provide: HTTP_TRANSFER_CACHE_ORIGIN_MAP, useFactory: () => {
                const request = inject(REQUEST, { optional: true });
                return { [new URL(process.env['API_URL'] || 'http://127.0.0.1:3100/api').origin]: request ? new URL(request.url).origin : process.env['PUBLIC_ORIGIN'] || 'http://localhost:4000' };
            } },
    ] };
export const config = mergeApplicationConfig(appConfig, serverConfig);
