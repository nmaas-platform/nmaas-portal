import {Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation} from '@angular/core';
import {ConfigWizardTemplate} from '../../../model';
import {MenuItem, SelectItem} from '@openng/optimus-ui/api';
import {AppImagesService, AppsService, TagService} from '../../../service';
import {AppDescription} from '../../../model/app-description';
import {InternationalizationService} from '../../../service/internationalization.service';
import {ConfigTemplateService} from '../../../service/configtemplate.service';
import {ParameterType} from '../../../model/parametertype';
import {ComponentMode, ModalComponent} from '../../../shared';
import {BaseComponent} from '../../../shared/common/basecomponent/base.component';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import {DomSanitizer} from '@angular/platform-browser';
import {MultiSelect} from '@openng/optimus-ui/multiselect';
import {ConfigFileTemplate} from '../../../model/configfiletemplate';
import {AppStorageVolume} from '../../../model/app-storage-volume';
import {parseServiceStorageVolumeType, ServiceStorageVolumeType} from '../../../model/service-storage-volume';
import {AppAccessMethod} from '../../../model/app-access-method';
import {parseServiceAccessMethodType, ServiceAccessMethodType} from '../../../model/service-access-method';
import { ValidatorFn, FormsModule } from '@angular/forms';
import {noParameterTypeInControlValueValidator} from '../app-version-create-wizard/app-version-create-wizard.component';
import {ApplicationDTO} from '../../../model/application-dto';
import {ApplicationBase} from '../../../model/application-base';
import {ToastContainerComponent, ToastMode} from "../../../shared/toast-container/toast-container.component";
import { Steps } from '@openng/optimus-ui/steps';
import { Tooltip } from '@openng/optimus-ui/tooltip';
import { NgClass } from '@angular/common';
import { Bind } from '@openng/optimus-ui/bind';
import { InputText } from '@openng/optimus-ui/inputtext';
import { AutoComplete } from '@openng/optimus-ui/autocomplete';
import { FileUpload } from '@openng/optimus-ui/fileupload';
import { Button } from '@openng/optimus-ui/button';
import { Textarea } from '@openng/optimus-ui/textarea';
import { AppStaticGlobalDeployParametersEditComponent } from '../app-static-global-deploy-parameters-edit/app-static-global-deploy-parameters-edit.component';
import { AppStorageVolumeEditComponent } from '../app-storage-volume-edit-component/app-storage-volume-edit.component';
import { AppAccessMethodEditComponent } from '../app-access-method-edit-component/app-access-method-edit.component';
import { Tabs, TabList, Tab, TabPanel } from '@openng/optimus-ui/tabs';
import { Ripple } from '@openng/optimus-ui/ripple';
import { FormBuilderComponent, FormioComponent } from '@formio/angular';
import { JsonEditComponent } from '../json-edit/json-edit.component';
import { AppPreviewComponent } from '../app-preview/apppreview.component';
import { ModalComponent as ModalComponent_1 } from '../../../shared/modal/modal.component';

@Component({
    encapsulation: ViewEncapsulation.None,
    selector: 'app-appcreatewizard',
    templateUrl: './app-create-wizard.component.html',
    styleUrls: ['./app-create-wizard.component.css'],
    imports: [Steps, Tooltip, FormsModule, NgClass, Bind, InputText, MultiSelect, AutoComplete, FileUpload, Button, Textarea, AppStaticGlobalDeployParametersEditComponent, AppStorageVolumeEditComponent, AppAccessMethodEditComponent, Tabs, TabList, Ripple, Tab, TabPanel, FormBuilderComponent, JsonEditComponent, FormioComponent, AppPreviewComponent, ModalComponent_1, RouterLink, TranslatePipe]
})

export class AppCreateWizardComponent extends BaseComponent implements OnInit, OnDestroy {

    @ViewChild(ModalComponent, {static: true})
    public modal: ModalComponent;

    @ViewChild('tagsMultiSelect')
    public tagsMultiSelect: MultiSelect;

