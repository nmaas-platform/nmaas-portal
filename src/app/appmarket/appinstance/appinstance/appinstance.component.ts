import {Component, EventEmitter, Inject, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import { Location, NgClass, TitleCasePipe } from '@angular/common';
import {AppImagesService, AppInstanceService, AppsService} from '../../../service';
import {AppInstanceProgressComponent} from '../appinstanceprogress';
import {AppInstance, AppInstanceProgressStage, AppInstanceState, AppInstanceStatus} from '../../../model';
import {AppInstanceExtended} from '../../../model/app-instance-extended';
import {AppRestartModalComponent} from '../modals/app-restart-modal';
import {AppAbortModalComponent} from '../modals/app-abort-modal';
import {AppUpgradeModalComponent} from '../modals/app-upgrade-modal';
import {AppInstanceStateHistory} from '../../../model/app-instance-state-history';
import {ModalComponent, RateComponent} from '../../../shared';
import {AppConfiguration} from '../../../model/app-configuration';
import {LOCAL_STORAGE, StorageService} from 'ngx-webstorage-service';
import {BehaviorSubject, interval} from 'rxjs';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import {SessionService} from '../../../service/session.service';
import {ApplicationState} from '../../../model/application-state';
import {ServiceAccessMethodType} from '../../../model/service-access-method';
import {AccessMethodsModalComponent} from '../modals/access-methods-modal/access-methods-modal.component';
import {ShellClientService} from '../../../service/shell-client.service';
import {PodInfo} from '../../../model/podinfo';
import {AddMembersModalComponent} from '../modals/add-members-modal/add-members-modal.component';
import {AuthService} from '../../../auth/auth.service';
import {SelectPodModalComponent} from '../modals/select-pod-modal/select-pod-modal.component';
import {ApplicationVersion} from '../../../model/application-version';
import * as semver from 'semver';
import {FormioComponent} from '@formio/angular';
import {ConfirmationService, MenuItem} from '@openng/optimus-ui/api';
import {Menu} from '@openng/optimus-ui/menu';
import { Bind } from '@openng/optimus-ui/bind';
import { ConfirmDialog } from '@openng/optimus-ui/confirmdialog';
import { Tooltip } from '@openng/optimus-ui/tooltip';
import { RolesDirective } from '../../../directive/roles.directive';
import { AppInstanceProgressComponent as AppInstanceProgressComponent_1 } from '../appinstanceprogress/appinstanceprogress.component';
import { FormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { ModalComponent as ModalComponent_1 } from '../../../shared/modal/modal.component';
import { Select } from '@openng/optimus-ui/select';
import { AppAbortModalComponent as AppAbortModalComponent_1 } from '../modals/app-abort-modal/app-abort-modal.component';
import { AppRestartModalComponent as AppRestartModalComponent_1 } from '../modals/app-restart-modal/app-restart-modal.component';
import { AppUpgradeModalComponent as AppUpgradeModalComponent_1 } from '../modals/app-upgrade-modal/app-upgrade-modal.component';
import { SecurePipe } from '../../../pipe/secure.pipe';
import { LocalDatePipe } from '../../../pipe/local-date.pipe';

@Component({
    selector: 'nmaas-appinstance',
    templateUrl: './appinstance.component.html',
    styleUrls: ['./appinstance.component.css', '../../appdetails/appdetails.component.css'],
    imports: [Bind, ConfirmDialog, Tooltip, RolesDirective, Menu, NgClass, AppInstanceProgressComponent_1, FormsModule, NgxPaginationModule, ModalComponent_1, Select, FormioComponent, AppAbortModalComponent_1, AppRestartModalComponent_1, AppUpgradeModalComponent_1, AccessMethodsModalComponent, AddMembersModalComponent, SelectPodModalComponent, TitleCasePipe, SecurePipe, LocalDatePipe, TranslatePipe]
})
export class AppInstanceComponent implements OnInit, OnDestroy {

    public AppInstanceState = AppInstanceState;

    @ViewChild(AppInstanceProgressComponent)
    public appInstanceProgress: AppInstanceProgressComponent;

    @ViewChild(AppRestartModalComponent)
    public appRestartModal: AppRestartModalComponent;

    @ViewChild(AppUpgradeModalComponent)
    public appUpgradeModal: AppUpgradeModalComponent;

    @ViewChild('undeployModal')
    public undeployModal: ModalComponent;

    @ViewChild(AppAbortModalComponent)
    public appAbortModal: AppAbortModalComponent;

    @ViewChild('updateConfig')
    public updateConfigModal: ModalComponent;

    @ViewChild('updateConfigForm')
    public updateConfigFormModal: ModalComponent;

    @ViewChild('redeployConfirm')
    public redeployConfirmModal: ModalComponent;

    @ViewChild('removeConfirm')
    public removeConfirmModal: ModalComponent;

    @ViewChild('enableAutoUpgradesConfirm')
    public enableAutoUpgradesModal: ModalComponent;

    @ViewChild('disableAutoUpgradesConfirm')
    public disableAutoUpgradesModal: ModalComponent;

    @ViewChild(AccessMethodsModalComponent)
    public accessMethodsModal: AccessMethodsModalComponent;

    @ViewChild(RateComponent)
    public readonly appRate: RateComponent;

    @ViewChild(AddMembersModalComponent)
    public addMembersModal: AddMembersModalComponent;

    @ViewChild(SelectPodModalComponent)
    public selectPodModal: SelectPodModalComponent;

    @ViewChild('applyConfig')
    public applyConfig: ModalComponent;

    @ViewChild('manualUpdateModal')
    public manualUpdateModal: ModalComponent;

    @ViewChild('showConfigurationModal')
    public showConfigurationModal: ModalComponent;

    @ViewChild('scaleDownModal')
    public scaleDownModal: ModalComponent;

    public p_first = 'p_first';

    public maxItemsOnPage = 6;
    public pageNumber = 1;

    public appInstanceStatus: AppInstanceStatus;

    public appInstanceId: number;
    public appInstance: AppInstanceExtended;
    public appInstanceStateHistory: AppInstanceStateHistory[];
    public configurationTemplate: any;
    public configurationUpdateTemplate: any;
    public submission: any = {data: {}};
    public isSubmissionUpdated = false;
    public isUpdateFormValid = false;
    public appConfiguration: AppConfiguration;

    public intervalCheckerState;
    public intervalCheckerStateHistory;

    public wasUpdated = false;
    public refreshForm: EventEmitter<any>;
    public refreshUpdateForm: EventEmitter<any>;
    public readonly REPLACE_TEXT = '"insert-app-instances-here"';

    public showAppInstanceHistory = false;

    public podNames: PodInfo[] = [];

    public appVersions: ApplicationVersion[] = [];
    public selectedVersion = '';

    public stages: AppInstanceProgressStage[] = [];
    public activeState?: AppInstanceState;
    public previousState?: AppInstanceState;

    @ViewChild('rowMenu') rowMenu!: Menu;
    rowMenuItems: MenuItem[] = [];

    @ViewChild('updateConfigFormio')
    public updateConfigFormio: FormioComponent;

    private readonly deployParametersSubject = new BehaviorSubject<Map<string, string>>(new Map<string, string>());
    public deployParameters$ = this.deployParametersSubject.asObservable();

    constructor(readonly appsService: AppsService,
                public appImagesService: AppImagesService,
                readonly appInstanceService: AppInstanceService,
                public router: Router,
                readonly route: ActivatedRoute,
                readonly location: Location,
                readonly translateService: TranslateService,
                readonly sessionService: SessionService,
                readonly shellClientService: ShellClientService,
                readonly authService: AuthService,
                @Inject(LOCAL_STORAGE) public storage: StorageService,
                readonly confirmationService: ConfirmationService,
                readonly translate: TranslateService) {
    }

    ngOnInit() {
        this.dateFormatChanges();
        this.appConfiguration = new AppConfiguration();
        this.route.params.subscribe(params => {
            this.appInstanceId = +params['id'];

            this.appInstanceService.getAppInstance(this.appInstanceId).subscribe({
                    next: (appInstance) => {
                        this.refreshForm = new EventEmitter();
                        this.refreshUpdateForm = new EventEmitter();

                        this.appInstance = appInstance;
                        this.configurationTemplate = this.getTemplate(appInstance.configWizardTemplate.template);

                        this.submission.data.configuration = JSON.parse(appInstance.configuration);

                        if (this.appInstance.configUpdateWizardTemplate != null) {
                            this.configurationUpdateTemplate = this.getTemplate(this.appInstance.configUpdateWizardTemplate.template);
                        }

                        // apply validation from application state per domain
                        const validation = {
                            min: 1,
                            max: 100,
                        };
                        validation.max = appInstance.applicationStatePerDomain.pvStorageSizeLimit;
                        this.refreshForm.emit({
                            property: 'form',
                            value: this.addValidationToConfigurationTemplateSpecificElement({key: 'storageSpace'}, validation),
                        });

                        this.appInstanceService.getDeploymentParameters(this.appInstanceId).subscribe(
                            deployParams => this.deployParametersSubject.next(deployParams)
                        )
                    },
                    error: (err) => {
                        console.error(err);
                        if (err.statusCode && (err.statusCode === 404 || err.statusCode === 401 || err.statusCode === 403)) {
                            this.router.navigateByUrl('/notfound');
                        }
                    }
                }
            );

            this.updateAppInstanceState();
            this.intervalCheckerState = interval(5000).subscribe(() => this.updateAppInstanceState());
        });
        this.stages = this.appInstanceService.getProgressStages();
    }

    dateFormatChanges(): void {
        this.sessionService.registerCulture(this.translateService.getCurrentLang());
    }

    public getStateAsString(state: any): string {
        return typeof state === 'string' && Number.isNaN(Number(state.toString())) ? state : ApplicationState[state];
    }

    public getStateAsEnum(state: string | AppInstanceState): AppInstanceState {
        return typeof state === 'string' ? AppInstanceState[state] : state;
    }

    // Apply Domain constraints to configuration form
    private recursiveSearchObjectToAddElementWhenKeyMatches(target: any, key: any, element: any) {
        if (!target) {
            return;
        }
        if (Array.isArray(target)) {
            for (const t of target) {
                this.recursiveSearchObjectToAddElementWhenKeyMatches(t, key, element);
            }
        } else if (typeof target === 'object') {
            if (target.key === key.key) {
                console.log(target);
                target.validate = element;
            } else {
                for (const k of Object.keys(target)) {
                    this.recursiveSearchObjectToAddElementWhenKeyMatches(target[k], key, element);
                }
            }
        }
    }

    private addValidationToConfigurationTemplateSpecificElement(contains: any, validation: any): any {
        this.recursiveSearchObjectToAddElementWhenKeyMatches(this.configurationTemplate, contains, validation);
        return this.configurationTemplate;
    }

    /**
     * updates form with retrieved application values
     * aim is to provide certain applications access to another instances
     * e.g. provide access to prometheus instance for Grafana
     */
    changeForm() {
        if (!this.wasUpdated) {
            let temp = JSON.stringify(this.configurationTemplate);
            if (new RegExp(this.REPLACE_TEXT).exec(temp)) {
                this.appInstanceService.getRunningAppInstances(this.appInstance.domainId).subscribe(apps => {
                    temp = temp.replaceAll('"insert-app-instances-here"', JSON.stringify(this.getRunningAppsMap(apps)));
                    this.refreshForm.emit({
                        property: 'form',
                        value: JSON.parse(temp)
                    });
                });
            }
            this.wasUpdated = true;
        }
    }

    /**
     * converts list of AppInstances into key-value (label) pairs to be used in select input type
     * @param apps
     */
    private getRunningAppsMap(apps: AppInstance[]): any {
        const appMap = [];
        apps = this.filterRunningApps(apps);
        apps.forEach(app => appMap.push({value: app.descriptiveDeploymentId, label: app.name}));
        return appMap;
    }

    /**
     * filter list of applications to provide access to related applications
     * e.g. for Grafana return only running Prometheus instances
     * @param apps
     */
    private filterRunningApps(apps: AppInstance[]): AppInstance[] {
        if (this.appInstance.applicationName === 'Grafana') {
            return apps.filter(app => app.applicationName === 'Prometheus');
        }
        return apps
    }

    showHistory() {
        this.updateAppInstanceHistory()
        this.intervalCheckerStateHistory = interval(5000).subscribe(() => {
            if (this.showAppInstanceHistory) {
                this.updateAppInstanceHistory()
            } else {
                this.intervalCheckerStateHistory.unsubscribe();
            }
        });
    }

    private updateAppInstanceHistory() {
        this.appInstanceService.getAppInstanceHistory(this.appInstanceId).subscribe(history => {
            this.appInstanceStateHistory = [...history].reverse();
        });
    }

    private updateAppInstanceState() {
        this.appInstanceService.getAppInstanceState(this.appInstanceId).subscribe(
            appInstanceStatus => {
                console.log('Type: ' + typeof appInstanceStatus.state + ', ' + appInstanceStatus.state);
                this.appInstanceStatus = appInstanceStatus;
                this.activeState = this.getStateAsEnum(appInstanceStatus.state);
                this.previousState = this.getStateAsEnum(appInstanceStatus.previousState);

                // TODO refactor scroll
                const appPropElement: HTMLElement = document.getElementById('app-prop');

                if (this.appInstanceStatus.state === this.AppInstanceState.FAILURE) {
                    if (appPropElement) {
                        document.getElementById('app-prop').scrollLeft =
                            (document.getElementsByClassName('stepwizard-btn-success').length * 180 +
                                document.getElementsByClassName('stepwizard-btn-danger').length * 180);
                    }
                }
                if (appPropElement) {
                    document.getElementById('app-prop').scrollLeft =
                        (document.getElementsByClassName('stepwizard-btn-success').length * 180 +
                            document.getElementsByClassName('stepwizard-btn-danger').length * 180);
                }

                if (AppInstanceState[AppInstanceState[this.appInstanceStatus.state]] === AppInstanceState[AppInstanceState.RUNNING]) {
                    console.log('app instance is running');
                    if (this.storage.has('appConfig_' + this.appInstanceId.toString())) {
                        this.storage.remove('appConfig_' + this.appInstanceId.toString());
                    }
                    if (!this.appInstance?.serviceAccessMethods) {
                        this.updateAppInstance();
                    }
                }
            }
        );
    }

    private updateAppInstance() {
        console.log('update app instance');
        this.appInstanceService.getAppInstance(this.appInstanceId).subscribe(appInstance => {
            this.appInstance = appInstance;
        });
    }

    ngOnDestroy() {
        if (this.intervalCheckerState) {
            this.intervalCheckerState.unsubscribe();
        }
        if (this.intervalCheckerStateHistory) {
            this.intervalCheckerStateHistory.unsubscribe();
        }
    }

    public redeploy(): void {
        this.appInstanceService.redeployAppInstance(this.appInstanceId).subscribe(() => console.log('Redeployed'));
    }

    public removalFailedInstance(): void {
        this.appInstanceService.removeFailedInstance(this.appInstanceId).subscribe(() => console.log('Removed failed instance'));
    }

    public changeAdditionalParameters(additionalParameters: any): void {
        if (additionalParameters != null) {
            this.appConfiguration.additionalParameters = additionalParameters;
        }
    }

    public changeMandatoryParameters(mandatoryParameters: any): void {
        if (mandatoryParameters != null) {
            this.appConfiguration.mandatoryParameters = mandatoryParameters;
        }
    }

    public changeAccessCredentials(accessCredentials: any): void {
        if (accessCredentials != null) {
            this.appConfiguration.accessCredentials = accessCredentials;
        }
    }

    public changeTermsAcceptance(termsAcceptance: any): void {
        if (termsAcceptance != null) {
            this.appConfiguration.termsAcceptance = termsAcceptance;
        }
    }

    public changeConfiguration(configuration: any): void {
        if (configuration != null) {
            this.appConfiguration.jsonInput = configuration;
        }
    }

    public applyConfiguration(input: any): void {
        if (input['advanced'] != null) {
            this.appConfiguration.storageSpace = input['advanced'].storageSpace;
        }
        this.changeMandatoryParameters(input['mandatoryParameters']);
        this.changeAdditionalParameters(input['additionalParameters']);
        this.changeConfiguration(input['configuration']);
        this.changeAccessCredentials(input['accessCredentials']);
        this.changeTermsAcceptance(input['termsAcceptance']);
        this.appConfiguration.jsonInput ??= {};
        this.appInstanceService.applyConfiguration(this.appInstanceId, this.appConfiguration).subscribe({
                next: () => {
                    console.log('Configuration applied');
                    this.storage.set('appConfig_' + this.appInstanceId.toString(), this.appConfiguration);
                    this.applyConfig.hide();
                },
                error: (err) => {
                    console.error(err);
                    throw new Error('Invalid submission ' + err.message);
                }
            }
        );
    }

    public updateConfiguration(): void {
        this.appInstanceService.updateConfiguration(this.appInstanceId, this.appConfiguration).subscribe({
                next: () => {
                    console.log('Configuration updated');
                    this.closeConfigurationFormModal();
                },
                error: (err) => {
                    console.error(err);
                    throw new Error('Invalid submission ' + err.message);
                }
            }
        );
    }

    public changeConfigUpdate(input: any): void {
        console.log('config update', input)
        if (input != null) {
            this.changeMandatoryParameters(input['mandatoryParameters']);
            this.changeAdditionalParameters(input['additionalParameters']);
            this.changeConfiguration(input['configuration']);
            this.changeAccessCredentials(input['accessCredentials']);

            this.updateConfiguration();
        }
    }

    public undeploy(): void {
        if (this.appInstanceId) {
            this.appInstanceService.removeAppInstance(this.appInstanceId).subscribe(() => this.router.navigate(['/instances']));
        }
    }

    public enableAutoUpgrades(): void {
        if (this.appInstanceId) {
            this.appInstanceService.enableAutoUpgrades(this.appInstanceId).subscribe(() => {
                console.log('Auto upgrades enabled');
                this.updateAppInstance();
            });
        }
    }

    public disableAutoUpgrades(): void {
        if (this.appInstanceId) {
            this.appInstanceService.disableAutoUpgrades(this.appInstanceId).subscribe(() => {
                console.log('Auto upgrades disabled');
                this.updateAppInstance();
            });
        }
    }

    protected getTemplate(template: any): any {
        return template;
    }

    public onRateChanged(): void {
        this.appRate.refresh();
    }

    public getPathUrl(id: number): string {
        if (id != null && !Number.isNaN(id)) {
            return '/apps/' + id + '/rate/my';
        } else {
            return '';
        }
    }

    public getConfigurationGitModal() {
        this.updateConfigModal.show();
    }

    public closeConfigurationGitModal() {
        this.updateConfigModal.hide();
    }

    public getConfigurationFormModal() {
        this.prefillConfigurationUpdateForm();
        this.updateConfigFormModal.show();
    }

    public closeConfigurationFormModal() {
        this.updateConfigFormModal.hide();
    }


    private prefillConfigurationUpdateForm(): void {

            this.appInstanceService.getDeploymentParameters(this.appInstanceId, true).subscribe(deployParams => {
                const escapedParams = this.escapeParameterKeys(deployParams);
                this.submission.data.additionalParameters =
                    this.filterParametersForContainer(escapedParams, this.configurationUpdateTemplate, 'additionalParameters');
                this.submission.data.mandatoryParameters =
                    this.filterParametersForContainer(escapedParams, this.configurationUpdateTemplate, 'mandatoryParameters');

                this.refreshUpdateForm.emit({
                    property: 'submission',
                    value: this.submission
                });
            });

    }

    private static readonly PARAM_KEY_DOT_TAG = '_dot_';
    private static readonly PARAM_KEY_BRACKET_TAG = '_bracket_';

    private escapeParameterKeys(parameters: any): Record<string, string> {
        if (parameters == null) {
            return {};
        }
        const escaped: Record<string, string> = {};
        Object.keys(parameters).forEach(key => {
            escaped[key
                .replaceAll('.', AppInstanceComponent.PARAM_KEY_DOT_TAG)
                .replaceAll(/[[\]]/g, AppInstanceComponent.PARAM_KEY_BRACKET_TAG)] = parameters[key];
        });
        return escaped;
    }

    private filterParametersForContainer(parameters: Record<string, string>, template: any, containerKey: string): Record<string, string> {
        const fieldKeys = this.collectContainerFieldKeys(template?.components, containerKey);
        if (fieldKeys == null || fieldKeys.size === 0) {
            return undefined;
        }
        return Object.keys(parameters || {}).reduce((filtered: Record<string, string>, key: string) => {
            if (fieldKeys.has(key)) {
                filtered[key] = parameters[key];
            }
            return filtered;
        }, {});
    }

    private collectContainerFieldKeys(components: any[], containerKey: string): Set<string> {
        for (const component of components || []) {
            if (component?.type === 'container' && component.key === containerKey) {
                const fieldKeys = new Set<string>();
                this.collectInputFieldKeys(component.components, fieldKeys);
                return fieldKeys;
            }
            const nestedKeys = this.collectContainerFieldKeys(component?.components, containerKey);
            if (nestedKeys != null) {
                return nestedKeys;
            }
            for (const column of component?.columns || []) {
                const columnKeys = this.collectContainerFieldKeys(column?.components, containerKey);
                if (columnKeys != null) {
                    return columnKeys;
                }
            }
        }
        return null;
    }

    private collectInputFieldKeys(components: any[], fieldKeys: Set<string>): void {
        (components || []).forEach(component => {
            if (component?.input === true && component.key) {
                fieldKeys.add(component.key);
            }
            this.collectInputFieldKeys(component?.components, fieldKeys);
            (component?.columns || []).forEach(column => this.collectInputFieldKeys(column?.components, fieldKeys));
        });
    }

    /**
     * triggers validation and submission of the config update wizard form
     * displayed in the #updateConfigForm modal
     */
    public submitConfigurationUpdateForm(): void {
        this.updateConfigFormio?.formio?.submit()?.catch(() => {
            // validation errors are rendered by the form itself
        });
    }

    /**
     * converts URL to use https
     * @param url
     */
    public validateURL(url: string): string {
        if (url == null) {
            return '';
        }
        if (url.startsWith('http://')) {
            return url.replaceAll('http://', 'https://');
        }
        if (url.startsWith('https://')) {
            return url;
        }
        return 'https://' + url;
    }

    /**
     * converts string to corresponding ServiceAccessMethodType enum value
     * @param a
     */
    public accessMethodTypeAsEnum(a: ServiceAccessMethodType | string): ServiceAccessMethodType {
        if (typeof a === 'string') {
            return ServiceAccessMethodType[a];
        }
        return a;
    }

    /**
     * checks if there is only one access method with type DEFAULT
     * returns true if conditions are satisfied
     */
    public shouldDisplayButton(): boolean {
        if (!this.appInstance) {
            return false;
        }
        if (!this.appInstance.serviceAccessMethods) {
            return false;
        }
        if (this.appInstance.serviceAccessMethods.length !== 1) {
            return false;
        }
        if (this.accessMethodTypeAsEnum(this.appInstance.serviceAccessMethods[0].type) !== ServiceAccessMethodType.DEFAULT) {
            return false;
        }
        return true;
    }

    /**
     * checks if there are any access method
     * returns true if conditions are satisfied
     */
    public shouldDisplayModal(): boolean {
        if (!this.appInstance) {
            return false;
        }
        if (!this.appInstance.serviceAccessMethods) {
            return false;
        }
        return this.appInstance.serviceAccessMethods.length > 0;
    }

    public checkStatus(): void {
        this.appInstanceService.checkStatus(this.appInstanceId).subscribe({
                next: (data) => {
                    console.log('Deployment verified');
                },
                error: (err) => {
                    console.error(err);
                }
            }
        )
    }

    public canDisplayAddMembersModal(): boolean {
        if (!this.appInstance.configFileRepositoryRequired) {
            return false;
        }
        const username = this.authService.getUsername()
        if (username === this.appInstance.ownerUsername) {
            return true;
        }
        if (this.authService.hasRole('ROLE_SYSTEM_ADMIN')) {
            return true;
        }
        if (this.authService.hasDomainRole(this.appInstance.domainId, 'ROLE_DOMAIN_ADMIN')) {
            return true;
        }

        return false;
    }

    public translateState(appState): string {
        let outputString = '';
        this.translateService.get('ENUM.' + appState.toString()).subscribe((res: string) => {
            outputString = res;
        });
        return outputString;
    }

    public appVersionCompare(a: ApplicationVersion, b: ApplicationVersion): number {
        // defaults version that cannot be parsed to `0.0.0`
        return semver.compare(semver.coerce(a.version) || '0.0.0', semver.coerce(b.version) || '0.0.0')
    }

    public openVersionUpdateModal() {
        this.appsService.getApplicationVersions(this.appInstance.appBaseId).subscribe(versions => {
            this.appVersions = versions
                .filter(val => val.state.toString() === 'ACTIVE' && val.version !== this.appInstance.applicationVersion)
            this.appVersions.sort(this.appVersionCompare)
        })
        this.manualUpdateModal.show();
    }

    public manualUpdateVersion() {
        this.appInstanceService.manualUpdateVersion(this.appInstanceId, this.selectedVersion).subscribe(next => {
            this.manualUpdateModal.hide();
            this.updateAppInstance()
        })

    }

    public openShowConfigModal() {
        console.warn('Sumbission', this.submission)
        this.appInstanceService.getConfiguration(this.appInstanceId).subscribe(config => {
            this.submission['data']['configuration'] = config;
            this.appInstanceService.getDeploymentParameters(this.appInstanceId).subscribe(deployParams => {
                const escapedParams = this.escapeParameterKeys(deployParams);
                this.submission['data']['additionalParameters'] =
                    this.filterParametersForContainer(escapedParams, this.configurationTemplate, 'additionalParameters');
                this.submission['data']['mandatoryParameters'] =
                    this.filterParametersForContainer(escapedParams, this.configurationTemplate, 'mandatoryParameters');
                this.refreshUpdateForm.emit({
                    property: 'submission',
                    value: this.submission
                });
                console.log('updated', this.submission)
            })
        })
        this.showConfigurationModal.show()
    }

    public closeShowConfigModal() {
        this.showConfigurationModal.hide()
    }


    public openAccessMethodsModal(): void {
        this.appInstanceService.getDeploymentParameters(this.appInstanceId).subscribe(
            deployParams => {
                this.deployParametersSubject.next(deployParams)
                this.accessMethodsModal.show();
            })

    }

    public scaleDown(): void {
        this.appInstanceService.scaleDown(
            this.appInstance.appId
        ).subscribe(
            {
                next: () => {
                    console.log('Scaled down');
                },
                error: (err) => {
                    console.error('Failed to scale down', err);
                }
            }
        )
    }

    public scaleUp(): void {
        this.appInstanceService.scaleUp(
            this.appInstance.appId
        ).subscribe(
            {
                next: () => {
                    console.log('Scaled up');
                },
                error: (err) => {
                    console.error('Failed to scale up', err);
                }
            }
        )

    }

    onOpenShell() {
        this.router.navigate([this.router.url + '/shell']);
        // this.shellClientService.getPossiblePods(this.appInstanceId).subscribe({
        //         next: pods => {
        //             this.podNames = pods;
        //             if (pods.length === 1) {
        //                 this.router.navigate([this.router.url + '/shell/' + this.podNames[0].name]);
        //             } else if (pods.length > 1) {
        //                 this.selectPodModal.show();
        //             } else {
        //                 return;
        //             }
        //         },
        //     error: (err) => {
        //     }
        //     });
    }

    openRowMenu(event: Event, appInstance: AppInstanceExtended) {
        const state = this.getStateAsEnum(this.appInstanceStatus?.state);

        this.rowMenuItems = this.buildRowMenuItems(appInstance, state);
        this.rowMenu.toggle(event);
    }

    private buildRowMenuItems(appInstance: AppInstanceExtended, state: AppInstanceState): MenuItem[] {
        switch (state) {
            case AppInstanceState.RUNNING:
                return this.getRunningStateMenuItems(appInstance);
            case AppInstanceState.PAUSED:
                return this.getPausedStateMenuItems();
            case AppInstanceState.VALIDATION_FAILED:
                return this.getValidationFailedStateMenuItems();
            case AppInstanceState.FAILURE:
                return this.getFailureStateMenuItems(appInstance);
            default:
                return [];
        }
    }

    private getRunningStateMenuItems(appInstance: AppInstanceExtended): MenuItem[] {
        const items: MenuItem[] = [];

        items.push({
            label: this.translate.instant('APP_INSTANCE.APP_ACCESS_METHODS'),
            command: () => this.openAccessMethodsModal()
        });

        if (appInstance.configUpdateEnabled && this.isAdminOrDomainAdmin()) {
            items.push(...this.getConfigUpdateMenuItems(appInstance));
        }

        if (this.canDisplayAddMembersModal()) {
            items.push({
                label: this.translate.instant('APP_INSTANCE.ADD_MEMBERS_BUTTON'),
                command: () => this.addMembersModal.show()
            });
        }

        if (!appInstance.autoUpgradesEnabled && this.isAdminOrDomainAdmin()) {
            items.push({
                label: this.translate.instant('APP_INSTANCE.ENABLE_AUTO_UPGRADES_BUTTON'),
                command: () => this.enableAutoUpgradesModal.show()
            });
        }

        if (appInstance.autoUpgradesEnabled && this.isAdminOrDomainAdmin()) {
            items.push({
                label: this.translate.instant('APP_INSTANCE.DISABLE_AUTO_UPGRADES_BUTTON'),
                command: () => this.disableAutoUpgradesModal.show()
            });
        }

        if (appInstance.upgradePossible && this.isAdminOrDomainAdmin()) {
            items.push({
                label: this.translate.instant('APP_INSTANCE.UPGRADE_BUTTON'),
                command: () => this.appUpgradeModal.show()
            });
        }

        if (this.hasAdminRole()) {
            items.push({
                label: this.translate.instant('APP_INSTANCES.MANUAL_UPDATE.HEADER'),
                command: () => this.openVersionUpdateModal()
            });
        }

        if (appInstance.allowSshAccess) {
            items.push({
                label: this.translate.instant('APP_INSTANCE.SHELL'),
                command: () => this.onOpenShell()
            });
        }

        if (appInstance.allowLogAccess) {
            items.push(this.viewLogsMenuItem());
        }

        items.push({
            label: this.translate.instant('APP_INSTANCES.PAUSE'),
            command: () => this.scaleDownModal.show()
        });

        if (this.isAdminOrDomainAdmin()) {
            items.push(this.undeployMenuItem());
        }

        return items;
    }

    private getConfigUpdateMenuItems(appInstance: AppInstanceExtended): MenuItem[] {
        const items: MenuItem[] = [];

        if (appInstance.configFileRepositoryRequired) {
            items.push({
                label: this.translate.instant('APP_INSTANCE.UPDATE_CONFIG_GIT_BUTTON'),
                command: () => this.getConfigurationGitModal()
            });
        }

        if (appInstance.configUpdateWizardTemplate?.template?.components?.length > 0) {
            items.push({
                label: this.translate.instant('APP_INSTANCE.UPDATE_CONFIG_FORM_BUTTON'),
                command: () => this.getConfigurationFormModal()
            });
        }

        return items;
    }

    private getPausedStateMenuItems(): MenuItem[] {
        const items: MenuItem[] = [];

        items.push({
            label: this.translate.instant('APP_INSTANCES.RESUME'),
            command: () => this.scaleUp()
        });

        if (this.isAdminOrDomainAdmin()) {
            items.push(this.undeployMenuItem());
        }

        return items;
    }

    private getValidationFailedStateMenuItems(): MenuItem[] {
        const items: MenuItem[] = [];

        if (this.isAdminOrDomainAdmin()) {
            items.push(
                this.redeployMenuItem(),
                this.removeMenuItem()
            );
        }

        return items;
    }

    private getFailureStateMenuItems(appInstance: AppInstanceExtended): MenuItem[] {
        const items: MenuItem[] = [];
        items.push({
            label: this.translate.instant('APP_INSTANCE.UPDATE_CONFIG_FORM_BUTTON'),
            command: () => this.getConfigurationFormModal()
        });
        if (this.isAdminOrDomainAdmin()) {
            items.push(this.redeployMenuItem());
        }

        items.push({
            label: this.translate.instant('APP_INSTANCE.CHECK_STATUS_BUTTON'),
            command: () => this.checkStatus()
        });

        if (appInstance.allowLogAccess) {
            items.push(this.viewLogsMenuItem());
        }

        if (this.isAdminOrDomainAdmin()) {
            items.push(this.removeMenuItem());
        }

        return items;
    }

    private isAdminOrDomainAdmin(): boolean {
        return this.hasAdminRole() || this.hasDomainAdminRole();
    }

    private viewLogsMenuItem(): MenuItem {
        return {
            label: this.translate.instant('APP_INSTANCE.VIEW_LOGS'),
            command: () => {
                this.router.navigate([this.router.url + '/logs']);
            }
        };
    }

    private undeployMenuItem(): MenuItem {
        return {
            label: this.translate.instant('APP_INSTANCE.UNDEPLOY_BUTTON'),
            command: () => this.undeployModal.show()
        };
    }

    private redeployMenuItem(): MenuItem {
        return {
            label: this.translate.instant('APP_INSTANCE.REDEPLOY_BUTTON'),
            command: () => this.redeployConfirmModal.show()
        };
    }

    private removeMenuItem(): MenuItem {
        return {
            label: this.translate.instant('APP_INSTANCE.REMOVE_BUTTON'),
            command: () => this.removeConfirmModal.show()
        };
    }

    hasDomainAdminRole(): boolean {
        return this.authService.hasRole('ROLE_DOMAIN_ADMIN');
    }

    hasAdminRole(): boolean {
        return this.authService.hasRole('ROLE_SYSTEM_ADMIN');
    }
}
