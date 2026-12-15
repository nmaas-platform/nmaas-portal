import { Component, OnInit} from '@angular/core';
import {GlobalResourcesLimit} from '../../../model/global-resources-limit';
import {ResourcesLimitService} from '../../../service/resources-limit.service';
import {ToastContainerComponent, ToastMode} from '../../../shared/toast-container/toast-container.component';
import { Bind } from '@openng/optimus-ui/bind';
import { Tabs, TabList, Tab, TabPanels, TabPanel } from '@openng/optimus-ui/tabs';
import { Ripple } from '@openng/optimus-ui/ripple';
import { FormsModule } from '@angular/forms';
import { InputText } from '@openng/optimus-ui/inputtext';
import { DomainAnnotationsComponent } from '../domain-annotations/domain-annotations.component';
import { TranslatePipe } from '@ngx-translate/core';



@Component({
    selector: 'app-global-settings',
    templateUrl: './global-settings.component.html',
    styleUrl: './global-settings.component.css',
    imports: [Bind, Tabs, TabList, Ripple, Tab, TabPanels, TabPanel, FormsModule, InputText, DomainAnnotationsComponent, TranslatePipe]
})
export class GlobalSettingsComponent implements OnInit {

  globalResourcesLimit: GlobalResourcesLimit = {
    limitType: 'GLOBAL',
  };

  constructor(private readonly resourcesLimitsService: ResourcesLimitService,
              private readonly toast: ToastContainerComponent) {
  }

  ngOnInit() {
    this.resourcesLimitsService.getGlobalLimit().subscribe({
      next: (limit) => {
        if (limit) {
          this.globalResourcesLimit = limit;
        }
      },
      error: (err) => {}
    })
  }

  public save(): void {
    this.resourcesLimitsService.setGlobalLimit(this.globalResourcesLimit).subscribe({
      next: (result) => {
        this.toast.show('TOAST.SUCCESS.GLOBAL_LIMIT', ToastMode.SUCCESS, 'TOAST.SUCCESS_HEADER')
      },
      error: (err) => {}
    });
  }

}
