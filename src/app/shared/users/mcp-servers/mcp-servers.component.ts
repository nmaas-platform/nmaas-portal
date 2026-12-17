import {Component, OnInit, ViewChild} from '@angular/core';
import {NgTemplateOutlet} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {Checkbox} from '@openng/optimus-ui/checkbox';
import {InputText} from '@openng/optimus-ui/inputtext';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';

import {BaseComponent} from '../../common/basecomponent/base.component';
import {ModalComponent} from '../../modal';
import {ToastContainerComponent, ToastMode} from '../../toast-container/toast-container.component';
import {ConfigurationService} from '../../../service/configuration.service';
import {Configuration} from '../../../model/configuration';
import {
    McpServersService,
    UserMcpServerInput,
    UserMcpServerTestResult,
    UserMcpServerView,
    UserMcpServersStatus
} from '../../../service/mcp-servers-service';

/**
 * Id of the MCP servers section anchor on the profile page.
 * Used as the URL fragment target when navigating from the chat page.
 */
export const MCP_SERVERS_ANCHOR_ID = 'mcp-servers';

@Component({
    selector: 'app-mcp-servers',
    templateUrl: './mcp-servers.component.html',
    styleUrls: ['./mcp-servers.component.css'],
    imports: [NgTemplateOutlet, FormsModule, TranslatePipe, Checkbox, InputText, ModalComponent]
})
export class McpServersComponent extends BaseComponent implements OnInit {

    private static readonly NEW_SERVER_ID = -1;

    chatEnabled = false;
    status: UserMcpServersStatus | null = null;
    loading = true;
    errorMessage: string | null = null;

    /** id of the server being edited (null = none, NEW_SERVER_ID = new draft) */
    editingId: number | null = null;
    form: UserMcpServerInput = McpServersComponent.emptyForm();
    editingTokenSet = false;
    editingTokenMasked: string | null = null;
    saving = false;
    testing = false;
    editTestResult: UserMcpServerTestResult | null = null;

    testingId: number | null = null;
    rowTestResult: UserMcpServerTestResult | null = null;
    rowTestResultId: number | null = null;
    toggling = false;

    /** server awaiting removal confirmation in the warning modal */
    serverToDelete: UserMcpServerView | null = null;

    @ViewChild(ModalComponent)
    public readonly modal: ModalComponent;

    constructor(private mcpServersService: McpServersService,
                private configurationService: ConfigurationService,
                private toast: ToastContainerComponent,
                private translate: TranslateService) {
        super();
    }

    ngOnInit(): void {
        this.configurationService.getConfiguration().subscribe({
            next: (configuration: Configuration) => {
                this.chatEnabled = configuration.chatEnabled === true;
                this.loading = false;
                if (this.chatEnabled) {
                    this.reload();
                }
            },
            error: () => (this.loading = false)
        });
    }

    reload(): void {
        this.mcpServersService.getStatus().subscribe({
            next: status => {
                this.status = status;
                this.loading = false;
            },
            error: err => {
                this.loading = false;
                this.errorMessage = this.extractErrorMessage(err);
            }
        });
    }

    get canManage(): boolean {
        return this.status?.featureEnabled === true;
    }

    get isNew(): boolean {
        return this.editingId === McpServersComponent.NEW_SERVER_ID;
    }

    startCreate(): void {
        this.editingId = McpServersComponent.NEW_SERVER_ID;
        this.form = McpServersComponent.emptyForm();
        this.editingTokenSet = false;
        this.editingTokenMasked = null;
        this.editTestResult = null;
        this.errorMessage = null;
    }

    startEdit(server: UserMcpServerView): void {
        this.editingId = server.id;
        this.form = {
            id: server.id,
            name: server.name,
            description: server.description,
            url: server.url,
            token: '',
            enabled: server.enabled,
            skipTlsVerification: server.skipTlsVerification
        };
        this.editingTokenSet = server.hasToken;
        this.editingTokenMasked = server.tokenMasked;
        this.editTestResult = null;
        this.errorMessage = null;
    }

    cancelEdit(): void {
        this.editingId = null;
        this.editTestResult = null;
        this.errorMessage = null;
    }

