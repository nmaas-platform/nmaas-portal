import {Component, OnInit, ViewChild} from '@angular/core';
import {ServiceUnavailableService} from '../service-unavailable/service-unavailable.service';
import { Router, RouterOutlet } from '@angular/router';
import {AppConfigService, ConfigurationService} from '../service';
import {ModalTestInstanceComponent} from '../shared/modal/modal-test-instance/modal-test-instance.component';
import {ModalGuestUserComponent} from './modals/modal-guest-user/modal-guest-user.component';
import {AuthService} from '../auth/auth.service';
import {Role} from '../model/userrole';
import {ModalProvideSshKeyComponent} from '../shared/modal/modal-provide-ssh-key/modal-provide-ssh-key.component';
import {SSHKeyService} from '../service/sshkey.service';

@Component({
    selector: 'app-appmarket',
    templateUrl: './appmarket.component.html',
    styleUrls: ['../../assets/css/main.css', './appmarket.component.css'],
    providers: [ModalTestInstanceComponent],
    imports: [RouterOutlet, ModalTestInstanceComponent, ModalGuestUserComponent, ModalProvideSshKeyComponent]
})
export class AppMarketComponent implements OnInit {

    @ViewChild(ModalTestInstanceComponent, {static: true})
    private readonly testInstanceModal: ModalTestInstanceComponent;

    @ViewChild(ModalGuestUserComponent, {static: true})
    private readonly guestUserModal: ModalGuestUserComponent;

    @ViewChild(ModalProvideSshKeyComponent, {static: true})
    private readonly provideSshKeyModal: ModalProvideSshKeyComponent;

    constructor(private readonly router: Router,
                private readonly serviceHealth: ServiceUnavailableService,
                private readonly configService: ConfigurationService,
                private readonly appConfig: AppConfigService,
                private readonly authService: AuthService,
                private readonly sshKeyService: SSHKeyService) {
    }

    ngOnInit(): void {
        void this.initialize();
    }

    private async initialize(): Promise<void> {
        await this.serviceHealth.validateServicesAvailability();
        if (!this.serviceHealth.isServiceAvailable) {
            void this.router.navigate(['/service-unavailable']);
        }
        this.configService.getConfiguration().subscribe(
            config => {
                if (config.testInstance && localStorage.getItem(this.appConfig.getTestInstanceModalKey()) === 'True') {
                    this.testInstanceModal.modal.show();
                }
                localStorage.setItem(this.appConfig.getTestInstanceModalKey(), 'False');
            }
        );
        const domainRoles = this.authService.getDomainRoles();
        const globalRoles = domainRoles.get(this.appConfig.getNmaasGlobalDomainId());
        if (domainRoles.size === 1 && globalRoles?.getRoles().length === 1 && globalRoles.hasRole(Role[Role.ROLE_GUEST])) {
            this.guestUserModal.modal.show();
        }


        if (this.authService.hasRole('ROLE_DOMAIN_ADMIN') && this.sshKeyService.getAll()) {
            if(sessionStorage.getItem('sshKeyReminded') !== this.authService.getUsername()) {
                this.sshKeyService.getAll().subscribe(
                    keys => {
                        if (keys.length === 0) {
                            this.provideSshKeyModal.modal.show();
                            sessionStorage.setItem('sshKeyReminded', this.authService.getUsername());

                        }
                    }
                )
            }

        }
    }


}
