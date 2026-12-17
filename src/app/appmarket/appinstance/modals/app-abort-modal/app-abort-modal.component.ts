import {Component, Input, ViewChild} from '@angular/core';
import {ModalComponent} from '../../../../shared';
import {AppInstanceService} from '../../../../service';
import { ModalComponent as ModalComponent_1 } from '../../../../shared/modal/modal.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'nmaas-modal-app-abort',
    templateUrl: './app-abort-modal.component.html',
    styleUrls: [],
    providers: [ModalComponent],
    imports: [ModalComponent_1, TranslatePipe]
})
export class AppAbortModalComponent {

    @ViewChild(ModalComponent, {static: true})
    public readonly modal: ModalComponent;

    @Input()
    appInstanceId: number;

    @Input()
    private readonly domainId: number;

    constructor(private readonly appInstanceService: AppInstanceService) {
    }

    public show() {
        this.modal.show();
    }

    public abort() {
        this.appInstanceService.removeAppInstance(this.appInstanceId).subscribe(() => this.modal.hide());
    }
}
