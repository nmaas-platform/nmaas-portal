import {Component, OnDestroy, OnInit} from '@angular/core';
import {AppConfigService, ChangelogService} from '../../service';
import {GitInfo} from '../../model/gitinfo';
import { RecaptchaVisibilityService } from '../../service/recaptcha-visibility.service';
import { FormsModule } from '@angular/forms';
import { ChangelogComponent } from '../changelog/changelog.component';
import { ContactComponent } from '../contact/contact.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-about',
    templateUrl: './about.component.html',
    styleUrls: ['./about.component.css'],
    imports: [FormsModule, ChangelogComponent, ContactComponent, TranslatePipe]
})
export class AboutComponent implements OnInit, OnDestroy {

    public gitInfo: GitInfo;

    constructor(private readonly changelogService: ChangelogService,
                private readonly appConfigService: AppConfigService,
            private readonly recaptcha: RecaptchaVisibilityService) {
    }

    ngOnInit() {
        this.recaptcha.showBadge();
        if (this.appConfigService.getShowGitInfo()) {
            this.changelogService.getGitInfo().subscribe(info => this.gitInfo = info);
        }
    }

    ngOnDestroy(): void {
        this.recaptcha.hideBadge();
    }
}
