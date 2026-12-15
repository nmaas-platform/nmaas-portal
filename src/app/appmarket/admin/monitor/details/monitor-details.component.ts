import {Component, OnInit} from '@angular/core';
import {MonitorService} from '../../../../service/monitor.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {MonitorEntry, ServiceType, TimeFormat} from '../../../../model/monitorentry';
import {BaseComponent} from '../../../../shared/common/basecomponent/base.component';
import { FormsModule } from '@angular/forms';
import { Bind } from '@openng/optimus-ui/bind';
import { InputText } from '@openng/optimus-ui/inputtext';
import { KeysPipe } from '../../../../pipe/keys.pipe';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'nmaas-monitordetails',
    templateUrl: './monitor-details.component.html',
    styleUrls: ['./monitor-details.component.css'],
    imports: [FormsModule, Bind, InputText, RouterLink, KeysPipe, TranslatePipe]
})
export class MonitorDetailsComponent extends BaseComponent implements OnInit {

    private readonly keys: any = Object.keys;

    public services: typeof ServiceType = ServiceType;

    public formats = Object.values(TimeFormat);

    public monitorEntry: MonitorEntry;

    public errMsg: string;

    constructor(readonly monitorService: MonitorService, readonly router: Router, private readonly route: ActivatedRoute) {
        super();
    }

    ngOnInit() {
        this.mode = this.getMode(this.route);
        this.route.params.subscribe(params => {
            if (params['name'] == null) {
                this.monitorEntry = new MonitorEntry();
            } else {
                this.monitorService.getOneMonitorEntry(params['name']).subscribe({
                    next: entry => {
                        this.monitorEntry = entry;
                        if (this.getTimeFormatAsString(entry.timeFormat) === 'H') {
                            this.monitorEntry.timeFormat = TimeFormat.H;
                        } else {
                            this.monitorEntry.timeFormat = TimeFormat.MIN;
                        }
                    },
                    error: err => {
                        console.error(err);
                        if (err.statusCode &&
                            (err.statusCode === 404
                                || err.statusCode === 401
                                || err.statusCode === 403
                                || err.statusCode === 500)
                        ) {
                            this.router.navigateByUrl('/notfound');
                        }
                    }
                });
            }
        });
    }

    public getTimeFormatAsString(timeFormat: any): string {
        return typeof timeFormat === 'string' && Number.isNaN(Number(timeFormat.toString())) ? timeFormat : TimeFormat[timeFormat];
    }

    public submit(): void {
        this.monitorService.updateMonitorEntryAndJob(this.monitorEntry).subscribe({
            next: () => {
                this.router.navigate(['/admin/monitor']);
            },
            error: err => this.errMsg = err.message
        });
    }

}