    public applicationDTO: ApplicationDTO;
    public appName: string;
    public steps: MenuItem[];
    public activeStepIndex = 0;
    public rulesAccepted = false;
    public tags: SelectItem[] = [];
    public newTags: string[] = [];
    public deployParameter: SelectItem[] = [];
    public selectedDeployParameters: string[] = [];
    public logo: any[] = [];
    public screenshots: any[] = [];
    public errorMessage: string = undefined;
    public urlPattern = String.raw`(http(s)?:\/\/.)?(www\.)?[-a-zA-Z0-9@:%._\+~#=]{2,256}\.[a-z]{2,6}\b([-a-zA-Z0-9@:%_\+.~#?&//=]*)`;
    public configFileTemplates: ConfigFileTemplate[] = [];
    public addConfigUpdate = false;
    public basicAuth = false;
    public termsAcceptance = false;
    public termsContent: string = undefined;
    public selectedLanguages: string[] = [];
    public languages: SelectItem[] = [];
    public formDisplayChange = true;
    public pendingScreenshots: File[] = [];

    public template : any;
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

    constructor(public tagService: TagService,
                public appsService: AppsService,
                public route: ActivatedRoute,
                public internationalization: InternationalizationService,
                public configTemplateService: ConfigTemplateService,
                public appImagesService: AppImagesService,
                public router: Router,
                public translate: TranslateService,
                public dom: DomSanitizer,
                private readonly toast: ToastContainerComponent) {
        super();
    }

    ngOnInit() {
        this.modal.setModalType('success');
        this.modal.setStatusOfIcons(false);
        this.mode = this.getMode(this.route);
        this.tagService.getTags().subscribe(tag => tag.forEach(val => {
            this.tags.push({
                label: val, value: {
                    id: null,
                    name: val
                }
            });
        }));
        this.getParametersTypes().forEach(val => this.deployParameter.push({label: val.replace('_', ' '), value: val}));
        this.steps = this.getSteps();
        this.updateStepsTranslation();
        this.route.params.subscribe(params => {
            if (params['id'] == null) {
                this.createNewWizard();
            } else {
                this.appsService.getApplicationBase(params['id']).subscribe({
                    next: result => {
                        this.applicationDTO = new ApplicationDTO()
                        this.applicationDTO.applicationBase = result;
                        this.appName = result.name;
                        this.fillWizardWithData(this.applicationDTO.applicationBase);
                    },
                    error: err => {
                        console.error(err);
                        if (err.statusCode && (err.statusCode === 404 || err.statusCode === 401 || err.statusCode === 403)) {
                            this.router.navigateByUrl('/notfound');
                        }
                    }
                });
                this.rulesAccepted = true;
                this.activeStepIndex = 1;
            }
        });
    }

    private updateStepsTranslation() {
        this.translateUpdate = setInterval(() => {
            if(this.translate.instant('APPS_WIZARD.GENERAL_INFO_STEP') !== null) {
                this.steps = this.getSteps();
                this.stopTranslationUpdate();
            }
        }, 200);
    }

    private stopTranslationUpdate() {
        clearInterval(this.translateUpdate);
        this.translateUpdate = null;
    }

    ngOnDestroy(): void {
        clearInterval(this.translateUpdate);
        this.translateUpdate = null;
    }

    public getSteps(): any {
        if (this.isInMode(ComponentMode.CREATE)) {
            return [
                {label: this.translate.instant('APPS_WIZARD.GENERAL_INFO_STEP')},
                {label: this.translate.instant('APPS_WIZARD.BASIC_APP_INFO_STEP')},
                {label: this.translate.instant('APPS_WIZARD.LOGO_AND_SCREENSHOTS_STEP')},
                {label: this.translate.instant('APPS_WIZARD.APP_DESCRIPTIONS_STEP')},
                {label: this.translate.instant('APPS_WIZARD.APP_DEPLOYMENT_SPEC_STEP')},
                {label: this.translate.instant('APPS_WIZARD.CONFIG_TEMPLATES_STEP')},
                {label: this.translate.instant('APPS_WIZARD.SHORT_REVIEW_STEP')}
            ];
        }
        return [
            {label: this.translate.instant('APPS_WIZARD.GENERAL_INFO_STEP')},
            {label: this.translate.instant('APPS_WIZARD.BASIC_APP_INFO_STEP')},
            {label: this.translate.instant('APPS_WIZARD.LOGO_AND_SCREENSHOTS_STEP')},
            {label: this.translate.instant('APPS_WIZARD.APP_DESCRIPTIONS_STEP')},
            {label: this.translate.instant('APPS_WIZARD.SHORT_REVIEW_STEP')}
        ];
    }

