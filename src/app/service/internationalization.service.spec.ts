import { TestBed, inject } from '@angular/core/testing';

import { InternationalizationService } from './internationalization.service';
import { HttpClient, HttpHandler } from "@angular/common/http";
import {AppConfigService} from "./appconfig.service";
import {Observable, EMPTY} from "rxjs";
import {Configuration} from "../model/configuration";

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

describe('InternationalizationService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [InternationalizationService, HttpHandler, HttpClient, {provide: AppConfigService, useClass: MockConfigurationService}]
    });
  });

  it('should be created', inject([InternationalizationService], (service: InternationalizationService) => {
    expect(service).toBeTruthy();
  }));
});
