import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {AppConfigService} from './appconfig.service';


export interface ChatResponse {
  reply: string;
  dailyTotal: number;
  dailyLimit: number;
}

export interface UsageResponse {
  dailyTotal: number;
  dailyLimit: number;
}

@Injectable({ providedIn: 'root' })
export class ChatService {

  constructor(private http: HttpClient,
              private appConfig: AppConfigService) {}

  protected getUrl(): string {
    return this.appConfig.getApiUrl() + '/chat';
  }

  sendMessage(message: string): Observable<ChatResponse> {
    return this.http.post<ChatResponse>(this.getUrl(), { message });
  }

  getUsage(): Observable<UsageResponse> {
    return this.http.get<UsageResponse>(this.getUrl() + '/usage');
  }
}
