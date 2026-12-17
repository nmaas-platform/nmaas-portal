import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {ProfileService} from '../../service/profile.service';
import {User} from '../../model';
import {BaseComponent} from '../../shared/common/basecomponent/base.component';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import {ContentDisplayService} from '../../service/content-display.service';
import {InternationalizationService} from '../../service/internationalization.service';
import {UserService} from '../../service';
import {Router} from '@angular/router';
import {ComponentMode} from '../../shared';
import { UserDetailsComponent } from '../../shared/users/details/userdetails.component';
import { PreferencesComponent } from '../../shared/users/preferences/preferences.component';
import { UserPrivilegesComponent } from '../../shared/users/privileges/userprivileges.component';
import { SshKeysComponent } from '../../shared/users/ssh-keys/ssh-keys.component';
import { AccessTokensComponent } from '../../shared/users/access-token/access-tokens.component';
import { AiModelSettingsComponent } from '../../shared/users/ai-model-settings/ai-model-settings.component';
import { McpServersComponent } from '../../shared/users/mcp-servers/mcp-servers.component';

@Component({
    selector: 'app-profile',
    templateUrl: './profile.component.html',
    styleUrls: ['./profile.component.css'],
    imports: [UserDetailsComponent, PreferencesComponent, UserPrivilegesComponent, SshKeysComponent, AccessTokensComponent, AiModelSettingsComponent, McpServersComponent, TranslatePipe]
})
export class ProfileComponent extends BaseComponent implements OnInit {

  private static readonly SCROLL_RETRY_INTERVAL_MS = 100;
  private static readonly MAX_SCROLL_ATTEMPTS = 30;

  public user: User;
  public errorMessage: string;
  public userDetailsMode: ComponentMode = ComponentMode.VIEW;
  public userPreferencesMode: ComponentMode = ComponentMode.VIEW;

  constructor(protected profileService: ProfileService,
              private translate: TranslateService,
              private contentService: ContentDisplayService,
              private router: Router,
              public userService: UserService,
              private languageService: InternationalizationService,
              private route: ActivatedRoute) {
      super();
  }

  ngOnInit() {
    this.profileService.getOne().subscribe((user) => {
      this.user = user
    });
    this.route.fragment.subscribe(fragment => {
      if (fragment) {
        this.scrollToAnchor(fragment);
      }
    });
  }

  /**
   * Scrolls the page to the element with the given id. The target section may
   * render asynchronously (e.g. the AI model settings section waits for the
   * portal configuration), so the scroll is retried for a limited time until
   * the element becomes available.
   */
  private scrollToAnchor(fragment: string, attempt: number = 1): void {
    const element = document.getElementById(fragment);
    if (element) {
      element.scrollIntoView({behavior: 'smooth', block: 'start'});
      return;
    }
    if (attempt < ProfileComponent.MAX_SCROLL_ATTEMPTS) {
      setTimeout(() => this.scrollToAnchor(fragment, attempt + 1), ProfileComponent.SCROLL_RETRY_INTERVAL_MS);
    }
  }

  public onRefresh() {
    this.profileService.getOne().subscribe((user) => {
        this.user = user;
        this.onModeChange();
        this.errorMessage = undefined;
    });
  }

  public onPreferencesRefresh() {
    this.profileService.getOne().subscribe((user) => {
      this.user = user;
      this.userPreferencesMode = (this.userPreferencesMode === ComponentMode.VIEW ? ComponentMode.EDIT : ComponentMode.VIEW);
      this.errorMessage = undefined;
    });
  }

  public onModeChange() {
      this.userDetailsMode = (this.userDetailsMode === ComponentMode.VIEW ? ComponentMode.EDIT : ComponentMode.VIEW);
  }

  public onSave($event) {
    const user: User = $event;

    if (!!user && user.id) {
      this.updateUser(user.id, user);
    }
  }

  public updateUser(userId: number, user: User): void {
    this.userService.updateUser(userId, user).subscribe({
        next: result => {
          this.userDetailsMode = ComponentMode.VIEW;
          this.userPreferencesMode = ComponentMode.VIEW;
          this.errorMessage = undefined;
        },
        error: error => {
          this.userDetailsMode = ComponentMode.EDIT;
          this.userPreferencesMode = ComponentMode.EDIT;
          this.errorMessage = error.message;
        }
    })
  }
}
