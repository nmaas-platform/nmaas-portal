import { Component, OnInit } from '@angular/core';
import { WebhookService } from '../../../../service/webhook.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Webhook } from '../../../../model/webhook';
import { BaseComponent } from '../../../../shared/common/basecomponent/base.component';
import {ToastContainerComponent, ToastMode} from '../../../../shared/toast-container/toast-container.component';
import {UserDataService} from '../../../../service/userdata.service';
import {DomainService} from '../../../../service';
import { FormsModule } from '@angular/forms';
import { Bind } from '@openng/optimus-ui/bind';
import { InputText } from '@openng/optimus-ui/inputtext';
import { Textarea } from '@openng/optimus-ui/textarea';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-webhook-details',
    templateUrl: './webhook-details.component.html',
    styleUrl: './webhook-details.component.css',
    imports: [FormsModule, Bind, InputText, Textarea, TranslatePipe]
})
export class WebhookDetailsComponent extends BaseComponent implements OnInit {

  public webhooksId: number;
  public webhook: Webhook;
  public authRequired: boolean = false;

  public token: string = '';
  public authorizationHeader: string = '';

  public errorMessage: string = '';
  public domainGlobalId;
  public selectedDominId

  constructor(readonly service: WebhookService,
              public router: Router,
              readonly route: ActivatedRoute,
              readonly toast: ToastContainerComponent,
              public userDataService: UserDataService,
              public domainService: DomainService) {
                      super();
      }

      ngOnInit(): void {
        this.domainGlobalId = this.domainService.getGlobalDomainId();
          this.userDataService.selectedDomainId.subscribe(domainId => {
              this.selectedDominId = domainId;
              this.route.params.subscribe(params => {
                  this.webhooksId = +params['id'];
                  if (this.selectedDominId === this.domainGlobalId) {
                      this.service.getOne(this.webhooksId).subscribe({
                          next: result => {
                              console.log(result);
                              this.webhook = result;
                              this.token = this.webhook.tokenValue;
                              this.authorizationHeader = this.webhook.authorizationHeader;
                              console.log('Doing copy', this.token, this.authorizationHeader)

                              if (this.webhook.tokenValue !== null ) {
                                  this.authRequired = true;
                              }
                          }
                      })
                  } else {
                      this.service.getOneByDomain(this.selectedDominId, this.webhooksId).subscribe({
                          next: result => {
                              console.log(result);
                              this.webhook = result;
                              this.token = this.webhook.tokenValue;
                              this.authorizationHeader = this.webhook.authorizationHeader;
                              console.log('Doing copy', this.token, this.authorizationHeader)

                              if (this.webhook.tokenValue !== null ) {
                                  this.authRequired = true;
                              }
                          }
                      })
                  }
              })
          })

      }


       public submit(): void {
        console.log(this.webhook);
        if (this.selectedDominId === this.domainGlobalId) {
            this.service.update(this.webhook).subscribe({
                next: result => {
                    console.log(result);
                    this.webhook = result;
                    this.token = result.tokenValue;
                    this.authorizationHeader = result.authorizationHeader;
                    this.toast.show('TOAST.SUCCESS.WEBHOOK', ToastMode.SUCCESS, 'TOAST.SUCCESS_HEADER')
                    this.router.navigate(['admin/webhooks/'])
                },
                error: error => {
                    console.error(error);
                    this.toast.show('TOAST.ERROR.WEBHOOK', ToastMode.DANGER, 'TOAST.ERROR_HEADER')
                    this.errorMessage = 'Error updating webhook: ' + error.message;
                }
            });
        } else {
            this.service.updateByDomain(this.selectedDominId, this.webhook).subscribe({
                next: result => {
                    console.log(result);
                    this.webhook = result;
                    this.token = result.tokenValue;
                    this.authorizationHeader = result.authorizationHeader;
                    this.toast.show('TOAST.SUCCESS.WEBHOOK', ToastMode.SUCCESS, 'TOAST.SUCCESS_HEADER')
                    this.router.navigate(['admin/webhooks/']);
                },
                error: error => {
                    console.error(error);
                    this.toast.show('TOAST.ERROR.WEBHOOK', ToastMode.DANGER, 'TOAST.ERROR_HEADER')
                    this.errorMessage = 'Error updating webhook: ' + error.message;
                }
            });
        }

    }

    public onCheckboxChange() {
      console.log('Auth', this.authRequired, this.webhook, this.token, this.authorizationHeader)
      if (this.authRequired) {
        this.webhook.tokenValue = this.token;
        this.webhook.authorizationHeader = this.authorizationHeader;
      } else {
        this.webhook.tokenValue = null;
        this.webhook.authorizationHeader = null;
      }
    }

    public isFormValid(): boolean {
      if (this.authRequired) {
        return this.webhook.tokenValue !== null && this.webhook.tokenValue !== '' &&
               this.webhook.authorizationHeader !== null && this.webhook.authorizationHeader !== '';
      } else {
        return true;
      }
    }
}
