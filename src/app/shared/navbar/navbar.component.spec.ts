import {ComponentFixture, TestBed, waitForAsync} from '@angular/core/testing';

import {NavbarComponent} from './navbar.component';
import { TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {of} from 'rxjs';
import {RouterLink, provideRouter} from '@angular/router';
import {AuthService} from '../../auth/auth.service';
import {DomainService} from '../../service';
import {Component, Directive, Input} from '@angular/core';
import {InternationalizationService} from '../../service/internationalization.service';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import {DatePipe} from '@angular/common';
import {UserDataService} from '../../service/userdata.service';
import {MessageService} from '@openng/optimus-ui/api';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

@Component({
    selector: 'nmaas-domain-filter',
    template: '<p>Mock nmaas-domain-filter Component</p>',
    imports: [RouterLink]
})
class MockDomainFilter {
}

@Component({
    selector: 'app-modal-notification-send',
    template: '<p>Mock modal</p>',
    imports: [RouterLink]
})
class MockNotificationSendModalComponent {
}

@Directive({ selector: '[roles]' })
class MockRolesDirective {
    @Input()
    public roles: string[] = []
}

describe('NavbarComponent_Shared', () => {
    let component: NavbarComponent;
    let fixture: ComponentFixture<NavbarComponent>;

    let userDataService: UserDataService;

    beforeEach(waitForAsync(() => {
        const mockDomainService = jasmine.createSpyObj(['getGlobalDomainId']);
        mockDomainService.getGlobalDomainId.and.returnValue(1);
        const mockLanguageService = jasmine.createSpyObj(['getEnabledLanguages', 'shouldUpdate']);
        mockLanguageService.getEnabledLanguages.and.returnValue(of(['en', 'fr', 'pl']));
        mockLanguageService.shouldUpdate.and.returnValue(false);
        const mockAuthService = jasmine.createSpyObj(['isLogged', 'hasRole', 'getDomains', 'getRoles', 'loadUser', 'refreshUserRoles']);
        mockAuthService.isLogged.and.returnValue(false);
        mockAuthService.hasRole.and.returnValue(false);
        mockAuthService.getDomains.and.returnValue([]);
        mockAuthService.getRoles.and.returnValue([]);
        mockAuthService.refreshUserRoles.and.returnValue();
        const mockUserDataService = jasmine.createSpyObj(['selectedDomainId'])
        mockUserDataService.selectedDomainId.and.returnValue(1)

        TestBed.configureTestingModule({
    imports: [TranslateModule.forRoot({
            loader: {
                provide: TranslateLoader,
                useClass: TranslateFakeLoader
            }
        }),
        RouterLink, NavbarComponent,
        MockRolesDirective,
        MockDomainFilter,
        MockNotificationSendModalComponent],
    providers: [
        { provide: DomainService, useValue: mockDomainService },
        { provide: InternationalizationService, useValue: mockLanguageService },
        { provide: AuthService, useValue: mockAuthService },
        { provide: UserDataService, useValue: userDataService },
        { provide: MessageService, useValue: jasmine.createSpyObj('MessageService', ['add', 'clear']) },
        provideRouter([]),
        DatePipe,
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting()
    ]
}).compileComponents().then((result) => {
          console.log(result);
        });
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(NavbarComponent);
        component = fixture.componentInstance;
        // future use
        // spyOn(languageService, 'getEnabledLanguages').and.returnValue(of(['en', 'fr', 'pl']));
        // spyOn(languageService, 'shouldUpdate').and.returnValue(false);
        // spyOn(domainService, 'getGlobalDomainId').and.returnValue(1);
        // spyOn(authService, 'isLogged').and.returnValue(false);
        // spyOn(authService, 'hasRole').and.returnValue(false);
        // spyOn(authService, 'getDomains').and.returnValue([]);
        // spyOn(authService, 'getRoles').and.returnValue([]);
        component.useLanguage('en');
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should change language', () => {
        component.useLanguage('fr');
        expect(component.getCurrent()).toBe('fr');
    })
});
