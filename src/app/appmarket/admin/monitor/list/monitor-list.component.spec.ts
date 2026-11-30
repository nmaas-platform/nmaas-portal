import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import {MonitorListComponent} from './monitor-list.component';
import {  TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {MonitorService} from '../../../../service/monitor.service';
import {provideRouter} from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import {AppConfigService} from '../../../../service';
import {of} from 'rxjs';
import {TimeFormat} from '../../../../model/monitorentry';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

describe('MonitorListComponent', () => {
  let component: MonitorListComponent;
  let fixture: ComponentFixture<MonitorListComponent>;
  let monitorService: MonitorService;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
    declarations: [MonitorListComponent],
    imports: [TranslateModule.forRoot({
            loader: {
                provide: TranslateLoader,
                useClass: TranslateFakeLoader
            }
        })],
    providers: [provideRouter([]), MonitorService, AppConfigService, provideHttpClient(withInterceptorsFromDi())]
})
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MonitorListComponent);
    component = fixture.componentInstance;
    monitorService = fixture.debugElement.injector.get(MonitorService);
    spyOn(monitorService, 'getAllMonitorEntries').and.returnValue(of([]));
    fixture.detectChanges();
  });

  it('should create component', () => {
    const app = fixture.debugElement.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should update list of entries', () => {
      component.ngOnInit();
      expect(monitorService.getAllMonitorEntries).toHaveBeenCalledTimes(2);
  });

  it('should execute job', () => {
     spyOn(monitorService, 'executeJob').and.returnValue(of('test'));
     component.executeJob('test');
     expect(monitorService.executeJob).toHaveBeenCalled();
  });

  it('should return 1 hour', () => {
      expect(component.getIntervalCheck(1, TimeFormat.H)).toContain('1 hour');
  });

  it('should return hours', () => {
      expect(component.getIntervalCheck(12, TimeFormat.H)).toContain('hours');
  });

});
