import {Component, Input, ViewChild} from '@angular/core';
import {ModalComponent} from '../../../../shared';
import {PodInfo} from '../../../../model/podinfo';
import { ModalComponent as ModalComponent_1 } from '../../../../shared/modal/modal.component';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-select-pod-modal',
    templateUrl: './select-pod-modal.component.html',
    styleUrls: [],
    imports: [ModalComponent_1, RouterLink, TranslatePipe]
})
export class SelectPodModalComponent {

    @ViewChild(ModalComponent, {static: true})
    public readonly modal: ModalComponent;

    @Input()
    public url = '';

    @Input()
    public pods: PodInfo[] = []

    public show() {
        this.modal.show();
    }

    public hide() {
        this.modal.hide();
    }

}
