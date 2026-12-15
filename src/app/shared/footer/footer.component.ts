import {Component, OnInit} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {AppConfigService, ChangelogService} from '../../service';
import {GitInfo} from '../../model/gitinfo';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import {AuthService} from '../../auth/auth.service';

@Component({
    selector: 'nmaas-footer',
    templateUrl: './footer.component.html',
    styleUrls: ['./footer.component.css'],
    imports: [RouterLink, TranslatePipe]
})

export class FooterComponent implements OnInit {

  public gitInfo: GitInfo;
  public landingProfile = '';
  public isLoggedIn  = false;
  darkMode;

  constructor(private readonly changelogService: ChangelogService, private readonly router: Router, private readonly authService: AuthService,
              public readonly appConfigService: AppConfigService, public readonly translate: TranslateService, private readonly appConfig: AppConfigService) {
  }

  ngOnInit() {
      this.updateDarkMode()
      const observer = new MutationObserver(() => this.updateDarkMode());
      observer.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['class']
      });

    this.isLoggedIn = this.authService.isLogged() ;
    if (this.appConfigService.getShowGitInfo()) {
        this.changelogService.getGitInfo().subscribe(info => this.gitInfo = info);
    }
    this.landingProfile = this.appConfig.getLandingProfile();
    console.log("Landing profile = ", this.landingProfile)
  }

  public moveToTop() {
    window.scroll({
      top: 0,
      left: 0,
      behavior: 'smooth'
    });
  }
    updateDarkMode() {
        this.darkMode = document.querySelector('html').classList.contains('dark-mode');
    }
}
