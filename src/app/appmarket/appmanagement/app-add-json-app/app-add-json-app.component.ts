import {Component, ViewChild} from '@angular/core';
import {ModalComponent} from '../../../shared';
import {AppsService} from '../../../service';
import {Router} from '@angular/router';
import { ModalComponent as ModalComponent_1 } from '../../../shared/modal/modal.component';
import { Bind } from '@openng/optimus-ui/bind';
import { FileUpload } from '@openng/optimus-ui/fileupload';
import { FormsModule } from '@angular/forms';
import { Textarea } from '@openng/optimus-ui/textarea';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-app-add-json-app',
    templateUrl: './app-add-json-app.component.html',
    styleUrls: ['./app-add-json-app.component.css'],
    imports: [ModalComponent_1, Bind, FileUpload, FormsModule, Textarea, TranslatePipe]
})
export class AppAddJsonAppComponent {

    @ViewChild(ModalComponent, {static: true})
    public readonly modal: ModalComponent;

    public jsonText = '';
    public error = '';

    public JsonError = false;


    constructor(private readonly appsService: AppsService,
                private readonly router: Router) {
    }

    onUpload(event: any) {
        console.log(event);
        const file = event.files[0];
        console.log(file);
        file.text().then(json => {
            try {
                const parsedJson = JSON.parse(json);
                this.appsService.createApplicationDTO(parsedJson).subscribe({
                    next: result => {
                        this.uploadHandler(result)
                    },
                    error: error => {
                        this.errorHandler(error)
                    }
                })
            } catch (e) {
                console.warn('invalid json')
                this.JsonError = true;
            }
        }).catch(error => {
            console.log(error);
        });
    }

    public sendJsonText() {
        if (this.jsonText.length > 0) {
            try {
                const parsedJson = JSON.parse(this.jsonText);
                this.appsService.createApplicationDTO(parsedJson).subscribe({
                    next: result => {
                        this.uploadHandler(result)
                    },
                    error: error => {
                        this.errorHandler(error)
                    }
                })
            } catch (e) {
                console.warn('invalid json')
                this.JsonError = true;
            }
        }
    }

    public show() {
        this.modal.show();
    }

    public uploadHandler(result: any) {
        console.log('uploaded', result);
        this.modal.hide();
        this.router.navigate(['apps', result.id])
    }

    public errorHandler(error: any) {
        console.log(error)
        if (error.message === null) {
            this.JsonError = true;
        } else {
            this.error = error.message
        }
    }


}
