import {Component, Injectable} from '@angular/core';
import { MessageService, PrimeTemplate } from "@openng/optimus-ui/api";
import { Bind } from '@openng/optimus-ui/bind';
import { Toast as Toast_1 } from '@openng/optimus-ui/toast';
import { TranslatePipe } from '@ngx-translate/core';

export enum ToastMode {
  SUCCESS = 'success',
  DANGER = 'error',
  NORMAL = 'info',
  WARN = 'warn'
}

export interface Toast {
  text?: string;
  header?: string;
  delay?: number;
  mode?: ToastMode;
}

@Component({
    selector: 'app-toast-container',
    templateUrl: './toast-container.component.html',
    styleUrls: ['./toast-container.component.scss'],
    imports: [Bind, Toast_1, PrimeTemplate, TranslatePipe]
})
@Injectable( {providedIn: 'root'})
export class ToastContainerComponent{

  public ToastMode = ToastMode;

  public readonly defaultDelay = 3000;

  constructor(private readonly messageService: MessageService){
  }

  show(text: string, mode: ToastMode = ToastMode.NORMAL, header?: string, delay?: number): void {
    console.log("Toast shown.")
    this.messageService.add({severity: mode, summary: header, detail: text, life: delay, key: mode})
  }

  push(toast: Toast): void {
    this.messageService.add({severity: toast.mode, summary: toast.header, detail: toast.text, life: toast.delay, key: toast.mode})
  }

  remove(): void {
    this.messageService.clear();
  }

}
