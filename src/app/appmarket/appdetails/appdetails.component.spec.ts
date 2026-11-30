/* tslint:disable:no-unused-variable */

import { TestBed, ComponentFixture, waitForAsync } from '@angular/core/testing';
import {AppDetailsComponent} from './appdetails.component';
import {provideRouter} from '@angular/router';
import {AppConfigService, AppImagesService, AppsService, DomainService} from '../../service';
import {Component, Input, NO_ERRORS_SCHEMA, Pipe, PipeTransform} from '@angular/core';
import { TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {AppSubscriptionsService} from '../../service/appsubscriptions.service';
import {UserDataService} from '../../service/userdata.service';
import {AuthService} from '../../auth/auth.service';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import {ActivatedRoute} from '@angular/router';
import {of} from 'rxjs';
import {ApplicationBase} from '../../model/application-base';
import {ApplicationState} from '../../model/application-state';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import {MarkdownModule} from 'ngx-markdown';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

@Pipe({
    name: 'secure',
    standalone: false
})
class SecurePipeMock implements PipeTransform {
    public name = 'secure';

    public transform(query: string, ...args: any[]): any {
        return query;
    }
}

@Component({
    selector: 'rate',
    template: '<p>Rate Mock</p>',
    standalone: false
})
class MockRateComponent {
    @Input()
    private readonly pathUrl: string;
    @Input()
    editable = false;
    @Input()
    short = false;
    @Input()
    showVotes = false;
}

@Component({
    selector: 'rating-extended',
    template: '<p>Rate Extended mock</p>',
    standalone: false
})
class MockRateExtendedComponent {
    @Input()
    private readonly pathUrl: string;
    @Input()
    editable = false;
    @Input()
    short = false;
    @Input()
    showVotes = false;
}

@Component({
    selector: 'comments',
    template: '<p>Mock comments component</p>',
    standalone: false
})
class MockCommentsComponent {
    @Input()
    readonly pathUrl: string;
}

@Component({
    selector: 'nmaas-modal-app-install',
    template: '<p>Nmaas modal app install mock</p>',
    standalone: false
})
class MockNmassModalAppInstallComponent {
    @Input()
    app: any;

    @Input()
    domain: any;
}

@Component({
    selector: 'screenshots',
    template: '<p>Screenchots Mock</p>',
    standalone: false
})
class MockScreenshotsComponent {
    @Input()
    readonly pathUrl: string;
}

describe('Component: AppDetails', () => {
    let component: AppDetailsComponent;
    let fixture: ComponentFixture<AppDetailsComponent>;

    const application: ApplicationBase = {
        id: 2,
        name: 'Oxidized',
        owner: '',
        license: null,
        licenseUrl: null,
        wwwUrl: null,
        sourceUrl: null,
        issuesUrl: null,
        nmaasDocumentationUrl: null,
        descriptions: [],
        tags: [
            {id: null, name: 'tag1'},
            {id: null, name: 'tag2'}
        ],
        versions: [
            {id: 1, version: "1.0.0",  state: ApplicationState.ACTIVE, appVersionId: 10},
            {id: 2, version: "1.1.0",  state: ApplicationState.NEW, appVersionId: 11}
        ],
        rate: null,
    };

    beforeEach(waitForAsync(() => {
        const appsServiceSpy = jasmine.createSpyObj('AppsService', ['getApplicationBase']);
        appsServiceSpy.getApplicationBase.and.returnValue(of(application));
        const appSubsServiceSpy = jasmine.createSpyObj('AppSubscriptionService', ['getAllByApplication', 'getSubscription', 'unsubscribe']);
        appSubsServiceSpy.getAllByApplication.and.returnValue(of([]));
        const appImagesServiceSpy = jasmine.createSpyObj('AppImagesService', ['getAppLogoUrl']);
        const appConfigSpy = jasmine.createSpyObj('AppConfigService', ['getNmaasGlobalDomainId', 'getApiUrl', 'getHttpTimeout']);
        appConfigSpy.getApiUrl.and.returnValue('http://localhost:9000/');
        appConfigSpy.getNmaasGlobalDomainId.and.returnValue(1);
        appConfigSpy.getHttpTimeout.and.returnValue(10000);
        const authServiceSpy = jasmine.createSpyObj('AuthService', ['hasRole', 'hasDomainRole']);
        const domainServiceSpy = jasmine.createSpyObj('DomainService', ['getOne']);

        TestBed.configureTestingModule({
    declarations: [
        AppDetailsComponent,
        SecurePipeMock,
        MockRateComponent,
        MockCommentsComponent,
        MockNmassModalAppInstallComponent,
        MockRateExtendedComponent,
        MockScreenshotsComponent
    ],
    schemas: [NO_ERRORS_SCHEMA],
    imports: [MarkdownModule.forRoot(),
        TranslateModule.forRoot({
            loader: {
                provide: TranslateLoader,
                useClass: TranslateFakeLoader
            }
        })],
    providers: [
        provideRouter([]),
        { provide: AppConfigService, useValue: appConfigSpy },
        UserDataService,
        { provide: AppsService, useValue: appsServiceSpy },
        { provide: AppSubscriptionsService, useValue: appSubsServiceSpy },
        { provide: AppImagesService, useValue: appImagesServiceSpy },
        { provide: AuthService, useValue: authServiceSpy },
        { provide: DomainService, useValue: domainServiceSpy },
        { provide: ActivatedRoute, useValue: { params: of({ id: 1 }) } },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting()
    ]
}).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(AppDetailsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create app', () => {
        expect(component).toBeDefined();
        const app = fixture.debugElement.componentInstance;
        expect(app).toBeTruthy();
        expect(app.activeVersions).toHaveSize(1);
    })

});
