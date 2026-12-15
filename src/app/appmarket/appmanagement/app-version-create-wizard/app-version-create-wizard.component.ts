import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { BaseComponent } from '../../../shared/common/basecomponent/base.component';
import { ModalComponent } from '../../../shared';
import { ConfigWizardTemplate } from '../../../model';
import { ConfigFileTemplate } from '../../../model/configfiletemplate';
import { AppImagesService, AppsService } from '../../../service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ConfigTemplateService } from '../../../service/configtemplate.service';
import { ParameterType } from '../../../model/parametertype';
import { KubernetesTemplate } from '../../../model/kubernetes-template';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ApplicationState } from '../../../model/application-state';
import { KubernetesChart } from '../../../model/kuberneteschart';
import { AppStorageVolume } from '../../../model/app-storage-volume';
import { parseServiceStorageVolumeType, ServiceStorageVolumeType } from '../../../model/service-storage-volume';
import { AppAccessMethod } from '../../../model/app-access-method';
import { parseServiceAccessMethodType, ServiceAccessMethodType } from '../../../model/service-access-method';
import { AbstractControl, ValidatorFn, FormsModule } from '@angular/forms';
import { MultiSelect } from '@openng/optimus-ui/multiselect';
import { MenuItem, SelectItem, PrimeTemplate } from '@openng/optimus-ui/api';
import { ApplicationDTO } from '../../../model/application-dto';
import { ApplicationVersion } from '../../../model/application-version';
import * as semver from 'semver';
import { Steps } from '@openng/optimus-ui/steps';
import { Bind } from '@openng/optimus-ui/bind';
import { Select } from '@openng/optimus-ui/select';
import { Tooltip } from '@openng/optimus-ui/tooltip';
import { InputText } from '@openng/optimus-ui/inputtext';
import { NgClass } from '@angular/common';
import { AppStaticGlobalDeployParametersEditComponent } from '../app-static-global-deploy-parameters-edit/app-static-global-deploy-parameters-edit.component';
import { AppStorageVolumeEditComponent } from '../app-storage-volume-edit-component/app-storage-volume-edit.component';
import { AppAccessMethodEditComponent } from '../app-access-method-edit-component/app-access-method-edit.component';
import { Textarea } from '@openng/optimus-ui/textarea';
import { Tabs, TabList, Tab, TabPanels, TabPanel } from '@openng/optimus-ui/tabs';
import { Ripple } from '@openng/optimus-ui/ripple';
import { FormBuilderComponent, FormioComponent } from '@formio/angular';
import { JsonEditComponent } from '../json-edit/json-edit.component';
import { AppPreviewComponent } from '../app-preview/apppreview.component';
import { ModalComponent as ModalComponent_1 } from '../../../shared/modal/modal.component';

export function noParameterTypeInControlValueValidator(): ValidatorFn {

    const labels = Object.keys(ParameterType).map(key => ParameterType[key]).filter(value => typeof value === 'string');

    return (control: AbstractControl): { [key: string]: any } | null => {
        if (typeof control.value !== 'string') {
            return null;
        }
        const notValid = labels.filter(val => control.value.includes(val)).length === 0;
        console.log('checking: ', control.value, 'valid: ', !notValid);
        return notValid ? { 'noParameterTypeInControlValue': { value: control.value } } : null;
    };
}

@Component({
    selector: 'app-appversioncreatewizard',
    templateUrl: './app-version-create-wizard.component.html',
    styleUrls: ['./app-version-create-wizard.component.css'],
    imports: [Steps, Bind, Select, FormsModule, PrimeTemplate, Tooltip, InputText, NgClass, AppStaticGlobalDeployParametersEditComponent, AppStorageVolumeEditComponent, AppAccessMethodEditComponent, Textarea, Tabs, TabList, Ripple, Tab, TabPanels, TabPanel, FormBuilderComponent, JsonEditComponent, FormioComponent, AppPreviewComponent, ModalComponent_1, RouterLink, TranslatePipe]
})
export class AppVersionCreateWizardComponent extends BaseComponent implements OnInit, OnDestroy {


    @ViewChild(ModalComponent, { static: true })
    public modal: ModalComponent;

