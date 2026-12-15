import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {AppConfigService} from './appconfig.service';


export interface UserMcpServerView {
    id: number;
    name: string;
    description: string | null;
    url: string;
    hasToken: boolean;
    tokenMasked: string | null;
    enabled: boolean;
    skipTlsVerification: boolean;
    updatedAt: string;
}

export interface UserMcpServersStatus {
    featureEnabled: boolean;
    serversLimit: number;
    enabledCount: number;
    servers: UserMcpServerView[];
}

export interface UserMcpServerInput {
    id?: number | null;
    name: string;
    description?: string | null;
    url: string;
    token?: string | null;
    enabled: boolean;
    skipTlsVerification: boolean;
}

export interface UserMcpServerTestResult {
    success: boolean;
    message: string;
    tools: string[];
}

@Injectable({ providedIn: 'root' })
export class McpServersService {

    constructor(private http: HttpClient,
                private appConfig: AppConfigService) {}

    protected getUrl(): string {
        return this.appConfig.getApiUrl() + '/chat/mcp-servers';
    }

    getStatus(): Observable<UserMcpServersStatus> {
        return this.http.get<UserMcpServersStatus>(this.getUrl());
    }

    create(input: UserMcpServerInput): Observable<UserMcpServerView> {
        return this.http.post<UserMcpServerView>(this.getUrl(), input);
    }

    update(id: number, input: UserMcpServerInput): Observable<UserMcpServerView> {
        return this.http.put<UserMcpServerView>(this.getUrl() + '/' + id, input);
    }

    remove(id: number): Observable<void> {
        return this.http.delete<void>(this.getUrl() + '/' + id);
    }

    test(input: UserMcpServerInput): Observable<UserMcpServerTestResult> {
        return this.http.post<UserMcpServerTestResult>(this.getUrl() + '/test', input);
    }
}
