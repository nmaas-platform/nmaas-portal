import {TagService} from '../../../service';
import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {map} from 'rxjs/operators';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'nmaas-tag-filter',
    templateUrl: './tagfilter.component.html',
    styleUrls: [],
    imports: [FormsModule, TranslatePipe]
})
export class TagFilterComponent implements OnInit {

    @Input()
    public value = 'all';

    public all = 'all';

    @Output()
    public changed: EventEmitter<string> = new EventEmitter<string>();

    public tagsValue: string[];

    constructor(private readonly tagService: TagService) {
    }

    ngOnInit() {
        this.tagService.getTags().pipe(map(tags => {
            tags = tags.map(tag => tag.toLowerCase())
            tags.sort((a, b) => a < b ? -1 : 1)
            return tags;
        })).subscribe(value => this.tagsValue = value)
    }

    public onChange(): void {
        this.changed.emit(this.value);
    }

}
