import {Component, OnDestroy, OnInit} from '@angular/core';
import {AppConfigService, ChangelogService} from '../../service';
import {GitInfo} from '../../model/gitinfo';
import { RecaptchaVisibilityService } from '../../service/recaptcha-visibility.service';
import { ConfigurationService } from '../../service/configuration.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
    selector: 'app-about',
    templateUrl: './about.component.html',
    styleUrls: ['./about.component.css'],
    standalone: false
})
export class AboutComponent implements OnInit, OnDestroy {

    public gitInfo: GitInfo;

    public showChangelog = true;

    public aboutPageContent: SafeHtml;

    public enableCustomAboutPage: boolean;

    constructor(private changelogService: ChangelogService,
                private appConfigService: AppConfigService,
                private configurationService: ConfigurationService,
                private sanitizer: DomSanitizer,
            private readonly recaptcha: RecaptchaVisibilityService) {
    }

    ngOnInit() {
        this.recaptcha.showBadge();
        if (this.appConfigService.getShowGitInfo()) {
            this.changelogService.getGitInfo().subscribe(info => this.gitInfo = info);
        }
        this.configurationService.getConfiguration().subscribe(
            configuration => {
                this.showChangelog = configuration?.showChangelog === undefined ? true : configuration.showChangelog;
                this.enableCustomAboutPage = configuration?.enableCustomAboutPage === true;
                this.aboutPageContent = this.trustHtml(configuration?.aboutPageContent);
            },
            () => {
                this.showChangelog = true;
                this.enableCustomAboutPage = false;
                this.aboutPageContent = null;
            }
        );
    }

    ngOnDestroy(): void {
        this.recaptcha.hideBadge();
    }

    private trustHtml(content: string): SafeHtml {
        return content ? this.sanitizer.bypassSecurityTrustHtml(content) : null;
    }
}
