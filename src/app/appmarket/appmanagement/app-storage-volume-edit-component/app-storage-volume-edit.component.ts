import {Component, EventEmitter, Input, Output} from '@angular/core';
import {AppStorageVolume} from '../../../model/app-storage-volume';
import {parseServiceStorageVolumeType, ServiceStorageVolumeType} from '../../../model/service-storage-volume';
import { FormsModule } from '@angular/forms';
import { Bind } from '@openng/optimus-ui/bind';
import { InputText } from '@openng/optimus-ui/inputtext';
import { Tooltip } from '@openng/optimus-ui/tooltip';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-storage-volume-edit',
    templateUrl: './app-storage-volume-edit.component.html',
    styleUrls: ['./app-storage-volume-edit.component.css'],
    imports: [FormsModule, Bind, InputText, Tooltip, TranslatePipe]
})
export class AppStorageVolumeEditComponent {

    public ServiceStorageVolumeType = ServiceStorageVolumeType;

    @Input()
    public id: number;

    @Input()
    public storageVolume: AppStorageVolume;

    @Input()
    public storageVolumeTypes: string[];

    @Output()
    public output: EventEmitter<number> = new EventEmitter<number>();

    public newKey = '';
    public newValue = '';

    public defaultTooltipOptions = {
        'placement': 'bottom',
        'show-delay': '50',
        'theme': 'dark'
    };

    public isNewDeployParamValid(): boolean {
        if (!this.newKey || !this.newValue) {
            return false;
        }
        if (!!this.newKey && this.storageVolume.deployParameters.hasOwnProperty(this.newKey)) {
            return false;
        }
        return (!!this.newKey && !!this.newValue);
    }

    public addNewDeployParam(): void {
        if (this.isNewDeployParamValid()) {
            this.storageVolume.deployParameters[this.newKey] = this.newValue;
            this.newKey = '';
            this.newValue = '';
        }
    }

    public removeDeployParam(key: string): void {
        if (this.storageVolume.deployParameters.hasOwnProperty(key)) {
            delete this.storageVolume.deployParameters[key];
        }
    }

    public getDeploymentParamsKeys(): string[] {
        return Object.keys(this.storageVolume.deployParameters)
    }

    public isMain(): boolean {
        return ServiceStorageVolumeType.MAIN === parseServiceStorageVolumeType(this.storageVolume.type);
    }

    public remove(): void {
        this.output.emit(this.id);
    }

}
