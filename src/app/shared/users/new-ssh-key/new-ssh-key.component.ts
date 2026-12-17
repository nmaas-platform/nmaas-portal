import {Component, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';
import {SSHKeyService} from '../../../service/sshkey.service';
import {SSHKeyRequest} from '../../../model/sshkey-request';
import { UntypedFormBuilder, UntypedFormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {ModalComponent} from '../../modal';
import { ModalComponent as ModalComponent_1 } from '../../modal/modal.component';
import { Bind } from '@openng/optimus-ui/bind';
import { InputText } from '@openng/optimus-ui/inputtext';
import { Textarea } from '@openng/optimus-ui/textarea';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-new-ssh-key',
    templateUrl: './new-ssh-key.component.html',
    styleUrls: ['./new-ssh-key.component.css'],
    imports: [ModalComponent_1, FormsModule, ReactiveFormsModule, Bind, InputText, Textarea, TranslatePipe]
})
export class NewSshKeyComponent implements OnInit {

  @ViewChild(ModalComponent, { static: true })
  public readonly modal: ModalComponent;

  @Output()
  public out: EventEmitter<any> = new EventEmitter<any>();

  @Input()
  public userMode = false;
  
  @Input()
  public userId : number;

  public error: string = undefined;

  public requestForm: UntypedFormGroup = undefined;

  constructor(private readonly keyService: SSHKeyService, private readonly formBuilder: UntypedFormBuilder) { }

  ngOnInit() {
    this.modal.setModalType('info');
    this.modal.setStatusOfIcons(true);

    this.requestForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(16)]],
      key: ['', [Validators.required, Validators.pattern(/^(ssh-rsa AAAAB3NzaC1yc2|ecdsa-sha2-nistp256 AAAAE2VjZHNhLXNoYTItbmlzdHAyNT|ecdsa-sha2-nistp384 AAAAE2VjZHNhLXNoYTItbmlzdHAzODQAAAAIbmlzdHAzOD|ecdsa-sha2-nistp521 AAAAE2VjZHNhLXNoYTItbmlzdHA1MjEAAAAIbmlzdHA1Mj|ssh-ed25519 AAAAC3NzaC1lZDI1NTE5|ssh-dss AAAAB3NzaC1kc3)[0-9A-Za-z+/]+={0,3}( .*)?\s*$/)]],
    })
  }

  public create() {
    const request = new SSHKeyRequest();
    console.log(this.requestForm);
    request.name = this.requestForm.value.name.trim();
    request.key = this.requestForm.value.key.trim();
    if(this.userMode) {
      if(this.userId !== null) {
        this.keyService.createKeyForUser(request, this.userId).subscribe({
          next: data => {
            this.error = undefined;
            this.requestForm.reset();
            this.modal.hide();
            this.out.emit();
          },
          error: error => {
            this.error = error.message;
          }
      });
      }
  } else { // profile view
    this.keyService.createKey(request).subscribe({
      next: data => {
        this.error = undefined;
        this.requestForm.reset();
        this.modal.hide();
        this.out.emit();
      },
      error: error => {
        this.error = error.message;
      }
  });
  }
    
  }

  get name() {
    return this.requestForm.get('name');
  }

  get key() {
    return this.requestForm.get('key');
  }

}
