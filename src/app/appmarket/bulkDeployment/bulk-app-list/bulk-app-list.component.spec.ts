import { ComponentFixture, TestBed } from '@angular/core/testing';
import {JwtModule} from '@auth0/angular-jwt';
import {TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {AppConfigService} from '../../../service';
import {of} from 'rxjs';
import {provideRouter} from '@angular/router';

import { BulkAppListComponent } from './bulk-app-list.component';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

describe('BulkAppListComponent', () => {
  let component: BulkAppListComponent;
  let fixture: ComponentFixture<BulkAppListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    imports: [JwtModule.forRoot({config: {tokenGetter: () => ''}}),
        TranslateModule.forRoot({loader: {provide: TranslateLoader, useClass: TranslateFakeLoader}}),
        BulkAppListComponent],
    providers: [
        provideRouter([]),
        { provide: AppConfigService, useValue: {config: {tokenName: 'token'}, getApiUrl: () => '', getNmaasGlobalDomainId: () => 0, getHttpTimeout: () => 10000} },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
    ]
})
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BulkAppListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
