import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ChatSettingsComponent } from './chat-settings.component';
import { LlmConfigService, ProviderDescriptor, UserLlmConfigStatus } from '../../service/llm-config-service';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import createSpyObj = jasmine.createSpyObj;
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { MessageService } from 'primeng/api';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

const mockProviders: ProviderDescriptor[] = [
    {
        provider: 'OLLAMA',
        label: 'Ollama',
        defaultBaseUrl: null,
        requiresBaseUrl: true,
        requiresApiKey: false,
        fields: [
            { name: 'baseUrl', label: 'Base URL', required: true, secret: false, placeholder: 'http://localhost:11434' },
            { name: 'model', label: 'Model', required: true, secret: false, placeholder: 'qwen3.8:27b' },
            { name: 'apiKey', label: 'API key', required: false, secret: true, placeholder: null },
            { name: 'skipTlsVerification', label: 'Skip TLS verification', required: false, secret: false, placeholder: null }
        ]
    },
    {
        provider: 'OPENAI',
        label: 'OpenAI-compatible',
        defaultBaseUrl: 'https://api.openai.com/v1',
        requiresBaseUrl: false,
        requiresApiKey: true,
        fields: [
            { name: 'baseUrl', label: 'Base URL', required: false, secret: false, placeholder: 'https://api.openai.com/v1' },
            { name: 'model', label: 'Model', required: true, secret: false, placeholder: 'gpt-4o-mini' },
            { name: 'apiKey', label: 'API key', required: true, secret: true, placeholder: null }
        ]
    }
];

const unconfiguredStatus: UserLlmConfigStatus = {
    configured: false,
    config: null,
    platformModel: { provider: 'OLLAMA', model: 'qwen3.8:27b' }
};

const configuredStatus: UserLlmConfigStatus = {
    configured: true,
    config: {
        provider: 'OLLAMA',
        model: 'qwen3.8:27b',
        baseUrl: 'https://webui.suziml.pl/ollama',
        hasApiKey: true,
        apiKeyMasked: 'sk-c...a23e',
        enabled: true,
        skipTlsVerification: false,
        updatedAt: '2026-11-16T12:07:49.998618'
    },
    platformModel: { provider: 'OLLAMA', model: 'qwen3.8:27b' }
};

