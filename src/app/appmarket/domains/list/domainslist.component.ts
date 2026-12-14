import { AuthService } from '../../../auth/auth.service';
import { Domain } from '../../../model/domain';
import { Role } from '../../../model/userrole';
import { DomainService } from '../../../service/domain.service';
import { ChangeDetectorRef, Component, OnInit, QueryList, ViewChild, ViewChildren, OnDestroy } from '@angular/core'; // Added OnDestroy
import {  Subject } from 'rxjs'; // Added Subject
import {  debounceTime, distinctUntilChanged } from 'rxjs/operators'; // Added debounceTime, distinctUntilChanged
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { ModalComponent } from '../../../shared';
import { SortableHeaderDirective, SortColumn, SortDirection } from '../../../service/sort-domain.directive';
import { RemovalConfirmationModalComponent } from '../modals/removal-confirmation-modal/removal-confirmation-modal.component';
import { TableLazyLoadEvent, TableModule } from '@openng/optimus-ui/table';
import { Page, PaginationSettings, OptimusLazyLoadEvent } from '../../../service/page';
import {Menu} from '@openng/optimus-ui/menu';
import { MenuItem, PrimeTemplate } from '@openng/optimus-ui/api';
import { Bind } from '@openng/optimus-ui/bind';
import { IconField } from '@openng/optimus-ui/iconfield';
import { FormsModule } from '@angular/forms';
import { InputText } from '@openng/optimus-ui/inputtext';
import { InputIcon } from '@openng/optimus-ui/inputicon';
import { RolesDirective } from '../../../directive/roles.directive';
import { RouterLink } from '@angular/router';
import { Checkbox } from '@openng/optimus-ui/checkbox';
import { ProgressBar } from '@openng/optimus-ui/progressbar';
import { NgClass } from '@angular/common';


export interface SortEvent {
    column: SortColumn;
    direction: SortDirection;
}

@Component({
    selector: 'app-domains-list',
    templateUrl: './domainslist.component.html',
    styleUrls: ['./domainslist.component.css'],
    imports: [Bind, IconField, FormsModule, InputText, InputIcon, RolesDirective, RouterLink, Checkbox, TableModule, PrimeTemplate, ProgressBar, NgClass, Menu, RemovalConfirmationModalComponent, TranslatePipe]
})
export class DomainsListComponent implements OnInit, OnDestroy { // Implemented OnDestroy

    public readonly users_item_number_key = 'NUMBER_OF_DOMAIN_ITEM_KEY';

    public loading: boolean = false;

    @ViewChild('rowMenu') rowMenu!: Menu;
    rowMenuItems: MenuItem[] = [];
    selectedDomain: Domain | null = null;


    public domains: Domain[];

    @ViewChild(RemovalConfirmationModalComponent)
    public readonly modal: ModalComponent;

    public domainToRemove: Domain

    public searchValue = '';

    public paginationSettings: PaginationSettings = new PaginationSettings(0, 15, 1, 'id', 'asc', {}, 0);

    public showNotActive = false;

    @ViewChildren(SortableHeaderDirective)
    headers: QueryList<SortableHeaderDirective>;

    private readonly lazyLoadSubject = new Subject<OptimusLazyLoadEvent>();
    private readonly debounceTimeMs = 300; // Debounce time in milliseconds (e.g., 300ms)

    constructor(protected domainService: DomainService,
                protected authService: AuthService,
                public translate: TranslateService,
                private readonly cdr: ChangeDetectorRef) {
    }

