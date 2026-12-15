import {Component, OnInit} from '@angular/core';
import {BaseComponent} from '../../../../shared/common/basecomponent/base.component';
import {Cluster} from '../../../../model/cluster';
import {ClusterService} from '../../../../service/cluster.service';
import {ActivatedRoute, Router} from '@angular/router';
import {ComponentMode} from '../../../../shared';
import { ClusterDetailsComponent as ClusterDetailsComponent_1 } from '../../../../shared/admin/clusters/details/clusterdetails.component';

@Component({
    selector: 'app-clusterdetails',
    templateUrl: './clusterdetails.component.html',
    styleUrls: [],
    imports: [ClusterDetailsComponent_1]
})
export class ClusterDetailsComponent extends BaseComponent implements OnInit {
    public cluster: Cluster;

    public error: string;

    constructor(readonly clusterService: ClusterService, readonly route: ActivatedRoute, readonly router: Router) {
        super();
    }

    ngOnInit() {
        this.clusterService.getCluster().subscribe({
            next: cluster => {
                this.cluster = cluster;
            },
            error: () => {
                this.cluster = new Cluster();
                this.mode = ComponentMode.CREATE;
            }
        });
    }

}
