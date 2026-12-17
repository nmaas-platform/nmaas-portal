import {Component, OnInit} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {ConfirmationService} from '@openng/optimus-ui/api';
import {Checkbox} from '@openng/optimus-ui/checkbox';
import {ConfirmDialog} from '@openng/optimus-ui/confirmdialog';
import {InputText} from '@openng/optimus-ui/inputtext';
import {Select} from '@openng/optimus-ui/select';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';

import {BaseComponent} from '../../common/basecomponent/base.component';
import {ComponentMode} from '../../common/componentmode';
import {ToastContainerComponent, ToastMode} from '../../toast-container/toast-container.component';
import {
    ConnectionTestResult,
    LlmConfigService,
    ProviderDescriptor,
    UserLlmConfigInput,
    UserLlmConfigStatus
} from '../../../service/llm-config-service';
import {ConfigurationService} from '../../../service/configuration.service';
import {Configuration} from '../../../model/configuration';

/**
 * Id of the AI model settings section anchor on the profile page.
 * Used as the URL fragment target when navigating from the chat page.
 */
export const AI_MODEL_SETTINGS_ANCHOR_ID = 'ai-model-settings';

@Component({
    selector: 'app-ai-model-settings',
    templateUrl: './ai-model-settings.component.html',
    styleUrls: ['./ai-model-settings.component.css'],
    imports: [FormsModule, TranslatePipe, Checkbox, ConfirmDialog, InputText, Select]
})
export class AiModelSettingsComponent extends BaseComponent implements OnInit {
    private static readonly MODEL_PROBE_VALUE = 'list-models';

    chatEnabled = false;
    status: UserLlmConfigStatus | null = null;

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
                private configurationService: ConfigurationService,
                private toast: ToastContainerComponent,
                private confirmationService: ConfirmationService,
                private translate: TranslateService) {
        super();
    }

    ngOnInit(): void {
        this.configurationService.getConfiguration().subscribe({
            next: (config: Configuration) => this.chatEnabled = config?.chatEnabled === true,
            error: () => this.chatEnabled = false
        });
        this.loadStatus();
        this.loadProviders();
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

    public loadStatus(): void {
        this.llmConfigService.getStatus().subscribe({
            next: status => {
                this.status = status;
                this.syncFormWithSavedConfig();
            },
            error: () => {
                this.status = null;
                this.syncFormWithSavedConfig();
            }
        });
    }

    public onProviderChange(): void {
        this.applyProviderDefaults();
    }

    /**
     * Toggles between view and edit mode, mirroring the behaviour of the
     * General information section. Switching back to view mode discards
     * any unsaved changes by re-syncing the form with the stored config.
     */
    public onModeChange(): void {
        this.mode = this.isInMode(ComponentMode.VIEW) ? ComponentMode.EDIT : ComponentMode.VIEW;
        this.syncFormWithSavedConfig();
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
        if (this.isInMode(ComponentMode.VIEW)) {
            return;
        }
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
                this.toast.show('CHAT.SETTINGS.SAVED', ToastMode.SUCCESS, 'TOAST.SUCCESS_HEADER');
                this.mode = ComponentMode.VIEW;
                this.loadStatus();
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
                this.toast.show('CHAT.SETTINGS.DELETED', ToastMode.SUCCESS, 'TOAST.SUCCESS_HEADER');
                this.mode = ComponentMode.VIEW;
                this.loadStatus();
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

    private syncFormWithSavedConfig(): void {
        const saved = this.savedConfig;
        this.selectedProvider = saved?.provider ?? (this.providers[0]?.provider ?? this.selectedProvider);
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
            input.model = AiModelSettingsComponent.MODEL_PROBE_VALUE;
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
