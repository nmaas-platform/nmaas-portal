import {Component, OnDestroy, OnInit} from '@angular/core';
import { TranslateLoader, TranslateService, TranslatePipe } from '@ngx-translate/core';
import {MonitorService} from '../service/monitor.service';
import {Router} from '@angular/router';
import {InternationalizationService} from '../service/internationalization.service';
import {ServiceUnavailableService} from './service-unavailable.service';
import { Bind } from '@openng/optimus-ui/bind';
import { Select } from '@openng/optimus-ui/select';
import { FormsModule } from '@angular/forms';
import { PrimeTemplate } from '@openng/optimus-ui/api';

@Component({
    selector: 'app-service-unavailable',
    templateUrl: './service-unavailable.component.html',
    styleUrls: ['./service-unavailable.component.css'],
    imports: [Bind, Select, FormsModule, PrimeTemplate, TranslatePipe]
})
export class ServiceUnavailableComponent implements OnInit, OnDestroy {
    private interval;
    public languages: string[];
    public currentLanguage;

    constructor(private readonly translateService: TranslateService,
                private readonly monitorService: MonitorService,
                private readonly router: Router,
                private readonly languageService: InternationalizationService,
                private readonly serviceAvailability: ServiceUnavailableService,
                private readonly translateLoader: TranslateLoader) {
    }

    useLanguage(language: string) {
        this.translateService.use(language);
        this.currentLanguage = language
    }

    getCurrent() {
        return this.translateService.getCurrentLang();
    }

    getPathToCurrent() {
        return 'assets/images/country/' + this.getCurrent() + '_circle.png';
    }

    private async refresh() {
        await this.serviceAvailability.validateServicesAvailability();
        if (this.serviceAvailability.isServiceAvailable) {
            this.translateLoader.getTranslation(this.getCurrent());
            document.getElementById('global-footer').style.display = 'block';
            this.router.navigate(['welcome']);
        } else {

            this.router.navigate(['service-unavailable']);
        }
    }

    ngOnInit(): void {
        void this.initialize();
    }

    private async initialize(): Promise<void> {
        this.currentLanguage = 'en'
        this.getSupportedLanguages();
        document.getElementById('global-footer').style.display = 'none';
        await this.serviceAvailability.validateServicesAvailability();
        if (this.serviceAvailability.isServiceAvailable) {
            this.translateLoader.getTranslation(this.getCurrent());
            document.getElementById('global-footer').style.display = 'block';
            void this.router.navigate(['welcome']);
        }
        this.interval = setInterval(() => {
            this.refresh();
        }, 10000);
    }

    ngOnDestroy() {
        if (this.interval) {
            clearInterval(this.interval);
        }
    }

    public getSupportedLanguages() {
        this.languageService.getEnabledLanguages().subscribe({
            next: langs => {
                this.translateService.addLangs(langs);
                this.languages = langs;
            },
            error: error => console.debug('oops', error)
        });
        if (!this.languages) {
            this.languages = [];
            this.languages.push('en', 'de', 'fr', 'pl');
        }
    }
}
