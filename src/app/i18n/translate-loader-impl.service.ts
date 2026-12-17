import {TranslateLoader} from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import {AppConfigService} from '../service';
import {Observable, forkJoin, of} from 'rxjs';
import {catchError, map} from 'rxjs/operators';
import {ServiceUnavailableService} from '../service-unavailable/service-unavailable.service';

export class TranslateLoaderImpl implements TranslateLoader {

    constructor(public http: HttpClient, public appConfig: AppConfigService, public serviceAvailability: ServiceUnavailableService) {}

    getTranslation(lang: string): Observable<any> {
        const localTranslations$ = this.http.get<string>('./assets/i18n/' + lang + '.json').pipe(
            catchError(() => of({}))
        );
        if (!this.serviceAvailability.isServiceAvailable) {
            return localTranslations$;
        } else {
            const remoteTranslations$ = this.http.get<string>(this.appConfig.getApiUrl() + '/i18n/content/' + lang).pipe(
                catchError(() => of({})));
            return forkJoin([localTranslations$, remoteTranslations$]).pipe(
                // backend translations take precedence; local assets act as a fallback for missing keys
                map(([local, remote]: [any, any]) => ({...local, ...remote}))
            );
        }
    }
}
