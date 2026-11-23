import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {TranslateModule} from '@ngx-translate/core';
import {MarkdownModule} from 'ngx-markdown';
import {ButtonModule} from 'primeng/button';
import {CheckboxModule} from 'primeng/checkbox';
import {ConfirmDialogModule} from 'primeng/confirmdialog';
import {DialogModule} from 'primeng/dialog';
import {InputTextModule} from 'primeng/inputtext';
import {SelectModule} from 'primeng/select';
import {PrimeTemplate, ConfirmationService} from 'primeng/api';

import {ChatComponent} from './chat-component/chat-component';
import {ChatSettingsComponent} from './chat-settings/chat-settings.component';

@NgModule({
    declarations: [
        ChatComponent,
        ChatSettingsComponent
    ],
    imports: [
        CommonModule,
        FormsModule,
        TranslateModule,
        MarkdownModule.forChild(),
        ButtonModule,
        CheckboxModule,
        ConfirmDialogModule,
        DialogModule,
        InputTextModule,
        SelectModule,
        PrimeTemplate
    ],
    exports: [
        ChatComponent
    ],
    providers: [
        ConfirmationService
    ]
})
export class AiModule {
}
