import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import {MonitorDetailsComponent} from './monitor-details.component';
import {FormsModule} from '@angular/forms';
import {provideRouter, RouterLink} from '@angular/router';
import {MonitorService} from '../../../../service/monitor.service';
import {MonitorEntry} from '../../../../model/monitorentry';
import {EMPTY, Observable, of} from 'rxjs';
import { TranslateLoader, TranslateModule} from '@ngx-translate/core';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

class MockMonitorService {
    private readonly url: string = 'http://localhost/api';

    public createMonitorEntryAndJob(monitorEntry: MonitorEntry): Observable<any> {
        return EMPTY;
    }

    public updateMonitorEntryAndJob(monitorEntry: MonitorEntry): Observable<any> {
        return EMPTY;
    }

    public deleteMonitorEntryAndJob(serviceName: string): Observable<any> {
        return EMPTY;
    }

    public getAllMonitorEntries(): Observable<MonitorEntry[]> {
        return EMPTY;
    }

    public getOneMonitorEntry(serviceName: string): Observable<MonitorEntry> {
        return EMPTY;
    }

    public executeJob(serviceName: string): Observable<any> {
        return EMPTY;
    }

    public resumeJob(serviceName: string): Observable<any> {
        return EMPTY;
    }

    public pauseJob(serviceName: string): Observable<any> {
        return EMPTY;
    }
}

describe('MonitorDetailsComponent', () => {
    let component: MonitorDetailsComponent;
    let fixture: ComponentFixture<MonitorDetailsComponent>;

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({
    imports: [
        FormsModule,
        RouterLink,

        TranslateModule.forRoot({
            loader: {
                provide: TranslateLoader,
                useClass: TranslateFakeLoader
            }
        }),
        MonitorDetailsComponent,
    ],
    providers: [
        provideRouter([]),
        { provide: MonitorService, useClass: MockMonitorService },
    ],
})
            .compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(MonitorDetailsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
