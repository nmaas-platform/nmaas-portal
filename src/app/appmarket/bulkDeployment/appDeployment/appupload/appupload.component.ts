import {Component, OnInit} from '@angular/core';
import {AppdeploymentService} from '../../appdeployment.service';
import {Router} from '@angular/router';
import {AppImagesService} from '../../../../service';
import { Bind } from '@openng/optimus-ui/bind';
import { FileUpload } from '@openng/optimus-ui/fileupload';
import { FormsModule } from '@angular/forms';
import { Textarea } from '@openng/optimus-ui/textarea';
import { ProgressBar } from '@openng/optimus-ui/progressbar';
import { TranslatePipe } from '@ngx-translate/core';
import { SecurePipe } from '../../../../pipe/secure.pipe';

@Component({
    selector: 'app-appupload',
    templateUrl: './appupload.component.html',
    styleUrls: ['./appupload.component.css'],
    imports: [Bind, FileUpload, FormsModule, Textarea, ProgressBar, TranslatePipe, SecurePipe]
})
export class AppuploadComponent implements OnInit {

    public showProgressBar = false;

    public csvText = '"domain","instance","version","param.x","param.y"\n' +
        '"Domain 1","instance-1","4.0.0","Param1","Param2"\n' +
        '"Domain 2","instance-2","4.0.0","Param3","Param4"\n';

    public errorMessage = '';
    public changeDetector = false;

    constructor(public readonly deployService: AppdeploymentService,
                private readonly router: Router,
                public appImagesService: AppImagesService,
    ) {
    }

    ngOnInit(): void {
        console.warn('selected app', this.deployService.getSelectedApp())
    }

    myUploader(event: any) {
        console.log(event.files[0])
        this.showProgressBar = true;
        this.uploader(event.files[0])
    }

    public uploadText() {
        const file = new File([this.csvText], 'Upload.csv', {type: 'text/csv'})
       this.uploader(file)
    }

    private uploader(file: File) {
        this.showProgressBar = true;
        this.deployService.uploadApplicationFile(file, this.deployService.getSelectedApp()).subscribe({
            next: val => {
                console.warn('done')
                this.router.navigate(['admin/apps/bulks/', val.id])
            },
            error: error => {
                console.error(error);
                this.showProgressBar = false;
                this.errorMessage = error.error.message || 'Error with uploading csv file';
            }
        });
    }
}
