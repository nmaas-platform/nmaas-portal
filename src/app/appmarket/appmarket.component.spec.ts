import { TestBed, waitForAsync } from '@angular/core/testing';
import { AppMarketComponent } from './appmarket.component';
import {provideRouter, RouterOutlet} from '@angular/router';
import {ServiceUnavailableService} from '../service-unavailable/service-unavailable.service';
import {
  MissingTranslationHandler,
  TranslateLoader,
  TranslateModule,
  TranslateService
} from '@ngx-translate/core';
import {CustomMissingTranslationService} from '../i18n/custommissingtranslation.service';
import {InternationalizationService} from '../service/internationalization.service';
import {AppConfigService, ConfigurationService} from '../service';
import {EMPTY, Observable, of} from 'rxjs';
import {Configuration} from '../model/configuration';
import {Language} from '../model/language';
import {Component} from '@angular/core';
import {AuthService, DomainRoles} from '../auth/auth.service';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

export class MockAuthService {

  public loginUsingSsoService: boolean;

  private getToken(): string {
    return String('');
  }

  public getUsername(): string {
    return String('admin')
  }

  public hasRole(name: string): boolean {
    return false;
  }

  public hasDomainRole(domainId: number, name: string): boolean {
    return false;
  }

  public getRoles(): string[] {
    return [];
  }

  public getDomains(): number[] {
    return [];
  }

  public logout(): void {
  }

  public isLogged(): boolean {
    const token = this.getToken();
    return token !== '';

  }
}

class MockServiceUnavailableService {
  public isServiceAvailable: boolean;

  public validateServicesAvailability() {
    this.isServiceAvailable = true;
  }
}

class MockConfigurationService {

  public getApiUrl(): string {
    return 'http://localhost/api';
  }

  public getConfiguration(): Observable<Configuration> {
    return EMPTY;
  }

  public updateConfiguration(configuration: Configuration): Observable<any> {
    return EMPTY;
  }

}

class MockInternationalizationService {
  public updateRequiredFlag = false;

  public saveLanguageContent(language: Language): Observable<any> {
      return EMPTY;
  }

  public getAllSupportedLanguages(): Observable<Language[]> {
    return EMPTY;
  }

  public getLanguage(language: string): Observable<Language> {
    return EMPTY;
  }

  public changeSupportedLanguageState(language: Language): Observable<any> {
    return EMPTY;
  }

  public getEnabledLanguages(): Observable<string[]> {
    return EMPTY;
  }

  private getInternationalizationUrl(): string {
    return '';
    }

  public setUpdateRequiredFlag(flag: boolean) {
      this.updateRequiredFlag = flag;
    }

  public shouldUpdate(): boolean {
      return this.updateRequiredFlag;
    }
}

class MockAppConfigService {
  config: any;

  public getApiUrl(): string {
    return '';
  }

  public getNmaasGlobalDomainId(): number {
    return 0;
  }

  public getHttpTimeout(): number {
    return 10000;
  }

  public getShowGitInfo(): boolean {
    return false;
  }

  public getShowChangelog(): boolean {
    return false;
  }
}

@Component({
    selector: 'app-navbar',
    template: '<p>Mock app-navbar Component</p>',
    standalone: false
})
class MockAppNavbar {}

@Component({
    selector: 'modal-test-instance',
    template: '<p>Mock test instance modal</p>',
    standalone: false
})
class MockTestInstanceModal {}

@Component({
    selector: 'modal-guest-user',
    template: '<p>Mock guest user modal</p>',
    standalone: false
})
class MockGuestUserModal {}

@Component({
    selector: 'modal-provide-ssh-key',
    template: '<p>Mock guest user modal</p>',
    standalone: false
})
class MockProvideSshKeyModal {}

describe('Component: AppMarket', () => {
  let component: AppMarketComponent;
  let fixture: any;

  beforeEach(waitForAsync(() => {
    const authUserSpy = jasmine.createSpyObj('AuthService', ['getDomainRoles', 'hasRole']);
    authUserSpy.getDomainRoles.and.returnValue(new Map<number, DomainRoles>());
    authUserSpy.hasRole.and.returnValue(false);

    TestBed.configureTestingModule({
    declarations: [
        AppMarketComponent,
        MockAppNavbar,
        MockTestInstanceModal,
        MockGuestUserModal,
        MockProvideSshKeyModal,
    ],
    imports: [RouterOutlet,
        TranslateModule.forRoot({
            missingTranslationHandler: {
                provide: MissingTranslationHandler,
                useClass: CustomMissingTranslationService
            },
            loader: {
                provide: TranslateLoader,
                useClass: TranslateFakeLoader
            }
        })],
    providers: [
        provideRouter([]),
        { provide: ServiceUnavailableService, useClass: MockServiceUnavailableService },
        { provide: AppConfigService, useClass: MockAppConfigService },
        { provide: AuthService, useValue: authUserSpy },
        { provide: ConfigurationService, useClass: MockConfigurationService },
        { provide: InternationalizationService, useClass: MockInternationalizationService },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting()
    ]
})
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AppMarketComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create an instance', () => {
    expect(component).toBeTruthy();
  });

  it('nav bar should be mocked', () => {
    const nav: HTMLElement = fixture.nativeElement.querySelector('p');
    expect(nav.textContent).toContain('Mock');
  })
});
