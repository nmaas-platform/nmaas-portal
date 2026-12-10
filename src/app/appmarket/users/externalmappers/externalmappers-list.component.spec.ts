import {ComponentFixture, TestBed} from '@angular/core/testing';
import {NO_ERRORS_SCHEMA} from '@angular/core';
import {ExternalMappersListComponent} from './externalmappers-list.component';
import {ExternalMapperService} from '../../../service/externalmapper.service';
import {BehaviorSubject, of} from 'rxjs';
import {ModalComponent} from '../../../shared';
import {TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {ToastContainerComponent} from '../../../shared/toast-container/toast-container.component';
import {UserDataService} from '../../../service/userdata.service';
import {DomainService} from '../../../service';
import {FormsModule} from '@angular/forms';
import {ExternalUserMapper, ExternalUserMapperType} from '../../../model/externalmapper';
import {Role} from '../../../model/userrole';

class TranslateFakeLoader implements TranslateLoader {
  getTranslation(lang: string) {
    return of({});
  }
}

class MockExternalMapperService {
  getAll = jasmine.createSpy().and.returnValue(of([
    {
      id: 1, domainId: 2, domainName: 'Domain', role: Role.ROLE_USER,
      matcherType: ExternalUserMapperType.EMAIL_DOMAIN, claim: null, value: 'example.com',
      priority: 0, enabled: true
    }
  ]));
  getByDomain = jasmine.createSpy().and.returnValue(of([]));
  create = jasmine.createSpy().and.returnValue(of({}));
  update = jasmine.createSpy().and.returnValue(of({}));
  remove = jasmine.createSpy().and.returnValue(of(null));
}

class MockModalComponent {
  show = jasmine.createSpy();
  hide = jasmine.createSpy();
}

describe('ExternalMappersListComponent', () => {
  let component: ExternalMappersListComponent;
  let fixture: ComponentFixture<ExternalMappersListComponent>;
  let service: MockExternalMapperService;
  let mockToast: jasmine.SpyObj<ToastContainerComponent>;

  beforeEach(async () => {
    const userDataServiceSpy = jasmine.createSpyObj('UserDataService', [], {
      selectedDomainId: new BehaviorSubject<number>(1).asObservable()
    });
    const domainServiceSpy = jasmine.createSpyObj('DomainService', ['getAllBase', 'getGlobalDomainId']);
    domainServiceSpy.getAllBase.and.returnValue(of([{id: 1, name: 'GLOBAL'}, {id: 2, name: 'Domain'}]));
    domainServiceSpy.getGlobalDomainId.and.returnValue(1);
    mockToast = jasmine.createSpyObj('ToastContainerComponent', ['show']);
    await TestBed.configureTestingModule({
      declarations: [ExternalMappersListComponent],
      imports: [
        FormsModule,
        TranslateModule.forRoot({
          loader: {
            provide: TranslateLoader,
            useClass: TranslateFakeLoader
          }
        }),
      ],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        {provide: ExternalMapperService, useClass: MockExternalMapperService},
        {provide: ToastContainerComponent, useValue: mockToast},
        {provide: UserDataService, useValue: userDataServiceSpy},
        {provide: DomainService, useValue: domainServiceSpy},
      ]
    })
      .overrideComponent(ExternalMappersListComponent, {
        set: {
          providers: [],
        }
      })
      .compileComponents();

    fixture = TestBed.createComponent(ExternalMappersListComponent);
    component = fixture.componentInstance;
    service = TestBed.inject(ExternalMapperService) as any;
    component.modal = new MockModalComponent() as any;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load mappers on init', () => {
    // the selectedDomainId subscription is debounced, so trigger the refresh directly
    component.selectedDomain = 1;
    component.refreshList();
    expect(service.getAll).toHaveBeenCalled();
    expect(component.mappers.length).toBe(1);
    expect(component.mappers[0].value).toBe('example.com');
  });

  it('should open create modal with default values', () => {
    component.openCreateModal();
    expect(component.editMode).toBeFalse();
    expect(component.edited.role).toBe(Role.ROLE_USER);
    expect(component.edited.matcherType).toBe(ExternalUserMapperType.EMAIL_DOMAIN);
    expect(component.edited.enabled).toBeTrue();
    expect(component.modal.show).toHaveBeenCalled();
  });

  it('should open edit modal with mapper values', () => {
    const mapper = {
      id: 7, domainId: 2, domainName: 'Domain', role: Role.ROLE_GUEST,
      matcherType: ExternalUserMapperType.CLAIM_CONTAINS, claim: 'groups', value: 'nmaas-users',
      priority: 5, enabled: false
    } as ExternalUserMapper;
    component.openEditModal(mapper);
    expect(component.editMode).toBeTrue();
    expect(component.editedId).toBe(7);
    expect(component.editedDomainId).toBe(2);
    expect(component.edited.claim).toBe('groups');
    expect(component.edited.priority).toBe(5);
    expect(component.modal.show).toHaveBeenCalled();
  });

  it('should require claim only for claim based matchers', () => {
    component.edited.matcherType = ExternalUserMapperType.EMAIL_DOMAIN;
    expect(component.claimRequired).toBeFalse();
    component.edited.matcherType = ExternalUserMapperType.CLAIM_EQUALS;
    expect(component.claimRequired).toBeTrue();
  });

  it('should create mapper and hide modal on save', () => {
    component.openCreateModal();
    component.editedDomainId = 2;
    component.save();
    expect(service.create).toHaveBeenCalledWith(2, component.edited);
    expect(component.modal.hide).toHaveBeenCalled();
    expect(mockToast.show).toHaveBeenCalled();
  });

  it('should update mapper on save in edit mode', () => {
    component.openEditModal({
      id: 7, domainId: 2, domainName: 'Domain', role: Role.ROLE_USER,
      matcherType: ExternalUserMapperType.EMAIL_DOMAIN, claim: null, value: 'example.com',
      priority: 0, enabled: true
    } as ExternalUserMapper);
    component.save();
    expect(service.update).toHaveBeenCalledWith(7, component.edited);
    expect(component.modal.hide).toHaveBeenCalled();
  });

  it('should remove mapper and refresh list', () => {
    component.remove({
      id: 7, domainId: 2, domainName: 'Domain', role: Role.ROLE_USER,
      matcherType: ExternalUserMapperType.EMAIL_DOMAIN, claim: null, value: 'example.com',
      priority: 0, enabled: true
    } as ExternalUserMapper);
    expect(service.remove).toHaveBeenCalledWith(7);
    expect(mockToast.show).toHaveBeenCalled();
  });

  it('should parse selected domain id to number', () => {
    component.onDomainSelect('3');
    expect(component.editedDomainId).toBe(3);
  });

  it('should filter mappers by search value', () => {
    component.selectedDomain = 1;
    component.refreshList();
    expect(component.filteredMappers.length).toBe(1);
    component.searchValue = 'nomatch';
    expect(component.filteredMappers.length).toBe(0);
    component.searchValue = 'example';
    expect(component.filteredMappers.length).toBe(1);
  });

});
