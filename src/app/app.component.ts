import {Component, OnInit, ViewEncapsulation} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {AppConfigService, ConfigurationService} from './service';
import {TranslateService} from '@ngx-translate/core';
import {AuthService} from './auth/auth.service';
import {Router} from '@angular/router';
import {ServiceUnavailableService} from './service-unavailable/service-unavailable.service';
import {IdleTimer} from './auth/idle-timer';
import {Optimus} from '@openng/optimus-ui/config';
import {ThemeModeService} from './service/theme-mode.service';
import {NavbarComponent} from './shared/navbar/navbar.component';
import {LeftMenuComponent} from './shared/left-menu/left-menu.component';
import {FooterComponent} from './shared/footer/footer.component';
import {ToastContainerComponent} from './shared/toast-container/toast-container.component';

@Component({
    selector: 'nmaas-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css'],
    encapsulation: ViewEncapsulation.None,
    imports: [RouterOutlet, NavbarComponent, LeftMenuComponent, FooterComponent, ToastContainerComponent]
})
export class AppComponent {

    config: any;
    private timer: IdleTimer;
    public isLoggedIn = null;

    constructor(readonly appConfigService: AppConfigService, private readonly configService: ConfigurationService,
                public authService: AuthService, readonly translate: TranslateService,
                readonly router: Router, readonly serviceHealth: ServiceUnavailableService,
                readonly optimus: Optimus,
                readonly themeModeService: ThemeModeService) {
    }

    async ngOnInit() {
        this.optimus.ripple.set(true);
        this.isLoggedIn = this.authService.isLogged();
        if (this.serviceHealth.isServiceAvailable === false) {
            this.router.navigate(['/service-unavailable']);
        }
        this.handleDefaultLanguage();
        this.themeModeService.handleDefaultThemeMode()
        this.config = this.appConfigService.config;
        console.debug('Configuration: ' + JSON.stringify(this.config));
        await this.delay(2000);
        console.warn('User logged ? -', this.authService.isLogged())
        this.updateLogin();
        if (this.authService.isLogged()) {
            this.isLoggedIn = true;
            this.timer = new IdleTimer({
                timeout: 900, // 15 min
                onTimeout: () => {
                    // SSO users are redirected to the provider logout page,
                    // which already brings the browser back to the portal
                    const redirectedToProvider = this.authService.logout();
                    if (!redirectedToProvider) {
                        this.router.navigate(['/welcome'], {queryParams: {logout: 'TIMEOUT'}});
                    }
                }
            });
        }
    }

    private updateLogin() {
        this.authService.isLoggedIn$.subscribe(isLogged => {
            console.log('User state update', isLogged);
            this.isLoggedIn = isLogged;
        });
    }

    // public handleDefaultThemeMode(): void {
    //     alert(this.authService.getSelectedThemeMode())
    //     if (this.authService.getSelectedThemeMode() != null) {
    //         localStorage.setItem('theme-mode', this.authService.getSelectedThemeMode())
    //     } else if (!localStorage.getItem('theme-mode')) {
    //         localStorage.setItem('theme-mode', 'light')
    //     }
    //     this.themeModeService.setThemeMode(localStorage.getItem('theme-mode'))
    // }

    public handleDefaultLanguage(): void {
        if (this.authService.getSelectedLanguage() != null) {
            this.setLanguage(this.authService.getSelectedLanguage());
        } else {
            this.configService.getConfiguration().subscribe({
                next: config => {
                    this.setLanguage(config.defaultLanguage);
                },
                error: () => {
                    this.setLanguage('en');
                }
            });
        }
    }

    // private setThemeMode(theme: string): void {
    //     const htmlElement = document.querySelector('html');
    //     if (htmlElement) {
    //         if (theme === 'dark') {
    //             htmlElement.classList.add('dark-mode');
    //         } else {
    //             htmlElement.classList.remove('dark-mode');
    //         }
    //     }
    // }

    private setLanguage(lang: string) {
        this.translate.use(lang);
        this.translate.setFallbackLang(lang);
    }

    private delay(ms: number) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
