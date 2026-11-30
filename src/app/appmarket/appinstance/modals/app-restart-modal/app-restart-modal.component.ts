import {Component, Input, ViewChild} from '@angular/core';
import {ModalComponent} from '../../../../shared/modal';
import {AppInstanceService} from '../../../../service';

@Component({
    selector: 'nmaas-modal-app-restart',
    templateUrl: './app-restart-modal.component.html',
    styleUrls: [],
    providers: [ModalComponent],
    standalone: false
})
export class AppRestartModalComponent {

    @ViewChild(ModalComponent, {static: true})
    public readonly modal: ModalComponent;

    @Input()
    appInstanceId: number;

    @Input()
    domainId: number;

    constructor(private readonly appInstanceService: AppInstanceService) {
    }

    public show() {
        this.modal.show();
    }

    public restart() {
        this.appInstanceService.restartAppInstance(this.appInstanceId).subscribe(() => this.modal.hide());
    }
}
