import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import {UserDetailsComponent} from './userdetails.component';
import { TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {provideRouter} from '@angular/router';
import {UserService, DomainService} from '../../../service';
import {UserDataService} from '../../../service/userdata.service';
import {AuthService} from '../../../auth/auth.service';
import createSpyObj = jasmine.createSpyObj;
import {CUSTOM_ELEMENTS_SCHEMA, Component} from '@angular/core';
import {of} from 'rxjs';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

@Component({
    selector: 'nmaas-userdetails',
    template: '<p>Nmaas Userdetails Mock</p>'
})
class MockNmaasUserDetailsComponent {}

@Component({
    selector: 'nmaas-userprivileges',
    template: '<p>Nmaas User Privileges Mock</p>'
})
class MockNmaasUserPrivilegesComponent {}

describe('UserDetailsComponent', () => {
    let component: UserDetailsComponent;
    let fixture: ComponentFixture<UserDetailsComponent>;

    beforeEach(waitForAsync(() => {
        const authServiceSpy = createSpyObj('AuthService', ['hasRole']);
        authServiceSpy.hasRole.and.returnValue(false)

        const domainServiceSpy = createSpyObj('DomainService', ['getGlobalDomainId']);
        domainServiceSpy.getGlobalDomainId.and.returnValue(0);

        const userDataServiceSpy = createSpyObj('UserDataService', [], {selectedDomainId: of(1)});

        TestBed.configureTestingModule({
    imports: [
        TranslateModule.forRoot({
            loader: {
                provide: TranslateLoader,
                useClass: TranslateFakeLoader
            }
        }),
        UserDetailsComponent,
        MockNmaasUserDetailsComponent,
        MockNmaasUserPrivilegesComponent,
    ],
    providers: [
        provideRouter([]),
        { provide: UserService, useValue: {} },
        { provide: AuthService, useValue: authServiceSpy },
        { provide: DomainService, useValue: domainServiceSpy },
        { provide: UserDataService, useValue: userDataServiceSpy },
    ],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
            .compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(UserDetailsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

});
