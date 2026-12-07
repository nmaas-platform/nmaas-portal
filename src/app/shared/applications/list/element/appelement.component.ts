import {Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild, ViewEncapsulation} from '@angular/core';
import {AppConfigService, AppImagesService} from '../../../../service';
import {RateComponent} from '../../../rate';
import {DefaultLogo} from '../../../../directive/defaultlogo.directive';

import {SecurePipe} from '../../../../pipe';
import {Router} from '@angular/router';
import {AppInstallModalComponent} from '../../../modal/appinstall';
import {AuthService} from '../../../../auth/auth.service';
import {TranslateService} from '@ngx-translate/core';
import {AppDescription} from '../../../../model/app-description';
import {Domain} from '../../../../model/domain';
import {ApplicationBase} from '../../../../model/application-base';
import {BundleService} from '../../../../service/bundle.service';
import {ModalComponent} from '../../../modal';
import {Bundle} from '../../../../model/bundle';
import {BundleDescription} from "../../../../model/bundle-description";

@Component({
    selector: 'nmaas-applist-element',
    providers: [DefaultLogo, RateComponent, AppImagesService, SecurePipe, AppInstallModalComponent],
    templateUrl: './appelement.component.html',
    styleUrls: ['./appelement.component.css'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
export class AppElementComponent implements OnInit, OnChanges {

    public defaultTooltipOptions = {
        'display': true,
        'placement': 'bottom',
        'show-delay': '50',
        'theme': 'dark'
    };

    @Input()
    public app: ApplicationBase;

    @Input()
    public selected: boolean;

    @Input()
    public domainId: number;

    @Input()
    public domain: Domain;

    @Input()
    public showSubscribed: boolean;

    public isInBundle:boolean;

    selectedBundleId?: number = 1;

    protected bundles: Bundle[] = []

    protected selectedBundle: Bundle;

    @ViewChild(AppInstallModalComponent)
    public readonly modal: AppInstallModalComponent;

    @ViewChild('bundleModal')
    protected readonly bundlesModal: ModalComponent;

    public showAppInList = true;

    constructor(public appImagesService: AppImagesService,
                public appConfigService: AppConfigService,
                public router: Router,
                public authService: AuthService,
                public translate: TranslateService,
                private readonly bundleService: BundleService) {
    }

    ngOnInit() {
        this.selected ??= false;
        if (this.domain) {
            this.showAppInList = this.isApplicationEnabledInDomain();
        }
        this.bundleService.isAppInBundle(this.app.id).subscribe((exists:boolean)=>{
            this.isInBundle = exists;
            console.log("Is in bundle",this.isInBundle);
            if(exists) this.loadBundles();
        })
    }

    private loadBundles(){
        this.bundleService.getAllByApplicationRaw(this.app.id).subscribe((bundles:Bundle[])=>{
            this.bundles = bundles;
            this.selectedBundle = this.bundles[0];
            console.log("Bundles",this.bundles);
        })
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (this.domain) {
            this.defaultTooltipOptions.display = !this.isApplicationEnabledInDomain();
            this.showAppInList = this.isApplicationEnabledInDomain();
        }
    }

    public showDeployButton(): boolean {
        return this.domainId !== this.appConfigService.getNmaasGlobalDomainId() &&
            !this.authService.hasDomainRole(this.domainId, 'ROLE_GUEST') &&
            !this.authService.hasDomainRole(this.domainId, 'ROLE_USER');
    }

    public getDescription(): AppDescription {
        return this.app.descriptions.find(val => val.language === this.translate.getCurrentLang());
    }

    public isApplicationEnabledInDomain(): boolean {
        return this.domain.applicationStatePerDomain.find(value => value.applicationBaseId === this.app.id).enabled || false
    }
    protected showBundlesModal():void{
        this.selectedBundleId = this.bundles[0]?.id;
        this.bundlesModal.show();
    }

    public getBundleAppDescription(app: ApplicationBase): AppDescription {
        return app.descriptions?.find(
            val => val.language === this.translate.getCurrentLang()
        ) || app.descriptions?.find(
            val => val.language === 'en'
        );
    }

    private getAvailableDescLanguages(){
        return this.selectedBundle.descriptions.map(d => d.language);
    }

    getBundleDescription(bundleId: number): BundleDescription {
        const bundle = this.bundles.find(b => b.id === bundleId);

        if (bundle) {
            if (bundle.descriptions.some(d => d.language === this.translate.getCurrentLang())) {
                return bundle.descriptions.find(d => d.language === this.translate.getCurrentLang());
            } else {
                return bundle.descriptions.find(d => d.language === 'en');
            }
        }

        return null;
    }
}
