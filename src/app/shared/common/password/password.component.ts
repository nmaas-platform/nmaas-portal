import {Component, Injectable, ViewChild} from '@angular/core';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup, Validator, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {UserService} from '../../../service';
import {Password} from '../../../model';
import {ModalComponent} from '../../modal';
import { ModalComponent as ModalComponent_1 } from '../../modal/modal.component';
import { Bind } from '@openng/optimus-ui/bind';
import { InputText } from '@openng/optimus-ui/inputtext';
import { NgClass } from '@angular/common';
import { Password as Password_1 } from '@openng/optimus-ui/password';
import { TranslatePipe } from '@ngx-translate/core';


@Injectable()
export class PasswordValidator implements Validator {

    static match(ac: AbstractControl) {
        return new PasswordValidator().validate(ac);
    }

    validate(ac: AbstractControl): { [key: string]: any } {
        const newPassword: string = ac.get('newPassword').value; // to get value in input tag
        const confirmPassword = ac.get('confirmPassword').value; // to get value in input tag

        if (newPassword === confirmPassword) {
            return null
        } else {
            ac.get('confirmPassword').setErrors({validateEqual: true});
            return {'validateEqual': true};
        }
    }
}

@Component({
    selector: 'nmaas-password',
    templateUrl: './password.component.html',
    styleUrls: [],
    imports: [ModalComponent_1, FormsModule, ReactiveFormsModule, Bind, InputText, NgClass, Password_1, TranslatePipe]
})
export class PasswordComponent {

    @ViewChild(ModalComponent, {static: true})
    public readonly modal: ModalComponent;

    public passwordForm: UntypedFormGroup;

    public errormsg: string;

    constructor(private readonly fb: UntypedFormBuilder, private readonly userService: UserService) {
        this.passwordForm = fb.group(
            {
                password: ['', Validators.required],
                newPassword: ['', [Validators.required, Validators.minLength(6)]],
                confirmPassword: ['', Validators.required]
            },
            {
                validators: PasswordValidator.match
            }
        )
    }

    public submit(): void {
        if (this.passwordForm.valid) {
            this.userService.changePassword(
                new Password(
                    this.passwordForm.controls['password'].value,
                    this.passwordForm.controls['newPassword'].value
                )
            ).subscribe({
                next: () => this.hide(),
                error: (err) => {
                    this.errormsg = err.message ? err.message : err.statusMessage;
                }
            })
        }
    }

    public show(): void {
        this.modal.show();
    }

    public hide(): void {
        this.modal.hide();
        this.errormsg = undefined;
        this.passwordForm.reset();
    }
}