    @ViewChild('tagsMultiSelect')
    public tagsMultiSelect: MultiSelect;

    public applicationDTO: ApplicationDTO;
    public appName: string;
    public steps: MenuItem[];
    public activeStepIndex = 0;
    public rulesAccepted = false;
    public deployParameter: SelectItem[] = [];
    public errorMessage: string = undefined;
    public configFileTemplates: ConfigFileTemplate[] = [];
    public addConfigUpdate = false;
    public basicAuth = false;
    public termsAcceptance = false;
    public termsContent: string = undefined;
    public formDisplayChange = true;
    public logo: any[] = [];
    public screenshots: any[] = [];
    public applicationVersions: ApplicationVersion[] = [];
    public selectedVersion: any;
    public template: any;
    public translateUpdate: any;

    // properties for global parameters deploy validation
    // in future extensions pack this into single object
    public deployParamKeyValidator: ValidatorFn = noParameterTypeInControlValueValidator();
    public keyValidatorMessage: string = 'Key name should contain one of following values: ' + this.getParametersTypes().join(', ');
    public keyErrorKey = 'noParameterTypeInControlValue';

    public defaultTooltipOptions = {
        'placement': 'right',
        'show-delay': '50',
        'theme': 'dark'
    };

    constructor(public appsService: AppsService,
        public route: ActivatedRoute,
        public translate: TranslateService,
        public dom: DomSanitizer,
        public configTemplateService: ConfigTemplateService,
        public router: Router,
        public appImagesService: AppImagesService) {
        super();
    }

    ngOnInit() {
        this.selectedVersion = "Select version"
        this.modal.setModalType('success');
        this.modal.setStatusOfIcons(false);
        this.mode = this.getMode(this.route);
        this.getParametersTypes().forEach(val => this.deployParameter.push({ label: val.replace('_', ' '), value: val }));
        //trick to avoid using this.translate.onChange cuz its not working on current angular without changing language 
        this.translateUpdate = setInterval(() => {
            if(this.translate.instant('APPS_WIZARD.GENERAL_INFO_STEP') !== null) {
                this.steps = [
                    { label: this.translate.instant('APPS_WIZARD.GENERAL_INFO_STEP') },
                    { label: this.translate.instant('APPS_WIZARD.BASIC_APP_INFO_STEP') },
                    { label: this.translate.instant('APPS_WIZARD.APP_DEPLOYMENT_SPEC_STEP') },
                    { label: this.translate.instant('APPS_WIZARD.CONFIG_TEMPLATES_STEP') },
                    { label: this.translate.instant('APPS_WIZARD.SHORT_REVIEW_STEP') }
                ];
                this.stopTranslationUpdate();
            }
        }, 200);

        this.route.params.subscribe(params => {
            const appName = params['name']
            const appId = params['id']
            if (appName != null) {
                this.appsService.getLatestVersion(params['name']).subscribe({
                    next: (result: ApplicationDTO) => {
                        this.applicationDTO = result;
                        this.selectedVersion = this.applicationDTO.application.version;
                        this.applicationDTO.application.state = ApplicationState.NEW;
                        this.appName = appName;
                        this.fillWizardWithData(result);
                        this.applicationDTO?.applicationBase?.versions.sort(this.appVersionCompare)
                    },
                    error: err => this.handleError(err)
                });
            } else if (appId != null) {
                this.appsService.getApplicationDTO(appId).subscribe({
                    next: (result: ApplicationDTO) => {
                        this.applicationDTO = result;
                        this.selectedVersion = this.applicationDTO.application.version;
                        this.appName = result.application.name;
                        this.fillWizardWithData(result);
                        this.applicationDTO?.applicationBase?.versions.sort(this.appVersionCompare)
                    },
                    error: err => this.handleError(err)
                });
                this.rulesAccepted = true;
                this.activeStepIndex = 1;
            }
        });
    }

    private stopTranslationUpdate() {
        clearInterval(this.translateUpdate);
        this.translateUpdate = null;
    }

    ngOnDestroy(): void {
        clearInterval(this.translateUpdate);
        this.translateUpdate = null;
    }

    public appVersionCompare(a: ApplicationVersion, b: ApplicationVersion): number {
        // defaults version that cannot be parsed to `0.0.0`
        return semver.compare(semver.coerce(b.version) || '0.0.0', semver.coerce(a.version) || '0.0.0')
    }

