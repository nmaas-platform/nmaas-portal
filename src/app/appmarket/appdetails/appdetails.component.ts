// angular
import {Component, OnInit, ViewChild} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {Observable} from 'rxjs';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
// pipes/components
import {RateComponent} from '../../shared/rate';
import {CommentsComponent} from '../../shared/comments';
import {AppInstallModalComponent} from '../../shared/modal/appinstall';
// services
import {AppConfigService, AppImagesService, AppsService, DomainService} from '../../service';
import {AppSubscriptionsService} from '../../service/appsubscriptions.service';
import {UserDataService} from '../../service/userdata.service';
import {AuthService} from '../../auth/auth.service';
// model
import {AppSubscription} from '../../model';
import {Role} from '../../model/userrole';
import {ApplicationState} from '../../model/application-state';
import {Domain} from '../../model/domain';
import {AppDescription} from '../../model/app-description';
import {ApplicationBase} from '../../model/application-base';
import {Bundle} from "../../model/bundle";
import {ModalComponent} from "../../shared";
import {BundleDescription} from "../../model/bundle-description";
import {BundleService} from "../../service/bundle.service";
import { Tooltip } from '@openng/optimus-ui/tooltip';
import { MarkdownComponent } from 'ngx-markdown';
import { ScreenshotsComponent } from '../../shared/screenshots/screenshots.component';
import { AppInstallModalComponent as AppInstallModalComponent_1 } from '../../shared/modal/appinstall/appinstallmodal.component';
import { ModalComponent as ModalComponent_1 } from '../../shared/modal/modal.component';
import { Bind } from '@openng/optimus-ui/bind';
import { Tabs, TabList, Tab, TabPanels, TabPanel } from '@openng/optimus-ui/tabs';
import { Ripple } from '@openng/optimus-ui/ripple';
import { SecurePipe } from '../../pipe/secure.pipe';


@Component({
    selector: 'nmaas-appdetails',
    templateUrl: './appdetails.component.html',
    styleUrls: ['./appdetails.component.css'],
    imports: [Tooltip, RouterLink, MarkdownComponent, ScreenshotsComponent, AppInstallModalComponent_1, ModalComponent_1, Bind, Tabs, TabList, Ripple, Tab, TabPanels, TabPanel, TranslatePipe, SecurePipe]
})
export class AppDetailsComponent implements OnInit {

    public defaultTooltipDisabled = false;
    numberOfScreenshots;

    protected state = 0;

    @ViewChild(AppInstallModalComponent)
    public readonly appInstallModal: AppInstallModalComponent;

    @ViewChild(CommentsComponent, {static: true})
    public readonly comments: CommentsComponent;

    @ViewChild(RateComponent)
    public readonly appRate: RateComponent;

    public isInBundle = false;
    protected bundles: Bundle[] = [];
    public selectedBundleId?: number;

    @ViewChild('bundleModal')
    protected readonly bundlesModal: ModalComponent;

    public appId: number;
    public app: ApplicationBase;
    public activeVersions: string[] = [];
    public subscribed: boolean;
    public domainId: number;
    public active = false;
    public versionVisible = false;
    public domain: Domain;

    private static compareVersions(a: string, b: string): number {
        const versionA = a.split('.').map(Number);
        const versionB = b.split('.').map(Number);
        if (versionA < versionB) {
            return 1;
        }
        if (versionA > versionB) {
            return -1;
        }
        return 0;
    }

    constructor(readonly appsService: AppsService,
                readonly appSubsService: AppSubscriptionsService,
                public appImagesService: AppImagesService,
                readonly userDataService: UserDataService,
                readonly appConfig: AppConfigService,
                readonly authService: AuthService,
                readonly translate: TranslateService,
                readonly domainService: DomainService,
                readonly router: Router,
                readonly route: ActivatedRoute,
                private readonly bundleService: BundleService) {
    }

    ngOnInit() {
        this.route.params.subscribe(params => {
            this.appId = +params['id'];
            this.appsService.getApplicationBase(this.appId).subscribe({
                next: application => {
                    this.app = application;
                    this.active = application.versions.some(version => this.getStateAsString(version.state) === 'ACTIVE');
                    this.activeVersions = application.versions
                        .filter(version => this.getStateAsString(version.state) === 'ACTIVE')
                        .map(version => version.version)
                        .sort(AppDetailsComponent.compareVersions)

                    // required for the tooltip to appear correctly
                    this.userDataService.selectedDomainId.subscribe((domainId) => this.updateDomainSelection(domainId));
                },
                error: err => {
                    console.error(err);
                    if (err.statusCode && (err.statusCode === 404 || err.statusCode === 401 || err.statusCode === 403)) {
                        this.router.navigateByUrl('/notfound');
                    }
                }
            });
        });
        this.bundleService.isAppInBundle(this.appId).subscribe((exists: boolean) => {
            this.isInBundle = exists;
            if (exists) {
                this.loadBundles();
            }
        });
    }

