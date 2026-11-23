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
        const toggleEl = fixture.debugElement.query(By.css('p-toggleswitch'));
        expect(toggleEl).toBeTruthy();
        expect(component.configuration.showChangelog).toBe(false);
        toggleEl.nativeElement.click();
        fixture.detectChanges();
        expect(component.configuration.showChangelog).toBe(true);
    });
});