    public handleError(err: any): void {
        console.error(err);
        if (err.statusCode && (err.statusCode === 404 || err.statusCode === 401 || err.statusCode === 403)) {
            this.router.navigateByUrl('/notfound');
        }
    }

    public fillWizardWithData(appToEdit: ApplicationDTO): void {

        console.log(appToEdit);

        if (this.applicationDTO.application.configWizardTemplate == null) {
            this.applicationDTO.application.configWizardTemplate = new ConfigWizardTemplate();
            this.applicationDTO.application.configWizardTemplate.template = this.configTemplateService.getConfigTemplate();
        }
        this.getLogo(appToEdit.applicationBase.id);
        this.getScreenshots(appToEdit.applicationBase.id);

        if (appToEdit.application.appDeploymentSpec.kubernetesTemplate == null) {
            this.applicationDTO.application.appDeploymentSpec.kubernetesTemplate = new KubernetesTemplate();
        }
        if (appToEdit.application.appDeploymentSpec.kubernetesTemplate.chart == null) {
            this.applicationDTO.application.appDeploymentSpec.kubernetesTemplate.chart = new KubernetesChart();
        }
        if (this.applicationDTO.application.appConfigurationSpec.templates.length > 0) {
            this.configFileTemplates = this.applicationDTO.application.appConfigurationSpec.templates;
        } else {
            const tempConfigFileTemplate = new ConfigFileTemplate()
            tempConfigFileTemplate.applicationId = this.applicationDTO.application.id;
            this.configFileTemplates.push(tempConfigFileTemplate);
        }
        this.basicAuth = this.hasAlreadyBasicAuth();
        this.addConfigUpdate = (this.applicationDTO.application.configUpdateWizardTemplate != null);
        if (this.addConfigUpdate && this.isConfigUpdateTemplateEmpty()) {
            this.setDefaultConfigUpdateTemplate();
        }
    }

    public nextStep(): void {
        this.activeStepIndex += 1;
    }

    public previousStep(): void {
        this.errorMessage = undefined;
        this.activeStepIndex -= 1;
    }

    public addApplication(): void {
        if (this.templateHasContent()) {
            this.applicationDTO.application.appConfigurationSpec.templates = this.configFileTemplates;
        }
        if (!this.isChartValid()) {
            this.applicationDTO.application.appDeploymentSpec.kubernetesTemplate.chart = undefined;
        }
        const app = this.applicationDTO.application;
        app.id = null
        this.appsService.createApplication(app).subscribe({
            next: () => {
                this.errorMessage = undefined;
                this.modal.show();
            },
            error: error => this.errorMessage = error.message
        });
    }

    public updateApplication(): void {
        if (this.templateHasContent()) {
            this.applicationDTO.application.appConfigurationSpec.templates = this.configFileTemplates;
        }
        if (!this.isChartValid()) {
            this.applicationDTO.application.appDeploymentSpec.kubernetesTemplate.chart = undefined;
        }
        const app = this.applicationDTO.application;
        this.appsService.updateApplication(app).subscribe({
            next: () => {
                this.errorMessage = undefined;
                this.modal.show();
            },
            error: error => this.errorMessage = error.message
        });
    }

    public templateHasContent(): boolean {
        return this.configFileTemplates.length > 0 &&
            (this.configFileTemplates[0].configFileName != null) &&
            (this.configFileTemplates[0].configFileTemplateContent != null);
    }

    public isChartValid(): boolean {
        return (this.applicationDTO.application.appDeploymentSpec.kubernetesTemplate.chart != null)
            && this.applicationDTO.application.appDeploymentSpec.kubernetesTemplate.chart.name !== ''
            && this.applicationDTO.application.appDeploymentSpec.kubernetesTemplate.chart.version !== '';
    }

    public changeRulesAcceptedFlag(): void {
        this.rulesAccepted = !this.rulesAccepted;
    }

    public setConfigTemplate(event): void {
        if (event.type === "addComponent" || event.type === "saveComponent") {
            console.log(event);
            this.template = event.form;
            this.applicationDTO.application.configWizardTemplate.template = null;
            this.applicationDTO.application.configWizardTemplate.template = { ...this.template };
            console.log('Wizard saved', this.applicationDTO.application.configWizardTemplate.template)
        }
    }

