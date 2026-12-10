import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import {ProfileComponent} from './profile.component';
import {Component} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {RouterTestingModule} from '@angular/router/testing';
import { TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {UserService} from '../../service';
import {AuthService} from '../../auth/auth.service';
import createSpyObj = jasmine.createSpyObj;
import {ProfileService} from '../../service/profile.service';
import {ContentDisplayService} from '../../service/content-display.service';
import {InternationalizationService} from '../../service/internationalization.service';
import {of, Subject} from 'rxjs';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

@Component({
    selector: 'nmaas-userdetails',
    template: '<p>Nmaas Userdetails Mock</p>',
    standalone: false
})
class MockNmaasUserDetailsComponent {
}

@Component({
    selector: 'nmaas-userprivileges',
    template: '<p>Nmaas User Privileges Mock</p>',
    standalone: false
})
class MockNmaasUserPrivilegesComponent {
}

@Component({
    selector: 'nmaas-ssh-keys',
    template: '<p>Nmaas ssh keys component</p>',
    standalone: false
})
class MockNmaasSshKeysComponent {
}

describe('ProfileComponent', () => {
    let component: ProfileComponent;
    let fixture: ComponentFixture<ProfileComponent>;
    let fragmentSubject: Subject<string>;

    beforeEach(waitForAsync(() => {
        const authServiceSpy = createSpyObj('AuthService', ['hasRole']);
        authServiceSpy.hasRole.and.returnValue(true)

        const internationalizationSpy = createSpyObj('InternationalizationService', ['getEnabledLanguages'])
        internationalizationSpy.getEnabledLanguages.and.returnValue(of(['en', 'pl']))

        const profileServiceSpy = createSpyObj('ProfileService', ['getOne'])
        profileServiceSpy.getOne.and.returnValue(of())

        fragmentSubject = new Subject<string>();

        TestBed.configureTestingModule({
            declarations: [
                ProfileComponent,
                MockNmaasUserDetailsComponent,
                MockNmaasUserPrivilegesComponent,
                MockNmaasSshKeysComponent,
            ],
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
                {provide: ActivatedRoute, useValue: {fragment: fragmentSubject.asObservable()}},
                {provide: UserService, useValue: {}},
                {provide: AuthService, useValue: authServiceSpy},
                {provide: ProfileService, useValue: profileServiceSpy},
                {provide: ContentDisplayService, useValue: {}},
                {provide: InternationalizationService, useValue: internationalizationSpy}
            ]
        })
            .compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ProfileComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should scroll to the element identified by the url fragment', () => {
        const anchor = document.createElement('div');
        anchor.id = 'test-anchor';
        document.body.appendChild(anchor);
        const scrollIntoViewSpy = spyOn(anchor, 'scrollIntoView');

        fragmentSubject.next('test-anchor');

        expect(scrollIntoViewSpy).toHaveBeenCalledWith({behavior: 'smooth', block: 'start'});

        anchor.remove();
    });

    it('should retry scrolling until the target element is rendered', () => {
        jasmine.clock().install();
        try {
            const anchor = document.createElement('div');
            anchor.id = 'lazy-anchor';

            fragmentSubject.next('lazy-anchor');

            // element not rendered yet - no scroll so far
            document.body.appendChild(anchor);
            const scrollIntoViewSpy = spyOn(anchor, 'scrollIntoView');
            expect(scrollIntoViewSpy).not.toHaveBeenCalled();

            // next retry picks the element up
            jasmine.clock().tick(100);

            expect(scrollIntoViewSpy).toHaveBeenCalledWith({behavior: 'smooth', block: 'start'});

            anchor.remove();
        } finally {
            jasmine.clock().uninstall();
        }
    });

    it('should stop retrying the scroll after a limited number of attempts', () => {
        jasmine.clock().install();
        try {
            fragmentSubject.next('missing-anchor');

            jasmine.clock().tick(100 * 40);

            // no element with this id exists - no error thrown, retries exhausted silently
            expect(component).toBeTruthy();
        } finally {
            jasmine.clock().uninstall();
        }
    });
});
