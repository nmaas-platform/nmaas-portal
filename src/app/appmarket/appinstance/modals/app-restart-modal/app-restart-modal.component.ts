import {Component, Input, ViewChild} from '@angular/core';
import {ModalComponent} from '../../../../shared/modal';
import {AppInstanceService} from '../../../../service';
import { ModalComponent as ModalComponent_1 } from '../../../../shared/modal/modal.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'nmaas-modal-app-restart',
    templateUrl: './app-restart-modal.component.html',
    styleUrls: [],
    providers: [ModalComponent],
    imports: [ModalComponent_1, TranslatePipe]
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
