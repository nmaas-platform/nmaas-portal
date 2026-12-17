import {Component} from '@angular/core';
import {AppdeploymentService} from '../../appdeployment.service';
import { Bind } from '@openng/optimus-ui/bind';
import { TableModule } from '@openng/optimus-ui/table';
import { PrimeTemplate } from '@openng/optimus-ui/api';

@Component({
    selector: 'app-appsummary',
    templateUrl: './appsummary.component.html',
    styleUrls: [],
    imports: [Bind, TableModule, PrimeTemplate]
})
export class AppsummaryComponent {

    constructor(public deploy: AppdeploymentService) {
    }

}
