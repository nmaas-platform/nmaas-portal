import {Component, EventEmitter, OnInit, ViewChild} from '@angular/core';
import {ModalComponent} from '../modal';
import {Mail} from '../../model/mail';
import {ReCaptchaV3Service} from '../../service/recaptcha-v3.service';
import {NotificationService} from '../../service/notification.service';
import {ContactFormService} from '../../service/contact-form.service';
import {AccessModifier, ContactFormType, parseAccessModifier} from '../../model/contact-form-type';
import {catchError, map, switchMap, tap} from 'rxjs/operators';
import { UntypedFormBuilder, UntypedFormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {forkJoin, Observable, of, zip} from 'rxjs';
import {AuthService} from '../../auth/auth.service';
import {InternationalizationService} from '../../service/internationalization.service';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import {ActivatedRoute} from '@angular/router';
import { FormioComponent } from '@formio/angular';
import { ModalComponent as ModalComponent_1 } from '../modal/modal.component';

@Component({
    selector: 'app-contact',
    templateUrl: './contact.component.html',
    styleUrls: [],
    imports: [FormsModule, ReactiveFormsModule, FormioComponent, ModalComponent_1, TranslatePipe]
})
export class ContactComponent implements OnInit {

    @ViewChild(ModalComponent, {static: true})
    public readonly modal: ModalComponent;

    private _formio: any;
    public currentFormioTemplate: any;
    public successEmitter: EventEmitter<any> = new EventEmitter<any>();
    public refreshForm: EventEmitter<any> = new EventEmitter<any>();
    public langChangeEventEmitter: EventEmitter<string> = new EventEmitter<string>()

    public selectForm: UntypedFormGroup;

    private readonly DEFAULT_FORM_KEY = 'CONTACT';
    private formTypesMap: Map<string, ContactFormType> = new Map();
    public formType: ContactFormType;

    // dummy translation file
    public i18n: any = undefined;

    constructor(private readonly recaptchaV3Service: ReCaptchaV3Service,
                private readonly notificationService: NotificationService,
                private readonly contactFormProvider: ContactFormService,
                private readonly fb: UntypedFormBuilder,
                private readonly authService: AuthService,
                private readonly langService: InternationalizationService,
                private readonly translateService: TranslateService,
                private readonly activatedRoute: ActivatedRoute) {
        this.selectForm = this.fb.group({
            formKey: [this.DEFAULT_FORM_KEY]
        })
    }

    ngOnInit(): void {
        this.modal.setModalType('info');

        const $queryType = this.activatedRoute.queryParamMap.pipe(
            map(params => params.get('type')),
            tap(type => console.log('Query type:', type)),
            map(type => type ? type.toUpperCase() : this.DEFAULT_FORM_KEY) // query param null check
        );

        const $typeMap = this.contactFormProvider.getAllFormTypesAsMap().pipe(
            tap(typeMap => this.formTypesMap = typeMap)
        );

        // get selected form values
        zip($queryType, $typeMap).pipe(
            // if given type does not exist, fall back to default
            map(([type, typesMap]) => typesMap.get(typesMap.has(type) ? type : this.DEFAULT_FORM_KEY)),
            // set selected form type, trigger form value changed
            tap(formType => this.selectForm.get('formKey').setValue(formType.key)),
        ).subscribe(
            formType => this.formType = formType
        );

        // subscribe to form changes
        this.selectForm.valueChanges.pipe(
            tap(result => console.log('VALUE CHANGES:', result)),
            map(result => result.formKey), // retrieve form key
            map(formTypeKey => this.formTypesMap.get(formTypeKey)), // retrieve related formType object
            tap(formType => this.formType = formType), // set most recent formType
            map(formType => formType.templateName), // retrieve template name
            switchMap(formTemplateName => this.contactFormProvider.getForm(formTemplateName)) // retrieve form value
        ).subscribe(
            frm => this.currentFormioTemplate = frm
        );

        this.translateService.onLangChange.pipe(
            map(event => event.lang)
        ).subscribe(this.langChangeEventEmitter);

        this.langService.getEnabledLanguages().pipe(
            // get observable for each language content
            map((langs: string[]) => ({langs: langs, obs: langs.map(lang => this.langService.getLanguageContent(lang))})),
            // convert list of observables to actual objects
            switchMap((arg: any) => zip(of(arg.langs), forkJoin(arg.obs))),
            tap(value => console.log(value)),
            // parse result to final form {<langKey>: <formioObj>}
            map(([languages, contents]) => {
                const value = {}
                // traditional
                // languages and contents are arrays, expected to have the same length
                // TODO find more civilised option
                for (let i = 0; i < languages.length; i++) {
                    value[languages[i]] = contents[i]['CONTACT_FORM']['FORMIO']
                }
                return value;
            }),
            catchError(err => {
                console.error('Error occurred while reading formio translations', err)
                return of({error: 'Missing valid translations'})
            }),
            tap(value => console.log(value))
        ).subscribe(
            value => this.i18n = value
        )
    }

    public ready(event): void {
        console.log('Form is ready');
        this._formio = event.formio;
    }

    private sendMail(data: any): Observable<void> {
        // submit captcha request
        return this.recaptchaV3Service.execute('contactForm').pipe(
            catchError(error => {
                console.error(error);
                return of(error)}), // in case of captcha error return empty token
            map((token) => {
                console.log(token)
                const result = {token, mail: new Mail()} // create mail object
                result.mail.otherAttributes = data; // set properties and mail attributes
                result.mail.otherAttributes.subType = this.formType.key;
                result.mail.mailType = this.formType.templateName === 'default' ? 'CONTACT_FORM' : this.formType.key;
                return result;
            }),
            switchMap(arg => this.notificationService.sendMail(arg.mail, arg.token))
        );
    }

    public onSubmit(data: any): void {
        console.log('On submit', data);
        this.sendMail(data).subscribe({
            next: () => {
                this.modal.show();
                this.successEmitter.emit('Success!');
                this._formio.emit('submitDone');
            },
            error: error => console.error(error)
        });

        // TODO find proper way to reset form
        setTimeout(() => this.refreshForm.emit({
            form: this.currentFormioTemplate
        }), 5000)
    }

    public getFormOptions(): string[] {
        return Array.from(this.formTypesMap.keys()).filter(key => this.shouldDisplayFormType(key));
    }

    public shouldDisplayFormType(value: string): boolean {
        const access: AccessModifier = parseAccessModifier(this.formTypesMap.get(value).access);
        switch (access) {
            case AccessModifier.ALL:
                return true;
            case AccessModifier.ONLY_LOGGED_IN:
                return this.authService.isLogged();
            case AccessModifier.ONLY_NOT_LOGGED_IN:
                return !this.authService.isLogged();
            default:
                console.log('Something went wrong')
                return false;
        }
    }

    public getCurrentLang(): string {
        return this.translateService.getCurrentLang();
    }

}
