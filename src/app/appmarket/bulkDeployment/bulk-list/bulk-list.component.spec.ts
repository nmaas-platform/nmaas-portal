import { ComponentFixture, TestBed } from '@angular/core/testing';
import {AppConfigService} from '../../../service';
import {JwtModule} from '@auth0/angular-jwt';

import { BulkListComponent } from './bulk-list.component';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TranslateLoader, TranslateModule} from '@ngx-translate/core';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import {of} from 'rxjs';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

describe('BulkListComponent', () => {
  let component: BulkListComponent;
  let fixture: ComponentFixture<BulkListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    imports: [JwtModule.forRoot({config: {tokenGetter: () => ''}}),
TranslateModule.forRoot({
            loader: {
                provide: TranslateLoader,
                useClass: TranslateFakeLoader
            }
        }), BulkListComponent],
    providers: [
        { provide: AppConfigService, useValue: {config: {tokenName: 'token'}, getApiUrl: () => '', getNmaasGlobalDomainId: () => 0, getHttpTimeout: () => 10000} },provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting()]
})
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BulkListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
