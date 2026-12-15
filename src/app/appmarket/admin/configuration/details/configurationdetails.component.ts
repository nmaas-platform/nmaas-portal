import {Component, OnInit} from '@angular/core';
import {BaseComponent} from '../../../../shared/common/basecomponent/base.component';
import {Router} from '@angular/router';
import {ConfigurationService, DomainService} from '../../../../service';
import {Configuration} from '../../../../model/configuration';
import {InternationalizationService} from '../../../../service/internationalization.service';
import {Language} from '../../../../model/language';
import {ToastContainerComponent, ToastMode} from '../../../../shared/toast-container/toast-container.component';
import {Domain} from '../../../../model/domain';
import { Bind } from '@openng/optimus-ui/bind';
import { Tabs, TabList, Tab, TabPanels, TabPanel } from '@openng/optimus-ui/tabs';
import { Ripple } from '@openng/optimus-ui/ripple';
import { FormsModule } from '@angular/forms';
import { InputText } from '@openng/optimus-ui/inputtext';
import { ClusterDetailsComponent } from '../../clusters/details/clusterdetails.component';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';



@Component({
    selector: 'app-configurationdetails',
    templateUrl: './configurationdetails.component.html',
    styleUrls: ['./configurationdetails.component.css'],
    imports: [Bind, Tabs, TabList, Ripple, Tab, TabPanels, TabPanel, FormsModule, InputText, ClusterDetailsComponent, TranslatePipe]
})
export class ConfigurationDetailsComponent extends BaseComponent implements OnInit {

    public errorMsg: string;
    public configuration: Configuration;
    public languages: Language[];
    public domainForSsoUsers: Domain[];

    constructor(readonly router: Router,
                readonly configurationService: ConfigurationService,
                readonly languageService: InternationalizationService,
                readonly toast: ToastContainerComponent,
                readonly domainService: DomainService,
                readonly translateService: TranslateService) {
        super();
    }

    ngOnInit() {
        this.update();
        this.languageService.getAllSupportedLanguages().subscribe(langs => this.languages = langs);
        this.domainService.getAll().subscribe(domains => {
            this.domainForSsoUsers = domains.filter(domain => domain.id !== 1);
        })
    }

    public update(): void {
        this.configurationService.getConfiguration().subscribe({
            next: value => this.configuration = value,
            error: err => this.errorMsg = err.message
        });
    }

    public save(): void {
        if (!this.isDeploymentPrefixValid()) {
            this.translateService.get('PORTAL_CONFIGURATION.DEPLOYMENT_PREFIX_INVALID_FORMAT')
                .subscribe(res => this.errorMsg = res);
            this.toast.show('TOAST.ERROR.SETTINGS', ToastMode.DANGER, 'TOAST.ERROR_HEADER');
            return;
        }
        this.errorMsg = null;

        this.configurationService.updateConfiguration(this.configuration).subscribe({
            next: () => {
                this.update()
                this.toast.show('TOAST.SUCCESS.SETTINGS', ToastMode.SUCCESS, 'TOAST.SUCCESS_HEADER')
            },
            error: err => {
                this.errorMsg = err.message
                this.toast.show('TOAST.ERROR.SETTINGS', ToastMode.DANGER, 'TOAST.ERROR_HEADER')
            }
        });
    }

    public isDeploymentPrefixValid(): boolean {
        const prefix = this.configuration?.deploymentPrefix;
        return prefix == null || prefix === '' || !/^\d/.test(prefix);
    }

    public addEmailEntry(): void {
        const arrLength = this.configuration.appInstanceFailureEmailList.length;
        if (arrLength === 0 || this.configuration.appInstanceFailureEmailList[arrLength - 1] !== '') {
            const res = this.configuration.appInstanceFailureEmailList.push('');
            console.log(res);
        }
    }

    public removeEmailEntry(email: string): void {
        this.configuration.appInstanceFailureEmailList = this.configuration.appInstanceFailureEmailList.filter(e => e !== email)
    }

    trackByFn(index: any, item: any) {
        return index;
    }

}