    public setUpdateConfigTemplate(event): void {
        if (!this.applicationDTO.application.configUpdateWizardTemplate) {
            this.applicationDTO.application.configUpdateWizardTemplate = new ConfigWizardTemplate();
        }
        this.applicationDTO.application.configUpdateWizardTemplate.template = event.form;
    }

    // deploy params selection types methods

    public getParametersTypes(): string[] {
        return Object.keys(ParameterType).map(key => ParameterType[key]).filter(value => typeof value === 'string');
    }

    public addToDeployParametersMap(key: string, event) {
        this.applicationDTO.application.appDeploymentSpec.deployParameters[key] = event.target.value;
    }

    public getDeployParameterValue(key: string): string {
        return this.applicationDTO.application.appDeploymentSpec.deployParameters[key] || '';
    }

    public removeDeployParameterFromMap(event) {
        if (!event.value.some(val => val === event.itemValue)) {
            delete this.applicationDTO.application.appDeploymentSpec.deployParameters[event.itemValue];
        }
    }

    // handle config methods

    public addConfig() {
        const newTemplate = new ConfigFileTemplate();
        newTemplate.applicationId = this.applicationDTO.application.id;
        this.configFileTemplates.push(newTemplate);
    }

    public removeConfig(id: number) {
        this.configFileTemplates.splice(id, 1);
    }

    public hasAlreadyBasicAuth(): boolean {
        if (this.applicationDTO.application.configWizardTemplate == null) {
            return false;
        }
        const config: string = JSON.stringify(this.applicationDTO.application.configWizardTemplate.template);
        return config.search(/accessCredentials/g) !== -1 &&
            config.search(/accessUsername/g) !== -1 &&
            config.search(/accessPassword/g) !== -1;
    }

    public handleBasicAuth() {
        if (!this.applicationDTO.application.appConfigurationSpec.configFileRepositoryRequired
            && (this.applicationDTO.application.configWizardTemplate == null)
        ) {
            this.applicationDTO.application.configWizardTemplate = new ConfigWizardTemplate();
            this.applicationDTO.application.configWizardTemplate.template = this.configTemplateService.getConfigTemplate();
        }
        if (this.basicAuth) {
            this.addBasicAuth();
        } else {
            this.removeBasicAuth();
        }
    }

    public addBasicAuth(): any {
        const config = this.getNestedObject(
            this.applicationDTO.application.configWizardTemplate.template,
            ['components', 0, 'components', 0, 'components']
        );
        if (config != null) {
            config.unshift(this.configTemplateService.getBasicAuth(this.applicationDTO.application.name));
        }
        if (this.applicationDTO.application.configUpdateWizardTemplate == null) {
            this.applicationDTO.application.configUpdateWizardTemplate = new ConfigWizardTemplate();
            this.applicationDTO.application.configUpdateWizardTemplate.template = this.configTemplateService.getConfigUpdateTemplate();
        }
        this.applicationDTO.application.configUpdateWizardTemplate.template.components
            .unshift(this.configTemplateService.getBasicAuth(this.applicationDTO.application.name));
    }

    public removeBasicAuth(): any {
        const config = this.getNestedObject(
            this.applicationDTO.application.configWizardTemplate.template,
            ['components', 0, 'components', 0, 'components']
        );
        if (config != null) {
            const index = config.findIndex(val => val.key === 'accessCredentials');
            config.splice(index, 1);
        }
        this.applicationDTO.application.configUpdateWizardTemplate.template.components =
            this.applicationDTO.application.configUpdateWizardTemplate.template.components.filter(val => val.key !== 'accessCredentials');
        this.removeEmptyUpdateConfig();
    }

    public removeEmptyUpdateConfig(): void {
        const updateConfig = this.getNestedObject(
            this.applicationDTO.application.configUpdateWizardTemplate.template,
            ['components', 0, 'components']
        );
        if ((updateConfig == null) || updateConfig.length === 0) {
            this.applicationDTO.application.configUpdateWizardTemplate = undefined;
            this.addConfigUpdate = false;
        }
    }

