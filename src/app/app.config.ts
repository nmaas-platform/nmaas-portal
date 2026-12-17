import { inject, importProvidersFrom, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpClient, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideRouter, withInMemoryScrolling } from '@angular/router';

import { JWT_OPTIONS, JwtModule } from '@auth0/angular-jwt';
import { MissingTranslationHandler, TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { FormioAppConfig } from '@formio/angular';
import { MarkdownModule } from 'ngx-markdown';
import { ConfirmationService, MessageService } from '@openng/optimus-ui/api';
import { provideOptimus } from '@openng/optimus-ui/config';
import Nora from '@openng/optimus-ui-themes/nora';

import { appRoutes } from './app.routes';

import { AppConfigService } from './service';
import { ConfigTemplateService } from './service/configtemplate.service';

import { CustomMissingTranslationService } from './i18n/custommissingtranslation.service';
import { TranslateLoaderImpl } from './i18n/translate-loader-impl.service';

import { ServiceUnavailableService } from './service-unavailable/service-unavailable.service';

import { MyPreset } from '../style';

export function appConfigInitializer(): Promise<void> {
    return inject(AppConfigService).load();
}

export function serviceAvailableInitializer() {
    const config = inject(AppConfigService);
    const provider = inject(ServiceUnavailableService);
    return config.load().then(() => {
        console.log('App Config', config.config)
        return provider.validateServicesAvailability();
    });
}

export function jsonTemplatesInitializer(): void {
    inject(ConfigTemplateService).loadConfigTemplate();
}

export const jwtOptionsFactory = (appConfig: AppConfigService) => ({
    tokenGetter: () => {
        return localStorage.getItem('token'); // TODO: change this to be able to replace 'token' with definied name
    },
    allowedDomains: appConfig.jwtAllowedDomains
});

export function formioAppConfigFactory(appConfig: AppConfigService) {
    return {
        appUrl: appConfig.getApiUrl(),
        apiUrl: appConfig.getApiUrl()
    }
}

export function HttpLoaderFactory(httpClient: HttpClient, appConfig: AppConfigService, serviceAvailability: ServiceUnavailableService) {
    // return new TranslateHttpLoader(httpClient);// Use this if you want to get the language json from local asset folder
    return new TranslateLoaderImpl(httpClient, appConfig, serviceAvailability);
}

export const appConfig = {
    providers: [
        provideZoneChangeDetection(),
        provideRouter(appRoutes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })),
        provideOptimus({
            theme: {
                preset: Nora
            }
        }),
        provideAppInitializer(appConfigInitializer),
        provideAppInitializer(serviceAvailableInitializer),
        provideAppInitializer(jsonTemplatesInitializer),
        DatePipe,
        MessageService,
        ConfirmationService,
        provideOptimus({
            theme: {
                preset: MyPreset,
                options: {
                    darkModeSelector: '.dark-mode'
                }
            }
        }),
        provideHttpClient(withInterceptorsFromDi()),
        {
            provide: FormioAppConfig,
            useFactory: formioAppConfigFactory,
            deps: [AppConfigService]
        },
        importProvidersFrom(
            JwtModule.forRoot({
                jwtOptionsProvider: {
                    provide: JWT_OPTIONS,
                    deps: [AppConfigService],
                    useFactory: jwtOptionsFactory
                }
            }),
            TranslateModule.forRoot({
                missingTranslationHandler: { provide: MissingTranslationHandler, useClass: CustomMissingTranslationService },
                loader: {
                    provide: TranslateLoader,
                    useFactory: HttpLoaderFactory,
                    deps: [HttpClient, AppConfigService, ServiceUnavailableService]
                }
            }),
            MarkdownModule.forRoot(),
        ),
    ]
};
