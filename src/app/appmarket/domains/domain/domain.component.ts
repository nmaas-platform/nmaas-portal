import {Component, OnInit, ViewChild} from '@angular/core';
import { Location, AsyncPipe, SlicePipe, TitleCasePipe, DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {Domain} from '../../../model/domain';
import {AppsService, CacheService, DomainService, UserService} from '../../../service';
import {BaseComponent} from '../../../shared/common/basecomponent/base.component';
import { NG_VALIDATORS, PatternValidator, FormsModule } from '@angular/forms';
import {User} from '../../../model';
import {Observable, of} from 'rxjs';
import {UserRole} from '../../../model/userrole';
import {AuthService} from '../../../auth/auth.service';
import {ModalComponent} from '../../../shared'; 
import {map, shareReplay, take} from 'rxjs/operators';
import {DcnDeploymentType} from '../../../model/dcndeploymenttype';
import {CustomerNetwork} from '../../../model/customernetwork';
import {MinLengthDirective} from '../../../directive/min-length.directive';
import {MaxLengthDirective} from '../../../directive/max-length.directive';
import {DomainAnnotation} from '../../../model/domain-annotation';
import { ClusterManager } from '../../../model/cluster-manager';
import {ToastContainerComponent, ToastMode} from '../../../shared/toast-container/toast-container.component';
import {ResourcesLimitService} from '../../../service/resources-limit.service';
import {GlobalResourcesLimit} from '../../../model/global-resources-limit';
import { Bind } from '@openng/optimus-ui/bind';
import { InputText } from '@openng/optimus-ui/inputtext';
import { RolesDirective } from '../../../directive/roles.directive';
import { DomainNamespaceAnnotationsComponent } from '../../../shared/domain-namespace-annotations/domain-namespace-annotations.component';
import { Accordion, AccordionPanel, AccordionHeader, AccordionContent } from '@openng/optimus-ui/accordion';
import { Ripple } from '@openng/optimus-ui/ripple';
import { TableModule } from '@openng/optimus-ui/table';
import { PrimeTemplate } from '@openng/optimus-ui/api';
import { ModalComponent as ModalComponent_1 } from '../../../shared/modal/modal.component';
import { TranslatePipe } from '@ngx-translate/core';


@Component({
    selector: 'app-domain',
    templateUrl: './domain.component.html',
    styleUrls: ['./domain.component.css'],
    providers: [
        { provide: NG_VALIDATORS, useExisting: PatternValidator, multi: true },
        { provide: NG_VALIDATORS, useExisting: MinLengthDirective, multi: true },
        { provide: NG_VALIDATORS, useExisting: MaxLengthDirective, multi: true }
    ],
    imports: [FormsModule, Bind, InputText, RolesDirective, DomainNamespaceAnnotationsComponent, Accordion, AccordionPanel, Ripple, AccordionHeader, AccordionContent, MinLengthDirective, MaxLengthDirective, TableModule, PrimeTemplate, RouterLink, ModalComponent_1, AsyncPipe, SlicePipe, TitleCasePipe, DatePipe, TranslatePipe]
})


export class DomainComponent extends BaseComponent implements OnInit {

    public domainId: number;
    public domain: Domain;
    public dcnUpdated = false;
    public domainUsers: User[] = [];
    protected domainCache: CacheService<number, Domain> = new CacheService<number, Domain>();
    public keys: any = Object.keys(DcnDeploymentType).filter((type) => {
        return Number.isNaN(Number(type));
    });

    @ViewChild(ModalComponent, {static: true})
    public modal: ModalComponent;

    public displayCustomerNetworksSection = false;

    public annotations : Observable<DomainAnnotation[]> = of([]);

    public errorMessage = "";

    public domainLimit: GlobalResourcesLimit = {
        memory: null,
        cpu: null,
        instancesNo: null,
        containersNo: null,
        limitType: 'DOMAIN'
    };

    public cluster: ClusterManager = new ClusterManager();

    constructor(public domainService: DomainService,
                protected userService: UserService,
                private readonly router: Router,
                private readonly route: ActivatedRoute,
                private readonly location: Location,
                public authService: AuthService,
                protected appsService: AppsService,
                private readonly toast: ToastContainerComponent,
                private readonly resourcesLimitsService: ResourcesLimitService) {
        super();
    }

    ngOnInit() {
        console.log(this.getCurrentMode());
        this.modal.setModalType('warning');
        this.modal.setStatusOfIcons(true);
        this.mode = this.getMode(this.route);
        console.warn("Route:",this.route, this.getMode(this.route))
        this.route.params.subscribe(params => {
            if (params['id'] === undefined) {
                this.domain = new Domain();
                this.domain.active = true;
                this.annotations = this.domainService.getAnnotations();
                this.annotations.subscribe(data => {
                    this.domain.annotations = data;
                })
            } else {
                this.domainId = +params['id'];
                this.domainService.getOne(this.domainId).subscribe({
                    next: (domain: Domain) => {
                        this.domain = domain;
                        if(domain.clusters.length >0) {
                            this.cluster = domain.clusters[0];
                        }
                        this.domain.applicationStatePerDomain
                            .sort((a, b) => a.applicationBaseName.localeCompare(b.applicationBaseName))
                    },
                    error: err => {
                        console.error(err);
                        if (err.statusCode && (err.statusCode === 404 ||
                            err.statusCode === 401 || err.statusCode === 403 || err.statusCode === 500)) {
                            this.router.navigateByUrl('/notfound');
                        }
                    }
                });
                this.resourcesLimitsService.getDomainLimit(this.domainId).subscribe((limit) => {
                    this.domainLimit = limit ?? this.domainLimit
                })
            }
            if (!this.authService.hasRole('ROLE_OPERATOR')) {
                let users: Observable<User[]>;
                users = this.userService.getAll(this.domainId);

                users.subscribe((all) => {
                    this.domainUsers = all;
                });
            }
        });
    }

    public submit(): void {
        if (this.domainId === undefined) {
            this.domainService.add(this.domain).subscribe({
                next: (domain) => {
                    this.domainId = domain.id;
                    this.toast.show('TOAST.SUCCESS.NEW_DOMAIN', ToastMode.SUCCESS, 'TOAST.SUCCESS_HEADER')
                    if (this.hasAnyLimit()) {
                        this.resourcesLimitsService.setDomainLimit(this.domainId, this.domainLimit).subscribe();
                    }
                    this.router.navigate(['admin/domains/'])
                },
                error: err => {
                    console.error(err);
                    if (err.statusCode === 409 || err?.message === undefined) {
                        this.errorMessage = err;
                    } else {
                        this.errorMessage = err.message;
                    }
                    this.toast.show('TOAST.ERROR.NEW_DOMAIN', ToastMode.DANGER, 'TOAST.ERROR_HEADER')
                }
            });
        } else {
            this.updateExistingDomain();
            if (this.domainLimit?.id) {
                this.resourcesLimitsService.updateDomainLimit(this.domainLimit).subscribe();
            } else if (this.hasAnyLimit()) {
                this.resourcesLimitsService.setDomainLimit(this.domainId, this.domainLimit).subscribe();
            }
            this.toast.show('TOAST.SUCCESS.UPDATE_DOMAIN', ToastMode.SUCCESS, 'TOAST.SUCCESS_HEADER' )
        }
        this.domainService.setUpdateRequiredFlag(true);
    }

    public hasAnyLimit(): boolean {
        return !!(
                this.domainLimit?.cpu ||
                this.domainLimit?.instancesNo ||
                this.domainLimit?.memory ||
                this.domainLimit?.containersNo
        )
    }

    public disableLimits(): void {
        if (this.domainLimit?.id) {
            this.resourcesLimitsService.deleteDomainLimit(this.domainLimit.id).subscribe(() => {
                    this.domainLimit = {
                        memory: null,
                        cpu: null,
                        instancesNo: null,
                        containersNo: null,
                        limitType: 'DOMAIN'
                    };
            });
        }
    }

    public updateExistingDomain(): void {
        this.authService.hasRole('ROLE_SYSTEM_ADMIN') ? this.domainService.update(this.domain).subscribe(
            () => this.handleDcnConfiguration()) : this.domainService.updateTechDetails(this.domain).subscribe(
            () => this.handleDcnConfiguration());
    }

    public handleDcnConfiguration(): void {
        if (this.dcnUpdated && this.isManual()) {
            this.modal.show();
        } else {
            this.router.navigate(['admin/domains/']);
        }
    }

    public updateDcnConfigured(): void {
        this.domainService.updateDcnConfigured(this.domain).subscribe(() => {
            this.modal.hide();
            this.router.navigate(['admin/domains/']);
        });
    }

    public changeDcnFieldUpdatedFlag(): void {
        this.dcnUpdated = !this.dcnUpdated;
    }

    public getDomainRoleNames(roles: UserRole[]): UserRole[] {
        const domainRoles: UserRole[] = [];
        roles.forEach((value => {
            if (value.domainId === this.domainId) {
                domainRoles.push(value);
            }
        }));
        return domainRoles;
    }

    public getDomainName(domainId: number): Observable<string> {
        if (this.domainCache.hasData(domainId)) {
            return of(this.domainCache.getData(domainId).codename);
        } else {
            return this.domainService.getOne(domainId).pipe(
                map((domain) => {
                    this.domainCache.setData(domainId, domain);
                    return domain.codename
                }),
                shareReplay(1),
                take(1));
        }
    }

    public filterDomainNames(user: User): UserRole[] {
        return user.roles.filter(role => role.domainId !== this.domainService.getGlobalDomainId() || role.role.toString() !== 'ROLE_GUEST');
    }

    public isManual(): boolean {
        return this.domain.domainDcnDetails.dcnDeploymentType === 'MANUAL';
    }

    public removeNetwork(index: number) {
        this.domain.domainDcnDetails.customerNetworks.splice(index, 1);
    }

    public addNetwork() {
        this.domain.domainDcnDetails.customerNetworks.push(new CustomerNetwork());
    }

    public handleAnnotationsChange(event: DomainAnnotation[]){
        this.domain.annotations = event;
        console.log("Updated domain annotations", this.domain.annotations)

    }

    public handleAnnotationDelete(event : number) {
        this.domain.annotations = this.domain.annotations.filter(val => val.id !== event)
        console.log("Updated domain annotations", this.domain.annotations)
    }

}
