import {Component, OnInit, ViewChild} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {DomainService, UserService} from '../../../service';
import {BaseComponent} from '../../../shared/common/basecomponent/base.component';
import {ComponentMode, ModalComponent} from '../../../shared';
import {DomainGroup} from '../../../model/domaingroup';
import {Domain} from '../../../model/domain';
import {User} from '../../../model';
import {AuthService} from '../../../auth/auth.service';
import {ProfileService} from '../../../service/profile.service';
import {ToastContainerComponent, ToastMode} from '../../../shared/toast-container/toast-container.component';
import {GlobalResourcesLimit} from '../../../model/global-resources-limit';
import {ResourcesLimitService} from '../../../service/resources-limit.service';
import {switchMap, timer} from 'rxjs';
import { FormsModule } from '@angular/forms';
import { Bind } from '@openng/optimus-ui/bind';
import { InputText } from '@openng/optimus-ui/inputtext';
import { RolesDirective } from '../../../directive/roles.directive';
import { Accordion, AccordionPanel, AccordionHeader, AccordionContent } from '@openng/optimus-ui/accordion';
import { Ripple } from '@openng/optimus-ui/ripple';
import { ModalComponent as ModalComponent_1 } from '../../../shared/modal/modal.component';
import { MultiSelect } from '@openng/optimus-ui/multiselect';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-domain-group-view',
    templateUrl: './domain-group-view.component.html',
    styleUrls: ['./domain-group-view.component.css'],
    imports: [FormsModule, Bind, InputText, RolesDirective, Accordion, AccordionPanel, Ripple, AccordionHeader, AccordionContent, ModalComponent_1, MultiSelect, TranslatePipe]
})
export class DomainGroupViewComponent extends BaseComponent implements OnInit {

    public domainGroupId;
    public domainGroup = new DomainGroup();
    public addingMode = false;
    public domains: Domain[] = [];
    public domainsToAdd = [];
    public usersToAdd = [];
    public usersFound = [];
    activeIndexes: number[] =[];
    allExpanded = false;

    public searchUser = '';

    public errorMessage = '';
    public domainGroupLimit: GlobalResourcesLimit = {
        memory: null,
        cpu: null,
        instancesNo: null,
        containersNo: null,
        limitType: 'DOMAIN_GROUP'
    };


    @ViewChild(ModalComponent, {static: true})
    public readonly modal: ModalComponent;

    @ViewChild('userAccess')
    public userAccessModal: ModalComponent;

    constructor(private readonly router: Router,
                private readonly route: ActivatedRoute,
                private readonly domainService: DomainService,
                private readonly userService: UserService,
                private readonly authService: AuthService,
                private readonly profileService: ProfileService,
                private readonly toast: ToastContainerComponent,
                private readonly resourcesLimitsService: ResourcesLimitService
    ) {
        super();
    }

    ngOnInit(): void {
        this.mode = this.getMode(this.route);
        console.warn('Route:', this.route, this.getMode(this.route))
        this.refreshDomainForAdd();
        if (this.route.snapshot.data['mode'] === ComponentMode.CREATE) {
            console.warn('creation mode');
            this.addingMode = true;
        }
        this.route.params.subscribe(params => {
            if (params['id'] !== undefined) {
                this.domainGroupId = +params['id'];
                this.domainService.getDomainGroup(this.domainGroupId).subscribe({
                    next: (domainGroup) => {
                        this.domainGroup = domainGroup;
                        this.sortApplication();
                    }
                    ,
                    error: (err) => {
                        console.error(err);
                        if (err.statusCode && (err.statusCode === 404 ||
                            err.statusCode === 401 || err.statusCode === 403 || err.statusCode === 500)) {
                            this.router.navigateByUrl('/notfound');
                        }
                    }
                })
                timer(200)
                    .pipe(
                        switchMap(() =>
                            this.resourcesLimitsService.getDomainGroupLimit(this.domainGroupId)
                        )
                    )
                    .subscribe(limit => {
                        this.domainGroupLimit = limit ?? this.domainGroupLimit
                    });
            }
        })
    }

    submit(refresh = true) {
        console.log(this.domainGroup)
        // creation
        if (this.domainGroup.id === undefined || this.domainGroup.id === null) {
            this.profileService.getOne().subscribe(owner => {
                this.domainGroup.managers.push(owner)
                this.domainService.createDomainGroup(this.domainGroup).subscribe({
                    next: (data) => {
                        console.warn('crated', data);
                        this.authService.loadUser()
                        if (this.hasAnyLimit()) {
                            this.resourcesLimitsService.setDomainLimit(data.id, this.domainGroupLimit).subscribe();
                        }
                        this.router.navigate(['/admin/domains/groups/view/', data.id]);
                    },
                    error: (err) => {
                        console.error(err);
                        if (err.statusCode !== 409 && err?.message !== undefined) {
                            this.errorMessage = err.message;
                        } else {
                            this.errorMessage = err;
                        }
                        this.toast.show('TOAST.ERROR.NEW_GROUP', ToastMode.DANGER, 'TOAST.ERROR_HEADER')
                    }
                })
            })

        } else {
            this.domainService.updateDomainGroup(this.domainGroup, this.domainGroupId).subscribe(_ => {
                if (refresh) {
                    this.authService.loadUser()
                    this.refresh();
                } else {
                    this.authService.loadUser()
                    this.router.navigate(['/admin/domains/groups'])
                }
            });
            if (this.domainGroupLimit?.id) {
                this.resourcesLimitsService.updateDomainLimit(this.domainGroupLimit).subscribe();
            } else if (this.hasAnyLimit()) {
                this.resourcesLimitsService.setDomainLimit(this.domainGroupId, this.domainGroupLimit).subscribe();
            }
        }
    }