    ngOnInit() {
        this.lazyLoadSubject.pipe(
            debounceTime(this.debounceTimeMs), // Wait for debounceTimeMs after the last event
            distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr)) // Only proceed if the event parameters have changed
        ).subscribe(event => {
            this.loadDomains(event); // Call the actual loading method
        });
    }

    ngOnDestroy(): void {
        this.lazyLoadSubject.complete(); // Complete the subject to prevent memory leaks
        this.lazyLoadSubject.unsubscribe(); // Unsubscribe from the subject
    }

    /**
     * Updates paginationSettings based on the Page object received from the backend.
     * Crucially, it does NOT update sortField, sortOrder, pageNumber, or maxItemsOnPage.
     * These properties are driven by the user interaction (Optimus UI event) and the request.
     * @param page The Page object received from the backend.
     */
    private setPaginationSettings(page: any): void {
        this.paginationSettings.totalPages = page.totalPages;
        this.paginationSettings.totalElements = page.totalElements; // Set the total number of elements
    }

    public changeState(domain: Domain): void {
        this.domainService.updateDomainState(domain).subscribe(() => this.loadDomains());
        this.domainService.setUpdateRequiredFlag(true);
    }

    public getDisableStateLabel(): string {
        return this.translate.instant('DOMAINS.DISABLE_BUTTON');
    }

    public getEnableStateLabel(): string {
        return this.translate.instant('DOMAINS.ENABLE_BUTTON');
    }

    openRemovalModal(domain: Domain) {
        this.domainToRemove = domain
        this.modal.show()
    }

    public softRemoveDomain(id: number): void {
        this.domainService.remove(id, true).subscribe({
            next: () => this.loadDomains(),
            error: err => console.error(err)
        });
    }

    /**
     * Main method for loading domains, called by Optimus UI's onLazyLoad or manually.
     * @param event The lazy load event from Optimus UI, if triggered by table.
     */
    loadDomains(event?: OptimusLazyLoadEvent): void {
        this.loading = true; // Start loading
        this.cdr.detectChanges(); // Manually trigger change detection for `loading` state to avoid ExpressionChangedAfterItHasBeenCheckedError

        console.log('Loading domains with event:', event);

        // Update paginationSettings based on the Optimus UI event (if provided)
        // These updates are essential and define the *request* parameters for the backend.
        if (event) {
            this.paginationSettings.maxItemsOnPage = event.rows;
            this.paginationSettings.pageNumber = (event.rows > 0) ? Math.floor(event.first / event.rows) + 1 : 1;

            // Sort field/order should always be set from event if available.
            this.paginationSettings.sortField = event.sortField || 'id'; // Default to 'id' if Optimus UI sends null/undefined
            let sortOrder: 'asc' | 'desc' = 'asc'; // Default to 'asc'
            if (event.sortOrder === -1) {
                sortOrder = 'desc';
            }
            this.paginationSettings.sortOrder = sortOrder;

            // You can also move filters from the Optimus UI event to paginationSettings.filters if you use built-in column filters
        }

        // 2. Prepare PaginatorEvent for your domainService (Spring expects 0-based page number and 1/-1 for sortOrder)
        const paginatorEventForService: OptimusLazyLoadEvent = {
            first: (this.paginationSettings.pageNumber - 1) * this.paginationSettings.maxItemsOnPage, // Convert to 0-based index
            rows: this.paginationSettings.maxItemsOnPage,
            sortField: this.paginationSettings.sortField,
            sortOrder: this.paginationSettings.sortOrder === 'asc' ? 1 : -1, // Convert to 1 or -1 for backend
            filters: {} // Add filters from Optimus UI Table here if you use them
        };


        // 4. Send the request to the service
        if (this.authService.hasRole(Role[Role.ROLE_SYSTEM_ADMIN]) || this.authService.hasRole(Role[Role.ROLE_OPERATOR]) || this.authService.hasRole(Role[Role.ROLE_GROUP_MANAGER])) {
            this.domainService.getAllBasePageable(paginatorEventForService, this.searchValue).subscribe({ // Pass customFilters
                next: (data: Page<Domain>) => {
                    this.domains = data.content.filter((domain) => domain.id !== this.domainService.getGlobalDomainId()); // Extract data
                    this.setPaginationSettings(data); // Update pagination metadata from the backend response
                    this.loading = false;
                },
                error: (err) => {
                    console.error('Error loading domains', err);
                    this.loading = false;
                }
            })
        } else {
            this.domainService.getMyDomainsFiltered(paginatorEventForService, this.searchValue).subscribe({
                next: (domains: Domain[]) => {
                    this.domains = domains.filter((domain) => this.authService.hasDomainRole(domain.id, Role[Role.ROLE_DOMAIN_ADMIN]) || this.authService.hasDomainRole(domain.id, Role[Role.ROLE_GROUP_DOMAIN_ADMIN]) || this.authService.hasRole(Role[Role.ROLE_GROUP_MANAGER]));

                    // Reset pagination settings to reflect non-paginated state if this path is taken
                    // Ensure totalRecords is updated for Optimus UI even in non-paginated scenario
                    this.paginationSettings.totalElements = this.domains.length;
                    this.paginationSettings.pageNumber = 1;
                    this.paginationSettings.totalPages = 1;
                    this.loading = false;
                },
                error: (err) => {
                    console.error('Error loading domains', err);
                    this.loading = false;
                }
            })
        }

    }

    // Method called directly by the onLazyLoad event from p-table
    // Optimus UI p-table emits an event that matches the OptimusLazyLoadEvent interface
    onTableLazyLoad(event: TableLazyLoadEvent): void {
        // normalize optional p-table fields into the required OptimusLazyLoadEvent shape
        this.lazyLoadSubject.next({
            first: event.first ?? 0,
            rows: event.rows ?? this.paginationSettings.maxItemsOnPage,
            sortField: typeof event.sortField === 'string' ? event.sortField : undefined,
            sortOrder: event.sortOrder ?? undefined,
            filters: event.filters ?? {}
        });
    }

    applyFilter(): void {
        this.paginationSettings.pageNumber = 1; // Reset to page 1 for new filter
        this.paginationSettings.totalElements = 0; // Reset total records to force re-fetch
        this.lazyLoadSubject.next({ // Emit an event to trigger loadDomains via debounce
            first: (this.paginationSettings.pageNumber - 1) * this.paginationSettings.maxItemsOnPage,
            rows: this.paginationSettings.maxItemsOnPage,
            sortField: this.paginationSettings.sortField,
            sortOrder: this.paginationSettings.sortOrder === 'asc' ? 1 : -1,
            filters: { searchValue: this.searchValue } // Pass the searchValue as a filter
        });
    }

    clearFilter(): void {
        this.searchValue = '';
        this.paginationSettings.pageNumber = 1;
        this.paginationSettings.totalElements = 0; // Reset total records for a clean fetch
        this.lazyLoadSubject.next({ // Emit an event to trigger loadDomains via debounce
            first: (this.paginationSettings.pageNumber - 1) * this.paginationSettings.maxItemsOnPage,
            rows: this.paginationSettings.maxItemsOnPage,
            sortField: this.paginationSettings.sortField,
            sortOrder: this.paginationSettings.sortOrder === 'asc' ? 1 : -1,
            filters: {}
        });
    }

    onSearchValueChange(): void {
        if ((!this.searchValue || this.searchValue.trim() === '') ){
            this.clearFilter(); // Call clearFilter if the search field is empty
        } else {
            this.applyFilter();
        }
    }

    openRowMenu(event: Event, domain: Domain) {
        this.selectedDomain = domain;

        this.rowMenuItems = [
            {
                label: this.translate.instant('DOMAINS.EDIT_BUTTON'),
                visible: this.authService.hasRole('ROLE_SYSTEM_ADMIN') || this.authService.hasRole('ROLE_OPERATOR') || this.authService.hasRole(Role[Role.ROLE_GROUP_MANAGER]),
                routerLink: ['edit', domain.id]
            },
            {
                label: domain.active ? this.getDisableStateLabel() : this.getEnableStateLabel(),
                visible: this.authService.hasRole('ROLE_SYSTEM_ADMIN'),
                command: () => this.changeState(domain)
            },
            {
                label: this.translate.instant('DOMAINS.DELETE_BUTTON'),
                visible: this.authService.hasRole('ROLE_SYSTEM_ADMIN'),
                command: () => this.openRemovalModal(domain)
            }
        ];

        this.rowMenu.toggle(event);
    }

    onRowMenuKeydown(event: KeyboardEvent, domain: Domain): void {
        if (event.key === 'Enter') {
            // suppress the click the browser synthesizes for Enter, so the menu toggles only once
            event.preventDefault();
            this.openRowMenu(event, domain);
        }
    }


}
