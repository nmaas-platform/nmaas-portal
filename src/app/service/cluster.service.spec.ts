import { TestBed, inject } from '@angular/core/testing';

import { ClusterService } from './cluster.service';
import { HttpClient, HttpHandler } from "@angular/common/http";
import {Observable, EMPTY} from "rxjs";
import {Configuration} from "../model/configuration";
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

describe('ClusterService', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [ClusterService, HttpClient, HttpHandler, {provide: AppConfigService, useClass: MockConfigurationService}]
        });
    });

    it('should be created', inject([ClusterService], (service: ClusterService) => {
        expect(service).toBeTruthy();
    }));
});
