import {User} from '../../../model/user';
import {BaseComponent} from '../../common/basecomponent/base.component';
import {
    Component,
    EventEmitter,
    Input,
    Output,
    ViewChild
} from '@angular/core';
import {AuthService} from '../../../auth/auth.service';
import {PasswordComponent} from '../../common/password/password.component';
import {Role} from '../../../model/userrole';
import { FormsModule } from '@angular/forms';
import { Bind } from '@openng/optimus-ui/bind';
import { InputText } from '@openng/optimus-ui/inputtext';
import { NgClass } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'nmaas-userdetails',
    templateUrl: './userdetails.component.html',
    styleUrls: ['./userdetails.component.css'],
    imports: [FormsModule, Bind, InputText, NgClass, PasswordComponent, TranslatePipe]
})
export class UserDetailsComponent extends BaseComponent {

    public Role = Role;

    @ViewChild(PasswordComponent, {static: true})
    public readonly passwordModal: PasswordComponent;

    @Input()
    public user: User = new User();

    public _errorMessage: string;

    @Output()
    public errorMessageChange: EventEmitter<any> = new EventEmitter();

    @Output()
    public onSave: EventEmitter<User> = new EventEmitter<User>();

    @Output()
    public refresh: EventEmitter<any> = new EventEmitter();

    @Output()
    public userDetailsModeChange: EventEmitter<any> = new EventEmitter();

    @Input()
    get errorMessage() {
        return this._errorMessage;
    }

    set errorMessage(val) {
        this._errorMessage = val;
    }

    @Input()
    get userDetailsMode() {
        return this.mode;
    }

    set userDetailsMode(val) {
        this.mode = val;
        this.userDetailsModeChange.emit(this.mode);
    }


    constructor(public authService: AuthService) {
        super();
    }

    public submit() {
        this.onSave.emit(this.user);
    }

    public onModeChange(): void {
        this.refresh.emit();
    }

    public canChangePassword(): boolean {
        return this.user.username === this.authService.getUsername();
    }

}
