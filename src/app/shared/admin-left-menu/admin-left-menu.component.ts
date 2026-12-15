import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
    selector: 'app-admin-left-menu',
    templateUrl: './admin-left-menu.component.html',
    styleUrl: './admin-left-menu.component.css',
    imports: [RouterOutlet]
})
export class AdminLeftMenuComponent {

    constructor() {
    }

}
