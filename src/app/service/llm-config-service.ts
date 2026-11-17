import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {AppConfigService} from './appconfig.service';


export interface ProviderField {
  name: string;
  label: string;
  required: boolean;
  secret: boolean;
  placeholder: string | null;
}

export interface ProviderDescriptor {
  provider: string;
  label: string;
  defaultBaseUrl: string | null;
  requiresBaseUrl: boolean;
  requiresApiKey: boolean;
  fields: ProviderField[];
}

export interface UserLlmConfigView {
  provider: string;
  model: string;
  baseUrl: string;
  hasApiKey: boolean;
  apiKeyMasked: string | null;
  enabled: boolean;
  skipTlsVerification: boolean;
  updatedAt: string;
}

export interface PlatformModelInfo {
  provider: string;
  model: string;
}

export interface UserLlmConfigStatus {
  configured: boolean;
  config: UserLlmConfigView | null;
  platformModel: PlatformModelInfo | null;
}

export interface UserLlmConfigInput {
  provider: string;
  model: string;
  baseUrl?: string;
  apiKey?: string;
  enabled: boolean;
  skipTlsVerification: boolean;
}

export interface ConnectionTestResult {
  success: boolean;
  message: string;
  models: string[];
}

@Injectable({ providedIn: 'root' })
export class LlmConfigService {

  constructor(private http: HttpClient,
              private appConfig: AppConfigService) {}

  protected getUrl(): string {
    return this.appConfig.getApiUrl() + '/chat/config';
  }

  getStatus(): Observable<UserLlmConfigStatus> {
    return this.http.get<UserLlmConfigStatus>(this.getUrl());
  }

  saveConfig(input: UserLlmConfigInput): Observable<UserLlmConfigView> {
    return this.http.put<UserLlmConfigView>(this.getUrl(), input);
  }

  deleteConfig(): Observable<void> {
    return this.http.delete<void>(this.getUrl());
  }

  testConnection(input: UserLlmConfigInput): Observable<ConnectionTestResult> {
    return this.http.post<ConnectionTestResult>(this.getUrl() + '/test', input);
  }

  getProviders(): Observable<ProviderDescriptor[]> {
    return this.http.get<ProviderDescriptor[]>(this.getUrl() + '/providers');
  }
}
