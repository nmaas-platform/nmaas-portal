import {Component, OnInit} from '@angular/core';

import {Router} from '@angular/router';
import {ChangelogService} from '../../service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-changelog',
    templateUrl: './changelog.component.html',
    styleUrls: ['./changelog.component.css'],
    imports: [TranslatePipe]
})
export class ChangelogComponent implements OnInit {

    changelog: any;

    constructor(private readonly router: Router, private readonly changelogService: ChangelogService) {
    }

    ngOnInit() {
        this.changelogService.getChangelog().subscribe((changelog) => {
            this.changelog = changelog;
        })
    }
}
