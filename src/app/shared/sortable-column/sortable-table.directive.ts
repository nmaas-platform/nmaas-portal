import { Directive, OnInit, EventEmitter, Output, OnDestroy} from '@angular/core';
import { Subscription } from 'rxjs';

import { SortService } from '../../service/sort.service';

@Directive({
    selector: '[sortable-table]',
    standalone: false
})
export class SortableTableDirective implements OnInit, OnDestroy {

    @Output()
    sorted = new EventEmitter();

    private columnSortedSubscription: Subscription;

    constructor(private readonly sortService: SortService) {}

    ngOnInit() {
        this.columnSortedSubscription = this.sortService.columnSorted$.subscribe(event => {
            this.sorted.emit(event);
        });
    }

    ngOnDestroy() {
        this.columnSortedSubscription.unsubscribe();
    }
}
