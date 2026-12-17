import {Component, Input, OnChanges, OnInit, SimpleChanges} from '@angular/core';
import {SSHKeyService} from '../../../service/sshkey.service';
import {Observable} from 'rxjs';
import {SSHKeyView} from '../../../model/sshkey-view';
import { NewSshKeyComponent } from '../new-ssh-key/new-ssh-key.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'nmaas-ssh-keys',
    templateUrl: './ssh-keys.component.html',
    styleUrls: ['./ssh-keys.component.css'],
    imports: [NewSshKeyComponent, TranslatePipe]
})
export class SshKeysComponent implements OnInit, OnChanges {

  public keys: Observable<SSHKeyView[]> = undefined;
  public keysList: SSHKeyView[] = [];

  @Input()
  public userMode = false;

  @Input()
  public userId : number;

  constructor(private readonly keyService: SSHKeyService) { }

  ngOnInit() {
    if(this.userMode) {
        if(this.userId !== null) {
            this.keys = this.keyService.getAllByUserId(this.userId);
            this.getData();
        }
    } else { // profile view
        this.keys = this.keyService.getAll();
        this.getData();
    }
   
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['userId']) {
        this.ngOnInit();
      console.log('Nowa wartość userId:', this.userId);
    }
  }

  getData() {
      this.keysList = [];
      this.keys.subscribe({
          next: data => {
              this.keysList.push(...data);
          },
          error: error => {
              console.error(error);
          }
      })
  }

  invalidate(id: number) {
    if(this.userMode) {
        this.keyService.invalidateUserKey(id, this.userId).subscribe({
            next: data => {
                console.log('invalidating ssh key id: ' + id + ' success');
                this.getData();
            },
            error: error => {
                console.error(error);
            }
        });
    } else {
        this.keyService.invalidate(id).subscribe({
            next: data => {
                console.log('invalidating ssh key id: ' + id + ' success');
                this.getData();
            },
            error: error => {
                console.error(error);
            }
        });
    }

  }

}
