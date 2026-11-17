import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ConfigurationService} from '../../../service';
import {ConfigurationDetailsComponent} from './details/configurationdetails.component';
import {RouterModule} from '@angular/router';
import {SharedModule} from '../../../shared';
import {AuthModule} from '../../../auth/auth.module';
import {PipesModule} from '../../../pipe/pipes.module';
import {FormsModule} from '@angular/forms';
import {TranslateModule} from '@ngx-translate/core';
import {InternationalizationService} from "../../../service/internationalization.service";
import {ClustersModule} from '../clusters/clusters.module';
import {InputTextModule} from 'primeng/inputtext';
import {TabsModule} from 'primeng/tabs';
import {TextareaModule} from 'primeng/textarea';
import {ToggleSwitchModule} from 'primeng/toggleswitch';

@NgModule({
    declarations: [
        ConfigurationDetailsComponent,
    ],
    imports: [
        CommonModule,
        RouterModule,
        SharedModule,
        AuthModule,
        FormsModule,
        PipesModule,
        TranslateModule,
        ClustersModule,
        InputTextModule,
        TabsModule,
        TextareaModule,
        ToggleSwitchModule
    ],
  providers: [
      ConfigurationService,
      InternationalizationService
  ]
})
export class ConfigurationModule { }
