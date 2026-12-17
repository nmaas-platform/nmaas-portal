import { Component, OnInit } from '@angular/core';
import {WebhookService} from '../../../../service/webhook.service';
import {ActivatedRoute} from '@angular/router';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { Bind } from '@openng/optimus-ui/bind';
import { InputText } from '@openng/optimus-ui/inputtext';
import { Textarea } from '@openng/optimus-ui/textarea';
import { DatePipe } from '@angular/common';

@Component({
    selector: 'app-webhook-history-details',
    templateUrl: './webhook-history-details.component.html',
    styleUrl: './webhook-history-details.component.css',
    imports: [FormsModule, Bind, InputText, Textarea, TranslatePipe, DatePipe]
})
export class WebhookHistoryDetailsComponent implements OnInit {
  public webhookHistoryId;
  public webhookHistoryDetails;
  public requestBody;
  public eventType;

  constructor(readonly webhookService: WebhookService,
              readonly route: ActivatedRoute,
              public translate: TranslateService) {
  }


  ngOnInit() {
    this.route.params.subscribe(params => {
      this.webhookHistoryId = +params['id'];
    })

    this.webhookService.getOneHistory(this.webhookHistoryId).subscribe(result => {
      this.webhookHistoryDetails = result;
      try {
        this.requestBody = JSON.stringify(JSON.parse(result.requestBody), null, 2);
      } catch {
        this.requestBody = result.requestBody;
      }
      this.eventType = this.translate.instant('WEBHOOKS.' + result.eventType.toString().toUpperCase());
      console.log(result);
    })
  }
}
