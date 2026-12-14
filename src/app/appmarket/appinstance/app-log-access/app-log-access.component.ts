import {AfterViewChecked, Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {PodLogs} from '../../../model/pod-logs';
import {AppLogsService} from '../../../service/app-logs.service';
import {PodInfo} from '../../../model/podinfo';
import {ActivatedRoute} from '@angular/router';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { Bind } from '@openng/optimus-ui/bind';
import { Select } from '@openng/optimus-ui/select';
import { FormsModule } from '@angular/forms';
import { PrimeTemplate } from '@openng/optimus-ui/api';

@Component({
    selector: 'app-log-access',
    templateUrl: './app-log-access.component.html',
    styleUrls: ['./app-log-access.component.css'],
    imports: [Bind, Select, FormsModule, PrimeTemplate, TranslatePipe]
})
export class AppLogAccessComponent implements OnInit, AfterViewChecked {
    public appInstanceId: number;
    public podInfos: PodInfo[] = [];
    public containers: string[] = [];
    public selectedPodInfo: PodInfo = undefined;
    public selectedPodLogs: PodLogs = undefined;
    public selectedContainer: string = undefined;
    public isLoading = true;
    private scrolledToBottom = false;
    public logsLimitNumber = [50, 100, 200, 500];
    public logsLimitOptions = [{label: this.translate.instant('APP_INSTANCE.LOG_ACCESS.NO_LIMIT'), value: 0},
        ...this.logsLimitNumber.map(n => ({ label: n.toString(), value: n}))];
    public logsLimit = 200;

    public blobUrl;

    @ViewChild('terminal', {static: false}) private readonly terminalElement: ElementRef;

    constructor(private readonly logService: AppLogsService,
                private readonly route: ActivatedRoute,
                private readonly translate: TranslateService) {
    }

    ngOnInit(): void {
        this.route.params.subscribe(params => {
            this.appInstanceId = params['id'];
            this.logService.getPodNames(this.appInstanceId).subscribe(
                podInfos => {
                    this.podInfos = podInfos;
                    if (podInfos.length === 0) {
                        this.isLoading = false;
                        return
                    }
                    this.selectedPodInfo = podInfos[0];
                    if (this.selectedPodInfo.containers.length > 0) {
                        this.containers = this.selectedPodInfo.containers
                        this.selectedContainer = this.containers[0]
                        this.retrieveLogs()
                    }
                }
            )
        })
    }

    ngAfterViewChecked() {
        this.scrollToBottom();
    }

    downloadLogs(podName: string, lines: string[]): void {
        const content = lines.join('\n');
        const blob = new Blob([content], {type: 'text/plain'})
        this.blobUrl = globalThis.URL.createObjectURL(blob);
        const a = document.createElement('a');
        document.body.appendChild(a);
        a.setAttribute('style', 'display: none');
        a.href = this.blobUrl;
        a.download = `${podName}.txt`
        a.click();
        globalThis.URL.revokeObjectURL(this.blobUrl);
        a.remove();
    }

    selectPod(event: any): void {
        if (event.value.containers.length > 0) {
            this.containers = event.value.containers
            this.selectedContainer = this.containers[0];
            this.retrieveLogs()
        } else {
            this.selectedContainer = null;
        }
    }

    selectContainer(): void {
        this.retrieveLogs()
    }

    retrieveLogs() {
        this.scrolledToBottom = false
        this.isLoading = true
        this.logService.getLogsFromPod(this.appInstanceId, this.selectedPodInfo.name, this.selectedContainer, this.logsLimit).subscribe(
            podLogs => {
                this.selectedPodLogs = podLogs
                this.isLoading = false
            }
        )
    }

    scrollToBottom(): void {
        if (!this.scrolledToBottom && this.terminalElement) {
            this.terminalElement.nativeElement.scrollTop = this.terminalElement.nativeElement.scrollHeight;
            this.scrolledToBottom = true;
        }
    }

    selectLimit(event: any): void {
        this.logsLimit = event.value;
        this.retrieveLogs()
    }
}
