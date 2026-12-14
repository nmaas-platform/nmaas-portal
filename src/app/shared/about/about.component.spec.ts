import {ComponentFixture, TestBed} from '@angular/core/testing';

import {AboutComponent} from './about.component';
import { TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {AppConfigService, ChangelogService} from '../../service';
import createSpyObj = jasmine.createSpyObj;
import {of} from 'rxjs';
import {Component} from '@angular/core';
import {JwtModule} from '@auth0/angular-jwt';
import {provideRouter} from '@angular/router';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

@Component({
    selector: 'app-contact',
    template: '<p>App Contact Component Mock</p>'
})
class MockAppContactComponent {
}

@Component({
    selector: 'app-changelog',
    template: '<p>App Changelog Component Mock</p>'
})
class MockChangelogComponent {
}

describe('AboutComponent', () => {
    let component: AboutComponent;
    let fixture: ComponentFixture<AboutComponent>;

    const appConfigServiceSpy = createSpyObj('AppConfigService', ['getShowGitInfo', 'getSiteKey', 'getApiUrl', 'getHttpTimeout'])
    appConfigServiceSpy.getShowGitInfo.and.returnValue(true);
    appConfigServiceSpy.getSiteKey.and.returnValue(null);
    appConfigServiceSpy.getApiUrl.and.returnValue('');
    appConfigServiceSpy.getHttpTimeout.and.returnValue(10000);

    const changelogServiceSpy = createSpyObj('ChangelogService', ['getGitInfo', 'getChangelog'])
    changelogServiceSpy.getGitInfo.and.returnValue(of({}))
    changelogServiceSpy.getChangelog.and.returnValue(of({}))

    beforeEach(async () => {
        await TestBed.configureTestingModule({
    imports: [
        JwtModule.forRoot({config: {tokenGetter: () => ''}}),
        TranslateModule.forRoot({
            loader: {
                provide: TranslateLoader,
                useClass: TranslateFakeLoader
            }
        }),
        AboutComponent, MockChangelogComponent, MockAppContactComponent,
    ],
    providers: [
        provideRouter([]),
        { provide: ChangelogService, useValue: changelogServiceSpy },
        { provide: AppConfigService, useValue: appConfigServiceSpy },
    ]
}
        ).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(AboutComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