    public fillWizardWithData(appToEdit: ApplicationBase): void {
        this.getLogo(appToEdit.id);
        this.getScreenshots(appToEdit.id);
        this.applicationDTO.applicationBase.tags.forEach(appTag => {
            if (!this.tags.some(tag => tag.value === appTag)) {
                this.tags.push({label: appTag.name, value: appTag});
            }
        });
        this.internationalization.getAllSupportedLanguages().subscribe(
            val => val.filter(lang => lang.language !== 'en').forEach(lang => this.languages.push({
                label: this.translate.instant('LANGUAGE.' + lang.language.toUpperCase() + '_LABEL'),
                value: lang.language
            }))
        );
    }

    public getLogo(id: number): void {
        this.appImagesService.getLogoFile(id).subscribe({
            next: file => {
                this.logo.push(this.convertToProperImageFile(file, file.name));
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
                            this.screenshots.push(this.convertToProperImageFile(img, val.filename));
                        },
                        error: err => console.error(err.message)
                    });
                });
            },
            error: err => console.error(err.message)
        });
    }

    private convertToProperImageFile(file: any, filename: string) {
        const result: any = new File([file], filename, {type: file.type});
        result.objectURL = this.dom.bypassSecurityTrustUrl(URL.createObjectURL(result));
        return result;
    }

    public createNewWizard(): void {
        this.applicationDTO = new ApplicationDTO();
        this.internationalization.getAllSupportedLanguages().subscribe(val => {
            val.forEach(lang => {
                const appDescription: AppDescription = new AppDescription();
                appDescription.language = lang.language;
                this.applicationDTO.applicationBase.descriptions.push(appDescription);
                if (lang.language !== 'en') {
                    this.languages.push({
                        label: this.translate.instant('LANGUAGE.' + lang.language.toUpperCase() + '_LABEL'),
                        value: lang.language
                    });
                }
            });
        });
        this.configFileTemplates.push(new ConfigFileTemplate());
        this.applicationDTO.application.configWizardTemplate = new ConfigWizardTemplate();
        this.applicationDTO.application.configWizardTemplate.template = this.configTemplateService.getConfigTemplate();
    };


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
        // rewrite name
        this.applicationDTO.application.name = this.applicationDTO.applicationBase.name;
        this.appsService.createApplicationDTO(this.applicationDTO).subscribe({
            next: result => {
                this.uploadLogo(result.id);
                this.handleUploadingScreenshots(result.id);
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
        this.appsService.updateApplicationBase(this.applicationDTO.applicationBase).subscribe({
            next: () => {
                this.uploadLogo(this.applicationDTO.applicationBase.id);
                this.handleUploadingScreenshots(this.applicationDTO.applicationBase.id);
                this.errorMessage = undefined;
                this.modal.show();
            },
            error: error => this.errorMessage = error.message
        });
    }

    public templateHasContent(): boolean {
        return this.configFileTemplates.length > 0
            && this.configFileTemplates[0].configFileName != null
            && this.configFileTemplates[0].configFileTemplateContent != null;
    }

    public uploadLogo(id: number) {
        if (this.isInMode(ComponentMode.EDIT) && this.logo[0] == null) {
            this.appImagesService.deleteLogo(id).subscribe(() => console.log('Logo deleted'));
        }
        if (this.logo[0] != null) {
            this.appsService.uploadAppLogo(id, this.logo[0]).subscribe(() => console.log('Logo uploaded'));
        }
    }

    public handleUploadingScreenshots(id: number): void {
        if (this.isInMode(ComponentMode.EDIT)) {
            this.appImagesService.deleteScreenshots(id).subscribe(() => {
                this.uploadScreenshots(id);
            });
        } else {
            this.uploadScreenshots(id);
        }
    }

    private uploadScreenshots(id: number): void {
        if (this.screenshots.length === 0) {
            return;
        }

        this.appsService.uploadScreenshots(id, this.screenshots).subscribe(
            () => console.log('Screenshots uploaded')
        );
    }


    public changeRulesAcceptedFlag(): void {
        this.rulesAccepted = !this.rulesAccepted;
    }

    public onSelectLogo(event): void {
        this.logo.push(...event.files)
    }

    public clearLogo(event): void {
        this.logo = [];
    }

    public canAddLogo(): boolean {
        return this.logo.length > 0;
    }

    public onSelectScreenshots(event: any): void {
        const maxFileSize = 2_000_000;

        const selectedFiles = Array.from(
            (event.originalEvent.target as HTMLInputElement).files ?? []
        );

        if (selectedFiles.some((file: File) => file.size > 2_000_000)) {
            this.toast.show('TOAST.ERROR.FILE', ToastMode.DANGER, 'TOAST.ERROR_HEADER');
        }

        this.screenshots = event.currentFiles.filter(
            (file: File) => file.size <= maxFileSize
        );

        for (const file of event.files) {
            if (file.size <= maxFileSize && !this.pendingScreenshots.includes(file)) {
                this.pendingScreenshots.push(file);
            }
        }
    }

    public onRemoveScreenshot(event: any): void {
        const index = this.screenshots.indexOf(event.file);

        if (index !== -1) {
            this.screenshots.splice(index, 1);
        }

        const pendingIndex = this.pendingScreenshots.indexOf(event.file);

        if (pendingIndex !== -1) {
            this.pendingScreenshots.splice(pendingIndex, 1);
        }
    }

    public isPendingScreenshot(file: File): boolean {
        return this.pendingScreenshots.includes(file);
    }

    public isInvalidDescriptions(): boolean {
        const enAppDescription = this.applicationDTO.applicationBase.descriptions.find(lang => lang.language === 'en');
        return enAppDescription.fullDescription == null
            || enAppDescription.fullDescription === ''
            || enAppDescription.briefDescription == null
            || enAppDescription.briefDescription === '';
    }

    public getDescriptionsInSelectedLanguage(lang: string): AppDescription {
        return this.applicationDTO.applicationBase.descriptions
            .find(description => description.language === lang) || this.createAppDescription(lang);
    }

    public createAppDescription(lang: string): AppDescription {
        const description: AppDescription = new AppDescription();
        description.language = lang;
        return description;
    }

    public setConfigTemplate(event): void {
        console.log(event)
        if(event.type === "addComponent" || event.type === "saveComponent") {
            console.log(event);
            this.template = event.form;
            this.applicationDTO.application.configWizardTemplate.template = null;
            this.applicationDTO.application.configWizardTemplate.template = { ...this.template };
            console.log('Wizard saved',this.applicationDTO.application.configWizardTemplate.template)
        }

    }

    public setUpdateConfigTemplate(event): void {
        if (!this.applicationDTO.application.configUpdateWizardTemplate) {
            this.applicationDTO.application.configUpdateWizardTemplate = new ConfigWizardTemplate();
        }
        this.applicationDTO.application.configUpdateWizardTemplate.template = event.form;
    }

    public getParametersTypes(): string[] {
        return Object.keys(ParameterType).map(key => ParameterType[key]).filter(value => typeof value === 'string');
    }

    public addToDeployParametersMap(key: string, event) {
        this.applicationDTO.application.appDeploymentSpec.deployParameters[key] = event.target.value;
    }

    public getDeployParameterValue(key: string) {
        return this.applicationDTO.application.appDeploymentSpec.deployParameters[key] || '';
    }

    public removeDeployParameterFromMap(event) {
        if (!event.value.includes(event.itemValue)) {
            delete this.applicationDTO.application.appDeploymentSpec.deployParameters[event.itemValue as string];
        }
    }

    public addNewTag(event) {
        if (!this.applicationDTO.applicationBase.tags.some(tag => tag.name === event.value)) {
            this.applicationDTO.applicationBase.tags.push({
                id: null,
                name: event.value
            });
        }
        if (this.tags.some(tag => tag.value.name === event.value)) {
            this.newTags.pop()
        } else {
            this.tags.push({
                label: event.value, value: {
                    id: null,
                    name: event.value
                }
            });
        }
        this.tagsMultiSelect.ngOnInit();
    }

    public removeNewTag(event) {
        this.tags = this.tags.filter(tag => tag.value !== event.value);
        this.applicationDTO.applicationBase.tags = this.applicationDTO.applicationBase.tags.filter(tag => tag !== event.value);
    }

    public addConfig() {
        this.configFileTemplates.push(new ConfigFileTemplate());
    }

    public removeConfig(id: number) {
        this.configFileTemplates.splice(id, 1);
    }

    /**
     * checks if form has basic auth params
     */
    public hasAlreadyBasicAuth(): boolean {
        if (this.applicationDTO.application.configWizardTemplate == null) {
            return false;
        }
        const config: string = JSON.stringify(this.applicationDTO.application.configWizardTemplate.template);
        return config.search(/accessCredentials/g) !== -1
            && config.search(/accessUsername/g) !== -1
            && config.search(/accessPassword/g) !== -1;
    }

    public handleBasicAuth() {
        if (!this.applicationDTO.application.appConfigurationSpec.configFileRepositoryRequired
            && this.applicationDTO.application.configWizardTemplate == null) {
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
        const updateConfig = this.getNestedObject(this.applicationDTO.application.configUpdateWizardTemplate.template, ['components', 0, 'components']);
        if (updateConfig == null || updateConfig.length === 0) {
            this.applicationDTO.application.configUpdateWizardTemplate = undefined;
            this.addConfigUpdate = false;
        }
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
            this.removeElementsFromUpdateConfig();
        }
    }

    public addDefaultElement(): void {
        let config = this.getNestedObject(
            this.applicationDTO.application.configWizardTemplate.template,
            ['components', 0, 'components', 0, 'components']
        );
        if (config?.find(val => val.key === 'configuration') != null) {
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
        if (config?.find(val => val.key === 'configuration') != null) {
            config.find(val => val.key === 'configuration').components.length = 0;
        }
    }

    public removeElementsFromUpdateConfig(): void {
        if (this.applicationDTO.application.configUpdateWizardTemplate != null) {
            const config = this.getNestedObject(this.applicationDTO.application.configUpdateWizardTemplate.template, ['components']);
            if (config?.find(val => val.key === 'configuration') != null) {
                config.find(val => val.key === 'configuration').components.length = 0;
            }
            this.removeEmptyUpdateConfig();
        }
    }

    getNestedObject = (nestedObj, pathArr) => {
        return pathArr.reduce((obj, key) =>
            (obj && obj[key] !== 'undefined') ? obj[key] : undefined, nestedObj);
    };

    /**
     * Add new empty app access method to list
     */
    public addNewAccessMethod(): void {
        this.applicationDTO.application.appDeploymentSpec.accessMethods.push(new AppAccessMethod())
    }

    /**
     * returns list of available access method types
     * Only one DEFAULT access method is possible,
     * so this function returns all possible types but DEFAULT if default is currently being used
     */
    public accessMethodTypeOptions(): string[] {
        const keys: Set<string> = new Set(Object.keys(ServiceAccessMethodType));
        if (this.applicationDTO.application.appDeploymentSpec.accessMethods
            .find(p => parseServiceAccessMethodType(p.type) === ServiceAccessMethodType.DEFAULT)
        ) {
            keys.delete(ServiceAccessMethodType[ServiceAccessMethodType.DEFAULT]);
        }
        return Array.from(keys);
    }

    /**
     * remove app access method from list
     * @param event - id of an element to be removed
     */
    public removeAccessMethod(event): void {
        this.applicationDTO.application.appDeploymentSpec.accessMethods.splice(event, 1);
    }

    /**
     * Add new empty storage volume to list
     */
    public addNewStorageVolume(): void {
        this.applicationDTO.application.appDeploymentSpec.storageVolumes.push(new AppStorageVolume())
    }

    /**
     * get available storage volume types
     */
    public storageVolumeTypeOptions(): string[] {
        const keys: Set<string> = new Set(Object.keys(ServiceStorageVolumeType));
        if (this.applicationDTO.application.appDeploymentSpec.storageVolumes
            .find(p => parseServiceStorageVolumeType(p.type) === ServiceStorageVolumeType.MAIN)
        ) {
            keys.delete(ServiceStorageVolumeType[ServiceStorageVolumeType.MAIN]);
        }
        return Array.from(keys);
    }

    /**
     * remove storage volume from list
     * @param event - index of element to be removed
     */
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
}
