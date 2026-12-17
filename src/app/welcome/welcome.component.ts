import {AppConfigService} from '../service/appconfig.service';
import {AfterContentChecked, AfterViewChecked, Component, OnDestroy, OnInit,} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {ServiceUnavailableService} from '../service-unavailable/service-unavailable.service';
import { RecaptchaVisibilityService } from '../service/recaptcha-visibility.service';
import { AuthService } from '../auth/auth.service';
import { ConfigurationService } from '../service/configuration.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { NgClass } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-welcome',
    templateUrl: './welcome.component.html',
    styleUrls: ['./welcome.component.css'],
    imports: [NgClass, TranslatePipe]
})
export class WelcomeComponent implements OnInit, AfterViewChecked, AfterContentChecked, OnDestroy {

    private readonly height = 0;

    public autoLogout = false;

    public landingProfile = '';

    public landingPageContent: SafeHtml;

    public enableCustomLandingPage: boolean;

    darkMode;

    constructor(private readonly appConfig: AppConfigService,
                public router: Router,
                private readonly serviceHealth: ServiceUnavailableService,
                private readonly route: ActivatedRoute,
                private readonly recaptcha: RecaptchaVisibilityService,
                private configurationService: ConfigurationService,
                private sanitizer: DomSanitizer,) {
                private readonly authService: AuthService,) {
        this.route.queryParams.subscribe(params => {
            console.log(params)
            if (params.logout !== undefined) {
                this.autoLogout = true;
            }
        })
    }

    ngOnInit(): void {
        void this.initialize();
    }

    private async initialize(): Promise<void> {
        this.updateDarkMode()
        const observer = new MutationObserver(() => this.updateDarkMode());
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class']
        });


        document.getElementById('global-footer').style.display = 'block';
        await this.serviceHealth.validateServicesAvailability();
        if (!this.serviceHealth.isServiceAvailable) {
            this.router.navigate(['/service-unavailable']);
        }

        if( this.authService.isLogged()) {
            this.router.navigate(['/']);
        }

        this.landingProfile = this.appConfig.getLandingProfile();
        console.log("Landing profile = ", this.landingProfile)
        this.loadLandingPageContent();
        this.recaptcha.showBadge();
    }

    public loadLandingPageContent(): void {
        this.configurationService.getConfiguration().subscribe(
            (configuration) => {
                this.enableCustomLandingPage = configuration?.enableCustomLandingPage === true;
                this.landingPageContent = this.trustHtml(configuration?.landingPageContent);
            },
            () => {
                this.enableCustomLandingPage = false;
                this.landingPageContent = null;
            }
        );
    }

    private trustHtml(content: string): SafeHtml {
        return content ? this.sanitizer.bypassSecurityTrustHtml(content) : null;
    }

    ngAfterContentChecked() {
         this.recaptcha.showBadge();
    }

    ngAfterViewChecked() {
         this.recaptcha.showBadge();
    }

    ngOnDestroy(): void {
        this.recaptcha.hideBadge();
    }

    updateDarkMode() {
        this.darkMode = document.querySelector('html').classList.contains('dark-mode');
    }

    public onCloseBanner() {
        this.autoLogout = false;
        this.router.navigate(['welcome/login']);
    }

}
