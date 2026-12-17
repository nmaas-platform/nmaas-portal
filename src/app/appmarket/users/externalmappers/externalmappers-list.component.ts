import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {debounceTime, Subscription} from 'rxjs';
import {FormsModule} from '@angular/forms';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {MenuItem, PrimeTemplate} from '@openng/optimus-ui/api';
import {IconField} from '@openng/optimus-ui/iconfield';
import {InputIcon} from '@openng/optimus-ui/inputicon';
import {InputText} from '@openng/optimus-ui/inputtext';
import {Menu} from '@openng/optimus-ui/menu';
import {TableModule} from '@openng/optimus-ui/table';

import {ModalComponent} from '../../../shared';
import {ToastContainerComponent, ToastMode} from '../../../shared/toast-container/toast-container.component';
import {Domain} from '../../../model/domain';
import {ExternalUserMapper, ExternalUserMapperInput, ExternalUserMapperType} from '../../../model/externalmapper';
import {Role} from '../../../model/userrole';
import {ExternalMapperService} from '../../../service/externalmapper.service';
import {DomainService} from '../../../service';
import {UserDataService} from '../../../service/userdata.service';

/**
 * Management of external user mappers: rules that grant a role in a target
 * nmaas domain to users registering via single sign-on, based on the claims
 * of their identity provider token. Phase 1 is restricted to system
 * administrators; the view follows the domain selected in the sidebar.
 */
@Component({
    selector: 'app-externalmappers-list',
    templateUrl: './externalmappers-list.component.html',
    styleUrl: './externalmappers-list.component.css',
    imports: [FormsModule, TranslatePipe, PrimeTemplate, IconField, InputIcon, InputText, Menu, TableModule, ModalComponent]
})
export class ExternalMappersListComponent implements OnInit, OnDestroy {

    public mappers: ExternalUserMapper[] = [];
    public domains: Domain[] = [];

    public matcherTypes = [
        {name: 'USERS_MAPPERS.TYPE_EMAIL_DOMAIN', value: ExternalUserMapperType.EMAIL_DOMAIN},
        {name: 'USERS_MAPPERS.TYPE_CLAIM_EQUALS', value: ExternalUserMapperType.CLAIM_EQUALS},
        {name: 'USERS_MAPPERS.TYPE_CLAIM_CONTAINS', value: ExternalUserMapperType.CLAIM_CONTAINS},
        {name: 'USERS_MAPPERS.TYPE_CLAIM_REGEX', value: ExternalUserMapperType.CLAIM_REGEX}
    ];

    public assignableRoles = [
        {name: 'USERS_MAPPERS.ROLE_GUEST', value: Role.ROLE_GUEST},
        {name: 'USERS_MAPPERS.ROLE_USER', value: Role.ROLE_USER},
        {name: 'USERS_MAPPERS.ROLE_DOMAIN_ADMIN', value: Role.ROLE_DOMAIN_ADMIN},
        {name: 'USERS_MAPPERS.ROLE_GROUP_DOMAIN_ADMIN', value: Role.ROLE_GROUP_DOMAIN_ADMIN}
    ];

    public matcherType = ExternalUserMapperType;

    public edited = new ExternalUserMapperInput();
    public editedId: number;
    public editedDomainId: number;

    public selectedDomain: number;
    public domainGlobalId: number;

    public searchValue = '';
    public loading = false;

    @ViewChild(ModalComponent, {static: true})
    public modal: ModalComponent;

    @ViewChild('rowMenu') rowMenu!: Menu;
    rowMenuItems: MenuItem[] = [];

    private subscription: Subscription;

    constructor(private readonly service: ExternalMapperService,
                private readonly toast: ToastContainerComponent,
                public translate: TranslateService,
                public domainService: DomainService,
                private readonly userDataService: UserDataService) {
    }

    ngOnInit(): void {
        this.domainGlobalId = this.domainService.getGlobalDomainId();
        this.domainService.getAllBase().subscribe((domains: Domain[]) => {
            this.domains = domains.filter(d => d.id !== this.domainGlobalId);
        });
        this.subscription = this.userDataService.selectedDomainId
            .pipe(debounceTime(300))
            .subscribe(domainId => {
                this.selectedDomain = domainId;
                this.refreshList();
            });
    }

