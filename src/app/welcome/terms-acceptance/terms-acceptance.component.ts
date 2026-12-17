import {Component, OnInit, ViewChild} from '@angular/core';
import {User} from '../../model';
import { UntypedFormBuilder, UntypedFormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {Domain} from '../../model/domain';
import {ModalComponent} from '../../shared/modal';
import {ModalInfoTermsComponent} from '../../shared/modal/modal-info-terms/modal-info-terms.component';
import {ModalInfoPolicyComponent} from '../../shared/modal/modal-info-policy/modal-info-policy.component';
import {UserService} from '../../service';
import {AuthService} from '../../auth/auth.service';
import {Router} from '@angular/router';
import {BaseComponent} from '../../shared/common/basecomponent/base.component';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import {Observable} from 'rxjs/internal/Observable';
import { ModalComponent as ModalComponent_1 } from '../../shared/modal/modal.component';

@Component({
    selector: 'app-terms-acceptance',
    templateUrl: './terms-acceptance.component.html',
    styleUrls: [],
    imports: [FormsModule, ReactiveFormsModule, ModalComponent_1, ModalInfoTermsComponent, ModalInfoPolicyComponent, TranslatePipe]
})
export class TermsAcceptanceComponent extends BaseComponent implements OnInit {

    public user: User;
    public registrationForm: UntypedFormGroup;
    public domains: Observable<Domain[]>;
    public errorMessage = '';
    public sending = false;
    public submitted = false;
    public success = false;

    @ViewChild(ModalComponent, { static: true })
    public readonly modal: ModalComponent;

    @ViewChild(ModalInfoTermsComponent, { static: true })
    public readonly modalInfoTerms: ModalInfoTermsComponent;

    @ViewChild(ModalInfoPolicyComponent, { static: true })
    public readonly modalInfoPolicy: ModalInfoPolicyComponent;

    constructor(private readonly fb: UntypedFormBuilder,
                private readonly userService: UserService,
                private readonly auth: AuthService,
                private readonly router: Router,
                private readonly translate: TranslateService) {
        super();
        this.registrationForm = fb.group(
            {
                termsOfUseAccepted: [true],
                privacyPolicyAccepted: [false],
            });
    }


    ngOnInit() {
        this.modal.setModalType('success');
        this.modal.setStatusOfIcons(false);
    }

    public onSubmit(): void {
        if (!this.registrationForm.controls['privacyPolicyAccepted'].value) {
            this.sending = false;
            this.submitted = true;
            this.success = false;
            this.errorMessage = this.translate.instant('TERMS_OF_USER_MESSAGE.TERMS_OF_USER_MESSAGE')
        } else {
          this.userService.completeAcceptance(this.auth.getUsername()).subscribe({
              next: (result) => {
                  this.success = true;
                  // SSO users are redirected to the provider logout page,
                  // so the modal would never be visible for them
                  const redirectedToProvider = this.auth.logout();
                  if (!redirectedToProvider) {
                      this.modal.show();
                  }
              },
              error: (err) => {
                  this.sending = false;
                  this.submitted = true;
                  this.success = false;
                  this.errorMessage = err.statusCode === 406 ?
                      this.translate.instant('GENERIC_MESSAGE.INVALID_INPUT_MESSAGE') :
                      this.translate.instant('GENERIC_MESSAGE.UNAVAILABLE_MESSAGE');
              },
              complete: () => {
                  this.sending = false;
                  this.submitted = true;
              }
          });
        }
    }

    public hide(): void {
      this.router.navigate(['/welcome/login']);
    }
}
