import {Component, OnInit, ViewChild} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import {interval, Subscription} from 'rxjs';
import {AuthService} from '../../auth/auth.service';
import {DomainService} from '../../service';
import {InternationalizationService} from '../../service/internationalization.service';
import {ModalNotificationSendComponent} from '../modal/modal-notification-send/modal-notification-send.component';
import {DatePipe} from '@angular/common';
import {UserDataService} from '../../service/userdata.service';
import {ServiceUnavailableService} from '../../service-unavailable/service-unavailable.service';
import { Bind } from '@openng/optimus-ui/bind';
import { Popover } from '@openng/optimus-ui/popover';
import { LoginComponent } from '../login/login.component';
import { RegistrationComponent } from '../registration/registration.component';
import { Select } from '@openng/optimus-ui/select';
import { FormsModule } from '@angular/forms';
import { PrimeTemplate } from '@openng/optimus-ui/api';

@Component({
    selector: 'app-navbar',
    templateUrl: './navbar.component.html',
    styleUrls: ['./navbar.component.css'],
    imports: [RouterLink, Bind, Popover, LoginComponent, RegistrationComponent, Select, FormsModule, PrimeTemplate, ModalNotificationSendComponent, TranslatePipe]
})
export class NavbarComponent implements OnInit {

    @ViewChild(ModalNotificationSendComponent, {static: true})
    public notificationModal;

    public languages: string[];
    public refresh: Subscription;
    public isServiceAvailable: boolean;

    public time: string;
    private intervalId: any;
    public showClock = false;
    darkMode;

    public autoLogout = false;
    public currentLanguage;


    constructor(public readonly router: Router,
                public readonly authService: AuthService,
                private readonly translate: TranslateService,
                private readonly datePipe: DatePipe,
                private readonly languageService: InternationalizationService,
                private readonly domainService: DomainService,
                private readonly userDataService: UserDataService,
                private readonly serviceAvailability: ServiceUnavailableService) {
    }

    useLanguage(language: string) {
        this.translate.use(language);
        this.currentLanguage = language
    }

    getCurrent() {
        return this.translate.getCurrentLang();
    }

    getPathToCurrent() {
        return 'assets/images/country/' + this.getCurrent() + '_circle.png';
    }

    ngOnInit() {
        this.currentLanguage = 'en'
        this.updateDarkMode()
        const observer = new MutationObserver(() => this.updateDarkMode());
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class']
        });

        this.isServiceAvailable = this.serviceAvailability.isServiceAvailable;
        this.getSupportedLanguages();
        this.authService.refreshUserRoles();
        if (this.authService.isLogged()) {
                this.refresh = interval(5000).subscribe(next => {
                    if (this.languageService.shouldUpdate()) {
                        this.getSupportedLanguages();
                        this.languageService.setUpdateRequiredFlag(false);
                    }
                });
            // }
        }
        this.intervalId = setInterval(() => {
            if (this.authService.isLogged()) {
                const expiredTimeText: string = localStorage.getItem('_expiredTime')
                if (Number.parseInt(expiredTimeText, 10) > Date.now()) {
                    this.time = this.datePipe.transform(new Date(Number.parseInt(expiredTimeText, 10) - Date.now()), 'mm:ss')
                }
                this.showClock = Number.parseInt(expiredTimeText, 10) - Date.now() < 180000 && Number.parseInt(expiredTimeText, 10) - Date.now() >= 0;
                if (this.showClock) {
                    console.log('Autologout in ', this.time);
                }
            }
        }, 1000);
    }

    public getSupportedLanguages() {
        this.languageService.getEnabledLanguages().subscribe(langs => {
            this.translate.addLangs(langs);
            this.languages = langs;
        });
    }

    public checkUserRole(): boolean {
        if (this.authService.isLogged()) {
            return this.authService.getDomains().some(value => value !== this.domainService.getGlobalDomainId())
            || this.authService.getRoles().some(value => value !== 'ROLE_INCOMPLETE' && value !== 'ROLE_GUEST');
        }
    }

    public showNotificationModal(): void {
        this.notificationModal.show();
    }

    public isOnlyGuestInGlobalDomain(): boolean {
        const globalDomainRoles = this.authService.getGlobalRole()
        return globalDomainRoles?.length === 1  // only one role in global domain
            && globalDomainRoles[0] === 'ROLE_GUEST'  // this single role is ROLE_GUEST
            && this.authService.getDomains().length === 1 // no roles in other domains
    }

    public shouldDisplaySubscriptions() {
        let currentDomainId = undefined;
        const globalDomainId = this.domainService.getGlobalDomainId();
        this.userDataService.selectedDomainId.subscribe(id => currentDomainId = id)
        const isGlobal = currentDomainId === globalDomainId
        const isSystemAdmin = this.authService.hasDomainRole(globalDomainId, 'ROLE_SYSTEM_ADMIN')
        return isGlobal ? isSystemAdmin : true
    }

    updateDarkMode() {
        this.darkMode = document.querySelector('html').classList.contains('dark-mode');
    }
}
