import {RegistrationService} from '../../auth/registration.service';
import {Domain} from '../../model/domain';
import {Registration} from '../../model/registration';
import {AppConfigService} from '../../service/appconfig.service';
import {PasswordValidator} from '../common/password/password.component';
import {Component, OnInit, ViewChild} from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {Observable, of} from 'rxjs';
import {ModalInfoTermsComponent} from '../modal/modal-info-terms/modal-info-terms.component';
import {ModalInfoPolicyComponent} from '../modal/modal-info-policy/modal-info-policy.component';
import {ModalComponent} from '../modal';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import {catchError, map} from 'rxjs/operators';
import {ReCaptchaV3Service} from '../../service/recaptcha-v3.service';
import {ConfigurationService} from '../../service';
import { NgClass, AsyncPipe } from '@angular/common';
import { Bind } from '@openng/optimus-ui/bind';
import { InputText } from '@openng/optimus-ui/inputtext';
import { Password } from '@openng/optimus-ui/password';
import { ModalComponent as ModalComponent_1 } from '../modal/modal.component';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'nmaas-registration',
    templateUrl: './registration.component.html',
    styleUrls: ['./registration.component.css'],
    providers: [ModalComponent, ModalInfoTermsComponent, ModalInfoPolicyComponent],
    imports: [FormsModule, ReactiveFormsModule, NgClass, Bind, InputText, Password, ModalComponent_1, RouterLink, ModalInfoTermsComponent, ModalInfoPolicyComponent, AsyncPipe, TranslatePipe]
})
export class RegistrationComponent implements OnInit {


  public sending = false;
  public submitted = false;
  public success = false;
  public errorMessage = '';

  @ViewChild(ModalComponent, { static: true })
  public readonly  modal: ModalComponent;

  @ViewChild(ModalInfoTermsComponent, { static: true })
  public readonly modalInfoTerms: ModalInfoTermsComponent;

  @ViewChild(ModalInfoPolicyComponent, { static: true })
  public readonly modalInfoPolicy: ModalInfoPolicyComponent;

  public registrationForm: UntypedFormGroup;
  public domains: Observable<Domain[]>;
  public showDomainsSelector = true;

  private readonly language: string = '';

  constructor(private readonly fb: UntypedFormBuilder,
              private readonly registrationService: RegistrationService,
              private readonly appConfig: AppConfigService,
              private readonly translate: TranslateService,
              private readonly recaptchaV3Service: ReCaptchaV3Service,
              private readonly configurationService: ConfigurationService) {
    this.registrationForm = fb.group(
      {
        username: ['', [Validators.required, Validators.minLength(3)]],
        newPassword: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        firstname: [''],
        lastname: [''],
        domainId: [null],
          termsOfUseAccepted: [false],
          privacyPolicyAccepted: [false],
      },
      {
        validators: PasswordValidator.match
      });

  }

  ngOnInit() {
    this.modal.setModalType('info');
    this.domains = this.registrationService.getDomains().pipe(
        map((domains) => domains.filter((domain) => domain.id !== this.appConfig.getNmaasGlobalDomainId())));
    this.configurationService.getConfiguration().subscribe( configuration => {
        this.showDomainsSelector = configuration.registrationDomainSelectionEnabled;
    })
  }

  public onSubmit(): void {
      this.recaptchaV3Service.execute('registration').pipe(
          catchError(_ => of('')), // in case of captcha error return empty token
      ).subscribe((captchaToken) => {
          if (!this.registrationForm.controls['termsOfUseAccepted'].value
              || !this.registrationForm.controls['privacyPolicyAccepted'].value) {
              this.sending = false;
              this.submitted = true;
              this.success = false;
              this.errorMessage = this.translate.instant('GENERIC_MESSAGE.TERMS_OF_USER_MESSAGE');
          } else if (this.registrationForm.valid) {
              this.sending = true;
              const registration: Registration = new Registration({
                  username: this.registrationForm.controls['username'].value,
                  password: this.registrationForm.controls['newPassword'].value,
                  email: this.registrationForm.controls['email'].value,
                  firstname: this.registrationForm.controls['firstname'].value,
                  lastname: this.registrationForm.controls['lastname'].value,
                  domainId: this.registrationForm.controls['domainId'].value,
                  termsOfUseAccepted: true,
                  privacyPolicyAccepted: this.registrationForm.controls['privacyPolicyAccepted'].value,
              });
              this.registrationService.register(registration, captchaToken).subscribe({
                  next: (result) => {
                      this.registrationForm.reset();
                      this.sending = false;
                      this.submitted = true;
                      this.success = true;
                      this.modal.show();
                  },
                  error: (err) => {
                      this.sending = false;
                      this.submitted = true;
                      this.success = false;
                      this.errorMessage = this.translate.instant(this.getMessage(err));
                  },
                  complete: () => {
                      this.sending = false;
                      this.submitted = true;
                  }
              });
          }
      });

  }

  public refresh(): void {
    this.sending = false;
    this.submitted = false;
    this.success = false;
    this.errorMessage = '';
  }

  private getMessage(err: any): string {
      switch (err['message']) {
          case 'Domain not found':
              return 'REGISTRATION.DOMAIN_NOT_FOUND_MESSAGE';
          case 'Captcha validation has failed':
              return 'GENERIC_MESSAGE.NOT_ROBOT_ERROR_MESSAGE';
          case 'User already exists':
              return 'REGISTRATION.USER_ALREADY_EXISTS_MESSAGE';
      }
      if (err['status'] === 406) {
          return 'REGISTRATION.INVALID_INPUT_DATA';
      }
      return 'GENERIC_MESSAGE.UNAVAILABLE_MESSAGE';
  }
}
