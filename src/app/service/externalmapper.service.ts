import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {AppConfigService} from './appconfig.service';
import {GenericDataService} from './genericdata.service';
import {ExternalUserMapper, ExternalUserMapperInput} from '../model/externalmapper';

@Injectable()
export class ExternalMapperService extends GenericDataService {

  constructor(http: HttpClient, appConfig: AppConfigService) {
    super(http, appConfig);
  }

  public getAll(): Observable<ExternalUserMapper[]> {
    return this.get<ExternalUserMapper[]>(this.appConfig.getApiUrl() + '/external-mappers');
  }

  public getByDomain(domainId: number): Observable<ExternalUserMapper[]> {
    return this.get<ExternalUserMapper[]>(this.appConfig.getApiUrl() + '/domains/' + domainId + '/external-mappers');
  }

  public create(domainId: number, input: ExternalUserMapperInput): Observable<ExternalUserMapper> {
    return this.post<ExternalUserMapperInput, ExternalUserMapper>(this.appConfig.getApiUrl() + '/domains/' + domainId + '/external-mappers', input);
  }

  public update(id: number, input: ExternalUserMapperInput): Observable<ExternalUserMapper> {
    return this.put<ExternalUserMapperInput, ExternalUserMapper>(this.appConfig.getApiUrl() + '/external-mappers/' + id, input);
  }

  public remove(id: number): Observable<void> {
    return this.delete<void>(this.appConfig.getApiUrl() + '/external-mappers/' + id);
  }

}
