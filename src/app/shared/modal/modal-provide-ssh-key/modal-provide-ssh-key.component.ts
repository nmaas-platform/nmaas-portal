import {Component, OnInit, ViewChild} from '@angular/core';
import {ModalComponent} from '../modal.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'modal-provide-ssh-key',
    templateUrl: './modal-provide-ssh-key.component.html',
    styleUrls: [],
    imports: [ModalComponent, TranslatePipe]
})
export class ModalProvideSshKeyComponent implements OnInit {

  @ViewChild(ModalComponent, { static: true })
  public readonly modal: ModalComponent;

  ngOnInit() {
    if (this.modal !== undefined) {
      this.modal.setModalType('info');
      this.modal.setStatusOfIcons(true);
    }
  }

}
