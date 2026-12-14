import {AuthService} from '../../../auth/auth.service';
import {Domain} from '../../../model/domain';
import {DomainService} from '../../../service';
import {UserDataService} from '../../../service/userdata.service';
import {Component, OnInit} from '@angular/core';
import {BehaviorSubject, interval, Observable, of, Subscription} from 'rxjs';
import {map} from 'rxjs/operators';
import {ProfileService} from '../../../service/profile.service';
import {User} from '../../../model';
import {Role} from '../../../model/userrole';
import { Bind } from '@openng/optimus-ui/bind';
import { Select } from '@openng/optimus-ui/select';
import { FormsModule } from '@angular/forms';
import { PrimeTemplate } from '@openng/optimus-ui/api';
import { AsyncPipe } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'nmaas-domain-filter',
    templateUrl: './domainfilter.component.html',
    styleUrls: ['./domainfilter.component.css'],
    imports: [Bind, Select, FormsModule, PrimeTemplate, AsyncPipe, TranslatePipe]
})
export class DomainFilterComponent implements OnInit {

    public domainId: number;

    public domainName: string;

    public domains: Observable<Domain[]>;

    public refresh: Subscription;

    public profile: User;

    public searchTerm = '';

    private readonly filteredDomainsSub = new BehaviorSubject<any[]>([]);

    private domainsLocal: Domain[] = [];

    selectedDomain: any;

    public readonly filteredDomains = this.filteredDomainsSub.asObservable();

    constructor(private readonly authService: AuthService,
                private readonly domainService: DomainService,
                private readonly userData: UserDataService,
                private readonly profileService: ProfileService) {
    }

    ngOnInit() {
        if (this.authService.hasRole('ROLE_SYSTEM_ADMIN')) {
            this.refresh = interval(10000).subscribe(next => {
                if (this.domainService.shouldUpdate()) {
                    this.updateDomains();
                    this.domainService.setUpdateRequiredFlag(false);
                }
            });
        }
        this.profileService.getOne().subscribe(
            profile => {
                this.profile = profile;
                const domainIds = new Set((this.profile.roles ?? []).map(r => r.domainId));
                const roles = new Set((this.profile.roles ?? []).map(r => r.role));

                this.updateDomains();
                this.domains.subscribe(domain => {
                    const sessionSelectedDomainId = Number(localStorage.getItem('selectedDomainId'));
                    let savedDomain: Domain
                    if (Number.isFinite(sessionSelectedDomainId)
                        && (
                            domainIds.has(sessionSelectedDomainId))
                        || roles.has(Role.ROLE_SYSTEM_ADMIN)
                    ) {
                        savedDomain = domain.find(d => d.id === sessionSelectedDomainId);
                    } else {
                        savedDomain = domain.find(d => d.id === this.profile.defaultDomain);
                    }

                    if (savedDomain) {
                        this.selectedDomain = savedDomain;
                        this.domainName = savedDomain.name;
                        this.userData.selectDomainId(savedDomain.id);
                    } else {
                        this.selectedDomain = domain[0];
                        this.domainName = domain[0].name;
                        this.userData.selectDomainId(domain[0].id)
                    }
                    this.filteredDomainsSub.next(domain);
                });
            }
        );

        this.userData.selectedDomainId.subscribe(id => this.domainId = id);
    }

    public updateFilter() {
        this.filteredDomainsSub.next(this.domainsLocal.filter(obj => obj.name.toLowerCase().includes(this.searchTerm.toLowerCase())));

    }

    public updateDomains(): void {
        if (this.authService.hasRole('ROLE_SYSTEM_ADMIN')) {
            this.domains = this.domainService.getAllBase();
        } else {
            this.domains = this.domainService.getMyDomains();
            const globalDomainId = this.domainService.getGlobalDomainId();
            this.domains ??= of([]);
            if (this.authService.hasDomainRole(globalDomainId, 'ROLE_GUEST')) {
                this.filterOutGlobalDomain();
                this.filterOutNotActiveDomains();
            }
        }
        this.sortDomains();
    }

    private filterOutNotActiveDomains(): void {
        this.domains = this.domains.pipe(
            map(
                (domains) => domains.filter(domain => domain.active)
            )
        );
    }

    private filterOutGlobalDomain(): void {
        const globalDomainId = this.domainService.getGlobalDomainId();
        this.domains = this.domains.pipe(
            map(
                (domains) => domains.filter(domain => domain.id !== globalDomainId)
            )
        );
    }

    private sortDomains(): void {
        const globalDomainId = this.domainService.getGlobalDomainId();
        console.log(this.domains);
        this.domains = this.domains.pipe(
            map(
                domains => {
                    const global = domains.find(domain => domain.id === globalDomainId);
                    const defaultDomain = domains.find(domain => domain.id === this.profile.defaultDomain);
                    domains = domains.filter(domain => domain.id !== globalDomainId && domain.id !== this.profile.defaultDomain);

                    domains.sort((a: Domain, b: Domain): number => {
                        return a.name.localeCompare(b.name)
                    })
                    if (global !== undefined) {
                        domains.unshift(global)
                    }
                    if (defaultDomain !== undefined && this.profile.defaultDomain !== globalDomainId) {
                        domains.unshift(defaultDomain)
                    }
                    this.domainsLocal = domains;
                    this.filteredDomainsSub.next(this.domainsLocal);
                    return domains
                }
            )
        )
        console.log(this.domainsLocal);

    }

    public changeDomain(domainId: number, domainName: string) {
        console.log(`domainChange(${domainId})`);
        this.domainId = domainId;
        this.domainName = domainName;
        this.userData.selectDomainId(Number(domainId));

        localStorage.setItem('selectedDomainId', domainId.toString());
        localStorage.setItem('selectedDomainName', domainName);
    }

    public getCurrent() {
        return this.domainName;
    }
}
