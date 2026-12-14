import {Component, OnInit, ViewChild} from '@angular/core';
import {InternationalizationService} from '../../../../service/internationalization.service';
import {Language} from '../../../../model/language';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import {ModalComponent} from '../../../../shared/modal';
import {Menu} from '@openng/optimus-ui/menu';
import { MenuItem, PrimeTemplate } from '@openng/optimus-ui/api';
import { Bind } from '@openng/optimus-ui/bind';
import { TableModule } from '@openng/optimus-ui/table';
import { RouterLink } from '@angular/router';
import { ModalComponent as ModalComponent_1 } from '../../../../shared/modal/modal.component';

@Component({
    selector: 'app-languagelist',
    templateUrl: './languagelist.component.html',
    styleUrls: ['./languagelist.component.css'],
    imports: [Bind, TableModule, PrimeTemplate, RouterLink, Menu, ModalComponent_1, TranslatePipe]
})
export class LanguageListComponent implements OnInit {

  @ViewChild(ModalComponent, { static: true })
  public modal: ModalComponent;

  @ViewChild('rowMenu') rowMenu!: Menu;
  rowMenuItems: MenuItem[] = [];

  public languages: Language[] = [];

  constructor(public languageService: InternationalizationService,
              public translate: TranslateService) { }

  ngOnInit() {
    this.modal.setModalType('error');
    this.modal.setStatusOfIcons(false);
    this.languageService.getAllSupportedLanguages().subscribe(langs => this.languages = langs);
  }

  public changeLanguageState(language: Language) {
    if (language.language !== this.translate.getCurrentLang() && language.language !== this.translate.getFallbackLang()) {
      language.enabled = !language.enabled;
      this.languageService.changeSupportedLanguageState(language).subscribe({
        next: () => {
          this.languageService.setUpdateRequiredFlag(true);
        },
        error: () => this.modal.show()
      })
    } else {
      this.modal.show();
    }
  }

  openRowMenu(event: Event, lang: Language) {

    this.rowMenuItems = [
      {
        label: this.translate.instant('LANGUAGE_MANAGEMENT.EDIT_BUTTON'),
        routerLink: ['/admin/languages/' + lang.language]
      },
      {
        label: this.translate.instant( 'LANGUAGE_MANAGEMENT.LANGUAGE_DISABLED'),
        command: () => this.changeLanguageState(lang)
      },
      {
        label: this.translate.instant( 'LANGUAGE_MANAGEMENT.LANGUAGE_ENABLED'),
        visible: !lang.enabled,
        command: () => this.changeLanguageState(lang)
      }
    ];

    this.rowMenu.toggle(event);
  }

}
