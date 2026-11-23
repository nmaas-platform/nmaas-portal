import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import {WelcomeComponent} from './welcome.component';
import {RouterTestingModule} from '@angular/router/testing';
import { TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {AppConfigService} from '../service';
import {ServiceUnavailableService} from '../service-unavailable/service-unavailable.service';
import {ConfigurationService} from '../service/configuration.service';
import {of} from 'rxjs';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

describe('WelcomeComponent', () => {
    let component: WelcomeComponent;
    let fixture: ComponentFixture<WelcomeComponent>;

    const dummyElement = document.createElement('div');
    // const dummyElement = {
    //     style: {},
    //     offsetHeight: 10
    // };

    beforeEach(waitForAsync(() => {
        // const documentSpy = createSpyObj('document', ['getElementById'])
        // documentSpy.getElementById.and.returnValue({
        //     style: {},
        //     offsetHeight: 10
        // })

        TestBed.configureTestingModule({
            declarations: [WelcomeComponent],
            imports: [
                RouterTestingModule,
                TranslateModule.forRoot({
                    loader: {
                        provide: TranslateLoader,
                        useClass: TranslateFakeLoader
                    }
                }),
            ],
            providers: [
                {provide: AppConfigService, useValue: {}},
                {
                    provide: ServiceUnavailableService, useValue: {
                        isServiceAvailable: true
                    }
                },
                {
                    provide: ConfigurationService, useValue: {
                        getConfiguration: () => of({})
                    }
                },
                // {provide: document, useValue: documentSpy}
            ]
        })
            .compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(WelcomeComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        spyOn(document, 'getElementById').and.returnValue(dummyElement)

        // document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(dummyElement);
    });

    // TODO - find a way to mock 'document'

    xit('document should always return dummy element', () => {
        const result = document.getElementById('any')
        expect(result).toBeTruthy()
        expect(result).toEqual(dummyElement)
    })

    xit('should create', () => {
        expect(component).toBeTruthy();
    });
});