    public hasAnyLimit(): boolean {
        return !!(
            this.domainGroupLimit?.cpu ||
            this.domainGroupLimit?.instancesNo ||
            this.domainGroupLimit?.memory ||
            this.domainGroupLimit?.containersNo
        )
    }

    public disableLimits(): void {
        if (this.domainGroupLimit?.id) {
            this.resourcesLimitsService.deleteDomainLimit(this.domainGroupLimit.id).subscribe(() => {
                this.domainGroupLimit = {
                    memory: null,
                    cpu: null,
                    instancesNo: null,
                    containersNo: null,
                    limitType: 'DOMAIN_GROUP'
                };
            });
        }
    }

    public deleteDomainFromGroup(domain: Domain) {
        this.domainService.deleteDomainFromGroup(this.domainGroup.id, domain.id).subscribe(_ => {
            this.refresh()
            this.refreshDomainForAdd()
        })
    }

    public refresh() {
        this.domainService.getDomainGroup(this.domainGroup.id).subscribe(data => this.domainGroup = data);
    }

    public showModal(): void {
        this.filterDomainInModal();
        this.modal.show();
    }

    public filterDomainInModal() {
        const domainIds = new Set(this.domainGroup.domains.map(val => val.id));
        this.domains = this.domains.filter(value => !domainIds.has(value.id))
    }

    public closeModal(): void {
        const domainIds = this.domainsToAdd.map(val => val.id);
        this.domainService.addDomainsToGroup(this.domainGroup.id, domainIds).subscribe(_ => {
            this.refresh();
            this.domainsToAdd = [];
            this.refreshDomainForAdd();

        });
        this.modal.hide();
    }

    public refreshDomainForAdd(): void {
        this.domainService.getAll().subscribe(domains => {
            this.domains = domains.filter(value => value.id !== this.domainService.getGlobalDomainId());
        });
    }

    public toggleAll() {
        if (this.allExpanded) {
            this.activeIndexes = [];
        } else {
            this.activeIndexes = this.domainGroup.applicationStatePerDomain.map((_, i) => i);
        }

        this.allExpanded = !this.allExpanded;
    }

    public sortApplication(): void {
        if (this.domainGroup.applicationStatePerDomain !== undefined && this.domainGroup.applicationStatePerDomain !== null) {
            this.domainGroup.applicationStatePerDomain.sort((a, b) => a.applicationBaseName.localeCompare(b.applicationBaseName))
        }
    }

    public showModalUser() {
        this.userAccessModal.show();
    }

    public deleteUserAccess(user: User) {
        this.domainGroup.managers = this.domainGroup.managers.filter(val => val.id !== user.id);
        this.domainService.updateDomainGroupManagers(this.domainGroup.managers, this.domainGroupId).subscribe(view => {
            console.log('Get updated managers.. ', view);
            this.domainGroup = view;
            this.refresh()
        })
    }

    /**
     * Modal Access User functions
     */
    public searchUsers(search: string) {
        console.warn(search)
        if (search === '') {
            this.usersFound = [];
        } else {
            this.userService.getUserBySearchManagers(search).subscribe(data => {
                this.usersFound = [];
                const ids = new Set(this.domainGroup.managers.flatMap(val => val.id));
                const idsLocalAdded = new Set(this.usersToAdd.flatMap(val => val.id));
                console.warn(ids)
                data.forEach(user => {
                    if (!ids.has(user.id) && !idsLocalAdded.has(user.id)) {
                        this.usersFound.push(user);
                    }
                })
            })
        }
    }

    public addUser(user: User) {
        this.searchUser = ''
        user.roles = [];
        user.hasSshKeys = null;
        this.usersToAdd.push({username: user.username, id: user.id, firstname: user.firstname, lastname: user.lastname});
        this.usersFound = this.usersFound.filter(val => val.id !== user.id)
    }

    public saveUsers() {
        this.domainGroup.managers.push(...this.usersToAdd);
        this.usersToAdd = [];
        this.domainService.updateDomainGroupManagers(this.domainGroup.managers, this.domainGroupId).subscribe(view => {
            console.log('Get updated managers.. ', view);
            this.domainGroup = view;
            this.userAccessModal.hide();
            this.refresh();
        })
    }

    public removeUserFromSelected(user: User) {
        this.usersToAdd = this.usersToAdd.filter(val => val.id !== user.id)
    }

    public closeModalUserAccess() {
        this.userAccessModal.hide()
        this.usersToAdd = [];
        this.usersFound = [];
    }

    public removeMyAccess() {
        this.domainGroup.managers = this.domainGroup.managers.filter(user => user.username !== this.authService.getUsername())
        this.domainService.updateDomainGroup(this.domainGroup, this.domainGroupId).subscribe(_ => {
            this.router.navigate(['/admin/domains/groups'])
        })
    }

    protected isAdmin(): boolean {
        return this.authService.hasRole('ROLE_SYSTEM_ADMIN');
    }

}
