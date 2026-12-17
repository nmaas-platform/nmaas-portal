import {ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {Bundle} from '../../../model/bundle';
import {Page, PaginationSettings, OptimusLazyLoadEvent} from '../../../service/page';
import {Subject} from 'rxjs';
import { MenuItem, PrimeTemplate } from '@openng/optimus-ui/api';
import {debounceTime, distinctUntilChanged} from 'rxjs/operators';
import {AuthService} from '../../../auth/auth.service';
import {Role} from '../../../model/userrole';
import {BundleService} from '../../../service/bundle.service';
import {BundleBasic} from '../../../model/bundle-basic';
import {BundleDescription} from "../../../model/bundle-description";
import { TranslateService, TranslatePipe } from "@ngx-translate/core";
import {Menu} from "@openng/optimus-ui/menu";
import { Bind } from '@openng/optimus-ui/bind';
import { IconField } from '@openng/optimus-ui/iconfield';
import { FormsModule } from '@angular/forms';
import { InputText } from '@openng/optimus-ui/inputtext';
import { InputIcon } from '@openng/optimus-ui/inputicon';
import { RolesDirective } from '../../../directive/roles.directive';
import { RouterLink } from '@angular/router';
import { TableModule } from '@openng/optimus-ui/table';

@Component({
    selector: 'app-bundle-list',
    templateUrl: './bundle-list.component.html',
    styleUrl: './bundle-list.component.css',
    imports: [Bind, IconField, FormsModule, InputText, InputIcon, RolesDirective, RouterLink, TableModule, PrimeTemplate, Menu, TranslatePipe]
})
export class BundleListComponent implements OnInit, OnDestroy {

    @ViewChild('rowMenu') rowMenu!: Menu;
    rowMenuItems: MenuItem[] = [];

    private readonly debounceTimeMs = 300;

    private readonly lazyLoadSubject = new Subject<OptimusLazyLoadEvent>();
    protected paginationSettings: PaginationSettings = new PaginationSettings(0, 15, 1, 'id', 'asc', {}, 0);
    protected loading: boolean = false;

    protected searchValue = '';
    protected bundles: BundleBasic[]

    public bundle: Bundle;

    constructor(private readonly bundleService: BundleService,
                private readonly cdr: ChangeDetectorRef,
                public translate: TranslateService,
                private readonly authService: AuthService
    ) {
    }

    ngOnInit() {
        this.lazyLoadSubject.pipe(
            debounceTime(this.debounceTimeMs),
            distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr))
        ).subscribe((event: OptimusLazyLoadEvent) => {
            this.loadBundles(event);
        });
    }
    ngOnDestroy() {
        this.lazyLoadSubject.complete();
        this.lazyLoadSubject.unsubscribe();
    }

    private loadBundles(event?: OptimusLazyLoadEvent) {
        this.loading = true;
        this.cdr.detectChanges();

        if (event) {
            this.paginationSettings.maxItemsOnPage = event.rows;
            this.paginationSettings.pageNumber = event.first / event.rows + 1;
            this.paginationSettings.sortField = event.sortField || 'id';
            this.paginationSettings.sortOrder = event.sortOrder === 1 ? 'asc' : 'desc';
        }
        console.debug('loadBundles', this.paginationSettings);

        if (this.hasPrivileges()) {
            this.bundleService.getAll(
                // this.paginationSettings.pageNumber,
                0,
                this.paginationSettings.maxItemsOnPage,
                this.paginationSettings.sortField +
                this.paginationSettings.sortOrder === 'asc' ? ',asc' : ',desc',
                this.searchValue
                ).subscribe({
                next:(data: Page<BundleBasic>) => {
                    this.bundles = data.content;
                    this.setPaginationSettings(data);
                    this.loading = false;
                },
                error: (err) => {
                    console.error('Error loading bundles', err);
                    this.loading = false;
                }
                }
            );
        } else {
            console.debug('No privileges to view bundles');
        }
    }

    private hasPrivileges(): boolean {
        return this.authService.hasRole(
                Role[Role.ROLE_SYSTEM_ADMIN])
            || this.authService.hasRole(Role[Role.ROLE_OPERATOR])
            || this.authService.hasRole(Role[Role.ROLE_GROUP_MANAGER]
            );
    }
    private setPaginationSettings(page: any): void {
        this.paginationSettings.totalPages = page.totalPages;
        this.paginationSettings.totalElements = page.totalElements;
    }

    protected onTableLazyLoad(event: OptimusLazyLoadEvent): void {
        this.lazyLoadSubject.next(event);
    }

    protected applyFilter(): void {
        this.paginationSettings.pageNumber = 1;
        this.paginationSettings.totalElements = 0;
        this.lazyLoadSubject.next({
          first: (this.paginationSettings.pageNumber - 1) * this.paginationSettings.maxItemsOnPage,
          rows: this.paginationSettings.maxItemsOnPage,
          sortField: this.paginationSettings.sortField,
          sortOrder: this.paginationSettings.sortOrder === 'asc' ? 1 : -1,
          filters: { searchValue: this.searchValue }
        });
    }
    private getAvailableDescLanguages(bundle: BundleBasic){
        return bundle.descriptions.map(d => d.language);
    }

    getDescription(bundle: BundleBasic): BundleDescription | undefined {
        if(this.getAvailableDescLanguages(bundle).includes(this.translate.getCurrentLang())){
            return bundle.descriptions?.find(d => d.language === this.translate.getCurrentLang());
        }else{
            return bundle.descriptions?.find(d => d.language === 'en');
        }
    }

    deleteBundle(id:number): void{
        this.bundleService.deleteBundle(id).subscribe(() => {
            this.lazyLoadSubject.next({
                first: 0,
                rows: this.paginationSettings.maxItemsOnPage,
                sortField: this.paginationSettings.sortField,
                sortOrder: this.paginationSettings.sortOrder === 'asc' ? 1 : -1,
                filters: {}
            })
        })
    }

    openRowMenu(event: Event, bundle: Bundle) {

        this.rowMenuItems = [
            {
                label:this.translate.instant( 'BUNDLES.EDIT'),
                routerLink: ['edit', bundle.id]
            },
            {
                label: this.translate.instant( 'BUNDLES.DELETE'),
                command: () => this.deleteBundle(bundle?.id)
            }
        ];

        this.rowMenu.toggle(event);
    }

}
