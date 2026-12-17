import {AppConfigService, CacheService} from '../../../service';
import {AppSubscriptionsService} from '../../../service/appsubscriptions.service';
import {UserDataService} from '../../../service/userdata.service';
import {ListType} from '../../common/listtype';
import {AppViewType} from '../../common/viewtype';
import {Component, Input, OnChanges, OnInit, SimpleChanges, ViewEncapsulation} from '@angular/core';
import {Observable} from 'rxjs';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import {AppDescription} from '../../../model/app-description';
import {Domain} from '../../../model/domain';
import {ApplicationBase} from '../../../model/application-base';
import { AppElementComponent } from './element/appelement.component';
import { RouterLink } from '@angular/router';
import { RateComponent } from '../../rate/rate.component';
import { AsyncPipe } from '@angular/common';

@Component({
    selector: 'nmaas-applist',
    templateUrl: './applist.component.html',
    styleUrls: ['./applist.component.css'],
    encapsulation: ViewEncapsulation.None,
    imports: [AppElementComponent, RouterLink, RateComponent, AsyncPipe, TranslatePipe]
})

export class AppListComponent implements OnInit, OnChanges {

    public ListType = ListType;
    public AppViewType = AppViewType;

    public cache: CacheService<number, boolean> = new CacheService();

    @Input()
    public appView: AppViewType = AppViewType.APPLICATION;

    @Input()
    public listType: ListType;

    @Input()
    public applications: Observable<ApplicationBase[]>;

    @Input()
    public selected: Observable<Set<number>>;

    @Input()
    public domainId: number;

    @Input()
    public domain: Observable<Domain>;

    @Input()
    public showSubscribed: boolean;

    public domainObject: Domain = undefined;

    protected bundlesApps: Map<number, boolean>



    constructor(private readonly appSubscriptionService: AppSubscriptionsService,
                private readonly userDataService: UserDataService,
                private readonly appConfig: AppConfigService,
                private readonly translate: TranslateService) {
        this.listType ??= ListType.GRID;
        this.appView ??= AppViewType.APPLICATION;
    }

    ngOnInit() {
        this.updateDomainObject();
    }

    ngOnChanges(changes: SimpleChanges) {
        this.updateDomainObject();
    }

    private updateDomainObject(): void {
        this.domain.subscribe(data => {
            this.domainObject = data;
        });
    }

    public getDescription(app: ApplicationBase): AppDescription {
        return app.descriptions.find(val => val.language === this.translate.getCurrentLang());
    }

    public getAppTags(app: ApplicationBase): string {
        return app.tags.map(t => t.name).join(', ')
    }

}
