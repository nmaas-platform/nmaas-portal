import {Component, Input, OnInit, ViewChild} from '@angular/core';
import {ModalComponent} from '../../../../shared/modal';
import {User} from '../../../../model';
import {AppInstanceService, UserService} from '../../../../service';
import {SelectItem} from '@openng/optimus-ui/api';
import {AppInstanceExtended} from '../../../../model/app-instance-extended';
import { ModalComponent as ModalComponent_1 } from '../../../../shared/modal/modal.component';
import { Bind } from '@openng/optimus-ui/bind';
import { MultiSelect } from '@openng/optimus-ui/multiselect';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-add-members-modal',
    templateUrl: './add-members-modal.component.html',
    styleUrls: ['./add-members-modal.component.css'],
    imports: [ModalComponent_1, Bind, MultiSelect, FormsModule, TranslatePipe]
})
export class AddMembersModalComponent implements OnInit {

    @ViewChild(ModalComponent, {static: true})
    public readonly modal: ModalComponent;

    @Input()
    public appInstance: AppInstanceExtended = undefined;

    public users: User[] = [];

    public selectItems: SelectItem[] = [];

    public members: User[] = [];

    constructor(public userService: UserService, public appInstanceService: AppInstanceService) {
    }

    ngOnInit(): void {

        this.userService.getAll(this.appInstance.domainId).subscribe({
                next: (data: User[]) => {
                    this.users = data.filter(u => u.username !== this.appInstance.ownerUsername)
                    // retrieve members identifiers
                    const memberIds = new Set(this.members.map(m => m.id));
                    // rewrite members to get full users data instead of only firstname and lastname
                    this.members = this.users.filter(u => memberIds.has(u.id));
                    this.selectItems = this.users.map(u => {
                        return {
                            value: u,
                            label: (u.firstname !== '' && u.lastname !== '') ? u.firstname + ' ' + u.lastname : u.username,
                            disabled: u.hasSshKeys === false
                        }
                    });
                },
                error: (err: any) => {
                    console.error(err)
                },
                complete: () => console.log('Domain Users list download completed')
            }
        )
        this.members = this.appInstance.members;
    }

    public show() {
        this.modal.show();
    }

    public hide() {
        this.modal.hide();
    }

    public submit() {
        this.appInstanceService.updateAppInstanceMembers(this.appInstance.appId, this.members).subscribe({
                next: () => console.log('Updated members'),
                error: err => console.error('Error updating members', err),
                complete: () => this.hide()
            }
        )
    }

}