    // terms acceptance related methods are not used for now
    public changeTermsAcceptanceInForms() {
        this.formDisplayChange = false;
        this.handleTermsAcceptance();
        setTimeout(() => {
            this.formDisplayChange = true
        }, 1);
    }

    public handleTermsAcceptance(): void {
        if (!this.applicationDTO.application.appConfigurationSpec.configFileRepositoryRequired
            && this.applicationDTO.application.configWizardTemplate == null) {
            this.applicationDTO.application.configWizardTemplate = new ConfigWizardTemplate();
            this.applicationDTO.application.configWizardTemplate.template = this.configTemplateService.getConfigTemplate();
        }
        if (this.termsAcceptance) {
            if (this.hasAlreadyTermsAcceptance()) {
                this.removeTermsAcceptance();
            }
            this.addTermsAcceptance();
        } else {
            this.removeTermsAcceptance();
        }
    }

    public addTermsAcceptance(): void {
        const config = this.getNestedObject(
            this.applicationDTO.application.configWizardTemplate.template,
            ['components', 0, 'components', 0, 'components']
        );
        if (config != null) {
            config.unshift(this.configTemplateService.getTermsAcceptance(this.termsContent || 'Terms unavailable'));
        }
    }

    public removeTermsAcceptance(): void {
        const config = this.getNestedObject(
            this.applicationDTO.application.configWizardTemplate.template,
            ['components', 0, 'components', 0, 'components']
        );
        if (config != null) {
            const index = config.findIndex(val => val.key === 'termsAcceptance');
            config.splice(index, 1);
        }
    }

    public hasAlreadyTermsAcceptance(): boolean {
        if (this.applicationDTO.application.configWizardTemplate == null) {
            return false;
        }
        const config: string = JSON.stringify(this.applicationDTO.application.configWizardTemplate.template);
        return config.search(/termsAcceptance/g) !== -1
            && config.search(/termsContent/g) !== -1
            && config.search(/termsAcceptanceStatement/g) !== -1;
    }

    public handleConfigTemplate(): any {
        if (this.addConfigUpdate && this.isConfigUpdateTemplateEmpty()) {
            this.formDisplayChange = false;
            this.setDefaultConfigUpdateTemplate();
            setTimeout(() => {
                this.formDisplayChange = true
            }, 1);
        }
        if (!this.addConfigUpdate && !this.hasAlreadyBasicAuth()) {
            this.applicationDTO.application.configUpdateWizardTemplate = undefined;
        }
    }

    public isConfigUpdateTemplateEmpty(): boolean {
        return this.configTemplateService.isTemplateEmpty(this.applicationDTO.application.configUpdateWizardTemplate?.template);
    }

    public setDefaultConfigUpdateTemplate(): void {
        this.applicationDTO.application.configUpdateWizardTemplate = new ConfigWizardTemplate();
        this.applicationDTO.application.configUpdateWizardTemplate.template =
            this.configTemplateService.generateConfigUpdateTemplate(this.applicationDTO.application.configWizardTemplate?.template);
    }

    public changeBasicAuthInForms() {
        this.formDisplayChange = false;
        this.handleBasicAuth();
        setTimeout(() => {
            this.formDisplayChange = true
        }, 1);
    }

    public changeDefaultElementInForms() {
        this.formDisplayChange = false;
        this.handleDefaultElement();
        setTimeout(() => {
            this.formDisplayChange = true
        }, 1);
    }

    public handleDefaultElement() {
        if (this.applicationDTO.application.appConfigurationSpec.configFileRepositoryRequired) {
            this.removeDefaultElement();
        } else {
            this.addDefaultElement();
            this.removeElementsFromUpdateConfig();
        }
    }

    public addDefaultElement(): void {
        let config = this.getNestedObject(
            this.applicationDTO.application.configWizardTemplate.template,
            ['components', 0, 'components', 0, 'components']
        );
        if ((config != null) && (config.find(val => val.key === 'configuration') != null)) {
            config = config.find(val => val.key === 'configuration');
            config.components.length = 0;
            config.components.push(this.configTemplateService.getDefaultElement());
        }
    }

