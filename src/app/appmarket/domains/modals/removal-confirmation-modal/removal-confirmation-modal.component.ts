import {Component, EventEmitter, Input, Output, ViewChild} from '@angular/core';
import {ModalComponent} from '../../../../shared';
import { ModalComponent as ModalComponent_1 } from '../../../../shared/modal/modal.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'nmaas-removal-confirmation-modal',
    templateUrl: './removal-confirmation-modal.component.html',
    styleUrls: [],
    imports: [ModalComponent_1, TranslatePipe]
})
export class RemovalConfirmationModalComponent {

    @ViewChild(ModalComponent, {static: true})
    public readonly modal: ModalComponent;

    @Input()
    public header: string;

    @Input()
    public description: string;

    @Input()
    public disabledButtonWarning: string;

    @Output()
    public confirm: EventEmitter<void> = new EventEmitter<void>();

    @Input()
    public object: any;
    @Input()
    public disableButton: boolean;

    public show() {
        this.modal.show();
    }

    public hide() {
        this.modal.hide();
    }

    removeDomain() {
        this.confirm.emit()
        this.hide()
    }

    onConfirmKeydown(event: KeyboardEvent): void {
        if (event.key === 'Enter') {
            // suppress the click the browser synthesizes for Enter, so onConfirm emits only once
            event.preventDefault();
            this.removeDomain();
        }
    }
}
