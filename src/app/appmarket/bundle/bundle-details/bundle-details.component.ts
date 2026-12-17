import {Component, OnInit, Pipe, PipeTransform, ViewChild} from '@angular/core';
import {Bundle} from '../../../model/bundle';
import {BundleService} from '../../../service/bundle.service';
import {ActivatedRoute, Router} from '@angular/router';
import {BundleDescription} from '../../../model/bundle-description';
import {BaseComponent} from '../../../shared/common/basecomponent/base.component';
import {BundleBasic} from '../../../model/bundle-basic';
import {ComponentMode, ModalComponent} from '../../../shared';
import {AppsService} from '../../../service';
import {ApplicationBase} from '../../../model/application-base';
import {ToastContainerComponent, ToastMode} from '../../../shared/toast-container/toast-container.component';
import { FormsModule } from '@angular/forms';
import { Bind } from '@openng/optimus-ui/bind';
import { InputText } from '@openng/optimus-ui/inputtext';
import { Textarea } from '@openng/optimus-ui/textarea';
import { MultiSelect } from '@openng/optimus-ui/multiselect';
import { ModalComponent as ModalComponent_1 } from '../../../shared/modal/modal.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-bundle-details',
    templateUrl: './bundle-details.component.html',
    styleUrl: './bundle-details.component.css',
    imports: [FormsModule, Bind, InputText, Textarea, MultiSelect, ModalComponent_1, TranslatePipe]
})
export class BundleDetailsComponent extends BaseComponent implements OnInit {

    @ViewChild(ModalComponent, {static: true})
    public modal: ModalComponent;

    private bundleId: number;
    protected bundle: Bundle;
    protected apps: ApplicationBase[];
    protected availableApps: ApplicationBase[];

    public optionalLanguages = [
        { label: 'DE', value: 'de' },
        { label: 'PL', value: 'pl' },
        { label: 'FR', value: 'fr' }
    ];

    public selectedLanguages: string[] = [];


    constructor(private readonly bundleService: BundleService,
                private readonly router: Router,
                private readonly route: ActivatedRoute,
                private readonly appService: AppsService,
                private readonly toast: ToastContainerComponent
    ) {
        super()
    }

    ngOnInit(): void {
        this.mode = this.getMode(this.route);

        switch (this.mode) {
            case ComponentMode.EDIT:
                this.getBundle();
                this.getAppBase();
                break;
            case ComponentMode.CREATE:
                this.getAppBase();
                this.bundle = new Bundle();
                this.bundle.apps = [];
                break;
            case ComponentMode.VIEW:
                this.getBundle();
                break
            default:
        }


    }

    private getAppBase() {
        this.appService.getAllActiveApplicationBase().subscribe({
                next: (data) => this.apps = data,
                error: (err) => console.error(err),
            }
        );
    }

    private getBundle() {
        this.route.params.subscribe(params => {
            if (params['id'] !== undefined) {
                this.bundleId = +params['id']
                this.bundleService.getById(this.bundleId).subscribe(bundle => this.bundle = bundle);
            }
        })
    }


    protected submit(): void {
        switch (this.mode) {
            case ComponentMode.EDIT:
                if (this.bundleId != undefined) {
                    this.updateBundle();
                }
                break;
            case ComponentMode.CREATE:
                this.createBundle()
                break;
            default:
        }
    }

    private updateBundle() {
        this.bundleService.update(this.toBundleBasic(this.bundle), this.bundleId).subscribe({
            next: () => {
                this.router.navigate(['../view/', this.bundleId], {relativeTo: this.route});
            },
            error: () => {
                this.toast.show('Error updating bundle', ToastMode.DANGER, 'TOAST.ERROR_HEADER');
            }
        });
    }

    private createBundle() {
        this.bundleService.create(this.toBundleBasic(this.bundle)).subscribe({
            next: (data) => {
                this.bundleId = data.id;
                this.mode = ComponentMode.EDIT;
                this.router.navigate(['../view/', this.bundleId], {relativeTo: this.route});
            },
            error: () => {
                this.toast.show('Error creating bundle', ToastMode.DANGER, 'TOAST.ERROR_HEADER');
            }
        });
    }

    private toBundleBasic(bundle: Bundle): BundleBasic {
        return {
            name: bundle.name,
            codeName: bundle.codeName,
            descriptions: bundle.descriptions,
            apps: bundle.apps.map(app => app.id)
        };
    }


    addDescription(lang: string): void {
        this.bundle.descriptions ??= [];
        this.bundle.descriptions.push({id: null, language: lang, briefDescription: '', fullDescription: ''});
    }

    removeDescription(lang: string): void {
        this.bundle.descriptions = this.bundle.descriptions.filter(d => d.language !== lang);
    }

    protected showModal() {
        this.modal.show();
    }

    protected closeModal() {
        this.modal.hide();
    }


    public getDescription(lang: string): BundleDescription {
        let description = this.bundle.descriptions?.find(
            item => item.language === lang
        );

        if (!description) {
            description = new BundleDescription();
            description.language = lang;
            description.briefDescription = '';
            description.fullDescription = '';

            if (!this.bundle.descriptions) {
                this.bundle.descriptions = [];
            }

            this.bundle.descriptions.push(description);
        }

        return description;
    }



}

@Pipe({name: 'description'})
export class DescriptionPipe implements PipeTransform {
    transform(
        descriptions: BundleDescription[] | undefined,
        lang: string,
        fallback = true
    ): BundleDescription | undefined {
        const exact = descriptions?.find(d => d.language === lang);
        return exact ?? (fallback ? descriptions?.[0] : undefined);
    }
}
