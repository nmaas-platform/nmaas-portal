import {ComponentFixture, TestBed} from '@angular/core/testing';

import {SelectPodModalComponent} from './select-pod-modal.component';
import { TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {SharedModule} from '../../../../shared';
import {of} from 'rxjs';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

describe('SelectPodModalComponent', () => {
    let component: SelectPodModalComponent;
    let fixture: ComponentFixture<SelectPodModalComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [SelectPodModalComponent],
            imports: [
                SharedModule,
                TranslateModule.forRoot({
                    loader: {
                        provide: TranslateLoader,
                        useClass: TranslateFakeLoader
                    }
                })
            ]
        })
            .compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(SelectPodModalComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
