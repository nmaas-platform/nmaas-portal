import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import {ConfigurationDetailsComponent} from './configurationdetails.component';
import {FormsModule} from '@angular/forms';
import {RouterTestingModule} from '@angular/router/testing';
import {ConfigurationService, DomainService} from '../../../../service';
import {Configuration} from '../../../../model/configuration';
import {of} from 'rxjs';
import { TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {InternationalizationService} from '../../../../service/internationalization.service';
import createSpyObj = jasmine.createSpyObj;
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import {ToastContainerComponent} from '../../../../shared/toast-container/toast-container.component';
import {ToggleSwitchModule} from 'primeng/toggleswitch';
import {TextareaModule} from 'primeng/textarea';
import {By} from '@angular/platform-browser';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

function createConfiguration(): Configuration {
    const configuration = new Configuration();
    configuration.id = 1;
    configuration.defaultLanguage = 'en';
    configuration.showChangelog = false;
    return configuration;
}


describe('ConfigurationDetailsComponent', () => {
    let component: ConfigurationDetailsComponent;
    let fixture: ComponentFixture<ConfigurationDetailsComponent>;
    let mockToast: jasmine.SpyObj<ToastContainerComponent>;

    beforeEach(waitForAsync(() => {
        const internationalizationSpy = createSpyObj('InternationalizationService', ['getEnabledLanguages', 'getAllSupportedLanguages'])
        internationalizationSpy.getAllSupportedLanguages.and.returnValue(of([]))
        internationalizationSpy.getEnabledLanguages.and.returnValue(of(['en', 'pl']))

        const configurationServiceSpy = createSpyObj('ConfigurationService', ['getConfiguration', 'updateConfiguration'])
        configurationServiceSpy.getConfiguration.and.callFake(() => of(createConfiguration()))
        configurationServiceSpy.updateConfiguration.and.returnValue(of())
        mockToast = jasmine.createSpyObj('ToastContainerComponent', ['show']);

        const domainServiceSpy = createSpyObj('DomainService', ['getAll']);
        domainServiceSpy.getAll.and.returnValue(of([]))

        TestBed.configureTestingModule({
            declarations: [ConfigurationDetailsComponent],
            imports: [
                FormsModule,
                RouterTestingModule,
                ToggleSwitchModule,
                TextareaModule,
                TranslateModule.forRoot({
                    loader: {
                        provide: TranslateLoader,
                        useClass: TranslateFakeLoader
                    }
                }),
            ],
            providers: [
                {provide: ConfigurationService, useValue: configurationServiceSpy},
                {provide: InternationalizationService, useValue: internationalizationSpy},
                { provide: ToastContainerComponent, useValue: mockToast },
                {provide: DomainService, useValue: domainServiceSpy}
            ],
            schemas: [CUSTOM_ELEMENTS_SCHEMA],
        })
            .compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ConfigurationDetailsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should toggle showChangelog flag when toggle switch is clicked', async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        const toggleEl = fixture.debugElement.query(By.css('p-toggleswitch#showChangelog'));
        expect(toggleEl).toBeTruthy();
        expect(component.configuration.showChangelog).toBe(false);
        toggleEl.nativeElement.click();
        fixture.detectChanges();
        expect(component.configuration.showChangelog).toBe(true);
    });

    it('should not render content textareas when custom pages are not enabled', async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(fixture.debugElement.query(By.css('textarea#landingPageContent'))).toBeFalsy();
        expect(fixture.debugElement.query(By.css('textarea#aboutPageContent'))).toBeFalsy();
    });

    it('should prefill example content when custom landing page is enabled', async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(component.configuration.landingPageContent).toBeFalsy();
        const toggleEl = fixture.debugElement.query(By.css('p-toggleswitch#enableCustomLandingPage'));
        toggleEl.nativeElement.click();
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(component.configuration.enableCustomLandingPage).toBe(true);
        expect(component.configuration.landingPageContent).toBe(component.defaultLandingPageContent);
        const landingTextarea = fixture.debugElement.query(By.css('textarea#landingPageContent'));
        expect(landingTextarea).toBeTruthy();
    });

    it('should prefill example content when custom about page is enabled', async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(component.configuration.aboutPageContent).toBeFalsy();
        const toggleEl = fixture.debugElement.query(By.css('p-toggleswitch#enableCustomAboutPage'));
        toggleEl.nativeElement.click();
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(component.configuration.enableCustomAboutPage).toBe(true);
        expect(component.configuration.aboutPageContent).toBe(component.defaultAboutPageContent);
        const aboutTextarea = fixture.debugElement.query(By.css('textarea#aboutPageContent'));
        expect(aboutTextarea).toBeTruthy();
    });

    it('should not overwrite existing content when custom landing page is enabled', async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        component.configuration.landingPageContent = '<p>existing</p>';
        const toggleEl = fixture.debugElement.query(By.css('p-toggleswitch#enableCustomLandingPage'));
        toggleEl.nativeElement.click();
        fixture.detectChanges();
        expect(component.configuration.landingPageContent).toBe('<p>existing</p>');
    });
});
