import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import { AppConfigService } from './appconfig.service';

declare global {
    // eslint-disable-next-line no-var
    var grecaptcha: any;
}

@Injectable({
    providedIn: 'root'
})
export class ReCaptchaV3Service {

    private readonly siteKey: string;

    constructor(
        private readonly appConfigService: AppConfigService
    ) {
        this.siteKey = this.appConfigService.getSiteKey();
    }

    execute(action: string): Observable<string> {
        return from(
            this.loadRecaptcha()
                .then(() =>
                    globalThis.grecaptcha.execute(this.siteKey, {
                        action
                    })
                )
        );
    }

    private loadRecaptcha(): Promise<void> {
        return new Promise((resolve, reject) => {

            if (globalThis.grecaptcha) {
                resolve();
                return;
            }

            const script = document.createElement('script');
            script.src = `https://www.google.com/recaptcha/api.js?render=${this.siteKey}`;
            script.async = true;
            script.defer = true;

            script.onload = () => {
                globalThis.grecaptcha.ready(() => {
                    resolve();
                });
            };

            script.onerror = () => {
                reject(new Error('Unable to load reCAPTCHA'));
            };

            document.head.appendChild(script);
        });
    }
}
