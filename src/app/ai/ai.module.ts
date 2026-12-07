import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {RouterModule} from '@angular/router';
import {TranslateModule} from '@ngx-translate/core';
import {MarkdownModule} from 'ngx-markdown';
import {ButtonModule} from 'primeng/button';
import {ConfirmDialogModule} from 'primeng/confirmdialog';
import {TooltipModule} from 'primeng/tooltip';
import {ConfirmationService} from 'primeng/api';

import {ChatComponent} from './chat-component/chat-component';

@NgModule({
    declarations: [
        ChatComponent
    ],
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        TranslateModule,
        MarkdownModule.forChild(),
        ButtonModule,
        ConfirmDialogModule,
        TooltipModule
    ],
    providers: [
        ConfirmationService
    ],
    exports: [
        ChatComponent
    ]
})
export class AiModule {
}
