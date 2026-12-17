import { TestBed } from '@angular/core/testing';

import { TranslateLoaderImpl } from './translate-loader-impl.service';
import { AppConfigService } from '../service/appconfig.service';
import { ServiceUnavailableService } from '../service-unavailable/service-unavailable.service';
import { HttpClient, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

describe('TranslateLoaderImpl', () => {
    let loader: TranslateLoaderImpl;
    let httpMock: HttpTestingController;
    let appConfigSpy: jasmine.SpyObj<AppConfigService>;
    let serviceAvailability: jasmine.SpyObj<ServiceUnavailableService>;
    const mockApiUrl = 'http://localhost/api';

    beforeEach(() => {
        appConfigSpy = jasmine.createSpyObj('AppConfigService', ['getApiUrl']);
        appConfigSpy.getApiUrl.and.returnValue(mockApiUrl);
        serviceAvailability = jasmine.createSpyObj('ServiceUnavailableService', ['validateServicesAvailability']);

        TestBed.configureTestingModule({
            providers: [
                { provide: AppConfigService, useValue: appConfigSpy },
                { provide: ServiceUnavailableService, useValue: serviceAvailability },
                provideHttpClient(withInterceptorsFromDi()),
                provideHttpClientTesting()
            ]
        });

        loader = new TranslateLoaderImpl(TestBed.inject(HttpClient), appConfigSpy, serviceAvailability);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should merge local assets with backend translations, backend taking precedence', () => {
        serviceAvailability.isServiceAvailable = true;

        const local = { SERVICE_UNAVAILABLE: { HEADER: 'local header' }, CHAT: { MODEL: { PLATFORM: 'local chat' } } };
        const remote = { SERVICE_UNAVAILABLE: { HEADER: 'remote header' } };

        let result: any = null;
        loader.getTranslation('en').subscribe(res => result = res);

        const localReq = httpMock.expectOne('./assets/i18n/en.json');
        expect(localReq.request.method).toBe('GET');
        localReq.flush(local);

        const remoteReq = httpMock.expectOne(`${mockApiUrl}/i18n/content/en`);
        expect(remoteReq.request.method).toBe('GET');
        remoteReq.flush(remote);

        expect(result.SERVICE_UNAVAILABLE.HEADER).toBe('remote header');
        expect(result.CHAT.MODEL.PLATFORM).toBe('local chat');
    });

    it('should fall back to local assets when backend translations fail', () => {
        serviceAvailability.isServiceAvailable = true;

        const local = { CHAT: { MODEL: { PLATFORM: 'local chat' } } };

        let result: any = null;
        loader.getTranslation('en').subscribe(res => result = res);

        httpMock.expectOne('./assets/i18n/en.json').flush(local);
        httpMock.expectOne(`${mockApiUrl}/i18n/content/en`).flush(null, { status: 500, statusText: 'Server Error' });

        expect(result.CHAT.MODEL.PLATFORM).toBe('local chat');
    });

    it('should use only local assets when service is unavailable', () => {
        serviceAvailability.isServiceAvailable = false;

        const local = { SERVICE_UNAVAILABLE: { HEADER: 'local header' } };

        let result: any = null;
        loader.getTranslation('en').subscribe(res => result = res);

        const req = httpMock.expectOne('./assets/i18n/en.json');
        req.flush(local);

        httpMock.expectNone(`${mockApiUrl}/i18n/content/en`);
        expect(result.SERVICE_UNAVAILABLE.HEADER).toBe('local header');
    });
});
