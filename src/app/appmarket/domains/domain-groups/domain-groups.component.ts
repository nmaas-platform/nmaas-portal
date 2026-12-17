import {ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {DomainService} from '../../../service';
import {DomainGroupList} from '../../../model/domaingroup';
import {Menu} from '@openng/optimus-ui/menu';
import { MenuItem, PrimeTemplate } from '@openng/optimus-ui/api';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import {Page, PaginationSettings, OptimusLazyLoadEvent} from '../../../service/page';
import {Subject} from 'rxjs';
import {debounceTime} from 'rxjs/operators';
import { Bind } from '@openng/optimus-ui/bind';
import { IconField } from '@openng/optimus-ui/iconfield';
import { FormsModule } from '@angular/forms';
import { InputText } from '@openng/optimus-ui/inputtext';
import { InputIcon } from '@openng/optimus-ui/inputicon';
import { RolesDirective } from '../../../directive/roles.directive';
import { RouterLink } from '@angular/router';
import { TableModule } from '@openng/optimus-ui/table';

@Component({
    selector: 'app-domain-groups',
    templateUrl: './domain-groups.component.html',
    styleUrls: ['./domain-groups.component.css'],
    imports: [Bind, IconField, FormsModule, InputText, InputIcon, RolesDirective, RouterLink, TableModule, PrimeTemplate, Menu, TranslatePipe]
})
export class DomainGroupsComponent implements OnInit, OnDestroy {


    public groups: DomainGroupList[] = [];
    public loading = false;
    public searchValue = '';

    public paginationSettings: PaginationSettings = new PaginationSettings(0, 15, 1, 'id', 'asc', {}, 0);

    @ViewChild('rowMenu') rowMenu!: Menu;
    rowMenuItems: MenuItem[] = [];
    selectedGroup: DomainGroupList | null = null;

    private readonly lazyLoadSubject = new Subject<OptimusLazyLoadEvent>();
    private readonly debounceTimeMs = 300;

    constructor(private readonly domainService: DomainService,
                public translate: TranslateService,
                private readonly cdr: ChangeDetectorRef) {
    }

    ngOnInit(): void {
        this.lazyLoadSubject.pipe(
            debounceTime(this.debounceTimeMs)
        ).subscribe(event => this.loadGroups(event));
    }
    ngOnDestroy(): void {
        this.lazyLoadSubject.complete();
        this.lazyLoadSubject.unsubscribe();
    }

    loadGroups(event?: OptimusLazyLoadEvent): void {
        this.loading = true;
        this.cdr.detectChanges();

        if (event) {
            this.paginationSettings.maxItemsOnPage = event.rows;
            this.paginationSettings.pageNumber =
                event.rows > 0 ? Math.floor(event.first / event.rows) + 1 : 1;

            this.paginationSettings.sortField = event.sortField || 'id';
            this.paginationSettings.sortOrder =
                event.sortOrder === 1 ? 'asc' : 'desc';
        }

        const paginatorEvent: OptimusLazyLoadEvent = {
            first: (this.paginationSettings.pageNumber - 1) * this.paginationSettings.maxItemsOnPage,
            rows: this.paginationSettings.maxItemsOnPage,
            sortField: this.paginationSettings.sortField,
            sortOrder: this.paginationSettings.sortOrder === 'asc' ? 1 : -1,
            filters: { searchValue: this.searchValue }
        };

        this.domainService.getAllDomainGroupsPageable(
            paginatorEvent,
            this.searchValue
        ).subscribe({
            next: (page: Page<DomainGroupList>) => {
                this.groups = page.content;
                this.paginationSettings.totalElements = page.totalElements;
                this.paginationSettings.totalPages = page.totalPages;
                this.loading = false;
            },
            error: err => {
                console.error(err);
                this.loading = false;
            }
        });
    }
    onTableLazyLoad(event: OptimusLazyLoadEvent): void {
        this.lazyLoadSubject.next(event);
    }
    deleteDomainGroup(id: number): void {
        this.domainService.deleteDomainGroup(id).subscribe(() => {
            this.lazyLoadSubject.next({
                first: 0,
                rows: this.paginationSettings.maxItemsOnPage,
                sortField: this.paginationSettings.sortField,
                sortOrder: this.paginationSettings.sortOrder === 'asc' ? 1 : -1,
                filters: {}
            });
        });
    }

    public refresh() {
        this.domainService.getAllDomainGroups().subscribe(data => {
            this.groups = data;
        })
    }
    openRowMenu(event: Event, domainGroup: DomainGroupList) {
        this.selectedGroup = domainGroup;

        this.rowMenuItems = [
            {
                label: this.translate.instant('APPS_MANAGEMENT.EDIT_BUTTON'),
                routerLink: ['edit', domainGroup?.id]
            },
            {
                label: this.translate.instant( 'APP_INSTANCE.REMOVE_BUTTON'),
                command: () => this.deleteDomainGroup(domainGroup?.id)
            }
        ];

        this.rowMenu.toggle(event);
    }

    onRowMenuKeydown(event: KeyboardEvent, domainGroup: DomainGroupList): void {
        if (event.key === 'Enter') {
            // suppress the click the browser synthesizes for Enter, so the menu toggles only once
            event.preventDefault();
            this.openRowMenu(event, domainGroup);
        }
    }

}
