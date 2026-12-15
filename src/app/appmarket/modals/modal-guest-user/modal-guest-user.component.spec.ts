import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ModalGuestUserComponent } from './modal-guest-user.component';
import { TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {ModalComponent} from '../../../shared/modal';
  import {DialogModule} from '@openng/optimus-ui/dialog';
  import {of} from 'rxjs';

class TranslateFakeLoader implements TranslateLoader {
  getTranslation(lang: string) {
    return of({});
  }
}

describe('ModalGuestUserComponent', () => {
  let component: ModalGuestUserComponent;
  let fixture: ComponentFixture<ModalGuestUserComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
    imports: [
        DialogModule,
        TranslateModule.forRoot({
            loader: {
                provide: TranslateLoader,
                useClass: TranslateFakeLoader
            }
        }),
        ModalGuestUserComponent, ModalComponent,
    ]
})
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ModalGuestUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
