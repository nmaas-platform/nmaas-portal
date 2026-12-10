import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ApplicationsViewComponent } from './applications.component';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import {FormsModule} from '@angular/forms';
import { TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {AppConfigService, AppInstanceService, AppsService, DomainService, TagService} from '../../service';
import {AppSubscriptionsService} from '../../service/appsubscriptions.service';
import {UserDataService} from '../../service/userdata.service';
import {SearchComponent} from '../common/search/search.component';
import {AppListComponent} from './list/applist.component';
import {AppElementComponent} from './list/element/appelement.component';
import {RateComponent} from '../rate';
import {RouterLink, provideRouter} from '@angular/router';
import {SecurePipe} from '../../pipe';
import {TagFilterComponent} from '../common/tagfilter/tagfilter.component';
import {of, EMPTY} from 'rxjs';
import {AppInstallModalComponent} from '../modal/appinstall';
import {ModalComponent} from '../modal';
import {CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA} from '@angular/core';
import {MarkdownModule} from 'ngx-markdown';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

describe('ApplicationsComponent', () => {
  let component: ApplicationsViewComponent;
  let fixture: ComponentFixture<ApplicationsViewComponent>;
  let tagService: TagService;
  let instanceService: AppInstanceService;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
    declarations: [
        AppInstallModalComponent,
        ModalComponent,
        SearchComponent,
        AppListComponent,
        AppElementComponent,
        ApplicationsViewComponent,
        RateComponent,
        SecurePipe,
        TagFilterComponent
    ],
    schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    imports: [FormsModule,
        RouterLink,
        MarkdownModule.forChild(),
        TranslateModule.forRoot({
            loader: {
                provide: TranslateLoader,
                useClass: TranslateFakeLoader
            }
        })],
    providers: [AppsService, AppSubscriptionsService, UserDataService, AppConfigService, TagService, DomainService, AppInstanceService, provideRouter([]), provideHttpClient(withInterceptorsFromDi())]
})
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ApplicationsViewComponent);
    component = fixture.componentInstance;
    component.domainId = 1;
    component.domain = EMPTY;
    tagService = fixture.debugElement.injector.get(TagService);
    instanceService = fixture.debugElement.injector.get(AppInstanceService);
    spyOn(tagService, 'getTags').and.returnValue(of([]));
    spyOn(instanceService, 'getStatistics').and.returnValue(of({}))
    fixture.detectChanges();
  });

  it('should create', () => {
    const app = fixture.debugElement.componentInstance;
    expect(app).toBeTruthy();
  });

});
