import { TestBed, inject} from '@angular/core/testing';

import { DashboardService } from './dashboard.service';
import { HttpClient, HttpHandler } from '@angular/common/http';
import {Observable, EMPTY} from 'rxjs';
import {Configuration} from '../model/configuration';
import {AppConfigService} from './appconfig.service';

class MockConfigurationService{

  public getApiUrl(): string {
    return 'http://localhost/api';
  }

  public getConfiguration():Observable<Configuration>{
    return EMPTY;
  }

  public updateConfiguration(configuration:Configuration):Observable<any>{
    return EMPTY;
  }
}

describe('DashboardService', () => {
  let service: DashboardService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DashboardService, HttpHandler, HttpClient, {provide: AppConfigService, useClass: MockConfigurationService}]
    });
    service = TestBed.inject(DashboardService);
  });

  it('should be created', inject([DashboardService], (service: DashboardService) =>{
    expect(service).toBeTruthy();
  }));
});
