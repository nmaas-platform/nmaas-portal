import {Component, OnInit} from '@angular/core';
import {BaseComponent} from '../../../../shared/common/basecomponent/base.component';
import {Router} from '@angular/router';
import {ConfigurationService, DomainService} from '../../../../service';
import {Configuration} from '../../../../model/configuration';
import {InternationalizationService} from '../../../../service/internationalization.service';
import {Language} from '../../../../model/language';
import {ToastContainerComponent, ToastMode} from '../../../../shared/toast-container/toast-container.component';
import {Domain} from '../../../../model/domain';



@Component({
    selector: 'app-configurationdetails',
    templateUrl: './configurationdetails.component.html',
    styleUrls: ['./configurationdetails.component.css'],
    standalone: false
})
export class ConfigurationDetailsComponent extends BaseComponent implements OnInit {

    public errorMsg: string;
    public configuration: Configuration;
    public languages: Language[];
    public domainForSsoUsers: Domain[];

    public readonly defaultLandingPageContent: string = `<style>
    .nmaas-landing-hero {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 60vh;
        text-align: center;
        padding: 0 10%;
    }
    .nmaas-landing-hero h1 {
        color: var(--p-text-0);
        font-size: 2.5rem;
    }
    .nmaas-landing-hero p {
        color: var(--p-text-0);
        font-size: 1.25rem;
        max-width: 40rem;
    }
    .nmaas-landing-hero a {
        display: inline-block;
        margin-top: 2rem;
        padding: 10px 20px;
        border-radius: 30px;
        background: #E9A143;
        color: #ffffff;
        font-weight: bold;
        text-decoration: none;
    }
</style>
<div class="nmaas-landing-hero">
    <h1>Welcome to the nmaas Platform</h1>
    <p>Organization of online hands-on exercises made easy with the nmaas Platform.</p>
    <a href="https://vlab.docs.nmaas.eu/">Learn more</a>
</div>`;

    public readonly defaultAboutPageContent: string = `<h2>Contact</h2>
<p>If you have any questions about this nmaas instance, you can reach us through the mailing lists:</p>
<ul>
    <li>
        <p><a href="https://lists.geant.org/sympa/info/nmaas-announce">nmaas-announce</a> - announcements about new features</p>
    </li>
    <li>
        <p><a href="https://lists.geant.org/sympa/info/nmaas-users">nmaas-users</a> - discussions between users</p>
    </li>
</ul>
<span>Replace this section with your own contact details.</span>`;

    constructor(private router: Router,
                private configurationService: ConfigurationService,
                private languageService: InternationalizationService,
                private toast: ToastContainerComponent,
                private domainService: DomainService) {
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
        this.configurationService.getConfiguration().subscribe(
            value => {
                this.configuration = value;
                if (this.configuration.showChangelog === undefined) {
                    this.configuration.showChangelog = true;
                }
            },
            err => this.errorMsg = err.message);
    }

    public save(): void {

        this.configurationService.updateConfiguration(this.configuration).subscribe(
            () => {
                this.update()
                this.toast.show('TOAST.SUCCESS.SETTINGS', ToastMode.SUCCESS, 'TOAST.SUCCESS_HEADER')
            },
            err => {
                this.errorMsg = err.message
                this.toast.show('TOAST.ERROR.SETTINGS', ToastMode.DANGER, 'TOAST.ERROR_HEADER')
            }
        );
    }

    public addEmailEntry(): void {
        const arrLength = this.configuration.appInstanceFailureEmailList.length;
        if (arrLength === 0 || this.configuration.appInstanceFailureEmailList[arrLength - 1] !== '') {
            const res = this.configuration.appInstanceFailureEmailList.push('');
            console.log(res);
        }
    }

    public onEnableCustomLandingPageChange(): void {
        if (this.configuration?.enableCustomLandingPage && !this.configuration.landingPageContent) {
            this.configuration.landingPageContent = this.defaultLandingPageContent;
        }
    }

    public onEnableCustomAboutPageChange(): void {
        if (this.configuration?.enableCustomAboutPage && !this.configuration.aboutPageContent) {
            this.configuration.aboutPageContent = this.defaultAboutPageContent;
        }
    }

    public removeEmailEntry(email: string): void {
        this.configuration.appInstanceFailureEmailList = this.configuration.appInstanceFailureEmailList.filter(e => e !== email)
    }

    trackByFn(index: any, item: any) {
        return index;
    }

}
