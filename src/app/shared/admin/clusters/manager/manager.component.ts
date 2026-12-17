import { Component, OnDestroy, ViewChild } from '@angular/core';
import { ClusterManagerService } from '../../../../service/cluster-manager.service';
import { ClusterManager } from '../../../../model/cluster-manager';
import { ModalComponent } from '../../../modal';
import { UserDataService } from '../../../../service/userdata.service';
import { debounceTime } from 'rxjs';
import {Menu} from '@openng/optimus-ui/menu';
import { MenuItem, PrimeTemplate } from '@openng/optimus-ui/api';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { Bind } from '@openng/optimus-ui/bind';
import { IconField } from '@openng/optimus-ui/iconfield';
import { FormsModule } from '@angular/forms';
import { InputText } from '@openng/optimus-ui/inputtext';
import { InputIcon } from '@openng/optimus-ui/inputicon';
import { RouterLink } from '@angular/router';
import { TableModule } from '@openng/optimus-ui/table';

@Component({
    selector: 'app-manager',
    templateUrl: './manager.component.html',
    styleUrl: './manager.component.css',
    imports: [Bind, IconField, FormsModule, InputText, InputIcon, RouterLink, TableModule, PrimeTemplate, Menu, TranslatePipe]
})
export class ClusterManagerComponent implements OnDestroy {

  public clusters: ClusterManager[] = [];

  public updatedFile: File = null;
  public maxItemsOnPage = 15;
  public assignedDomain: boolean = false;
  public searchValue = '';
  filteredClusters: ClusterManager[] = [];

  private pipeRefresh: any;


  @ViewChild(ModalComponent, { static: true })
  public modal: ModalComponent;

  @ViewChild('rowMenu') rowMenu!: Menu;
  rowMenuItems: MenuItem[] = [];

  constructor(private readonly clusterService: ClusterManagerService,
              protected readonly userDataService: UserDataService,
              public readonly translate: TranslateService
  ) {
    this.getAllClusters();

  }

  ngOnDestroy(): void {
      this.pipeRefresh.unsubscribe();
      this.pipeRefresh = null;
  }

  public saveFile(event: any) {
    console.log(event);
    this.updatedFile = event.files[0];
  }

  public getAllClusters() {
    this.pipeRefresh = this.userDataService.selectedDomainId.pipe(debounceTime(300)).subscribe((domainId) => {
      if (domainId == null) {
        this.clusterService.getAllClusters().subscribe(result => {
          console.log(result);
          this.clusters = result;
          this.filterClusters();
        })
      } else {
        this.clusterService.getClustersInDomain(domainId).subscribe(result => {
          console.log(result);
          this.clusters = result;
          this.filterClusters();
        });
      }
    });


  }


  public deleteCluster(cluster: ClusterManager) {
    this.clusterService.deleteCluster(cluster.id).subscribe({
      next: () => {
        console.log('Cluster deleted successfully');
        this.getAllClusters();
      }, error: error => {
        console.error('Error deleting cluster:', error);
      }
    });
  }


  filterClusters() {
    const value = this.searchValue?.toLowerCase() || '';
    this.filteredClusters = this.clusters.filter(cluster =>
      cluster.name?.toLowerCase().includes(value) ||
      cluster.codename?.toLowerCase().includes(value) ||
      cluster.id?.toString().includes(value)
    );
  }

  refreshCluster(id) {
    this.clusterService.refreshCluster(id).subscribe(() => {
        this.getAllClusters();
      },
      error => {
        console.error('Error refreshing cluster:', error);
      }
    );
  }

  openRowMenu(event: Event, cluster: ClusterManager) {

    this.rowMenuItems = [
      {
        label: this.translate.instant('CLUSTERS.EDIT'),
        routerLink: ['edit', cluster.id]
      },
      {
        label: this.translate.instant( 'CLUSTERS.REMOVE'),
        command: () => this.deleteCluster(cluster)
      },
      {
        label: this.translate.instant( 'CLUSTERS.REFRESH'),
        command: () => this.refreshCluster(cluster.id)
      }
    ];

    this.rowMenu.toggle(event);
  }
}
