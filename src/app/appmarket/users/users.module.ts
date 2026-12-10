import {CUSTOM_ELEMENTS_SCHEMA, NgModule, NO_ERRORS_SCHEMA} from '@angular/core';
import {RouterModule} from '@angular/router';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';

import {PipesModule} from '../../pipe/pipes.module';

import {AuthModule} from '../../auth/auth.module';
import {SharedModule} from '../../shared/shared.module';

import {UserDetailsComponent} from './userdetails/userdetails.component';
import {ExternalMappersListComponent} from './externalmappers/externalmappers-list.component';

import {UserService} from '../../service/user.service';
import {ExternalMapperService} from '../../service/externalmapper.service';
import {TranslateModule} from '@ngx-translate/core';
import {TableModule} from 'primeng/table';
import {MenuModule} from 'primeng/menu';
import {IconFieldModule} from 'primeng/iconfield';
import {InputIconModule} from 'primeng/inputicon';
import {InputTextModule} from 'primeng/inputtext';


@NgModule({
    declarations: [
        UserDetailsComponent,
        ExternalMappersListComponent,
    ],
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        SharedModule,
        AuthModule,
        PipesModule,
        TranslateModule.forChild(),
        TableModule,
        MenuModule,
        IconFieldModule,
        InputIconModule,
        InputTextModule
    ],
    exports: [

    ],
    providers: [
        UserService,
        ExternalMapperService,
    ],
    schemas: [
        NO_ERRORS_SCHEMA,
        CUSTOM_ELEMENTS_SCHEMA
    ]
})
export class UsersModule {
}
