import { Injectable } from '@angular/core';
import {MonitorService} from "../service/monitor.service";
import {firstValueFrom} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ServiceUnavailableService {

  public isServiceAvailable: boolean = false;

  constructor(private readonly monitorService: MonitorService) {
  }

  async validateServicesAvailability() {
    this.isServiceAvailable = true;
    try {
      let services = await firstValueFrom(this.monitorService.getAllMonitorEntries())
        .catch(err => {
          this.isServiceAvailable = false;
        });
      if (services) {
        services.forEach(value => {
          if (value.serviceName.toString() == "DATABASE") {
            if (value.status.toString() == "FAILURE") {
              this.isServiceAvailable = false;
            }
          }
        });
      } else {
        this.isServiceAvailable = false;
      }
    } catch {
      this.isServiceAvailable = false;
    }
  }



}
