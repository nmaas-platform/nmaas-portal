import {Component, OnInit, ViewChild} from '@angular/core';
import {ModalComponent} from "../modal.component";
import {NotificationService} from "../../../service/notification.service";
import { UntypedFormControl, UntypedFormGroup, Validators, FormsModule, ReactiveFormsModule } from "@angular/forms";
import {ToastContainerComponent, ToastMode} from '../../toast-container/toast-container.component';
import { Bind } from '@openng/optimus-ui/bind';
import { InputText } from '@openng/optimus-ui/inputtext';
import { Textarea } from '@openng/optimus-ui/textarea';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-modal-notification-send',
    templateUrl: './modal-notification-send.component.html',
    styleUrls: ['./modal-notification-send.component.css'],
    imports: [ModalComponent, FormsModule, ReactiveFormsModule, Bind, InputText, Textarea, TranslatePipe]
})
export class ModalNotificationSendComponent implements OnInit {

  @ViewChild(ModalComponent, { static: true })
  public readonly modal: ModalComponent;

  public f: UntypedFormGroup = new UntypedFormGroup({
    'TITLE': new UntypedFormControl('', [Validators.required]),
    'text': new UntypedFormControl('', [Validators.required]),
  });

  public form: UntypedFormGroup = this.f;

  constructor(private readonly notificationService: NotificationService,
              private readonly toast: ToastContainerComponent) { }

  ngOnInit() {
    if (this.modal !== undefined) {
      this.modal.setModalType('info');
      this.modal.setStatusOfIcons(true);
    }
  }

  complete(): void {
    this.modal.hide();
    this.notificationService.sendMailAdmin({
      mailType: "BROADCAST",
      otherAttributes: this.form.value
    }).subscribe({
        next: done => {
          console.debug("Notification sent successfully");
          this.toast.show('TOAST.SUCCESS.NOTIFICATION', ToastMode.SUCCESS, 'TOAST.SUCCESS_HEADER' )
        }, error: error => {
          this.toast.show('TOAST.ERROR.NOTIFICATION', ToastMode.DANGER, 'TOAST.ERROR_HEADER' )
          console.debug(error)
        }});
    this.form.reset(this.f);
  }

  public show(): void {
    this.modal.show();
  }

  public dismiss(): void {
    this.modal.hide();
    this.form.reset(this.f);
    console.debug('Notification modal dismissed');
  }

}
