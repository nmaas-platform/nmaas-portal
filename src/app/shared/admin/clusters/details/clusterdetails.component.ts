import {
    Cluster,
    ClusterExtNetwork,
    IngressCertificateConfigOption,
    IngressControllerConfigOption,
    IngressResourceConfigOption,
    NamespaceConfigOption
} from '../../../../model/cluster';
import { ClusterManager } from '../../../../model/cluster-manager';
import { ClusterManagerService } from '../../../../service/cluster-manager.service';
import {BaseComponent} from '../../../common/basecomponent/base.component';
import {Component, EventEmitter, Input, Output} from '@angular/core';
import {Router} from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Bind } from '@openng/optimus-ui/bind';
import { InputText } from '@openng/optimus-ui/inputtext';
import { KeyValuePipe } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'nmaas-clusterdetails',
    templateUrl: './clusterdetails.component.html',
    styleUrls: ['./clusterdetails.component.css'],
    imports: [FormsModule, Bind, InputText, KeyValuePipe, TranslatePipe]
})
export class ClusterDetailsComponent extends BaseComponent {

    controllerConfigOption: Map<string, IngressControllerConfigOption> = new Map<string, IngressControllerConfigOption>();

    resourceConfigOption: Map<string, IngressResourceConfigOption> = new Map<string, IngressResourceConfigOption>();

    namespaceConfigOption: Map<string, NamespaceConfigOption> = new Map<string, NamespaceConfigOption>();

    certificateConfigOption: Map<string, IngressCertificateConfigOption> = new Map<string, IngressCertificateConfigOption>();

    @Input()
    public cluster: Cluster = new Cluster();

    @Input()
    public error: string;

    @Output()
    public save: EventEmitter<Cluster> = new EventEmitter<Cluster>();

    @Output()
    public delete: EventEmitter<string> = new EventEmitter<string>();

    constructor(private readonly router: Router, private readonly clusterService: ClusterManagerService) {
        super();
        this.initializeMaps();
    }

    public sendCluster(event: any) {
    console.log(event);
    const file = event.files[0];
    const view = new ClusterManager();
    view.name = "test"
    view.description="testest"
    this.clusterService.sendCluster(view, file).subscribe(result => {
        console.log(result);
    }
    )
    }

    public submit(): void {
        this.save.emit(this.cluster);
    }

    public remove(clusterName: string) {
        this.delete.emit(clusterName);
    }

    public removeNetwork(id) {
        this.cluster.externalNetworks.splice(
            this.cluster.externalNetworks.findIndex(
                function (i) {
                    return i.id === id;
                }), 1);
    }

    public addNetwork() {
        const newobj: ClusterExtNetwork = new ClusterExtNetwork();
        this.cluster.externalNetworks.push(newobj);
    }

    public trackByFn(index) {
        return index;
    }

    public getKeys(map) {
        return Array.from(map.keys());
    }

    private initializeMaps() {
        this.resourceConfigOption.set('Do nothing', IngressResourceConfigOption.NOT_USED);
        this.resourceConfigOption.set('Deploy new resource from the definition in the application chart', IngressResourceConfigOption.DEPLOY_FROM_CHART);
        this.controllerConfigOption.set('Use existing', IngressControllerConfigOption.USE_EXISTING);
        this.controllerConfigOption.set('Deploy new controller from chart repository', IngressControllerConfigOption.DEPLOY_NEW_FROM_REPO);
        this.controllerConfigOption.set('Deploy new controller from local chart archive', IngressControllerConfigOption.DEPLOY_NEW_FROM_ARCHIVE);
        this.namespaceConfigOption.set('Use default namespace', NamespaceConfigOption.USE_DEFAULT_NAMESPACE);
        this.namespaceConfigOption.set('Use domain namespace', NamespaceConfigOption.USE_DOMAIN_NAMESPACE);
        this.namespaceConfigOption.set('Create namespace', NamespaceConfigOption.CREATE_NAMESPACE);
        this.certificateConfigOption.set('Use my own wildcard certificate', IngressCertificateConfigOption.USE_WILDCARD);
        this.certificateConfigOption.set('Generate LetsEncrypt certificates automatically', IngressCertificateConfigOption.USE_LETSENCRYPT);
    }
}
