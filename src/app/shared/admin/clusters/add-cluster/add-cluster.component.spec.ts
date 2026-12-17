import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { AddClusterComponent } from './add-cluster.component';
import { ClusterManagerService } from '../../../../service/cluster-manager.service';
import { DomainService } from '../../../../service/domain.service';
import { UserDataService } from '../../../../service/userdata.service';
import { AuthService } from '../../../../auth/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import {  TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { of, BehaviorSubject } from 'rxjs';
import { ClusterManager } from '../../../../model/cluster-manager';
import { DatePipe } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import {ToastContainerComponent} from '../../../toast-container/toast-container.component';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

describe('AddClusterComponent', () => {
  let component: AddClusterComponent;
  let fixture: ComponentFixture<AddClusterComponent>;
  let clusterService: jasmine.SpyObj<ClusterManagerService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockToast: jasmine.SpyObj<ToastContainerComponent>;

  beforeEach(waitForAsync(() => {
    const clusterServiceSpy = jasmine.createSpyObj('ClusterManagerService', ['sendCluster', 'readClusterFile']);
    const domainServiceSpy = jasmine.createSpyObj('DomainService', ['getAllBase', 'getMyDomains']);
    domainServiceSpy.getAllBase.and.returnValue(of([]));
    domainServiceSpy.getMyDomains.and.returnValue(of([]));
    const userDataServiceSpy = jasmine.createSpyObj('UserDataService', [], {
      selectedDomainId: new BehaviorSubject<number>(1).asObservable()
    });
    const authServiceSpy = jasmine.createSpyObj('AuthService', ['getGlobalRole']);
    authServiceSpy.getGlobalRole.and.returnValue(['ROLE_SYSTEM_ADMIN']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate'], {events: of()});
    mockToast = jasmine.createSpyObj('ToastContainerComponent', ['show']);

    TestBed.configureTestingModule({
    schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    imports: [FormsModule,
        TranslateModule.forRoot({
            loader: {
                provide: TranslateLoader,
                useClass: TranslateFakeLoader
            }
        }), AddClusterComponent],
    providers: [
        { provide: ClusterManagerService, useValue: clusterServiceSpy },
        { provide: DomainService, useValue: domainServiceSpy },
        { provide: UserDataService, useValue: userDataServiceSpy },
        { provide: AuthService, useValue: authServiceSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: { snapshot: { params: {}, queryParams: {} } } },
        { provide: ToastContainerComponent, useValue: mockToast },
        DatePipe,
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting()
    ]
}).compileComponents();

    clusterService = TestBed.inject(ClusterManagerService) as jasmine.SpyObj<ClusterManagerService>;
    mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddClusterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should send cluster with file', () => {
    const mockCluster = new ClusterManager();
    clusterService.sendCluster.and.returnValue(of(mockCluster));

    component.kubernetesFile = 'test content';
    component.cluster = mockCluster;
    component.submit();

    expect(clusterService.sendCluster).toHaveBeenCalledWith(mockCluster, jasmine.any(File), true);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/admin/manage/clusters']);
  });


  it('should handle domain selection', () => {
    const mockDomain = 'test-domain';
    component.onDomainSelection(mockDomain);

    expect(component.cluster.domainNames).toEqual([mockDomain]);
  });
});