    saveEdit(): void {
        const validationError = this.validateForm();
        if (validationError) {
            this.errorMessage = validationError;
            return;
        }
        this.saving = true;
        const request = this.isNew
            ? this.mcpServersService.create(this.form)
            : this.mcpServersService.update(this.editingId!, this.form);
        request.subscribe({
            next: () => {
                this.saving = false;
                this.cancelEdit();
                this.toast.show('CHAT.MCP_SERVERS.SAVED', ToastMode.SUCCESS, 'TOAST.SUCCESS_HEADER');
                this.reload();
            },
            error: err => {
                this.saving = false;
                this.errorMessage = this.extractErrorMessage(err);
            }
        });
    }

    testForm(): void {
        const validationError = this.validateForm();
        if (validationError) {
            this.errorMessage = validationError;
            return;
        }
        this.testing = true;
        this.editTestResult = null;
        this.mcpServersService.test(this.form).subscribe({
            next: result => {
                this.testing = false;
                this.editTestResult = result;
            },
            error: err => {
                this.testing = false;
                this.editTestResult = {success: false, message: this.extractErrorMessage(err), tools: []};
            }
        });
    }

    testSaved(server: UserMcpServerView): void {
        this.testingId = server.id;
        this.rowTestResultId = null;
        this.rowTestResult = null;
        this.mcpServersService.test(McpServersComponent.inputOf(server)).subscribe({
            next: result => {
                this.testingId = null;
                this.rowTestResultId = server.id;
                this.rowTestResult = result;
            },
            error: err => {
                this.testingId = null;
                this.rowTestResultId = server.id;
                this.rowTestResult = {success: false, message: this.extractErrorMessage(err), tools: []};
            }
        });
    }

    toggleEnabled(server: UserMcpServerView, enabled: boolean): void {
        this.toggling = true;
        const input = {...McpServersComponent.inputOf(server), enabled};
        this.mcpServersService.update(server.id, input).subscribe({
            next: () => {
                this.toggling = false;
                this.reload();
            },
            error: err => {
                this.toggling = false;
                this.errorMessage = this.extractErrorMessage(err);
                this.reload();
            }
        });
    }

    confirmDelete(server: UserMcpServerView): void {
        this.serverToDelete = server;
        this.modal.show();
    }

    deleteConfirmed(): void {
        const server = this.serverToDelete;
        if (server) {
            this.deleteServer(server);
        }
        this.modal.hide();
        this.serverToDelete = null;
    }

    private deleteServer(server: UserMcpServerView): void {
        this.mcpServersService.remove(server.id).subscribe({
            next: () => {
                this.toast.show('CHAT.MCP_SERVERS.DELETED', ToastMode.SUCCESS, 'TOAST.SUCCESS_HEADER');
                if (this.editingId === server.id) {
                    this.cancelEdit();
                }
                this.reload();
            },
            error: err => this.errorMessage = this.extractErrorMessage(err)
        });
    }

    clearError(): void {
        this.errorMessage = null;
    }

    private validateForm(): string | null {
        if (!this.form.name || !this.form.name.trim()) {
            return this.translate.instant('CHAT.MCP_SERVERS.VALIDATION_NAME_REQUIRED');
        }
        if (!this.form.url || !this.form.url.trim()) {
            return this.translate.instant('CHAT.MCP_SERVERS.VALIDATION_URL_REQUIRED');
        }
        return null;
    }

    private static inputOf(server: UserMcpServerView): UserMcpServerInput {
        return {
            id: server.id,
            name: server.name,
            description: server.description,
            url: server.url,
            token: '',
            enabled: server.enabled,
            skipTlsVerification: server.skipTlsVerification
        };
    }

    private static emptyForm(): UserMcpServerInput {
        return {
            id: null,
            name: '',
            description: '',
            url: '',
            token: '',
            enabled: false,
            skipTlsVerification: false
        };
    }

    private extractErrorMessage(err: any): string {
        return err?.error?.message ?? err?.message ?? this.translate.instant('CHAT.MCP_SERVERS.REQUEST_FAILED');
    }
}
