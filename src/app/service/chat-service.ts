import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {AppConfigService} from './appconfig.service';


@Injectable({ providedIn: 'root' })
export class ChatService {

  constructor(private http: HttpClient,
              private appConfig: AppConfigService) {}

  protected getUrl(): string {
    return this.appConfig.getApiUrl() + '/chat';
  }

  sendMessage(message: string): Observable<{ reply: string }> {
    return this.http.post<{ reply: string }>(this.getUrl(), { message });
  }
}
