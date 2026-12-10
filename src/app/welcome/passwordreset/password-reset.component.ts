import {Component, OnInit} from '@angular/core';
import {UserService} from '../../service';
import {ActivatedRoute, Router} from '@angular/router';
import {User} from '../../model';
import {PasswordReset} from '../../model/passwordreset';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {PasswordValidator} from '../../shared';
import {ReCaptchaV3Service} from '../../service/recaptcha-v3.service';
import {catchError} from 'rxjs/operators';
import {of} from 'rxjs';

@Component({
    selector: 'app-passwordreset',
    templateUrl: './password-reset.component.html',
    styleUrls: ['./password-reset.component.css'],
    standalone: false
})
export class PasswordResetComponent implements OnInit {

    public user: User;

    public passwordReset: PasswordReset = new PasswordReset();

    public token: string;

    public form: UntypedFormGroup;

    public errorMessage: string;

    public showLoading = false;

    constructor(private readonly fb: UntypedFormBuilder,
                private readonly userService: UserService,
                private readonly router: Router,
                private readonly route: ActivatedRoute,
                private readonly recaptchaV3Service: ReCaptchaV3Service) {
        this.form = fb.group(
            {
                newPassword: ['', [Validators.required, Validators.minLength(6)]],
                confirmPassword: ['', Validators.required]
            },
            {
                validators: PasswordValidator.match
            });
    }

    ngOnInit() {
        this.route.params.subscribe(params => {
            this.token = params['token'];
            this.userService.validateResetRequest(params['token'])
                .subscribe({next: result => this.user = result, error: error1 => this.errorMessage = error1.message});
        });
    }

    public resetPassword() {
        if (this.form.valid) {
            this.recaptchaV3Service.execute('password_reset').pipe(
                catchError(error => {
                    console.error(error);
                    return of(error)}), // in case of captcha error return empty tokenin case of captcha error return empty token
            ).subscribe((captchaToken) => {
                console.log(captchaToken)
                this.showLoading = true;
                this.passwordReset.password = this.form.controls['newPassword'].value;
                this.passwordReset.token = this.token;
                this.userService.resetPassword(this.passwordReset, captchaToken).subscribe({
                    next: () => {
                        this.showLoading = false;
                        this.router.navigate(['/'])
                    },
                    error: err => this.errorMessage = err.message
                });
            });
        }
    }

    public goBack() {
        this.router.navigate(['/']);
    }

}