    private loadBundles(): void {
        this.bundleService.getAllByApplicationRaw(this.appId).subscribe((bundles: Bundle[]) => {
            this.bundles = bundles;
        });
    }

    public showBundlesModal(): void {
        this.selectedBundleId = this.bundles[0]?.id;
        this.bundlesModal.show();
    }

    public getBundleDescription(bundleId: number): BundleDescription {
        const bundle = this.bundles.find(b => b.id === bundleId);

        if (!bundle) {
            return null;
        }

        return bundle.descriptions.find(d => d.language === this.translate.getCurrentLang())
            ?? bundle.descriptions.find(d => d.language === 'en');
    }

    public onRateChanged(): void {
        this.appRate.refresh();
    }

    protected updateDomainSelection(domainId: number): void {
        console.log('selected domainId:' + domainId);
        this.domainId = domainId;

        if (this.appId === undefined) {
            return;
        }

        let result: Observable<any>;
        if (domainId === undefined || domainId === 0 || this.appConfig.getNmaasGlobalDomainId() === domainId) {
            result = this.appSubsService.getAllByApplication(this.appId);
            result.subscribe({ next: () => this.subscribed = false });

            this.domain = undefined;
        } else {
            result = this.appSubsService.getSubscription(this.appId, domainId);
            result.subscribe({
                next: (appSub: AppSubscription) => this.subscribed = appSub.active,
                error: () => this.subscribed = false
            });

            this.domainService.getOne(this.domainId).subscribe(d => {
                this.domain = d;
                this.defaultTooltipDisabled = this.isApplicationEnabledInDomain();
            });
        }
    }

    public subscribe(): void {
        if (this.isSubscriptionAllowed()) {
            console.log('Subscribe appId=' + this.appId + ' to domainId=' + this.domainId);
            this.appSubsService.subscribe(this.domainId, this.appId).subscribe(() => this.subscribed = true);
        }
    }

    public unsubscribe(): void {
        if (this.isSubscriptionAllowed()) {
            console.log('Unsubscribe appId=' + this.appId + ' from domainId=' + this.domainId);
            this.appSubsService.unsubscribe(this.domainId, this.appId).subscribe(() => this.subscribed = false);
        }
    }

    public isSubscriptionAllowed(): boolean {
        if (this.domainId === undefined || this.domainId === this.appConfig.getNmaasGlobalDomainId()) {
            return false;
        }

        return this.authService.hasRole(Role[Role.ROLE_SYSTEM_ADMIN])
            || this.authService.hasDomainRole(this.domainId, Role[Role.ROLE_DOMAIN_ADMIN])
            || this.authService.hasDomainRole(this.domainId, Role[Role.ROLE_GROUP_DOMAIN_ADMIN]);
    }

     public isBulkDeploymentAllowed(): boolean {
        if (this.domainId === this.appConfig.getNmaasGlobalDomainId()) {
           return this.authService.hasRole(Role[Role.ROLE_SYSTEM_ADMIN])
            || this.authService.hasRole(Role[Role.ROLE_GROUP_MANAGER]);
        }
        else return false
       
    }

    public isApplicationEnabledInDomain(): boolean {
        if (!this.domain || this.domainId === this.appConfig.getNmaasGlobalDomainId()) {
            return false;
        }
        const appStatus = this.domain.applicationStatePerDomain.find(value => value.applicationBaseId === this.app.id);
        if (!appStatus) {
            return false;
        }
        return appStatus.enabled;
    }

    public getDescription(): AppDescription {
        if (this.app === undefined) {
            return;
        }
        return this.app.descriptions.find(val => val.language === this.translate.getCurrentLang());
    }

    public getBundleAppDescription(app: ApplicationBase): AppDescription {
        return app.descriptions?.find(
            val => val.language === this.translate.getCurrentLang()
        ) || app.descriptions?.find(
            val => val.language === 'en'
        );
    }

    protected navigateToBundleApp(appId: number): void {
        this.bundlesModal.hide();
        this.router.navigate(['/apps', appId]);
    }

    public onAppLogoError(event: Event): void {
        (event.target as HTMLImageElement).src = 'assets/images/app-logo-example.png';
    }

    public getPathUrl(id: number): string {
        if (id != null && !Number.isNaN(id)) {
            return '/apps/' + id + '/rate/my';
        } else {
            return '';
        }
    }

    public getStateAsString(state: any): string {
        return typeof state === 'string' && Number.isNaN(Number(state.toString())) ? state : ApplicationState[state];
    }

    public getValidLink(url: string): string {
        if (url == null) {
            return;
        }
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            return '//' + url;
        }
        return url;
    }

    public showVersions() {
        this.versionVisible = !this.versionVisible;
    }

    screenshots(number) {
        this.numberOfScreenshots = number;
    }

}
