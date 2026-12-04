import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import {DomainsListComponent} from './domainslist.component';
import {provideRouter, RouterLink} from '@angular/router';
import { TranslateLoader, TranslateModule} from '@ngx-translate/core';
import createSpyObj = jasmine.createSpyObj;
import {AuthService} from '../../../auth/auth.service';
import {DomainService} from '../../../service';
import {of} from 'rxjs';
import {SearchDomainPipe} from '../domain-search.pipe';
import {PaginatePipe, PaginationService} from 'ngx-pagination';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

describe('DomainslistComponent', () => {
    let component: DomainsListComponent;
    let fixture: ComponentFixture<DomainsListComponent>;

    beforeEach(waitForAsync(() => {
        const authServiceSpy = createSpyObj('AuthService', ['hasRole']);
        authServiceSpy.hasRole.and.returnValue(true)

        const domainServiceSpy = createSpyObj('DomainService', ['getGlobalDomainId', 'getAll', 'getAllBase']);
        domainServiceSpy.getAllBase.and.returnValue(of([]))
        domainServiceSpy.getAll.and.returnValue(of([]))
        domainServiceSpy.getGlobalDomainId.and.returnValue(1)

        TestBed.configureTestingModule({
            declarations: [DomainsListComponent, SearchDomainPipe, PaginatePipe],
            imports: [
                RouterLink,
                TranslateModule.forRoot({
                    loader: {
                        provide: TranslateLoader,
                        useClass: TranslateFakeLoader
                    }
                }),
            ],
            providers: [
                provideRouter([]),
                {provide: AuthService, useValue: authServiceSpy},
                {provide: DomainService, useValue: domainServiceSpy},
                PaginationService
            ],
            schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
        })
            .compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(DomainsListComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

});
