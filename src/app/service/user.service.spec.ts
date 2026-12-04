import { TestBed, inject } from '@angular/core/testing';

import { UserService } from './user.service';
import {Observable, EMPTY} from "rxjs";
import {Configuration} from "../model/configuration";
import { HttpClient, HttpHandler } from "@angular/common/http";
import {AppConfigService} from "./appconfig.service";
import {DomainService} from "./domain.service";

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

describe('UserService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UserService, DomainService, HttpHandler, HttpClient, {provide: AppConfigService, useClass: MockConfigurationService}]
    });
  });

  it('should be created', inject([UserService], (service: UserService) => {
    expect(service).toBeTruthy();
  }));
});
