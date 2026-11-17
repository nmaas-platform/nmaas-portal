import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {ConfirmationService} from 'primeng/api';
import {TranslateService} from '@ngx-translate/core';

import {ToastContainerComponent, ToastMode} from '../../shared/toast-container/toast-container.component';
import {
    ConnectionTestResult,
    LlmConfigService,
    ProviderDescriptor,
    UserLlmConfigInput,
    UserLlmConfigStatus
} from '../../service/llm-config-service';

@Component({
    selector: 'app-chat-settings',
    templateUrl: './chat-settings.component.html',
    styleUrls: ['./chat-settings.component.css'],
    standalone: false
})
export class ChatSettingsComponent implements OnInit {
    private static readonly MODEL_PROBE_VALUE = 'list-models';

    @Input() status: UserLlmConfigStatus | null = null;
    @Output() configChanged = new EventEmitter<void>();

    visible = false;

    providers: ProviderDescriptor[] = [];
    selectedProvider = '';
    baseUrl = '';
    model = '';
    apiKey = '';
    skipTlsVerification = false;
    enabled = true;

    models: string[] = [];
    modelsLoading = false;
    modelsError: string | null = null;

    loadingProviders = false;
    testing = false;
    saving = false;
    deleting = false;

    testResult: ConnectionTestResult | null = null;
    errorMessage: string | null = null;

    constructor(private llmConfigService: LlmConfigService,
                private toast: ToastContainerComponent,
                private confirmationService: ConfirmationService,
                private translate: TranslateService) {
    }

    ngOnInit(): void {
        this.loadProviders();
    }

    public open(): void {
        this.resetForm();
        this.visible = true;
    }

    public get configured(): boolean {
        return this.status?.configured === true;
    }

    public get savedConfig() {
        return this.status?.config ?? null;
    }

    public get descriptor(): ProviderDescriptor | null {
        return this.providers.find(p => p.provider === this.selectedProvider) ?? null;
    }

    public get hasSavedApiKey(): boolean {
        return this.configured && this.savedConfig?.hasApiKey === true;
    }

    public loadProviders(): void {
        this.loadingProviders = true;
        this.llmConfigService.getProviders().subscribe({
            next: providers => {
                this.providers = providers;
                this.loadingProviders = false;
                if (!this.selectedProvider && providers.length > 0) {
                    this.selectedProvider = this.savedConfig?.provider ?? providers[0].provider;
                    this.applyProviderDefaults();
                }
            },
            error: () => {
                this.loadingProviders = false;
            }
        });
    }

    public onProviderChange(): void {
        this.applyProviderDefaults();
    }

    public testConnection(): void {
        const validationError = this.validateForTest();
        if (validationError) {
            this.errorMessage = validationError;
            return;
        }
        this.testing = true;
        this.testResult = null;
        this.errorMessage = null;
        this.llmConfigService.testConnection(this.buildTestInput()).subscribe({
            next: result => {
                this.testing = false;
                this.testResult = result;
                if (result.success && result.models) {
                    this.models = result.models;
                }
            },
            error: err => {
                this.testing = false;
                this.testResult = {success: false, message: this.extractErrorMessage(err), models: []};
            }
        });
    }

    /**
     * Silently fetches the list of available models once the user finishes
     * editing the Base URL, so the model dropdown is populated without
     * an explicit "Test connection" click.
     */
    public onBaseUrlBlur(): void {
        if (!this.baseUrl.trim() || !this.descriptor || this.modelsLoading) {
            return;
        }
        if (this.validateForTest() !== null) {
            return;
        }
        this.fetchModelsSilently();
    }

    private fetchModelsSilently(): void {
        this.modelsLoading = true;
        this.modelsError = null;
        this.llmConfigService.testConnection(this.buildTestInput()).subscribe({
            next: result => {
                this.modelsLoading = false;
                if (result.success && result.models) {
                    this.models = result.models;
                } else if (!result.success) {
                    this.modelsError = result.message;
                }
            },
            error: err => {
                this.modelsLoading = false;
                this.modelsError = this.extractErrorMessage(err);
            }
        });
    }

