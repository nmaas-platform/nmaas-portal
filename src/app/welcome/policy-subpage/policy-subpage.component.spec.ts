import {ComponentFixture, TestBed, waitForAsync} from '@angular/core/testing';

import {ContentDisplayService} from '../../service/content-display.service';
import { TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {RouterLink, provideRouter} from '@angular/router';
import {of} from 'rxjs';
import {PolicySubpageComponent} from './policy-subpage.component';
import createSpyObj = jasmine.createSpyObj;

class TranslateFakeLoader implements TranslateLoader {
  getTranslation(lang: string) {
    return of({});
  }
}

describe('PolicySubpageComponent', () => {
  let component: PolicySubpageComponent;
  let fixture: ComponentFixture<PolicySubpageComponent>;

  beforeEach(waitForAsync(() => {
    const contentDisplayServiceSpy = createSpyObj('ContentDisplayService', ['getContent'])
    contentDisplayServiceSpy.getContent.and.returnValue(of({}))

    TestBed.configureTestingModule({
      declarations: [ PolicySubpageComponent ],
      imports: [
        RouterLink,
        TranslateModule.forRoot({
          loader: {
            provide: TranslateLoader,
            useClass: TranslateFakeLoader
          }
        })
      ],
      providers: [
        provideRouter([]),
        {provide: ContentDisplayService, useValue: contentDisplayServiceSpy}
      ]
    })
        .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PolicySubpageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // TODO mock 'document' object properly
  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
