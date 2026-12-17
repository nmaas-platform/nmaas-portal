import {Component, OnInit, ViewChild} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {AppInstanceService} from '../../../service';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import {ShellClientService} from '../../../service/shell-client.service';
import {PodInfo} from '../../../model/podinfo';
import {SelectPodModalComponent} from '../modals/select-pod-modal/select-pod-modal.component';
import { SshShellComponent } from '../ssh-shell/ssh-shell.component';

@Component({
    selector: 'app-appinstance-shell-view',
    templateUrl: './appinstance-shell-view.component.html',
    styleUrls: [],
    imports: [SshShellComponent, SelectPodModalComponent, TranslatePipe]
})
export class AppInstanceShellViewComponent implements OnInit {

    @ViewChild(SelectPodModalComponent)
    public selectPodModal: SelectPodModalComponent;

    public appInstanceId: number = undefined;
    public podName: string = undefined;
    public appInstanceName: string = undefined;
    public ready = false;
    podNames: PodInfo[] = [];
    showSelectPodModal = false;

    constructor(private readonly route: ActivatedRoute,
                public router: Router,
                private readonly appInstanceService: AppInstanceService,
                private readonly shellClientService: ShellClientService,
                private readonly translateService: TranslateService) {
    }

    ngOnInit() {
        this.route.params.subscribe(params => {
            this.appInstanceId = +params['id'];
            this.podName = params['podname'];
            this.appInstanceService.getAppInstance(this.appInstanceId).subscribe({
                next: data => {
                    this.appInstanceName = data.name;
                    if (this.podName) {
                        this.ready = true;
                        return;
                    }
                    this.waitForPods();
                },
                error: error => {
                    console.error(error);
                }
            });
        });
    }

    private waitForPods(): void {
        this.shellClientService.getPossiblePods(this.appInstanceId).subscribe({
            next: pods => {

                if (!pods || pods.length === 0) {
                    return;
                }
                if (pods.length === 1) {
                    this.router.navigate([this.router.url + '/' + pods[0].name]);
                    return;
                }
                if (pods.length > 1) {
                    this.podNames = pods;
                    this.showSelectPodModal = true;
                }
            },
            error: err => {
                console.error(err);
            }
        });
    }

    private notFound(): void {
        const promise = this.router.navigateByUrl('/notfound');
        promise.then(result => {
            if (result) {
                console.log('Redirected');
            } else {
                console.log('Failed');
            }
        })
    }

}
