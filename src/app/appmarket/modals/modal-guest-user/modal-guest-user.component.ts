import {Component, OnInit, ViewChild} from '@angular/core';
import {ModalComponent} from '../../../shared';
import { ModalComponent as ModalComponent_1 } from '../../../shared/modal/modal.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'modal-guest-user',
    templateUrl: './modal-guest-user.component.html',
    styleUrls: [],
    imports: [ModalComponent_1, TranslatePipe]
})
export class ModalGuestUserComponent implements OnInit {

    @ViewChild(ModalComponent, {static: true})
    public readonly modal: ModalComponent;

    ngOnInit() {
        this.modal.setModalType('info');
        this.modal.setStatusOfIcons(true);
    }

}
