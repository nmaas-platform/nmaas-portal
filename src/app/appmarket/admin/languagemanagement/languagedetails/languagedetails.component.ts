import {Component, OnInit} from '@angular/core';
import {InternationalizationService} from '../../../../service/internationalization.service';
import {ActivatedRoute, Router} from '@angular/router';
import {Language} from '../../../../model/language';
import {MailTemplateService} from '../../../../service/mailtemplate.service';
import {MailTemplate} from '../../../../model/mailtemplate';
import {LanguageMailContent} from '../../../../model/languagemailcontent';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { Bind } from '@openng/optimus-ui/bind';
import { ToggleSwitch } from '@openng/optimus-ui/toggleswitch';
import { FormsModule } from '@angular/forms';
import { Textarea } from '@openng/optimus-ui/textarea';

@Component({
    selector: 'app-languagedetails',
    templateUrl: './languagedetails.component.html',
    styleUrls: ['./languagedetails.component.css'],
    imports: [Bind, ToggleSwitch, FormsModule, Textarea, TranslatePipe]
})
export class LanguageDetailsComponent implements OnInit {

    public language: Language;
    public mailTemplates: MailTemplate[] = [];

    public languageContent: any;

    public keys: string[] = [];
    public hide: boolean[] = [];
    public hideMails: boolean[] = [];
    public newKeys: string[] = [];
    public newValues: string[] = [];
    public newNestedKeys: any[] = [];
    public newNestedValues: any[] = [];
    public errorMsg: string;
    public formErrorMsg: string;

    public advanced = false;
    public switchLabel: string;

    constructor(public languageService: InternationalizationService, public mailTemplateService: MailTemplateService,
                public translate: TranslateService, public route: ActivatedRoute, public router: Router) {
    }

    ngOnInit() {
        this.handleLabel();
        this.route.params.subscribe(param => {
            if (param['id'] != null) {
                this.loadLanguage(param['id']);
            }
        });
    }

    public loadLanguage(id: any) {
        this.languageService.getLanguage(id).subscribe({
            next: lang => this.initLanguage(lang),
            error: err => this.handleLanguageError(err)
        });
    }

    public handleLanguageError(err: any) {
        console.error(err);
        if (err.statusCode &&
            (err.statusCode === 404 || err.statusCode === 401 || err.statusCode === 403 || err.statusCode === 500)) {
            this.router.navigateByUrl('/notfound');
        }
    }

    public initLanguage(lang: Language) {
        this.language = lang;
        try {
            this.languageContent = JSON.parse(lang.content);
            this.language.content = JSON.stringify(this.languageContent, null, 2);
        } catch {
            this.language.content = lang.content;
        }
        this.keys = this.getKeys(this.languageContent);
        this.initNewElements();
        this.loadMailTemplates();
    }

    public initNewElements() {
        this.keys.forEach(key => {
            this.hide.push(true);
            this.newKeys.push('');
            this.newValues.push('');
            this.newNestedKeys.push([]);
            this.newNestedValues.push([]);
            this.getKeys(key).forEach(value => {
                if (this.isObject(value)) {
                    this.newNestedKeys.at(-1).push('');
                    this.newNestedValues.at(-1).push('');
                }
            });
        });
    }

    public loadMailTemplates() {
        this.mailTemplateService.getTemplates().subscribe(templates => {
            this.mailTemplates = templates;
            templates.forEach(() => this.hideMails.push(true));
        });
    }

    public getKeys(content: string) {
        return Object.keys(content);
    }

    public isObject(key: any) {
        return typeof key === 'object';
    }

    public handleLabel() {
        this.switchLabel = this.advanced === true ? this.translate.instant('LANGUAGE_MANAGEMENT.RAW_MODE_ENABLED') : this.translate.instant('LANGUAGE_MANAGEMENT.RAW_MODE_DISABLED');
    }

    public getTemplateInSelectedLang(templates: LanguageMailContent[]): LanguageMailContent {
        return templates.find(template => template.language === this.language.language);
    }

    public saveChanges() {
        if (!this.advanced) {
            this.prepareData();
        }
        this.languageService.saveLanguageContent(this.language).subscribe({
            next: () => this.handleSaveSuccess(),
            error: error => this.formErrorMsg = error.message
        });
    }

    public handleSaveSuccess(): void {
        this.formErrorMsg = undefined;
        this.translate.reloadLang(this.language.language).subscribe(() => console.debug('Language reloaded'));
        this.mailTemplateService.saveTemplates(this.mailTemplates).subscribe(() => console.debug('Mail templates saved'));
        this.router.navigate(['/admin/languages']);
    }

    public prepareData() {
        try {
            this.languageContent = JSON.parse(this.language.content);
            this.language.content = JSON.stringify(this.languageContent);
            this.formErrorMsg = undefined;
        } catch {
            this.formErrorMsg = 'Błędny format JSON!';
        }
    }

    public handleAddingNewElements(element: any, index: number, nestedIndex: number) {
        if (nestedIndex == null) {
            this.addNewElement(element, index)
        } else {
            this.addNewNestedElement(element, index, nestedIndex);
        }
    }

    public addNewElement(element: any, index: number) {
        if (element.hasOwnProperty(this.newKeys[index])) {
            this.errorMsg = this.translate.instant('LANGUAGE_MANAGEMENT.KEY_EXISTS_MESSAGE');
        } else {
            element[this.newKeys[index]] = this.newValues[index];
            this.errorMsg = undefined;
            this.newKeys[index] = '';
            this.newValues[index] = '';
        }
    }

    public addNewNestedElement(element: any, index: number, nestedIndex: number) {
        if (element.hasOwnProperty(this.newNestedKeys[index][nestedIndex])) {
            this.errorMsg = this.translate.instant('LANGUAGE_MANAGEMENT.KEY_EXISTS_MESSAGE');
        } else {
            element[this.newNestedKeys[index][nestedIndex]] = this.newNestedValues[index][nestedIndex];
            this.newNestedKeys[index][nestedIndex] = '';
            this.newNestedValues[index][nestedIndex] = '';
            this.errorMsg = undefined;
        }
    }

}
