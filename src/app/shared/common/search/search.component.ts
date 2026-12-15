import {Component, EventEmitter, Input, Output} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Bind } from '@openng/optimus-ui/bind';
import { IconField } from '@openng/optimus-ui/iconfield';
import { InputText } from '@openng/optimus-ui/inputtext';
import { InputIcon } from '@openng/optimus-ui/inputicon';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'nmaas-inline-search',
    templateUrl: './search.component.html',
    styleUrls: [],
    imports: [FormsModule, Bind, IconField, InputText, InputIcon, TranslatePipe]
})
export class SearchComponent {

    @Input()
    public value: string;

    @Output()
    public submitted: EventEmitter<string> = new EventEmitter<string>();

    @Output()
    public changed: EventEmitter<string> = new EventEmitter<string>();


    public onSubmit(): void {
        this.submitted.emit(this.value);
    }

    public onChange(): void {
        this.changed.emit(this.value);
    }

}
