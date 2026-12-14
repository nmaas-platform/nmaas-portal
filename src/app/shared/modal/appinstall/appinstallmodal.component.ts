import {Component, Input, OnInit, ViewChild} from '@angular/core';
import {Router} from '@angular/router';

import {ModalComponent} from '..';
import {AppInstanceService, ConfigurationService, DomainService} from '../../../service';
import {UserDataService} from '../../../service/userdata.service';
import {Domain} from '../../../model/domain';
import {ApplicationBase} from '../../../model/application-base';
import {ApplicationState} from '../../../model/application-state';
import {Configuration} from '../../../model/configuration';
import { ModalComponent as ModalComponent_1 } from '../modal.component';
import { FormsModule } from '@angular/forms';
import { Bind } from '@openng/optimus-ui/bind';
import { InputText } from '@openng/optimus-ui/inputtext';
import { Checkbox } from '@openng/optimus-ui/checkbox';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'nmaas-modal-app-install',
    templateUrl: './appinstallmodal.component.html',
    styleUrls: [],
    imports: [ModalComponent_1, FormsModule, Bind, InputText, Checkbox, TranslatePipe]
})
export class AppInstallModalComponent implements OnInit {

    public ApplicationState = ApplicationState;

    @ViewChild(ModalComponent, {static: true})
    public readonly modal: ModalComponent;

    @Input()
    app: ApplicationBase;

    @Input()
    domain: Domain;

    name: string;
    domainId: number;
    domainName: string;
    selectedAppVersion: number;
    autoUpgradesEnabled: boolean;
    error: string;
    forbiddenWords: string[] = ['test'];
    forbiddenWordError: boolean = false;

    public selectedCluster: number;

    isRemoteClusterAvailable: boolean = false;
    showClusterOptions: boolean = false;
    public configuration: Configuration;

    public clicked = false;

    constructor(private readonly appInstanceService: AppInstanceService,
                private readonly domainService: DomainService,
                private readonly userDataService: UserDataService,
                private readonly configurationService: ConfigurationService,
                private readonly router: Router) {
    }

    ngOnInit() {
        this.app.versions = this.app.versions.filter(version => this.getStateAsString(version.state) === 'ACTIVE');
        this.app.versions.sort((a, b) => a.version.localeCompare(b.version, undefined, {numeric: true}));
        this.app.versions.reverse();
        this.selectedAppVersion = this.app.versions[0].appVersionId;
        this.domainId = this.domain.id;
        this.domainName = this.domain.name;
        this.autoUpgradesEnabled = false;
        this.configurationService.getConfiguration().subscribe(value => this.configuration = value);
    }

    public create(): void {
        if (this.domainId && this.app?.id && !this.clicked) {
            this.clicked = true // block another method invocation
            if(this.showClusterOptions && this.selectedCluster) {
                this.appInstanceService.createAppInstanceInCluster(this.domainId, this.selectedAppVersion, this.name, this.autoUpgradesEnabled, this.selectedCluster).subscribe({
                    next: instanceId => {
                        this.modal.hide();
                        this.router.navigate(['/instances', instanceId.id]);
                    },
                    error: err => {
                        this.error = err.message;
                        this.clicked = false; // in case of error unlock the button
                    }});
            } else {
                this.appInstanceService.createAppInstance(this.domainId, this.selectedAppVersion, this.name, this.autoUpgradesEnabled).subscribe({
                next: instanceId => {
                    this.modal.hide();
                    this.router.navigate(['/instances', instanceId.id]);
                },
                error: err => {
                    this.error = err.message;
                    this.clicked = false; // in case of error unlock the button
                }});
        }
            }
           
    }

    public show(): void {
        this.showClusterOptions = false;
        this.selectedCluster = null;
        this.modal.show();
        console.log(this.domain);
        if(this.domain.clusters.length >0 ) {
            this.isRemoteClusterAvailable = true;
        }
    }

    public applicationState(state: ApplicationState | string): ApplicationState {
        if (typeof state === 'string') {
            return ApplicationState[state];
        }
        return state;
    }

    public getStateAsString(state: any): string {
        return typeof state === 'string' && Number.isNaN(Number(state.toString())) ? state : ApplicationState[state];
    }

    public onClusterOptionChange(event: any) {
        console.log(event);
    }

    hasForbiddenWords() {
        if (!this.name || !this.forbiddenWords) {
            this.forbiddenWordError = false;
            return;
        }
         this.forbiddenWordError = this.forbiddenWords.some(w => this.name.toLowerCase() === w.toLowerCase());
    }
}