    public removeDefaultElement(): void {
        const config = this.getNestedObject(
            this.applicationDTO.application.configWizardTemplate.template,
            ['components', 0, 'components', 0, 'components']
        );
        if ((config != null) && (config.find(val => val.key === 'configuration') != null)) {
            config.find(val => val.key === 'configuration').components.length = 0;
        }
    }

    public removeElementsFromUpdateConfig(): void {
        if (this.applicationDTO.application.configUpdateWizardTemplate != null) {
            const config = this.getNestedObject(this.applicationDTO.application.configUpdateWizardTemplate.template, ['components']);
            if ((config != null) && (config.find(val => val.key === 'configuration') != null)) {
                config.find(val => val.key === 'configuration').components.length = 0;
            }
            this.removeEmptyUpdateConfig();
        }
    }

    getNestedObject = (nestedObj, pathArr) => {
        return pathArr.reduce((obj, key) =>
            (obj && obj[key] !== 'undefined') ? obj[key] : undefined, nestedObj);
    };

    public getLogo(id: number): void {
        this.appImagesService.getLogoFile(id).subscribe({
            next: file => {
                this.logo.push(this.convertToProperImageFile(file));
            },
            error: err => console.error(err.message)
        });
    }


    public getScreenshots(id: number): void {
        this.appImagesService.getAppScreenshotsUrls(id).subscribe({
            next: fileInfo => {
                fileInfo.forEach(val => {
                    this.appImagesService.getAppScreenshotFile(id, val.id).subscribe({
                        next: img => {
                            this.screenshots.push(this.convertToProperImageFile(img));
                        },
                        error: err => console.error(err.message)
                    });
                });
            },
            error: err => console.error(err.message)
        });
    }

    private convertToProperImageFile(file: any) {
        const result: any = new File([file], 'uploaded file', { type: file.type });
        result.objectURL = this.dom.bypassSecurityTrustUrl(URL.createObjectURL(result));
        return result;
    }

    public addNewAccessMethod(): void {
        this.applicationDTO.application.appDeploymentSpec.accessMethods.push(new AppAccessMethod())
    }

    public accessMethodTypeOptions(): string[] {
        const keys: Set<string> = new Set(Object.keys(ServiceAccessMethodType));
        if (this.applicationDTO.application.appDeploymentSpec.accessMethods
            .find(p => parseServiceAccessMethodType(p.type) === ServiceAccessMethodType.DEFAULT)) {
            keys.delete(ServiceAccessMethodType[ServiceAccessMethodType.DEFAULT]);
        }
        return Array.from(keys);
    }

    public removeAccessMethod(event): void {
        this.applicationDTO.application.appDeploymentSpec.accessMethods.splice(event, 1);
    }

    public addNewStorageVolume(): void {
        this.applicationDTO.application.appDeploymentSpec.storageVolumes.push(new AppStorageVolume())
    }

    public storageVolumeTypeOptions(): string[] {
        const keys: Set<string> = new Set(Object.keys(ServiceStorageVolumeType));
        if (this.applicationDTO.application.appDeploymentSpec.storageVolumes
            .find(p => parseServiceStorageVolumeType(p.type) === ServiceStorageVolumeType.MAIN)
        ) {
            keys.delete(ServiceStorageVolumeType[ServiceStorageVolumeType.MAIN]);
        }
        return Array.from(keys);
    }

    public removeStorageVolume(event): void {
        this.applicationDTO.application.appDeploymentSpec.storageVolumes.splice(event, 1);
    }

    public handleHelmChartRepositoryUrlInput(event: string): void {
        if (event == null || event === '') {
            this.applicationDTO.application.appDeploymentSpec.kubernetesTemplate.helmChartRepository.name = undefined;
            this.applicationDTO.application.appDeploymentSpec.kubernetesTemplate.helmChartRepository.url = undefined;
        } else {
            this.applicationDTO.application.appDeploymentSpec.kubernetesTemplate.helmChartRepository.name =
                this.applicationDTO.applicationBase.name.toLowerCase().replace(' ', '-');
        }
    }

    public onVersionSelect(event: any) {
        console.log("Slected version ", event)
        this.appsService.getApplication(event.value.appVersionId).subscribe(data => {
            console.log(data);
            this.applicationDTO.application = data;
        })
    }

}