    ngOnDestroy(): void {
        if (this.subscription) {
            this.subscription.unsubscribe();
        }
    }

    get editMode(): boolean {
        return this.editedId !== undefined && this.editedId !== null;
    }

    get isGlobalDomainSelected(): boolean {
        return this.selectedDomain === undefined || this.selectedDomain === this.domainGlobalId;
    }

    get claimRequired(): boolean {
        return this.edited.matcherType !== undefined && this.edited.matcherType !== ExternalUserMapperType.EMAIL_DOMAIN;
    }

    get filteredMappers(): ExternalUserMapper[] {
        const value = this.searchValue?.toLowerCase() || '';
        if (!value) {
            return this.mappers;
        }
        return this.mappers.filter(mapper =>
            mapper.domainName?.toLowerCase().includes(value)
            || mapper.claim?.toLowerCase().includes(value)
            || mapper.value?.toLowerCase().includes(value)
            || mapper.role?.toString().toLowerCase().includes(value)
            || mapper.id?.toString().includes(value));
    }

    public refreshList(): void {
        this.loading = true;
        const request = this.isGlobalDomainSelected
            ? this.service.getAll()
            : this.service.getByDomain(this.selectedDomain);
        request.subscribe({
            next: (mappers) => {
                this.mappers = mappers;
                this.loading = false;
            },
            error: (error) => {
                console.error('Error fetching external user mappers:', error);
                this.loading = false;
            }
        });
    }

    public openCreateModal(): void {
        this.editedId = undefined;
        this.edited = new ExternalUserMapperInput(
            Role.ROLE_USER, ExternalUserMapperType.EMAIL_DOMAIN, null, '', 0, true);
        this.editedDomainId = this.isGlobalDomainSelected
            ? this.domains[0]?.id
            : this.selectedDomain;
        this.modal.show();
    }

    public openEditModal(mapper: ExternalUserMapper): void {
        this.editedId = mapper.id;
        this.edited = new ExternalUserMapperInput(
            mapper.role, mapper.matcherType, mapper.claim, mapper.value, mapper.priority, mapper.enabled);
        this.editedDomainId = mapper.domainId;
        this.modal.show();
    }

    public save(): void {
        const request = this.editMode
            ? this.service.update(this.editedId, this.edited)
            : this.service.create(this.editedDomainId, this.edited);
        request.subscribe({
            next: () => {
                this.toast.show(this.editMode ? 'USERS_MAPPERS.TOAST_UPDATED' : 'USERS_MAPPERS.TOAST_NEW',
                    ToastMode.SUCCESS, 'TOAST.SUCCESS_HEADER');
                this.modal.hide();
                this.refreshList();
            },
            error: (error) => {
                console.error('Error saving external user mapper:', error);
                this.toast.show('USERS_MAPPERS.TOAST_ERROR', ToastMode.DANGER, 'TOAST.ERROR_HEADER');
            }
        });
    }

    public remove(mapper: ExternalUserMapper): void {
        this.service.remove(mapper.id).subscribe({
            next: () => {
                this.toast.show('USERS_MAPPERS.TOAST_REMOVED', ToastMode.SUCCESS, 'TOAST.SUCCESS_HEADER');
                this.refreshList();
            },
            error: (error) => {
                console.error('Error removing external user mapper:', error);
                this.toast.show('USERS_MAPPERS.TOAST_ERROR', ToastMode.DANGER, 'TOAST.ERROR_HEADER');
            }
        });
    }

    public onDomainSelect(domainId: string): void {
        this.editedDomainId = Number(domainId);
    }

    public openRowMenu(event: Event, mapper: ExternalUserMapper): void {
        this.rowMenuItems = [
            {
                label: this.translate.instant('USERS_MAPPERS.EDIT'),
                command: () => this.openEditModal(mapper)
            },
            {
                label: this.translate.instant('USERS_MAPPERS.REMOVE'),
                command: () => this.remove(mapper)
            }
        ];
        this.rowMenu.toggle(event);
    }

}
