import {Component, Input, OnChanges, OnInit, ViewChild} from '@angular/core';
import {ServiceAccessMethod, ServiceAccessMethodType} from '../../../../model/service-access-method';
import {ModalComponent} from '../../../../shared';
import {Observable} from 'rxjs';
import { ModalComponent as ModalComponent_1 } from '../../../../shared/modal/modal.component';
import { AsyncPipe, KeyValuePipe } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-access-methods-modal',
    templateUrl: './access-methods-modal.component.html',
    styleUrls: ['./access-methods-modal.component.css'],
    imports: [ModalComponent_1, AsyncPipe, KeyValuePipe, TranslatePipe]
})
export class AccessMethodsModalComponent implements OnInit, OnChanges {

  @ViewChild(ModalComponent, { static: true })
  public readonly modal: ModalComponent;

  @Input()
  public accessMethods: ServiceAccessMethod[];

  public externalAccessMethods: ServiceAccessMethod[] = [];
  public internalAccessMethods: ServiceAccessMethod[] = [];
  public publicAccessMethods: ServiceAccessMethod[] = [];
  public localAccessMethods: ServiceAccessMethod[] = [];

  @Input()
  public deployParameters$: Observable<Map<string, string>>

  ngOnInit() {
    this.updateAccessMethod()
  }
  ngOnChanges() {
    this.updateAccessMethod()
  }

  public updateAccessMethod() {
    if (this.accessMethods) {
      this.externalAccessMethods = this.accessMethods.filter(s => this.accessMethodTypeAsEnum(s.type) === ServiceAccessMethodType.EXTERNAL
          || this.accessMethodTypeAsEnum(s.type) === ServiceAccessMethodType.DEFAULT).sort((a, b) => {
        const order = {
          [ServiceAccessMethodType.EXTERNAL]: 0,
          [ServiceAccessMethodType.DEFAULT]: 1,
        }
        const aType = this.accessMethodTypeAsEnum(a.type);
        const bType = this.accessMethodTypeAsEnum(b.type);
        return order[aType] - order[bType];
      });
      this.internalAccessMethods = this.accessMethods.filter(s => this.accessMethodTypeAsEnum(s.type) === ServiceAccessMethodType.INTERNAL);
      this.publicAccessMethods = this.accessMethods.filter(s => this.accessMethodTypeAsEnum(s.type) === ServiceAccessMethodType.PUBLIC);
      this.localAccessMethods = this.accessMethods.filter(s => this.accessMethodTypeAsEnum(s.type) === ServiceAccessMethodType.LOCAL);
    }
  }

  public accessMethodTypeAsEnum(a: ServiceAccessMethodType | string): ServiceAccessMethodType {
    if (typeof  a === 'string') {
      return ServiceAccessMethodType[a];
    }
    return a;
  }

  public validateURL(url: string): string {
    if (url == null) {
      return '';
    }
    if (url.startsWith('http://')) {
      return url.replace('http://', 'https://');
    }
    if (url.startsWith('https://')) {
      return url
    }
    return 'https://' + url;
  }

  public show() {
    this.modal.show();
  }

  public hide() {
    this.modal.hide();
  }

}
