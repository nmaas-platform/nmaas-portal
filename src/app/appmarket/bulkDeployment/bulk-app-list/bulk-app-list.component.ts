import {Component, OnInit} from '@angular/core';
import {BulkDeployment} from '../../../model/bulk-deployment';
import {AppdeploymentService} from '../appdeployment.service';
import {BulkType} from '../../../model/bulk-response';
import { BulkListComponent } from '../bulk-list/bulk-list.component';

@Component({
    selector: 'app-bulk-app-list',
    templateUrl: './bulk-app-list.component.html',
    styleUrls: [],
    imports: [BulkListComponent]
})
export class BulkAppListComponent implements OnInit {

    public bulks: BulkDeployment[] = [];

    public mode = BulkType.APPLICATION;

    constructor(private readonly deployService: AppdeploymentService) {
    }

    ngOnInit(): void {
     this.onRefresh();
    }

    onRefresh(showDeleted = false) : void {
        this.deployService.getBulksAppDeployments(showDeleted).subscribe(data => {
            data = data.sort((a, b) => new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime())
            this.bulks = data
        });
    }
 }
