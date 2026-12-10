import {Component, OnInit} from '@angular/core';
import {BaseComponent} from '../../../../shared/common/basecomponent/base.component';
import {Cluster} from '../../../../model/cluster';
import {ClusterService} from '../../../../service/cluster.service';
import {ActivatedRoute, Router} from '@angular/router';
import {ComponentMode} from '../../../../shared';

@Component({
    selector: 'app-clusterdetails',
    templateUrl: './clusterdetails.component.html',
    styleUrls: [],
    standalone: false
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
