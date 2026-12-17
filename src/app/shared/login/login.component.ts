import {Component, OnInit, ViewChild, ViewEncapsulation} from '@angular/core';

import { Router, RouterLink } from '@angular/router';
import {AuthService} from '../../auth/auth.service';
import {AppConfigService, ConfigurationService, UserService} from '../../service';
import {Configuration} from '../../model/configuration';
import {SSOConfig} from '../../model/sso';
import { UntypedFormBuilder, UntypedFormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {ModalComponent} from '../modal';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import {ThemeModeService} from '../../service/theme-mode.service';
import { NgClass } from '@angular/common';
import { Bind } from '@openng/optimus-ui/bind';
import { InputText } from '@openng/optimus-ui/inputtext';
import { ModalComponent as ModalComponent_1 } from '../modal/modal.component';

@Component({
    selector: 'nmaas-login',
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.css'],
    encapsulation: ViewEncapsulation.Emulated,
    imports: [FormsModule, NgClass, Bind, InputText, ReactiveFormsModule, ModalComponent_1, RouterLink, TranslatePipe]
})
export class LoginComponent implements OnInit {
    model: any = {};
    loading = false;
    error = '';
    configuration: Configuration;
    ssoConfig: SSOConfig;
    resetPassword = false;
    resetPasswordForm: UntypedFormGroup;

    @ViewChild(ModalComponent, {static: true})
    public modal: ModalComponent;

    ssoLoading = false;
    ssoError = '';

    constructor(private readonly router: Router,
                private readonly auth: AuthService,
                private readonly configService: ConfigurationService,
                private readonly fb: UntypedFormBuilder,
                private readonly userService: UserService,
                private readonly translate: TranslateService,
                private readonly appConfig: AppConfigService,
                private readonly themeModeService: ThemeModeService) {
        this.resetPasswordForm = fb.group({
            email: ['', [Validators.required, Validators.email]]
        });
    }

    ngOnInit() {
        this.configService.getConfiguration().subscribe(config => {
            this.configuration = config;
        });
    }

    public login(): void {
        this.loading = true;
        this.error = '';
        this.auth.login(this.model.username, this.model.password).subscribe({
            next: () => {
                this.loading = false;
                this.translate.setFallbackLang(this.auth.getSelectedLanguage());
                this.translate.use(this.auth.getSelectedLanguage());
                this.themeModeService.handleDefaultThemeMode()
                this.router.navigate(['/']);
            }, error: err => {
                this.error = this.translate.instant(this.getMessage(err));
                this.loading = false;
            }
        });
    }

    // only for use in linking accounts
    public triggerOIDC() {
        if (!this.configuration.maintenance) {
            globalThis.location.href = this.appConfig.getOidcUrl();
        }
    }

    public sendResetNotification() {
        if (this.resetPasswordForm.valid) {
            this.userService.resetPasswordNotification(this.resetPasswordForm.controls['email'].value).subscribe({
                next: () => {
                    this.modal.show();
                }, error: () => {
                    this.modal.show();
                }
            });
        }
    }

    private getMessage(err: any): string {
        switch (err['status']) {
            case 401:
                return this.ssoLoading ? 'LOGIN.USER_DISABLED_MESSAGE' : 'LOGIN.LOGIN_FAILURE_MESSAGE';
            case 406:
                return 'LOGIN.APPLICATION_UNDER_MAINTENANCE_MESSAGE';
            case 409:
                return 'GENERIC_MESSAGE.UNAVAILABLE_MESSAGE';
            default:
                return 'GENERIC_MESSAGE.UNAVAILABLE_MESSAGE';
        }
    }
}
