import {Injectable, NgZone} from '@angular/core';
import {SSEService} from './sse.service';
import {Observable} from 'rxjs';
import { HttpClient } from '@angular/common/http';
import {AppConfigService} from './appconfig.service';
import {EventSourcePolyfill, OnMessageEvent} from 'ng-event-source';
import {PodInfo} from '../model/podinfo';

@Injectable({
    providedIn: 'root'
})
export class ShellClientService {

    private events: EventSourcePolyfill = undefined;

    constructor(private readonly _zone: NgZone,
                private readonly _sseService: SSEService,
                private readonly http: HttpClient,
                private readonly appConfig: AppConfigService) {
    }

    public initConnection(id: number, pod: string): Observable<string> {
        // @ts-ignore
        return this.http.post<string>(this.appConfig.getApiUrl() + '/pods/shell/' + id + '/init/' + pod, {}, {responseType: 'text'});
    }

    public sendCommand(sessionId: string, command: Object = {}): Observable<any> {
        return this.http.post(this.appConfig.getApiUrl() + '/pods/shell/' + sessionId + '/command', command);
    }

    /**
     * closes event stream, sends request to complete the session
     */
    public closeConnection(sessionId: string) {
        this.closeEventStream()
        this.http.delete(this.appConfig.getApiUrl() + '/pods/shell/' + sessionId).subscribe({
            next: () => console.log('session completed: ', sessionId),
            error: error => console.error('error completing session', error)
        })
    }

    public closeEventStream() {
        this.events.close();
        this.events = undefined;
    }

    public getServerSentEvent(sessionId: string): Observable<OnMessageEvent> {
        return new Observable<OnMessageEvent>(observableEvents => {
            const events = this._sseService.getEventSource(this.appConfig.getApiUrl() + '/pods/shell/' + sessionId);

            events.onopen = onopenEvent => {
                this._zone.run(() => {
                    observableEvents.next(onopenEvent);
                })
            };

            events.onmessage = onmessageEvent => {
                this._zone.run(() => {
                    observableEvents.next(onmessageEvent);
                })
            };

            events.onerror = onerrorEvent => {
                this._zone.run(() => {
                    observableEvents.error(onerrorEvent);
                })
            };

            this.events = events;
        });
    }

    public getPossiblePods(id: number): Observable<PodInfo[]> {
        return this.http.get<PodInfo[]>(this.appConfig.getApiUrl() + '/pods/shell/' + id + '/podnames');
    }

}
