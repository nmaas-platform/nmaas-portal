import {ComponentFixture, TestBed} from '@angular/core/testing';

import {AboutComponent} from './about.component';
import { TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {AppConfigService, ChangelogService} from '../../service';
import {ConfigurationService} from '../../service/configuration.service';
import {Configuration} from '../../model/configuration';
import {RouterTestingModule} from '@angular/router/testing';
import createSpyObj = jasmine.createSpyObj;
import {of} from 'rxjs';
import {Component} from '@angular/core';
import {By} from '@angular/platform-browser';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

@Component({
    selector: 'app-contact',
    template: '<p>App Contact Component Mock</p>',
    standalone: false
})
class MockAppContactComponent {
}

@Component({
    selector: 'app-changelog',
    template: '<p>App Changelog Component Mock</p>',
    standalone: false
})
class MockChangelogComponent {
}

describe('AboutComponent', () => {
    let component: AboutComponent;
    let fixture: ComponentFixture<AboutComponent>;
    let configurationServiceSpy: jasmine.SpyObj<ConfigurationService>;

    const appConfigServiceSpy = createSpyObj('AppConfigService', ['getShowGitInfo'])
    appConfigServiceSpy.getShowGitInfo.and.returnValue(true);

    const changelogServiceSpy = createSpyObj('ChangelogService', ['getGitInfo'])
    changelogServiceSpy.getGitInfo.and.returnValue(of({}))

    beforeEach(async () => {
        configurationServiceSpy = createSpyObj('ConfigurationService', ['getConfiguration']);
        configurationServiceSpy.getConfiguration.and.returnValue(of(new Configuration()));
        await TestBed.configureTestingModule({
                declarations: [AboutComponent, MockChangelogComponent, MockAppContactComponent],
                imports: [
                    TranslateModule.forRoot({
                        loader: {
                            provide: TranslateLoader,
                            useClass: TranslateFakeLoader
                        }
                    }),
                    RouterTestingModule,
                ],
                providers: [
                    {provide: ChangelogService, useValue: changelogServiceSpy},
                    {provide: AppConfigService, useValue: appConfigServiceSpy},
                    {provide: ConfigurationService, useValue: configurationServiceSpy},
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

    it('should show changelog by default when configuration does not contain the flag', () => {
        expect(component.showChangelog).toBe(true);
        expect(fixture.debugElement.query(By.css('app-changelog'))).toBeTruthy();
    });

    it('should hide changelog when showChangelog is false', () => {
        const configuration = new Configuration();
        configuration.showChangelog = false;
        configurationServiceSpy.getConfiguration.and.returnValue(of(configuration))
        fixture = TestBed.createComponent(AboutComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        expect(component.showChangelog).toBe(false);
        expect(fixture.debugElement.query(By.css('app-changelog'))).toBeFalsy();
    });

    it('should render custom about page content when provided', () => {
        const configuration = new Configuration();
        configuration.enableCustomAboutPage = true;
        configuration.aboutPageContent = '<p class="custom-contact">custom contact</p>';
        configurationServiceSpy.getConfiguration.and.returnValue(of(configuration))
        fixture = TestBed.createComponent(AboutComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        expect(fixture.debugElement.query(By.css('.custom-contact'))).toBeTruthy();
    });

    it('should not render custom about page content when enableCustomAboutPage is false', () => {
        const configuration = new Configuration();
        configuration.enableCustomAboutPage = false;
        configuration.aboutPageContent = '<p class="custom-contact">custom contact</p>';
        configurationServiceSpy.getConfiguration.and.returnValue(of(configuration))
        fixture = TestBed.createComponent(AboutComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        expect(fixture.debugElement.query(By.css('.custom-contact'))).toBeFalsy();
    });

    it('should allow custom styles in about page content', () => {
        const configuration = new Configuration();
        configuration.enableCustomAboutPage = true;
        configuration.aboutPageContent =
            '<style>.custom-styled-box { background-color: red; }</style><div class="custom-styled-box">styled text</div>';
        configurationServiceSpy.getConfiguration.and.returnValue(of(configuration))
        fixture = TestBed.createComponent(AboutComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        expect(fixture.debugElement.query(By.css('.custom-about-content style'))).toBeTruthy();
        const styledEl = fixture.debugElement.query(By.css('.custom-styled-box')).nativeElement;
        expect(window.getComputedStyle(styledEl).backgroundColor).toBe('rgb(255, 0, 0)');
    });
});