    public save(): void {
        const validationError = this.validate();
        if (validationError) {
            this.errorMessage = validationError;
            return;
        }
        this.saving = true;
        this.errorMessage = null;
        this.llmConfigService.saveConfig(this.buildInput()).subscribe({
            next: () => {
                this.saving = false;
                this.toast.show(this.translate.instant('CHAT.SETTINGS.SAVED'), ToastMode.SUCCESS);
                this.visible = false;
                this.configChanged.emit();
            },
            error: err => {
                this.saving = false;
                this.errorMessage = this.extractErrorMessage(err);
            }
        });
    }

    public confirmDelete(): void {
        this.confirmationService.confirm({
            header: this.translate.instant('CHAT.SETTINGS.DELETE_CONFIRM_HEADER'),
            message: this.translate.instant('CHAT.SETTINGS.DELETE_CONFIRM_MESSAGE'),
            accept: () => this.deleteConfig()
        });
    }

    private deleteConfig(): void {
        this.deleting = true;
        this.errorMessage = null;
        this.llmConfigService.deleteConfig().subscribe({
            next: () => {
                this.deleting = false;
                this.toast.show(this.translate.instant('CHAT.SETTINGS.DELETED'), ToastMode.SUCCESS);
                this.visible = false;
                this.configChanged.emit();
            },
            error: err => {
                this.deleting = false;
                this.errorMessage = this.extractErrorMessage(err);
            }
        });
    }

    public clearError(): void {
        this.errorMessage = null;
        this.testResult = null;
    }

    private resetForm(): void {
        const saved = this.savedConfig;
        this.selectedProvider = saved?.provider ?? (this.providers[0]?.provider ?? '');
        this.baseUrl = saved?.baseUrl ?? '';
        this.model = saved?.model ?? '';
        this.apiKey = '';
        this.skipTlsVerification = saved?.skipTlsVerification ?? false;
        this.enabled = saved?.enabled ?? true;
        this.models = saved?.model ? [saved.model] : [];
        this.modelsLoading = false;
        this.modelsError = null;
        this.testResult = null;
        this.errorMessage = null;
    }

    private applyProviderDefaults(): void {
        const saved = this.savedConfig;
        if (saved && saved.provider === this.selectedProvider) {
            this.baseUrl = saved.baseUrl;
            this.model = saved.model;
            this.skipTlsVerification = saved.skipTlsVerification;
            this.enabled = saved.enabled;
            this.models = saved.model ? [saved.model] : [];
        } else {
            this.baseUrl = '';
            this.model = '';
            this.skipTlsVerification = false;
            this.models = [];
        }
        this.apiKey = '';
        this.modelsLoading = false;
        this.modelsError = null;
        this.testResult = null;
        this.errorMessage = null;
    }

    private buildInput(): UserLlmConfigInput {
        return {
            provider: this.selectedProvider,
            model: this.model.trim(),
            baseUrl: this.baseUrl.trim(),
            apiKey: this.apiKey,
            enabled: this.enabled,
            skipTlsVerification: this.skipTlsVerification
        };
    }

    /**
     * The backend requires a non-empty model for the /test endpoint, but the
     * returned model list does not depend on it — a probe value is sent when
     * the user has not picked a model yet, so the list can be fetched first.
     */
    private buildTestInput(): UserLlmConfigInput {
        const input = this.buildInput();
        if (!input.model) {
            input.model = ChatSettingsComponent.MODEL_PROBE_VALUE;
        }
        return input;
    }

    private validate(): string | null {
        const modelError = this.validateForTest();
        if (modelError) {
            return modelError;
        }
        if (!this.model.trim()) {
            return this.translate.instant('CHAT.SETTINGS.MISSING_MODEL');
        }
        return null;
    }

    private validateForTest(): string | null {
        const descriptor = this.descriptor;
        if (!this.selectedProvider || !descriptor) {
            return this.translate.instant('CHAT.SETTINGS.MISSING_PROVIDER');
        }
        if (descriptor.requiresBaseUrl && !this.baseUrl.trim()) {
            return this.translate.instant('CHAT.SETTINGS.MISSING_BASE_URL');
        }
        if (descriptor.requiresApiKey && !this.apiKey && !this.hasSavedApiKey) {
            return this.translate.instant('CHAT.SETTINGS.MISSING_API_KEY');
        }
        return null;
    }

    private extractErrorMessage(err: any): string {
        return err?.error?.message ?? err?.message ?? this.translate.instant('CHAT.SETTINGS.REQUEST_FAILED');
    }
}
