
import {Component, OnInit, ViewChild} from '@angular/core';
import {Observable} from 'rxjs';
import {AccessToken} from './access-token';
import {AccessTokenService} from './access-tokens.service';
import {ModalComponent} from '../../modal';
import { UntypedFormBuilder, UntypedFormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ModalComponent as ModalComponent_1 } from '../../modal/modal.component';
import { Bind } from '@openng/optimus-ui/bind';
import { InputText } from '@openng/optimus-ui/inputtext';
import { InputGroup } from '@openng/optimus-ui/inputgroup';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-access-tokens',
    templateUrl: './access-tokens.component.html',
    styleUrls: [],
    imports: [ModalComponent_1, FormsModule, ReactiveFormsModule, Bind, InputText, InputGroup, TranslatePipe]
})
export class AccessTokensComponent implements OnInit {

    public tokens: Observable<AccessToken[]> = undefined;
    public tokensList: AccessToken[] = [];

    public requestForm: UntypedFormGroup = undefined;

    public newTokenName = '';

    public showCopyToken = false;
    public newToken :AccessToken;

    @ViewChild(ModalComponent, {static: true})
    public readonly modal: ModalComponent;

    constructor(private readonly tokenService: AccessTokenService,
                private readonly formBuilder: UntypedFormBuilder) {
    }

    ngOnInit() {
        this.requestForm = this.formBuilder.group({
            name: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(16)]],
        })

        this.tokens = this.tokenService.getAll();
        this.getData();
    }

    getData() {
        this.tokensList = [];
        this.tokens.subscribe({
            next: data => this.tokensList.push(...data),
            error: error => console.error(error)
        })
    }

    invalidate(id: number) {
        this.tokenService.invalidate(id).subscribe({
            next: (_) => this.getData(),
            error: error => console.error(error)
        });
    }

    deleteToken(id: number) {
        this.tokenService.deleteToken(id).subscribe({
            next: (_) => this.getData(),
            error: error => console.error(error.err)
        });
    }

    public createNewToken() {
        this.tokenService.createToken(this.requestForm.value.name.trim()).subscribe({
            next: val => {
                this.requestForm.reset();
                this.showCopyToken = true;
                this.newToken = val;
            },
            error: err => {
                console.warn(err.error)
                this.requestForm.controls['name'].setErrors({notUnique: true, message: err.error}); 
                console.log(this.requestForm)
            }
        })
    }

    public copyToClipboard() {
        if (this.newToken.tokenValue) {
            navigator.clipboard.writeText(this.newToken.tokenValue).then(() => {
                console.log('Copied to clipbord');
            }, (err) => {
                console.error('Some errors accoured: ', err);
            });
        }
    }

    public ConfirmAndClose() {
        this.showCopyToken = false;
        this.newToken = null;
        this.getData();
        this.modal.hide();
       
    }

    get name() {
        return this.requestForm.get('name');
    }
}