describe('ChatSettingsComponent', () => {
    let component: ChatSettingsComponent;
    let fixture: ComponentFixture<ChatSettingsComponent>;
    let llmConfigServiceSpy: jasmine.SpyObj<LlmConfigService>;

    beforeEach(waitForAsync(() => {
        llmConfigServiceSpy = createSpyObj('LlmConfigService', [
            'getProviders', 'getStatus', 'saveConfig', 'deleteConfig', 'testConnection'
        ]);
        llmConfigServiceSpy.getProviders.and.returnValue(of(mockProviders));

        TestBed.configureTestingModule({
            declarations: [ChatSettingsComponent],
            imports: [
                FormsModule,
                BrowserAnimationsModule,
                DialogModule,
                SelectModule,
                CheckboxModule,
                InputTextModule,
                ButtonModule,
                ConfirmDialogModule,
                TranslateModule.forRoot({
                    loader: {
                        provide: TranslateLoader,
                        useClass: TranslateFakeLoader
                    }
                })
            ],
            providers: [
                { provide: LlmConfigService, useValue: llmConfigServiceSpy },
                ConfirmationService,
                MessageService
            ]
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ChatSettingsComponent);
        component = fixture.componentInstance;
        component.status = unconfiguredStatus;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should load provider descriptors on init', () => {
        expect(llmConfigServiceSpy.getProviders).toHaveBeenCalled();
        expect(component.providers).toEqual(mockProviders);
        expect(component.selectedProvider).toBe('OLLAMA');
    });

    it('should prefill the form from saved configuration when opened', () => {
        component.status = configuredStatus;
        component.open();

        expect(component.visible).toBeTrue();
        expect(component.selectedProvider).toBe('OLLAMA');
        expect(component.model).toBe('qwen3.8:27b');
        expect(component.baseUrl).toBe('https://webui.suziml.pl/ollama');
        expect(component.skipTlsVerification).toBeFalse();
        expect(component.enabled).toBeTrue();
        expect(component.apiKey).toBe('');
    });

    it('should not save and show error when model is missing', () => {
        component.open();
        component.model = '   ';
        component.save();

        expect(llmConfigServiceSpy.saveConfig).not.toHaveBeenCalled();
        expect(component.errorMessage).toBeTruthy();
    });

    it('should not save when required base url is missing', () => {
        component.open();
        component.model = 'qwen3.8:27b';
        component.baseUrl = '';
        component.save();

        expect(llmConfigServiceSpy.saveConfig).not.toHaveBeenCalled();
    });

    it('should require api key for providers that need it when none is saved', () => {
        component.status = unconfiguredStatus;
        component.open();
        component.selectedProvider = 'OPENAI';
        component.onProviderChange();
        component.model = 'gpt-4o-mini';
        component.apiKey = '';
        component.save();

        expect(llmConfigServiceSpy.saveConfig).not.toHaveBeenCalled();
    });

    it('should allow empty api key when a key is already saved', () => {
        llmConfigServiceSpy.saveConfig.and.returnValue(of(configuredStatus.config!));
        component.status = configuredStatus;
        component.open();
        component.apiKey = '';
        component.save();

        expect(llmConfigServiceSpy.saveConfig).toHaveBeenCalled();
        const input = llmConfigServiceSpy.saveConfig.calls.mostRecent().args[0];
        expect(input.apiKey).toBe('');
    });

    it('should save configuration, close dialog and emit configChanged', () => {
        llmConfigServiceSpy.saveConfig.and.returnValue(of(configuredStatus.config!));
        const emitted = jasmine.createSpy('configChanged');
        component.configChanged.subscribe(emitted);

        component.open();
        component.model = 'qwen3.8:27b';
        component.baseUrl = 'https://webui.suziml.pl/ollama';
        component.save();

        expect(llmConfigServiceSpy.saveConfig).toHaveBeenCalledWith(jasmine.objectContaining({
            provider: 'OLLAMA',
            model: 'qwen3.8:27b',
            enabled: true
        }));
        expect(component.visible).toBeFalse();
        expect(emitted).toHaveBeenCalled();
    });

    it('should show backend validation message on save error', () => {
        llmConfigServiceSpy.saveConfig.and.returnValue(throwError({ status: 400, error: { message: 'Invalid model' } }));

        component.open();
        component.model = 'qwen3.8:27b';
        component.baseUrl = 'https://webui.suziml.pl/ollama';
        component.save();

        expect(component.errorMessage).toBe('Invalid model');
        expect(component.visible).toBeTrue();
    });

    it('should fill model dropdown after successful connection test', () => {
        llmConfigServiceSpy.testConnection.and.returnValue(of({
            success: true,
            message: 'Connection successful',
            models: ['qwen3.5:35b', 'qwen3.8:27b']
        }));

        component.open();
        component.model = 'qwen3.8:27b';
        component.baseUrl = 'https://webui.suziml.pl/ollama';
        component.testConnection();

        expect(component.testing).toBeFalse();
        expect(component.testResult?.success).toBeTrue();
        expect(component.models).toEqual(['qwen3.5:35b', 'qwen3.8:27b']);
    });

    it('should show message from failed connection test', () => {
        llmConfigServiceSpy.testConnection.and.returnValue(of({
            success: false,
            message: 'Connection refused',
            models: []
        }));

        component.open();
        component.model = 'qwen3.8:27b';
        component.baseUrl = 'https://webui.suziml.pl/ollama';
        component.testConnection();

        expect(component.testResult?.success).toBeFalse();
        expect(component.testResult?.message).toBe('Connection refused');
        expect(component.models).toEqual([]);
    });

    it('should test connection without a model selected and send a probe model value', () => {
        llmConfigServiceSpy.testConnection.and.returnValue(of({
            success: true,
            message: 'Connection successful',
            models: ['qwen3.5:35b', 'qwen3.8:27b']
        }));

        component.open();
        component.model = '';
        component.baseUrl = 'https://webui.suziml.pl/ollama';
        component.testConnection();

        expect(llmConfigServiceSpy.testConnection).toHaveBeenCalled();
        const input = llmConfigServiceSpy.testConnection.calls.mostRecent().args[0];
        expect(input.model).toBe('list-models');
        expect(component.models).toEqual(['qwen3.5:35b', 'qwen3.8:27b']);
        expect(component.errorMessage).toBeNull();
    });

    it('should silently fetch models when base url field loses focus', () => {
        llmConfigServiceSpy.testConnection.and.returnValue(of({
            success: true,
            message: 'Connection successful',
            models: ['qwen3.5:35b']
        }));

        component.open();
        component.baseUrl = 'https://webui.suziml.pl/ollama';
        component.onBaseUrlBlur();

        expect(llmConfigServiceSpy.testConnection).toHaveBeenCalled();
        expect(component.modelsLoading).toBeFalse();
        expect(component.models).toEqual(['qwen3.5:35b']);
        expect(component.testResult).toBeNull();
    });

    it('should not fetch models on base url blur when url is empty', () => {
        component.open();
        component.baseUrl = '   ';
        component.onBaseUrlBlur();

        expect(llmConfigServiceSpy.testConnection).not.toHaveBeenCalled();
    });

    it('should show error hint when silent model fetch fails', () => {
        llmConfigServiceSpy.testConnection.and.returnValue(of({
            success: false,
            message: 'Connection refused',
            models: []
        }));

        component.open();
        component.baseUrl = 'https://webui.suziml.pl/ollama';
        component.onBaseUrlBlur();

        expect(component.modelsError).toBe('Connection refused');
        expect(component.models).toEqual([]);
    });

    it('should delete configuration and emit configChanged', () => {
        component.status = configuredStatus;
        llmConfigServiceSpy.deleteConfig.and.returnValue(of(undefined));
        const emitted = jasmine.createSpy('configChanged');
        component.configChanged.subscribe(emitted);

        component.open();
        component.confirmDelete();
        // confirm dialog accept is asynchronous — invoke the underlying delete directly
        component['deleteConfig']();

        expect(llmConfigServiceSpy.deleteConfig).toHaveBeenCalled();
        expect(component.visible).toBeFalse();
        expect(emitted).toHaveBeenCalled();
    });
});
