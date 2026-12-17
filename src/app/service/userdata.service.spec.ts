import { TestBed, inject } from '@angular/core/testing';

import { UserDataService } from './userdata.service';
import {Observable, EMPTY} from "rxjs";
import {Configuration} from "../model/configuration";
import { HttpClient, HttpHandler } from "@angular/common/http";
import {AppConfigService} from "./appconfig.service";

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

describe('UserDataService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UserDataService, HttpHandler, HttpClient, {provide: AppConfigService, useClass: MockConfigurationService}]
    });
  });

  it('should be created', inject([UserDataService], (service: UserDataService) => {
    expect(service).toBeTruthy();
  }));
});
