import {Component, OnInit} from '@angular/core';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import {AppImagesService, DomainService} from '../../service';
import {DashboardService} from '../../service/dashboard.service';
import {ApplicationDeployedDto, DomainGroupDashboardDto, GroupAppInstanceDto} from './model/domain-group-dashboard-dto';
import { Bind } from '@openng/optimus-ui/bind';
import { Select } from '@openng/optimus-ui/select';
import { FormsModule } from '@angular/forms';
import { PrimeTemplate } from '@openng/optimus-ui/api';
import { TableModule } from '@openng/optimus-ui/table';
import { NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SecurePipe } from '../../pipe/secure.pipe';

@Component({
    selector: 'app-group-admin-dashboard',
    templateUrl: './group-admin-dashboard.component.html',
    styleUrl: './group-admin-dashboard.component.css',
    imports: [Bind, Select, FormsModule, PrimeTemplate, TableModule, NgClass, RouterLink, TranslatePipe, SecurePipe]
})
export class GroupAdminDashboardComponent implements OnInit {

    domainGroups: any[] = [];
    selectedGroup: any;
    domainAdminData: DomainGroupDashboardDto;
    groupAdminData: GroupAppInstanceDto[] = [];


    private currentLang: string;

    constructor(
        private readonly domainService: DomainService,
        private readonly dashboardService: DashboardService,
        private readonly translate: TranslateService,
        public appImagesService: AppImagesService
    ) {
    }

    ngOnInit(): void {
        this.currentLang = this.translate.getCurrentLang();


        this.domainService.getAllDomainGroups().subscribe({
            next: groups => {
                this.domainGroups = groups;
                this.selectedGroup = groups[0]
                this.getGroupAdmin()
            }
        })

    }

    public getGroupAdmin() {
        this.dashboardService.getGroupAdmin(this.selectedGroup.id).subscribe(
            (response) => {
                this.domainAdminData = response;
                this.aggregateDeploymentCounts();
                this.groupAdminData = this.buildGroupAdminData();
            }
        )
    }

    private aggregateDeploymentCounts(): void {
        this.domainAdminData?.domains.forEach(domain => {
            console.log('domain', domain);
            domain.applicationDeployed.forEach(application => {
                console.log('userLogins', this.domainAdminData.userLogins);
                const user = this.findUserForApplication(application);
                if (user) {
                    user.deploymentCount ??= 0;
                    user.deploymentCount += application.count;
                }
            });
        });
    }

    private findUserForApplication(application: ApplicationDeployedDto) {
        return this.domainAdminData?.userLogins.find(
            userDto => {
                console.log('user.userName', userDto.userName);
                console.log('application.userName', application.userName);
                return userDto.userName === application.userName
            }
        );
    }

    private buildGroupAdminData(): GroupAppInstanceDto[] {
        const instances: GroupAppInstanceDto[] = [];
        this.domainAdminData?.domains.forEach(domain => {
            domain.applicationUpgradeStatus.forEach(application => {
                const newInstance: GroupAppInstanceDto = application;
                newInstance.domainName = domain.name;
                instances.push(newInstance);
            })
        });
        return instances;
    }

    public changeGroup(event: any) {
        console.log('EVENT', event);
        this.selectedGroup = event.value;
        this.getGroupAdmin();
    }

    protected formatDate(date: any): string {
        switch (this.currentLang) {
            case 'en':
                return new Date(date).toLocaleString('en-GB');
            case 'de':
                return new Date(date).toLocaleString('de-DE');
            case 'fr':
                return new Date(date).toLocaleString('fr-FR');
            case 'pl':
            default:
                return new Date(date).toLocaleString('pl-PL');
        }
    }

}













